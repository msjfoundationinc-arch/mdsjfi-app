const fs = require('fs');
const path = require('path');
const os = require('os');
const {
  getUpstashConfig,
  upstashCommand,
  setNoCacheHeaders,
  wrapResponse,
  parseJsonBody
} = require('./_upstash');

const MAX_PHOTO_BYTES = 750 * 1024; // ~750 KB cap to stay safely under Upstash 1MB REST limit
const memoryPhotoStore = new Map();

function getStoragePaths() {
  const list = [];
  if (!process.env.VERCEL) {
    try { list.push(path.resolve(__dirname, '..', 'data', 'student-photos.json')); } catch (e) {}
    try { list.push(path.resolve(process.cwd(), 'data', 'student-photos.json')); } catch (e) {}
  }
  try { list.push(path.join(os.tmpdir(), 'mdsj_student_photos.json')); } catch (e) {}
  return Array.from(new Set(list));
}

function loadPhotosFromDisk() {
  const paths = getStoragePaths();
  for (const p of paths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        const parsed = JSON.parse(raw || '{}');
        if (parsed && typeof parsed === 'object') {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'string' && v.length > 10) {
              memoryPhotoStore.set(k, v);
              memoryPhotoStore.set(k.toLowerCase(), v);
            }
          }
        }
      }
    } catch (e) {}
  }
}

loadPhotosFromDisk();

function savePhotosToDisk(keys, dataUrl) {
  loadPhotosFromDisk();
  for (const k of keys) {
    if (!k) continue;
    if (dataUrl) {
      memoryPhotoStore.set(k, dataUrl);
      memoryPhotoStore.set(k.toLowerCase(), dataUrl);
    } else {
      memoryPhotoStore.delete(k);
      memoryPhotoStore.delete(k.toLowerCase());
    }
  }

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

      for (const k of keys) {
        if (!k) continue;
        if (dataUrl) currentDisk[k] = dataUrl;
        else delete currentDisk[k];
      }
      if (!dataUrl) {
        for (const diskKey of Object.keys(currentDisk)) {
          const cleanDiskKey = diskKey.replace(/^STU-/i, '').toLowerCase();
          for (const k of keys) {
            const cleanK = String(k).trim().replace(/^STU-/i, '').toLowerCase();
            if (cleanDiskKey === cleanK) delete currentDisk[diskKey];
          }
        }
      }
      fs.writeFileSync(p, JSON.stringify(currentDisk), 'utf8');
    } catch (e) {}
  }
}

function normalizeKey(id) {
  return String(id || '').trim().toUpperCase().replace(/^STU-/, '');
}

function getLookupKeys(id, lrn, studentNumber) {
  const set = new Set();
  const add = (v) => {
    if (!v) return;
    const s = String(v).trim();
    if (!s) return;
    set.add(s);
    set.add(s.toLowerCase());
    set.add(s.toUpperCase());
    const stripped = s.replace(/^STU-/i, '');
    set.add(stripped);
    set.add(stripped.toLowerCase());
    set.add(stripped.toUpperCase());
    set.add('STU-' + stripped);
    set.add('stu-' + stripped.toLowerCase());
  };
  add(id);
  add(lrn);
  add(studentNumber);
  return Array.from(set);
}

function redisPhotoKey(cleanKey) {
  return `mdsjfi:photo:${normalizeKey(cleanKey)}`;
}

