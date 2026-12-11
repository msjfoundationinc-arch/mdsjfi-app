'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const nodemailer = require('nodemailer');
const {
  getUpstashConfig,
  upstashCommand,
  setNoCacheHeaders,
  wrapResponse,
  parseJsonBody
} = require('./_upstash');
const { getCallerFromRequest, isAdminCaller, matchesCallerIdentity } = require('./_auth');

const REDIS_NOTIFICATIONS_KEY = 'mdsjfi:notifications';
const MAX_NOTIFICATIONS = 500;
const APP_PUBLIC_URL = 'https://www.mdsjfi.vercel.app';

let memoryNotifications = [];

function getNotificationsDiskPath() {
  if (!process.env.VERCEL) {
    return path.resolve(__dirname, '..', 'data', 'notifications.json');
  }
  return path.join(os.tmpdir(), 'mdsj_notifications.json');
}

function readDiskNotifications() {
  try {
    const p = getNotificationsDiskPath();
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8') || '[]');
      if (Array.isArray(parsed)) {
        memoryNotifications = parsed;
      }
    }
  } catch (e) {}
}

function writeDiskNotifications(list) {
  try {
    const p = getNotificationsDiskPath();
    const dir = path.dirname(p);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(p, JSON.stringify(list, null, 2), 'utf8');
  } catch (e) {}
}

async function loadNotifications(cfg) {
  if (cfg.configured) {
    try {
      const raw = await upstashCommand(cfg.url, cfg.token, ['GET', REDIS_NOTIFICATIONS_KEY]);
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch (e) {
      console.warn('[notifications] Redis read fallback:', e.message);
    }
  }
  readDiskNotifications();
  return Array.isArray(memoryNotifications) ? [...memoryNotifications] : [];
}

async function saveNotifications(cfg, list) {
  const trimmed = (Array.isArray(list) ? list : []).slice(0, MAX_NOTIFICATIONS);
  memoryNotifications = trimmed;
  writeDiskNotifications(trimmed);
  if (cfg.configured) {
    try {
      await upstashCommand(cfg.url, cfg.token, ['SET', REDIS_NOTIFICATIONS_KEY, JSON.stringify(trimmed)]);
      return { storage: 'upstash-redis' };
    } catch (e) {
      console.warn('[notifications] Redis write fallback:', e.message);
      return { storage: 'memory-fallback', error: e.message };
    }
  }
  return { storage: 'local-disk' };
}

function getMailConfig() {
  let user = process.env.SMTP_USER || process.env.GMAIL_USER;
  let pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  let from = process.env.EMAIL_FROM || '';
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);

  if (!user || !pass) {
    const possiblePaths = [
      path.resolve(process.cwd(), '.env.local'),
      path.resolve(__dirname, '../.env.local'),
      path.resolve(__dirname, '.env.local')
    ];
    for (const p of possiblePaths) {
      try {
        if (fs.existsSync(p)) {
          const content = fs.readFileSync(p, 'utf8');
          content.split('\n').forEach(line => {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#')) {
              const eqIdx = trimmed.indexOf('=');
              if (eqIdx !== -1) {
                const key = trimmed.slice(0, eqIdx).trim();
                const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
                if ((key === 'GMAIL_USER' || key === 'SMTP_USER') && !user) user = val;
                if ((key === 'GMAIL_APP_PASSWORD' || key === 'SMTP_PASS') && !pass) pass = val;
                if (key === 'EMAIL_FROM' && !from) from = val;
              }
            }
          });
        }
      } catch (e) {}
    }
  }

  user = user || 'msj.foundationinc@gmail.com';
  pass = (pass || 'jgiv dbar emux sttx').replace(/\s+/g, '');
  from = from || `"MDSJFI Notification" <${user}>`;
  return { host, port, user, pass, from };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSubjectPrefix(type) {
  const t = String(type || 'info').toLowerCase();
  if (t === 'urgent') return '[Urgent]';
  if (t === 'reminder') return '[Reminder]';
  return '[MDSJFI Notification]';
}

