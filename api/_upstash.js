'use strict';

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
  if (!res.send) {
    res.send = function(data) {
      return this.end(data);
    };
  }
  if (!res.redirect) {
    res.redirect = function(status, targetUrl) {
      if (typeof status === 'string') { targetUrl = status; status = 302; }
      this.writeHead(status || 302, { Location: targetUrl });
      this.end();
      return this;
    };
  }
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  try {
    let rawBody = '';
    await new Promise((resolve) => {
      req.on('data', chunk => { rawBody += chunk; });
      req.on('end', resolve);
    });
    return JSON.parse(rawBody || '{}');
  } catch (e) {
    return {};
  }
}

module.exports = {
  getUpstashConfig,
  upstashCommand,
  setNoCacheHeaders,
  wrapResponse,
  parseJsonBody
};
