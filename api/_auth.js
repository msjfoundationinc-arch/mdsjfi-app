'use strict';

function getCallerFromRequest(req, body) {
  const headers = (req && req.headers) || {};
  const query = (req && req.query) || {};
  const b = (body && typeof body === 'object') ? body : {};
  const u = (b.user && typeof b.user === 'object') ? b.user : {};

  const userId = String(
    headers['x-mdsj-user-id'] || u.id || b.userId || query.userId || ''
  ).trim();
  const username = String(
    headers['x-mdsj-username'] || u.username || b.username || query.username || ''
  ).trim();
  const role = String(
    headers['x-mdsj-role'] || u.role || b.role || query.role || ''
  ).trim();
  const displayName = String(
    headers['x-mdsj-display-name'] || u.displayName || b.displayName || ''
  ).trim();
  const email = String(
    headers['x-mdsj-email'] || u.email || b.email || ''
  ).trim();

  return {
    userId: userId || username,
    username,
    role,
    displayName,
    email,
    authenticated: Boolean(userId || username)
  };
}

function isAdminCaller(caller) {
  if (!caller || !caller.authenticated) return false;
  const un = String(caller.username || '').trim().toLowerCase();
  const r = String(caller.role || '').trim().toLowerCase();
  const id = String(caller.userId || '').trim().toLowerCase();
  return un === 'admin' || id === 'admin' || r.includes('president') || r.includes('administrator');
}

function matchesCallerIdentity(caller, recordUserId, recordUsername) {
  if (!caller || !caller.authenticated) return false;
  const norm = v => String(v || '').trim().toLowerCase();
  const cId = norm(caller.userId);
  const cUn = norm(caller.username);
  const rId = norm(recordUserId);
  const rUn = norm(recordUsername);
  if (cId && rId && cId === rId) return true;
  if (cUn && rUn && cUn === rUn) return true;
  if (cId && rUn && cId === rUn) return true;
  if (cUn && rId && cUn === rId) return true;
  return false;
}

module.exports = {
  getCallerFromRequest,
  isAdminCaller,
  matchesCallerIdentity
};