function buildNotificationEmail({ title, message, type, recipientName, senderName, sentAtStr }) {
  const normType = String(type || 'info').toLowerCase();
  const badgeMap = {
    urgent: { label: 'URGENT', bg: '#fee2e2', fg: '#b91c1c', header: '#991b1b' },
    reminder: { label: 'REMINDER', bg: '#fef3c7', fg: '#b45309', header: '#b45309' },
    info: { label: 'INFO', bg: '#dbeafe', fg: '#1d4ed8', header: '#0b2545' }
  };
  const badge = badgeMap[normType] || badgeMap.info;
  const safeTitle = escapeHtml(title);
  const safeMsg = escapeHtml(message).replace(/\n/g, '<br>');
  const safeRecipient = escapeHtml(recipientName || 'Team Member');
  const safeSender = escapeHtml(senderName || 'MDSJFI Administration');
  const safeSent = escapeHtml(sentAtStr);

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${safeTitle}</title></head>
<body style="margin:0; padding:0; background:#f1f5f9; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif; color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9; padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background:#ffffff; border-radius:12px; overflow:hidden; border:1px solid #e2e8f0; box-shadow:0 4px 16px rgba(15,23,42,0.08);">
          <tr>
            <td style="background:${badge.header}; padding:20px 24px; color:#ffffff;">
              <div style="font-size:11px; letter-spacing:1px; text-transform:uppercase; opacity:0.85; font-weight:700;">Montessori de San Jose Foundation Inc.</div>
              <div style="margin-top:6px; font-size:18px; font-weight:700;">${safeTitle}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <div style="margin-bottom:14px;">
                <span style="display:inline-block; padding:4px 10px; border-radius:999px; font-size:11px; font-weight:700; background:${badge.bg}; color:${badge.fg};">${badge.label}</span>
                <span style="font-size:12px; color:#64748b; margin-left:8px;">${safeSent}</span>
              </div>
              <p style="margin:0 0 10px 0; font-size:14px; color:#334155;">Hello <strong>${safeRecipient}</strong>,</p>
              <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:16px; font-size:14px; line-height:1.6; color:#0f172a; margin-bottom:20px;">
                ${safeMsg}
              </div>
              <div style="text-align:center; margin:22px 0 8px 0;">
                <a href="${APP_PUBLIC_URL}" style="display:inline-block; background:#0b2545; color:#ffffff; text-decoration:none; padding:11px 22px; border-radius:8px; font-size:13.5px; font-weight:600;">Open MDSJFI Portal</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc; padding:14px 24px; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b; text-align:center;">
              Sent by <strong>${safeSender}</strong> &bull; <a href="${APP_PUBLIC_URL}" style="color:#2563eb; text-decoration:none;">${APP_PUBLIC_URL}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `MONTESSORI DE SAN JOSE FOUNDATION INC.\n` +
    `${formatSubjectPrefix(normType)} ${title}\n` +
    `Date: ${sentAtStr}\n` +
    `From: ${senderName || 'MDSJFI Administration'}\n` +
    `To: ${recipientName || 'Team Member'}\n\n` +
    `${message}\n\n` +
    `Open Portal: ${APP_PUBLIC_URL}\n`;

  return {
    subject: `${formatSubjectPrefix(normType)} ${title}`,
    html,
    text
  };
}

function createTransporter(mailCfg) {
  return nodemailer.createTransport({
    host: mailCfg.host,
    port: mailCfg.port,
    secure: mailCfg.port === 465,
    auth: {
      user: mailCfg.user,
      pass: mailCfg.pass
    },
    tls: { rejectUnauthorized: false },
    connectionTimeout: 10000,
    greetingTimeout: 10000
  });
}

