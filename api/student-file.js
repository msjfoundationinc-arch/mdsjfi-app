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

const MAX_FILE_BYTES = Math.floor(4.2 * 1024 * 1024); // < 4.2 MB Base64 (~3 MB raw PDF under Vercel 4.5 MB limit)
const CHUNK_CHAR_SIZE = 600 * 1024; // ~600 KB per Redis key to stay safely under Upstash 1 MB REST limit
const memoryFileStore = new Map();

function getStoragePaths() {
  const list = [];
  if (!process.env.VERCEL) {
    try { list.push(path.resolve(__dirname, '..', 'data', 'student-files.json')); } catch (e) {}
    try { list.push(path.resolve(process.cwd(), 'data', 'student-files.json')); } catch (e) {}
  }
  try { list.push(path.join(os.tmpdir(), 'mdsj_student_files.json')); } catch (e) {}
  return Array.from(new Set(list));
}

function matchesDocGroup(typeStr, targetType) {
  const t = normalizeDocType(typeStr);
  const g = normalizeDocType(targetType);
  if (t === g) return true;
  if ((g.includes('birth') || g.includes('psa')) && (t.includes('birth') || t.includes('psa'))) return true;
  if ((g.includes('tor') || g.includes('137') || g.includes('sf10') || g.includes('transcript')) && (t.includes('tor') || t.includes('137') || t.includes('sf10') || t.includes('transcript'))) return true;
  if ((g.includes('card') || g.includes('138') || g.includes('sf9') || g.includes('report')) && (t.includes('card') || t.includes('138') || t.includes('sf9') || t.includes('report'))) return true;
  if ((g.includes('annexd') || g.includes('annex_d')) && (t.includes('annexd') || t.includes('annex_d'))) return true;
  if ((g.includes('annexf') || g.includes('annex_f')) && (t.includes('annexf') || t.includes('annex_f'))) return true;
  if ((g.includes('signature') || g === 'sig') && (t.includes('signature') || t === 'sig')) return true;
  return false;
}

function loadFilesFromDisk() {
  const paths = getStoragePaths();
  for (const p of paths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        const parsed = JSON.parse(raw || '{}');
        if (parsed && typeof parsed === 'object') {
          for (const [k, docsObj] of Object.entries(parsed)) {
            if (docsObj && typeof docsObj === 'object') {
              memoryFileStore.set(k, docsObj);
              memoryFileStore.set(k.toLowerCase(), docsObj);
            }
          }
        }
      }
    } catch (e) {}
  }
}

loadFilesFromDisk();

