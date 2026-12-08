const fs = require('fs');
const path = require('path');
const os = require('os');

const ALLOWED_KEYS = new Set([
  'students',
  'cash_flow',
  'faculty_payroll',
  'payroll_archives',
  'exam_overrides',
  'activities',
  'face_enrollments',
  'face_logs',
  'user_passwords',
  'deleted_photos',
  'deleted_docs',
  'custom_school_years'
]);

const memoryStateStore = new Map();

let blobPut = null;
let blobList = null;
let blobDel = null;
let blobLoaded = false;

function getBlobToken() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN.trim();
  if (process.env.VERCEL_BLOB_READ_WRITE_TOKEN) return process.env.VERCEL_BLOB_READ_WRITE_TOKEN.trim();
  if (process.env.STORAGE_BLOB_READ_WRITE_TOKEN) return process.env.STORAGE_BLOB_READ_WRITE_TOKEN.trim();
  for (const [k, v] of Object.entries(process.env)) {
    if (k.toUpperCase().includes('BLOB') && k.toUpperCase().includes('TOKEN') && typeof v === 'string' && v.trim()) {
      return v.trim();
    }
  }
  return undefined;
}

async function getBlobHelpers() {
  if (blobLoaded && blobPut) return { put: blobPut, list: blobList, del: blobDel };
  try {
    const mod = await import('@vercel/blob');
    blobPut = mod.put || (mod.default && mod.default.put);
    blobList = mod.list || (mod.default && mod.default.list);
    blobDel = mod.del || (mod.default && mod.default.del);
    if (blobPut) blobLoaded = true;
  } catch (e) {
    try {
      const mod = require('@vercel/blob');
      blobPut = mod.put;
      blobList = mod.list;
      blobDel = mod.del;
      if (blobPut) blobLoaded = true;
    } catch (e2) {
      console.warn('[AppState] @vercel/blob not available, using disk/memory fallback:', e2.message);
    }
  }
  return { put: blobPut, list: blobList, del: blobDel };
}

function getStoragePaths() {
  const list = [];
  if (!process.env.VERCEL) {
    try {
      list.push(path.resolve(__dirname, '..', 'data', 'app-state.json'));
    } catch (e) {}
    try {
      list.push(path.resolve(process.cwd(), 'data', 'app-state.json'));
    } catch (e) {}
  }
  try {
    list.push(path.join(os.tmpdir(), 'mdsj_app_state.json'));
  } catch (e) {}
  return Array.from(new Set(list));
}

function loadStateFromDisk() {
  const paths = getStoragePaths();
  for (const p of paths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        const parsed = JSON.parse(raw || '{}');
        if (parsed && typeof parsed === 'object') {
          for (const [k, entry] of Object.entries(parsed)) {
            if (ALLOWED_KEYS.has(k) && entry && typeof entry === 'object' && 'data' in entry) {
              const prev = memoryStateStore.get(k);
              if (!prev || Number(entry.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
                memoryStateStore.set(k, entry);
              }
            }
          }
        }
      }
    } catch (e) {}
  }
}

loadStateFromDisk();

function saveStateToDisk(key, entry) {
  loadStateFromDisk();
  memoryStateStore.set(key, entry);

  const paths = getStoragePaths();
  for (const p of paths) {
    try {
      const dir = path.dirname(p);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      let currentDisk = {};
      try {
        if (fs.existsSync(p)) {
          currentDisk = JSON.parse(fs.readFileSync(p, 'utf8') || '{}');
        }
      } catch (e) {}
      currentDisk[key] = entry;
      fs.writeFileSync(p, JSON.stringify(currentDisk), 'utf8');
    } catch (e) {}
  }
}

