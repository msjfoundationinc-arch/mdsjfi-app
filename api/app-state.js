const fs = require('fs');
const path = require('path');
const os = require('os');

const REDIS_STATE_KEY = 'mdsjfi:app-state';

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

function getUpstashConfig() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim().replace(/\/+$/, '');
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  return { url, token, configured: Boolean(url && token) };
}

async function upstashCommand(url, token, args) {
  const resp = await fetch(url, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });

  const payload = await resp.json().catch(() => null);
  if (!resp.ok || (payload && payload.error)) {
    const errMsg = (payload && payload.error) || `Upstash HTTP ${resp.status}`;
    throw new Error(errMsg);
  }
  return payload ? payload.result : null;
}

async function readRedisCollections(url, token) {
  const raw = await upstashCommand(url, token, ['GET', REDIS_STATE_KEY]);
  if (!raw) return {};
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const source = (parsed && parsed.collections && typeof parsed.collections === 'object')
    ? parsed.collections
    : (parsed && typeof parsed === 'object' ? parsed : {});
  const out = {};
  for (const [k, entry] of Object.entries(source)) {
    if (ALLOWED_KEYS.has(k) && entry && typeof entry === 'object' && 'data' in entry) {
      out[k] = entry;
      memoryStateStore.set(k, entry);
    }
  }
  return out;
}

async function writeRedisCollections(url, token, collectionsObj) {
  const serialized = JSON.stringify({
    collections: collectionsObj,
    updatedAt: Date.now()
  });
  await upstashCommand(url, token, ['SET', REDIS_STATE_KEY, serialized]);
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
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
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

  const upstash = getUpstashConfig();
  const isVercel = Boolean(process.env.VERCEL);

  if (req.method === 'GET') {
    const reqKey = req.query.key ? String(req.query.key).trim() : '';
    if (reqKey && !ALLOWED_KEYS.has(reqKey)) {
      return res.status(400).json({ ok: false, error: 'Invalid state key' });
    }

    let collections = {};
    let redisError = null;
    let readFromRedis = false;

    if (upstash.configured) {
      try {
        collections = await readRedisCollections(upstash.url, upstash.token);
        readFromRedis = true;
      } catch (err) {
        redisError = err.message;
        console.warn('[AppState] Upstash Redis GET warning:', err.message);
      }
    }

    // Merge local disk/memory fallback in non-Vercel local mode or as backup when Redis is configured
    if (!isVercel || upstash.configured) {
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
    }

    const filteredCollections = reqKey ? undefined : collections;

    return res.status(200).json({
      ok: true,
      cloudConfigured: upstash.configured,
      isVercel,
      storage: upstash.configured ? (readFromRedis ? 'upstash-redis' : 'upstash-redis-error') : (isVercel ? 'ephemeral-unconfigured' : 'local-disk'),
      redisError,
      blobError: redisError,
      collections: filteredCollections,
      key: reqKey || undefined,
      entry: reqKey ? (collections[reqKey] || null) : undefined
    });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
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
            deletedIds: (v.deletedIds && typeof v.deletedIds === 'object') ? v.deletedIds : undefined,
            updatedAt: Number(v.updatedAt) || Date.now(),
            updatedBy: v.updatedBy || body.updatedBy || 'system'
          };
        }
      }
    } else if (body.key && ALLOWED_KEYS.has(String(body.key).trim()) && 'data' in body) {
      const k = String(body.key).trim();
      updatesMap[k] = {
        data: body.data,
        deletedIds: (body.deletedIds && typeof body.deletedIds === 'object') ? body.deletedIds : undefined,
        updatedAt: Number(body.updatedAt) || Date.now(),
        updatedBy: body.updatedBy || 'system'
      };
    } else {
      return res.status(400).json({ ok: false, error: 'Missing valid key and data' });
    }

    if (isVercel && !upstash.configured) {
      return res.status(200).json({
        ok: true,
        cloudConfigured: false,
        persistedToCloud: false,
        isVercel: true,
        storage: 'ephemeral-unconfigured',
        redisError: 'UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are not configured in Vercel Environment Variables.',
        blobError: 'UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are not configured in Vercel Environment Variables.',
        savedKeys: []
      });
    }

    const results = {};
    let redisError = null;
    let savedToRedis = false;

    for (const [k, entry] of Object.entries(updatesMap)) {
      if (!isVercel) {
        saveStateToDisk(k, entry);
      }
      results[k] = { updatedAt: entry.updatedAt };
    }

    if (upstash.configured) {
      try {
        const currentCollections = await readRedisCollections(upstash.url, upstash.token).catch(() => ({}));
        for (const [k, entry] of Object.entries(updatesMap)) {
          const prev = currentCollections[k];
          if (!prev || Number(entry.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
            currentCollections[k] = entry;
          }
          memoryStateStore.set(k, currentCollections[k]);
        }
        await writeRedisCollections(upstash.url, upstash.token, currentCollections);
        savedToRedis = true;
      } catch (err) {
        redisError = err.message;
        console.error('[AppState] Upstash Redis SET error:', err.message);
      }
    }

    return res.status(200).json({
      ok: true,
      cloudConfigured: upstash.configured,
      persistedToCloud: Boolean(upstash.configured && savedToRedis),
      isVercel,
      storage: savedToRedis ? 'upstash-redis' : (upstash.configured ? 'upstash-redis-error' : 'local-disk'),
      redisError,
      blobError: redisError,
      savedKeys: Object.keys(updatesMap),
      results
    });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