function saveFileToDisk(keys, docType, docObj) {
  loadFilesFromDisk();
  for (const k of keys) {
    if (!k) continue;
    let studentDocs = memoryFileStore.get(k) || {};
    if (docObj) {
      studentDocs[docType] = docObj;
    } else {
      for (const prop of Object.keys(studentDocs)) {
        if (matchesDocGroup(prop, docType)) delete studentDocs[prop];
      }
    }
    memoryFileStore.set(k, studentDocs);
    memoryFileStore.set(k.toLowerCase(), studentDocs);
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
        const cleanK = String(k).trim().replace(/^STU-/i, '');
        let studentDisk = currentDisk[cleanK] || {};
        if (docObj) {
          studentDisk[docType] = docObj;
        } else {
          for (const prop of Object.keys(studentDisk)) {
            if (matchesDocGroup(prop, docType)) delete studentDisk[prop];
          }
        }
        currentDisk[cleanK] = studentDisk;
      }
      if (!docObj) {
        for (const [diskKey, diskVal] of Object.entries(currentDisk)) {
          const cleanDiskKey = diskKey.replace(/^STU-/i, '').toLowerCase();
          for (const k of keys) {
            const cleanK = String(k).trim().replace(/^STU-/i, '').toLowerCase();
            if (cleanDiskKey === cleanK && diskVal && typeof diskVal === 'object') {
              for (const prop of Object.keys(diskVal)) {
                if (matchesDocGroup(prop, docType)) delete diskVal[prop];
              }
            }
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

function normalizeDocType(type) {
  return String(type || '')
    .trim()
    .toLowerCase()
    .replace(/^view/, '')
    .replace(/[^a-z0-9_-]/g, '_');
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

function getDocTypeVariants(docType) {
  const variants = new Set([docType]);
  if (matchesDocGroup(docType, 'birthcert')) ['birthcert', 'birthcertificate', 'psa', 'birth_cert'].forEach(t => variants.add(t));
  if (matchesDocGroup(docType, 'tor')) ['tor', 'transcript', 'form137'].forEach(t => variants.add(t));
  if (matchesDocGroup(docType, 'card')) ['card', 'reportcard', 'form138'].forEach(t => variants.add(t));
  if (matchesDocGroup(docType, 'escannexd')) ['escannexd', 'annexd', 'esc_annex_d'].forEach(t => variants.add(t));
  if (matchesDocGroup(docType, 'escannexf')) ['escannexf', 'annexf', 'esc_annex_f'].forEach(t => variants.add(t));
  if (matchesDocGroup(docType, 'signature')) ['signature', 'sig'].forEach(t => variants.add(t));
  return Array.from(variants);
}

function redisIndexKey(cleanKey) {
  return `mdsjfi:files-index:${normalizeKey(cleanKey)}`;
}

function redisFileKey(cleanKey, docType) {
  return `mdsjfi:file:${normalizeKey(cleanKey)}:${normalizeDocType(docType)}`;
}

function populateAliasedFilesMap(files, cleanName, fileUrl) {
  if (!cleanName || !fileUrl) return;
  if (!files[cleanName]) files[cleanName] = fileUrl;
  if (matchesDocGroup(cleanName, 'birthcert') && !files['birthcert']) files['birthcert'] = fileUrl;
  if (matchesDocGroup(cleanName, 'tor') && !files['tor']) files['tor'] = fileUrl;
  if (matchesDocGroup(cleanName, 'card') && !files['card']) files['card'] = fileUrl;
  if (matchesDocGroup(cleanName, 'escannexd') && !files['escannexd']) files['escannexd'] = fileUrl;
  if (matchesDocGroup(cleanName, 'escannexf') && !files['escannexf']) files['escannexf'] = fileUrl;
  if (matchesDocGroup(cleanName, 'signature') && !files['signature']) files['signature'] = fileUrl;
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

  // 1. SERVE OR LIST FILES
  if (req.method === 'GET') {
    const rawId = req.query.id || req.query.studentId || req.query.student || req.query.lrn;
    const key = normalizeKey(rawId);
    if (!key) return res.status(400).json({ ok: false, error: 'Missing id' });

    const lookupKeys = getLookupKeys(rawId, req.query.lrn, req.query.studentNumber);

    try {
      // A. SERVE SPECIFIC FILE BINARY INLINE
      if (req.query.type && req.query.raw === '1') {
        const docType = normalizeDocType(req.query.type);
        const typeVariants = getDocTypeVariants(docType);

        if (upstash.configured) {
          const candidateKeys = Array.from(new Set([key, ...lookupKeys.map(normalizeKey)])).filter(Boolean);
          for (const ck of candidateKeys) {
            for (const tv of typeVariants) {
              const rawVal = await upstashCommand(upstash.url, upstash.token, ['GET', redisFileKey(ck, tv)]).catch(() => null);
              if (rawVal) {
                const parsed = typeof rawVal === 'string' ? JSON.parse(rawVal) : rawVal;
                let rawData = parsed && (parsed.data || parsed.dataUrl);
                if (!rawData && parsed && Number(parsed.chunks) > 0) {
                  const parts = [];
                  for (let ci = 0; ci < Number(parsed.chunks); ci++) {
                    const chunkPart = await upstashCommand(upstash.url, upstash.token, ['GET', `${redisFileKey(ck, tv)}:chunk:${ci}`]).catch(() => null);
                    if (typeof chunkPart !== 'string') { parts.length = 0; break; }
                    parts.push(chunkPart);
                  }
                  if (parts.length === Number(parsed.chunks)) rawData = parts.join('');
                }
                if (rawData && typeof rawData === 'string') {
                  if (rawData.startsWith('http://') || rawData.startsWith('https://')) {
                    return res.redirect(302, rawData);
                  }
                  const match = rawData.match(/^data:([^;]+);base64,(.+)$/);
                  const isSig = matchesDocGroup(docType, 'signature');
                  const contentType = match ? match[1] : (parsed.contentType || (isSig ? 'image/png' : 'application/pdf'));
                  const base64Data = match ? match[2] : rawData.replace(/^data:[^;]+;base64,/, '');
                  const fileExt = contentType.includes('png') ? 'png' : (contentType.includes('jpeg') || contentType.includes('jpg') ? 'jpg' : (isSig ? 'png' : 'pdf'));
                  res.setHeader('Content-Type', contentType);
                  res.setHeader('Content-Disposition', `inline; filename="${docType}.${fileExt}"`);
                  setNoCacheHeaders(res);
                  return res.send(Buffer.from(base64Data, 'base64'));
                }
              }
            }
          }
        }

        if (!isVercel) {
          loadFilesFromDisk();
          for (const testKey of lookupKeys) {
            const studentDocs = memoryFileStore.get(testKey) || memoryFileStore.get(testKey.toLowerCase());
            if (studentDocs && typeof studentDocs === 'object') {
              let docObj = studentDocs[docType];
              if (!docObj) {
                for (const [prop, val] of Object.entries(studentDocs)) {
                  if (matchesDocGroup(prop, docType)) { docObj = val; break; }
                }
              }
              if (docObj) {
                const rawData = typeof docObj === 'string' ? docObj : (docObj.data || docObj.url);
                if (rawData) {
                  if (rawData.startsWith('http://') || rawData.startsWith('https://')) {
                    return res.redirect(302, rawData);
                  }
                  const match = rawData.match(/^data:([^;]+);base64,(.+)$/);
                  const isSig = matchesDocGroup(docType, 'signature');
                  const contentType = match ? match[1] : (isSig ? 'image/png' : 'application/pdf');
                  const base64Data = match ? match[2] : rawData.replace(/^data:[^;]+;base64,/, '');
                  const fileExt = contentType.includes('png') ? 'png' : (contentType.includes('jpeg') || contentType.includes('jpg') ? 'jpg' : (isSig ? 'png' : 'pdf'));
                  res.setHeader('Content-Type', contentType);
                  res.setHeader('Content-Disposition', `inline; filename="${docType}.${fileExt}"`);
                  setNoCacheHeaders(res);
                  return res.send(Buffer.from(base64Data, 'base64'));
                }
              }
            }
          }
        }

        return res.status(404).json({ ok: false, error: 'Document not found' });
      }

      // B. LIST ALL FILES FOR STUDENT
      const files = {};
      if (upstash.configured) {
        const candidateKeys = Array.from(new Set([key, ...lookupKeys.map(normalizeKey)])).filter(Boolean);
        for (const ck of candidateKeys) {
          const rawIdx = await upstashCommand(upstash.url, upstash.token, ['GET', redisIndexKey(ck)]).catch(() => null);
          if (rawIdx) {
            const idxMap = typeof rawIdx === 'string' ? JSON.parse(rawIdx) : rawIdx;
            if (idxMap && typeof idxMap === 'object') {
              for (const [docName, meta] of Object.entries(idxMap)) {
                const cleanName = normalizeDocType(docName);
                const ver = (meta && meta.updatedAt) ? meta.updatedAt : Date.now();
                const fileUrl = `/api/student-file?id=${encodeURIComponent(rawId)}&type=${encodeURIComponent(cleanName)}&raw=1&v=${ver}`;
                populateAliasedFilesMap(files, cleanName, fileUrl);
              }
            }
          }
        }
      }

      if (!isVercel) {
        loadFilesFromDisk();
        for (const testKey of lookupKeys) {
          const studentDocs = memoryFileStore.get(testKey) || memoryFileStore.get(testKey.toLowerCase());
          if (studentDocs && typeof studentDocs === 'object') {
            for (const [docName, docVal] of Object.entries(studentDocs)) {
              const cleanName = normalizeDocType(docName);
              const fileUrl = `/api/student-file?id=${encodeURIComponent(rawId)}&type=${encodeURIComponent(cleanName)}&raw=1&v=${Date.now()}`;
              if (docVal) populateAliasedFilesMap(files, cleanName, fileUrl);
            }
          }
        }
      }

      return res.status(200).json({
        ok: true,
        id: key,
        cloudConfigured: upstash.configured,
        storage: upstash.configured ? 'upstash-redis' : (isVercel ? 'ephemeral-unconfigured' : 'local-disk'),
        files,
        docs: files
      });
    } catch (err) {
      console.error('[StudentFile] GET error:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  // 2. UPLOAD PDF / FILE / SIGNATURE
  if (req.method === 'POST') {
    req.body = await parseJsonBody(req);
    const { id, type, docType: altType, file, dataUrl, doc, lrn, studentNumber } = req.body || {};
    const rawId = id || lrn || studentNumber;
    const key = normalizeKey(rawId);
    const docType = normalizeDocType(type || altType);
    const rawData = file || dataUrl || (doc && doc.data);

    if (!key || !docType || !rawData || typeof rawData !== 'string') {
      return res.status(400).json({ ok: false, error: 'Missing id, type, or file data' });
    }

    const byteSize = Buffer.byteLength(rawData, 'utf8');
    if (byteSize > MAX_FILE_BYTES) {
      return res.status(413).json({
        ok: false,
        error: `Document '${docType}' is too large for cloud sync (${Math.round(byteSize / 1024)} KB, max ${Math.round(MAX_FILE_BYTES / 1024)} KB). Please compress the file before uploading.`
      });
    }

    const nowTs = Date.now();
    const isSig = matchesDocGroup(docType, 'signature');
    const match = rawData.match(/^data:([^;]+);base64,/);
    const contentType = match ? match[1] : ((doc && doc.type) || (isSig ? 'image/png' : 'application/pdf'));
    const fileName = (doc && doc.name) || `${docType}.${contentType.includes('png') ? 'png' : 'pdf'}`;

    const lookupKeys = getLookupKeys(rawId, lrn, studentNumber);
    if (!isVercel) {
      saveFileToDisk(lookupKeys, docType, doc || { name: fileName, type: contentType, data: rawData, dateUploaded: new Date(nowTs).toISOString() });
    }

    if (upstash.configured) {
      try {
        const primaryKey = redisFileKey(key, docType);
        if (rawData.length > CHUNK_CHAR_SIZE) {
          const totalChunks = Math.ceil(rawData.length / CHUNK_CHAR_SIZE);
          for (let ci = 0; ci < totalChunks; ci++) {
            const slice = rawData.slice(ci * CHUNK_CHAR_SIZE, (ci + 1) * CHUNK_CHAR_SIZE);
            await upstashCommand(upstash.url, upstash.token, ['SET', `${primaryKey}:chunk:${ci}`, slice]);
          }
          await upstashCommand(upstash.url, upstash.token, ['SET', primaryKey, JSON.stringify({
            chunks: totalChunks,
            name: fileName,
            contentType,
            updatedAt: nowTs,
            byteSize
          })]);
        } else {
          const record = {
            data: rawData,
            name: fileName,
            contentType,
            updatedAt: nowTs,
            byteSize
          };
          await upstashCommand(upstash.url, upstash.token, ['SET', primaryKey, JSON.stringify(record)]);
        }

        // Update per-student index
        const idxKey = redisIndexKey(key);
        const existingRaw = await upstashCommand(upstash.url, upstash.token, ['GET', idxKey]).catch(() => null);
        const idxMap = existingRaw ? (typeof existingRaw === 'string' ? JSON.parse(existingRaw) : existingRaw) : {};
        idxMap[docType] = { name: fileName, contentType, updatedAt: nowTs, byteSize };
        await upstashCommand(upstash.url, upstash.token, ['SET', idxKey, JSON.stringify(idxMap)]);

        const publicUrl = `/api/student-file?id=${encodeURIComponent(rawId)}&type=${encodeURIComponent(docType)}&raw=1&v=${nowTs}`;
        return res.status(200).json({
          ok: true,
          success: true,
          key: primaryKey,
          cloudConfigured: true,
          persistedToCloud: true,
          storage: 'upstash-redis',
          url: publicUrl,
          isRedis: true
        });
      } catch (err) {
        console.error('[StudentFile] Upstash Redis SET error:', err.message);
        return res.status(502).json({
          ok: false,
          cloudConfigured: true,
          persistedToCloud: false,
          error: `Cloud file save failed: ${err.message}`
        });
      }
    }

    return res.status(200).json({
      ok: true,
      success: true,
      cloudConfigured: false,
      persistedToCloud: false,
      storage: isVercel ? 'ephemeral-unconfigured' : 'local-disk',
      url: `/api/student-file?id=${encodeURIComponent(rawId)}&type=${encodeURIComponent(docType)}&raw=1&v=${nowTs}`
    });
  }

  // 3. DELETE FILE
  if (req.method === 'DELETE') {
    const rawId = req.query.id || req.query.studentId || req.query.student || req.query.lrn;
    const rawType = req.query.type || req.query.docType;
    const key = normalizeKey(rawId);
    const docType = normalizeDocType(rawType);
    if (!key || !docType) return res.status(400).json({ ok: false, error: 'Missing id or type' });

    const lookupKeys = getLookupKeys(rawId, req.query.lrn, req.query.studentNumber);
    const typeVariants = getDocTypeVariants(docType);

    if (upstash.configured) {
      const candidateKeys = Array.from(new Set([key, ...lookupKeys.map(normalizeKey)])).filter(Boolean);
      const delRedisKeys = [];
      for (const ck of candidateKeys) {
        for (const tv of typeVariants) {
          const fk = redisFileKey(ck, tv);
          delRedisKeys.push(fk);
          for (let ci = 0; ci < 10; ci++) delRedisKeys.push(`${fk}:chunk:${ci}`);
        }
        try {
          const idxKey = redisIndexKey(ck);
          const rawIdx = await upstashCommand(upstash.url, upstash.token, ['GET', idxKey]).catch(() => null);
          if (rawIdx) {
            const idxMap = typeof rawIdx === 'string' ? JSON.parse(rawIdx) : rawIdx;
            let changed = false;
            for (const prop of Object.keys(idxMap)) {
              if (matchesDocGroup(prop, docType)) {
                delete idxMap[prop];
                changed = true;
              }
            }
            if (changed) await upstashCommand(upstash.url, upstash.token, ['SET', idxKey, JSON.stringify(idxMap)]);
          }
        } catch (e) {}
      }
      if (delRedisKeys.length > 0) {
        await upstashCommand(upstash.url, upstash.token, ['DEL', ...delRedisKeys]).catch(() => {});
      }
    }

    if (!isVercel) {
      saveFileToDisk(lookupKeys, docType, null);
    }

    return res.status(200).json({ ok: true, deleted: true, cloudConfigured: upstash.configured });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