function setNoCacheHeaders(res) {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

function wrapResponse(res) {
  if (!res.status) {
    res.status = function(code) { this.statusCode = code; return this; };
  }
  if (!res.json) {
    res.json = function(data) {
      this.setHeader('Content-Type', 'application/json');
      this.end(JSON.stringify(data));
      return this;
    };
  }
}

module.exports = async function handler(req, res) {
  wrapResponse(res);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, Pragma');
  setNoCacheHeaders(res);

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!req.query && req.url) {
    try {
      const parsedUrl = new URL(req.url, 'http://localhost');
      req.query = Object.fromEntries(parsedUrl.searchParams.entries());
    } catch (e) {
      req.query = {};
    }
  }
  req.query = req.query || {};

  const token = getBlobToken();
  const isVercel = Boolean(process.env.VERCEL);

  if (req.method === 'GET') {
    const reqKey = req.query.key ? String(req.query.key).trim() : '';
    if (reqKey && !ALLOWED_KEYS.has(reqKey)) {
      return res.status(400).json({ ok: false, error: 'Invalid state key' });
    }

    const collections = {};
    let usedBlob = false;
    let blobError = null;

    // Tier 1: Read latest blobs from Vercel Blob when configured
    const { list } = await getBlobHelpers();
    if (list && token) {
      try {
        const prefix = reqKey ? `app-state/${reqKey}-` : 'app-state/';
        const { blobs } = await list({ prefix, token });
        if (blobs && blobs.length > 0) {
          usedBlob = true;
          // Group latest blob per collection key
          const latestByKey = new Map();
          for (const b of blobs) {
            const fname = (b.pathname || '').split('/').pop() || '';
            const match = fname.match(/^([a-z0-9_]+)-\d+/i);
            const k = match ? match[1] : fname.replace(/\.json$/i, '');
            if (!ALLOWED_KEYS.has(k)) continue;
            if (reqKey && k !== reqKey) continue;
            const prev = latestByKey.get(k);
            if (!prev || new Date(b.uploadedAt).getTime() > new Date(prev.uploadedAt).getTime()) {
              latestByKey.set(k, b);
            }
          }

          await Promise.all(Array.from(latestByKey.entries()).map(async ([k, blob]) => {
            try {
              const bustUrl = blob.url.includes('?') ? `${blob.url}&v=${Date.now()}` : `${blob.url}?v=${Date.now()}`;
              const resp = await fetch(bustUrl, { cache: 'no-store' });
              if (resp.ok) {
                const parsed = await resp.json();
                if (parsed && typeof parsed === 'object' && 'data' in parsed) {
                  collections[k] = parsed;
                  memoryStateStore.set(k, parsed);
                }
              }
            } catch (fetchErr) {
              console.warn(`[AppState] Failed fetching blob for ${k}:`, fetchErr.message);
            }
          }));
        }
      } catch (err) {
        blobError = err.message;
        console.warn('[AppState] Vercel Blob list warning:', err.message);
      }
    }

    // Tier 2: Merge any newer local disk / memory entries
    loadStateFromDisk();
    for (const k of ALLOWED_KEYS) {
      if (reqKey && k !== reqKey) continue;
      const localEntry = memoryStateStore.get(k);
      if (localEntry && typeof localEntry === 'object' && 'data' in localEntry) {
        const remoteEntry = collections[k];
        if (!remoteEntry || Number(localEntry.updatedAt || 0) > Number(remoteEntry.updatedAt || 0)) {
          collections[k] = localEntry;
        }
      }
    }

    return res.status(200).json({
      ok: true,
      cloudConfigured: Boolean(token),
      isVercel,
      storage: usedBlob ? 'vercel-blob' : (token ? 'vercel-blob-empty' : 'local-disk'),
      blobError,
      collections: reqKey ? undefined : collections,
      key: reqKey || undefined,
      entry: reqKey ? (collections[reqKey] || null) : undefined
    });
  }

  if (req.method === 'POST') {
    if (!req.body) {
      try {
        let rawBody = '';
        await new Promise((resolve) => {
          req.on('data', chunk => rawBody += chunk);
          req.on('end', resolve);
        });
        req.body = JSON.parse(rawBody || '{}');
      } catch (e) {
        req.body = {};
      }
    } else if (typeof req.body === 'string') {
      try {
        req.body = JSON.parse(req.body);
      } catch (e) {
        req.body = {};
      }
    }

    const body = req.body || {};
    const updatesMap = {};
    if (body.updates && typeof body.updates === 'object') {
      for (const [k, v] of Object.entries(body.updates)) {
        if (ALLOWED_KEYS.has(k) && v && typeof v === 'object' && 'data' in v) {
          updatesMap[k] = {
            data: v.data,
            updatedAt: Number(v.updatedAt) || Date.now(),
            updatedBy: v.updatedBy || body.updatedBy || 'system'
          };
        }
      }
    } else if (body.key && ALLOWED_KEYS.has(String(body.key).trim()) && 'data' in body) {
      const k = String(body.key).trim();
      updatesMap[k] = {
        data: body.data,
        updatedAt: Number(body.updatedAt) || Date.now(),
        updatedBy: body.updatedBy || 'system'
      };
    } else {
      return res.status(400).json({ ok: false, error: 'Missing valid key and data' });
    }

    const keysToSave = Object.keys(updatesMap);
    if (keysToSave.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid state updates provided' });
    }

    const { put, list, del } = await getBlobHelpers();
    let blobOk = false;
    let blobError = null;

    for (const k of keysToSave) {
      const entry = updatesMap[k];
      saveStateToDisk(k, entry);

      if (put && token) {
        try {
          if (del && list) {
            try {
              const { blobs: oldBlobs } = await list({ prefix: `app-state/${k}-`, token });
              if (oldBlobs && oldBlobs.length > 0) {
                await del(oldBlobs.map(b => b.url), { token }).catch(() => {});
              }
            } catch (delErr) {}
          }
          await put(`app-state/${k}-${entry.updatedAt}.json`, JSON.stringify(entry), {
            access: 'public',
            contentType: 'application/json',
            addRandomSuffix: true,
            cacheControlMaxAge: 0,
            token
          });
          blobOk = true;
        } catch (err) {
          blobError = err.message;
          console.error(`[AppState] Vercel Blob save error for ${k}:`, err.message);
        }
      }
    }

    return res.status(200).json({
      ok: true,
      cloudConfigured: Boolean(token),
      isVercel,
      storage: blobOk ? 'vercel-blob' : 'local-disk',
      savedKeys: keysToSave,
      blobError
    });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