module.exports = async function handler(req, res) {
  wrapResponse(res);
  setNoCacheHeaders(res);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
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

    const all = await loadNotifications(cfg);
    const mine = all
      .filter(n => matchesCallerIdentity(caller, n.recipientId, n.recipientUsername))
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

    const unreadCount = mine.filter(n => !n.isRead).length;
    return res.status(200).json({
      ok: true,
      notifications: mine,
      unreadCount,
      serverTime: now
    });
  }

  if (req.method === 'DELETE') {
    const caller = getCallerFromRequest(req, null);
    if (!caller.authenticated) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }
    const all = await loadNotifications(cfg);
    const remaining = all.filter(n => !matchesCallerIdentity(caller, n.recipientId, n.recipientUsername));
    const deletedCount = all.length - remaining.length;
    if (deletedCount > 0) {
      await saveNotifications(cfg, remaining);
    }
    return res.status(200).json({
      ok: true,
      deletedCount,
      notifications: [],
      unreadCount: 0
    });
  }

  if (req.method === 'PATCH') {
    const body = await parseJsonBody(req);
    const caller = getCallerFromRequest(req, body);
    if (!caller.authenticated) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }

    const action = String((body && body.action) || 'mark_read').toLowerCase();
    if (action === 'delete_all') {
      req.method = 'DELETE';
      return handler(req, res);
    }
    const targetId = String((body && body.id) || '').trim();

    const all = await loadNotifications(cfg);
    let updatedCount = 0;

    const next = all.map(n => {
      if (!matchesCallerIdentity(caller, n.recipientId, n.recipientUsername)) return n;
      if (action === 'mark_all_read' || (targetId && String(n.id) === targetId)) {
        if (!n.isRead) {
          updatedCount++;
          return { ...n, isRead: true, readAt: now };
        }
      }
      return n;
    });

    if (updatedCount > 0) {
      await saveNotifications(cfg, next);
    }

    const mine = next
      .filter(n => matchesCallerIdentity(caller, n.recipientId, n.recipientUsername))
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

    return res.status(200).json({
      ok: true,
      updatedCount,
      notifications: mine,
      unreadCount: mine.filter(n => !n.isRead).length
    });
  }

  if (req.method === 'POST') {
    const body = await parseJsonBody(req);
    const caller = getCallerFromRequest(req, body);
    if (!caller.authenticated) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }

    // Allow POST fallback for mark_read / mark_all_read / delete_all
    const bodyAction = String((body && body.action) || '').toLowerCase();
    if (bodyAction === 'mark_read' || bodyAction === 'mark_all_read') {
      req.method = 'PATCH';
      req.body = body;
      return handler(req, res);
    }
    if (bodyAction === 'delete_all') {
      req.method = 'DELETE';
      return handler(req, res);
    }

    if (!isAdminCaller(caller)) {
      return res.status(403).json({ ok: false, error: 'Forbidden: Only admin accounts can send notifications.' });
    }

    const title = String((body && body.title) || '').trim();
    const message = String((body && body.message) || '').trim();
    const rawType = String((body && body.type) || 'info').trim().toLowerCase();
    const type = ['info', 'reminder', 'urgent'].includes(rawType) ? rawType : 'info';
    const recipients = Array.isArray(body && body.recipients) ? body.recipients : [];

    if (!title || !message) {
      return res.status(400).json({ ok: false, error: 'Title and message are required.' });
    }
    if (recipients.length === 0) {
      return res.status(400).json({ ok: false, error: 'Select at least one recipient.' });
    }

    const senderId = caller.userId || 'admin';
    const senderName = caller.displayName || 'School President';

    const newRecords = [];
    const seenRecipientKeys = new Set();
    for (const r of recipients) {
      if (!r || typeof r !== 'object') continue;
      const recipientId = String(r.userId || r.id || r.username || '').trim();
      const recipientUsername = String(r.username || r.userId || r.id || '').trim();
      const dedupeKey = (recipientUsername || recipientId).toLowerCase();
      if (!dedupeKey || seenRecipientKeys.has(dedupeKey)) continue;
      seenRecipientKeys.add(dedupeKey);

      newRecords.push({
        id: 'NTF-' + now + '-' + Math.random().toString(36).slice(2, 8),
        recipientId: recipientId || recipientUsername,
        recipientUsername: recipientUsername || recipientId,
        recipientEmail: String(r.email || '').trim(),
        recipientName: String(r.displayName || r.name || recipientUsername || recipientId).trim(),
        senderId,
        senderName,
        title,
        message,
        type,
        isRead: false,
        readAt: null,
        createdAt: now
      });
    }

    if (newRecords.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid recipients provided.' });
    }

    const existing = await loadNotifications(cfg);
    await saveNotifications(cfg, [...newRecords, ...existing]);

    // Dispatch emails in parallel so one failure never blocks in-app notifications or other recipients
    const skipEmail = Boolean(body && body.skipEmail);
    const mailCfg = getMailConfig();
    const sentAtStr = new Date(now).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
    let transporter = null;
    if (!skipEmail && mailCfg.user && mailCfg.pass) {
      transporter = createTransporter(mailCfg);
    }

    const emailResults = await Promise.allSettled(newRecords.map(async (rec) => {
      if (!rec.recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.recipientEmail)) {
        return { recipient: rec.recipientUsername, email: rec.recipientEmail || '', status: 'skipped', reason: 'Missing or invalid email address' };
      }
      if (skipEmail) {
        return { recipient: rec.recipientUsername, email: rec.recipientEmail, status: 'skipped', reason: 'Email skipped by request' };
      }
      if (!transporter) {
        return { recipient: rec.recipientUsername, email: rec.recipientEmail, status: 'failed', reason: 'Email provider not configured' };
      }
      const mail = buildNotificationEmail({
        title,
        message,
        type,
        recipientName: rec.recipientName,
        senderName,
        sentAtStr
      });
      await transporter.sendMail({
        from: mailCfg.from,
        to: rec.recipientEmail,
        subject: mail.subject,
        text: mail.text,
        html: mail.html
      });
      return { recipient: rec.recipientUsername, email: rec.recipientEmail, status: 'sent' };
    }));

    const results = emailResults.map((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      return {
        recipient: newRecords[i].recipientUsername,
        email: newRecords[i].recipientEmail,
        status: 'failed',
        reason: (r.reason && r.reason.message) || 'SMTP error'
      };
    });

    const sentCount = results.filter(x => x.status === 'sent').length;
    const failedCount = results.filter(x => x.status === 'failed').length;
    const skippedCount = results.filter(x => x.status === 'skipped').length;

    return res.status(200).json({
      ok: true,
      createdCount: newRecords.length,
      notifications: newRecords,
      emailSummary: {
        sentCount,
        failedCount,
        skippedCount,
        results
      }
    });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
