'use strict';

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
const { getCallerFromRequest, isAdminCaller } = require('./_auth');

const REDIS_PRESENCE_KEY = 'mdsjfi:online-users';
const ONLINE_TTL_MS = 5 * 60 * 1000; // 5 minutes of inactivity marks user offline

const memoryPresence = new Map();

function getPresenceDiskPath() {
  if (!process.env.VERCEL) {
    return path.resolve(__dirname, '..', 'data', 'presence.json');
  }
  return path.join(os.tmpdir(), 'mdsj_presence.json');
}

function readDiskPresence() {
  try {
    const p = getPresenceDiskPath();
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8') || '{}');
      if (parsed && typeof parsed === 'object') {
        Object.entries(parsed).forEach(([k, v]) => {
          if (v && typeof v === 'object') memoryPresence.set(k, v);
        });
      }
    }
  } catch (e) {}
}

function writeDiskPresence(mapObj) {
  try {
    const p = getPresenceDiskPath();
    const dir = path.dirname(p);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(p, JSON.stringify(mapObj, null, 2), 'utf8');
  } catch (e) {}
}

function pruneExpired(mapObj, now) {
  const out = {};
  for (const [k, entry] of Object.entries(mapObj || {})) {
    if (!entry || typeof entry !== 'object') continue;
    const last = Number(entry.lastActiveAt || 0);
    if (last > 0 && now - last <= ONLINE_TTL_MS) {
      out[k] = entry;
    }
  }
  return out;
}

async function loadPresenceMap(cfg) {
  if (cfg.configured) {
    try {
      const raw = await upstashCommand(cfg.url, cfg.token, ['GET', REDIS_PRESENCE_KEY]);
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === 'object') return parsed;
      }
      return {};
    } catch (e) {
      console.warn('[presence] Redis read fallback:', e.message);
    }
  }
  readDiskPresence();
  return Object.fromEntries(memoryPresence.entries());
}

async function savePresenceMap(cfg, mapObj) {
  memoryPresence.clear();
  Object.entries(mapObj).forEach(([k, v]) => memoryPresence.set(k, v));
  writeDiskPresence(mapObj);
  if (cfg.configured) {
    try {
      await upstashCommand(cfg.url, cfg.token, ['SET', REDIS_PRESENCE_KEY, JSON.stringify(mapObj)]);
      return { storage: 'upstash-redis' };
    } catch (e) {
      console.warn('[presence] Redis write fallback:', e.message);
      return { storage: 'memory-fallback', error: e.message };
    }
  }
  return { storage: 'local-disk' };
}

module.exports = async function handler(req, res) {
  wrapResponse(res);
  setNoCacheHeaders(res);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-mdsj-user-id, x-mdsj-username, x-mdsj-role, x-mdsj-display-name, x-mdsj-email');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const cfg = getUpstashConfig();
  const now = Date.now();

  if (req.method === 'GET') {
    const caller = getCallerFromRequest(req, null);
    if (!caller.authenticated) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }
    if (!isAdminCaller(caller)) {
      return res.status(403).json({ ok: false, error: 'Forbidden: Only admin accounts can view online users.' });
    }

    const rawMap = await loadPresenceMap(cfg);
    const activeMap = pruneExpired(rawMap, now);
    if (Object.keys(activeMap).length !== Object.keys(rawMap).length) {
      await savePresenceMap(cfg, activeMap);
    }

    const users = Object.values(activeMap).sort((a, b) => Number(b.lastActiveAt || 0) - Number(a.lastActiveAt || 0));
    return res.status(200).json({
      ok: true,
      users,
      onlineCount: users.length,
      ttlMs: ONLINE_TTL_MS,
      serverTime: now
    });
  }

  if (req.method === 'POST') {
    const body = await parseJsonBody(req);
    const caller = getCallerFromRequest(req, body);
    const u = (body && body.user && typeof body.user === 'object') ? body.user : {};
    const action = String((body && body.action) || 'heartbeat').toLowerCase();

    const userKey = String(u.username || u.id || caller.username || caller.userId || '').trim().toLowerCase();
    if (!userKey) {
      return res.status(401).json({ ok: false, error: 'Authenticated user required.' });
    }

    const rawMap = await loadPresenceMap(cfg);
    const activeMap = pruneExpired(rawMap, now);

    if (action === 'logout') {
      delete activeMap[userKey];
      await savePresenceMap(cfg, activeMap);
      return res.status(200).json({ ok: true, status: 'offline', userKey });
    }

    const existing = activeMap[userKey] || {};
    activeMap[userKey] = {
      userId: String(u.id || caller.userId || userKey).trim(),
      username: String(u.username || caller.username || userKey).trim(),
      displayName: String(u.displayName || caller.displayName || u.username || userKey).trim(),
      email: String(u.email || caller.email || '').trim(),
      role: String(u.role || caller.role || 'User').trim(),
      department: String(u.department || '').trim(),
      loginAt: Number(existing.loginAt || body.loginAt || now),
      lastActiveAt: now
    };

    const saveMeta = await savePresenceMap(cfg, activeMap);
    return res.status(200).json({
      ok: true,
      status: 'online',
      userKey,
      serverTime: now,
      storage: saveMeta.storage
    });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