module.exports = async function handler(req, res) {
  wrapResponse(res);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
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

  // 1. SERVE PHOTO
  if (req.method === 'GET') {
    const rawId = req.query.id || req.query.studentId || req.query.student || req.query.lrn;
    const key = normalizeKey(rawId);
    if (!key) return res.status(400).json({ ok: false, error: 'Missing id' });

    const lookupKeys = getLookupKeys(rawId, req.query.lrn, req.query.studentNumber);

    try {
      // Tier 1: Upstash Redis when configured
      if (upstash.configured) {
        const candidateKeys = Array.from(new Set([redisPhotoKey(key), ...lookupKeys.map(redisPhotoKey)]));
        for (const rk of candidateKeys) {
          const rawVal = await upstashCommand(upstash.url, upstash.token, ['GET', rk]).catch(() => null);
          if (rawVal) {
            const parsed = typeof rawVal === 'string' ? JSON.parse(rawVal) : rawVal;
            const dataUrl = parsed && (parsed.dataUrl || parsed.photo);
            if (dataUrl && typeof dataUrl === 'string' && dataUrl.length > 10) {
              if (req.query.img === '1' || req.query.raw === '1') {
                if (dataUrl.startsWith('http://') || dataUrl.startsWith('https://')) {
                  return res.redirect(302, dataUrl);
                }
                const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
                const contentType = match ? match[1] : (parsed.contentType || 'image/jpeg');
                const base64Data = match ? match[2] : dataUrl.replace(/^data:[^;]+;base64,/, '');
                res.setHeader('Content-Type', contentType);
                return res.send(Buffer.from(base64Data, 'base64'));
              }

              const updatedAt = Number(parsed.updatedAt) || Date.now();
              return res.status(200).json({
                ok: true,
                success: true,
                cloudConfigured: true,
                storage: 'upstash-redis',
                id: key,
                photo: dataUrl,
                url: `/api/student-photo?id=${encodeURIComponent(rawId)}&img=1&v=${updatedAt}`,
                isRedis: true,
                uploadedAt: new Date(updatedAt).toISOString()
              });
            }
          }
        }
      }

      // Tier 2: Disk/Memory fallback (for local non-Vercel dev or pre-migration disk entries)
      if (!isVercel) {
        loadPhotosFromDisk();
        for (const testKey of lookupKeys) {
          const storedPhoto = memoryPhotoStore.get(testKey) || memoryPhotoStore.get(testKey.toLowerCase());
          if (storedPhoto) {
            if (req.query.img === '1' || req.query.raw === '1') {
              if (storedPhoto.startsWith('http://') || storedPhoto.startsWith('https://')) {
                return res.redirect(302, storedPhoto);
              }
              const match = storedPhoto.match(/^data:(image\/\w+);base64,(.+)$/);
              const contentType = match ? match[1] : 'image/jpeg';
              const base64Data = match ? match[2] : storedPhoto.replace(/^data:[^;]+;base64,/, '');
              res.setHeader('Content-Type', contentType);
              return res.send(Buffer.from(base64Data, 'base64'));
            }
            return res.status(200).json({
              ok: true,
              success: true,
              cloudConfigured: upstash.configured,
              storage: 'local-disk',
              id: key,
              photo: storedPhoto,
              url: `/api/student-photo?id=${encodeURIComponent(rawId)}&img=1&v=${Date.now()}`
            });
          }
        }
      }

      return res.status(404).json({ ok: false, error: 'Photo not found', cloudConfigured: upstash.configured });
    } catch (err) {
      console.error('[StudentPhoto] GET error:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  // 2. UPLOAD PHOTO
  if (req.method === 'POST') {
    req.body = await parseJsonBody(req);
    const { id, photo, dataUrl, lrn, studentNumber } = req.body || {};
    const rawId = id || lrn || studentNumber;
    const key = normalizeKey(rawId);
    const rawData = photo || dataUrl;

    if (!key || !rawData || typeof rawData !== 'string') {
      return res.status(400).json({ ok: false, error: 'Missing id or photo data' });
    }

    const byteSize = Buffer.byteLength(rawData, 'utf8');
    if (byteSize > MAX_PHOTO_BYTES) {
      return res.status(413).json({
        ok: false,
        error: `Photo is too large for cloud sync (${Math.round(byteSize / 1024)} KB, max ${Math.round(MAX_PHOTO_BYTES / 1024)} KB). Please use a smaller or compressed image.`
      });
    }

    const lookupKeys = getLookupKeys(rawId, lrn, studentNumber);
    const nowTs = Date.now();
    const match = rawData.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
    const contentType = match ? match[1] : 'image/jpeg';
    const record = {
      dataUrl: rawData,
      contentType,
      updatedAt: nowTs,
      byteSize
    };

    if (!isVercel) {
      savePhotosToDisk(lookupKeys, rawData);
    }

    if (upstash.configured) {
      try {
        const primaryRedisKey = redisPhotoKey(key);
        await upstashCommand(upstash.url, upstash.token, ['SET', primaryRedisKey, JSON.stringify(record)]);
        if (lrn && normalizeKey(lrn) && normalizeKey(lrn) !== key) {
          await upstashCommand(upstash.url, upstash.token, ['SET', redisPhotoKey(lrn), JSON.stringify(record)]).catch(() => {});
        }
        const publicUrl = `/api/student-photo?id=${encodeURIComponent(rawId)}&img=1&v=${nowTs}`;
        return res.status(200).json({
          ok: true,
          success: true,
          key: primaryRedisKey,
          cloudConfigured: true,
          persistedToCloud: true,
          storage: 'upstash-redis',
          url: publicUrl,
          isRedis: true,
          uploadedAt: new Date(nowTs).toISOString()
        });
      } catch (err) {
        console.error('[StudentPhoto] Upstash Redis SET error:', err.message);
        return res.status(502).json({
          ok: false,
          cloudConfigured: true,
          persistedToCloud: false,
          error: `Cloud photo save failed: ${err.message}`
        });
      }
    }

    return res.status(200).json({
      ok: true,
      success: true,
      cloudConfigured: false,
      persistedToCloud: false,
      storage: isVercel ? 'ephemeral-unconfigured' : 'local-disk',
      url: `/api/student-photo?id=${encodeURIComponent(rawId)}&img=1&v=${nowTs}`
    });
  }

  // 3. DELETE PHOTO
  if (req.method === 'DELETE') {
    const rawId = req.query.id || req.query.studentId || req.query.student || req.query.lrn;
    const key = normalizeKey(rawId);
    if (!key) return res.status(400).json({ ok: false, error: 'Missing id' });

    const lookupKeys = getLookupKeys(rawId, req.query.lrn, req.query.studentNumber);

    if (upstash.configured) {
      const candidateKeys = Array.from(new Set([redisPhotoKey(key), ...lookupKeys.map(redisPhotoKey)]));
      try {
        await upstashCommand(upstash.url, upstash.token, ['DEL', ...candidateKeys]);
      } catch (err) {
        console.warn('[StudentPhoto] Upstash Redis DEL warning:', err.message);
      }
    }

    if (!isVercel) {
      savePhotosToDisk(lookupKeys, null);
    }

    return res.status(200).json({ ok: true, deleted: true, cloudConfigured: upstash.configured });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
