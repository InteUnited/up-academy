// Backend for the site when accounts and grades live in a Google Sheet.
// Resolves { status, data } for the portal's /api routes.
import { API_URL } from './config.js?v=f2e8c73f66';

const TOKEN_KEY = 'up_token';
const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } };
const setToken = v => { try { if (v) localStorage.setItem(TOKEN_KEY, v); else localStorage.removeItem(TOKEN_KEY); } catch { /* private window */ } };

async function call(path, method, body) {
  if (!API_URL) return { status: 503, data: { error: 'not_connected' } };
  try {
    // text/plain keeps this a "simple" request: Apps Script cannot answer a CORS preflight.
    const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ path, method, body, token: token() }) });
    const { status, data } = await res.json();
    return { status, data };
  } catch {
    return { status: 503, data: { error: 'network' } };
  }
}

// Each trip to Google takes a second or two, so "who am I" and "what may I open" travel together.
let portal = null;
export async function sheetsApi(path, { method = 'GET', body } = {}) {
  if (path === '/api/me' && method === 'GET') {
    const r = await call('/api/boot', 'GET');
    if (r.status !== 200) return r;
    portal = r.data.portal;
    return { status: 200, data: { user: r.data.user } };
  }
  if (path === '/api/portal/me' && portal) { const data = portal; portal = null; return { status: 200, data }; }
  const r = await call(path, method, body);
  if (path === '/api/login' && r.status === 200 && r.data.token) setToken(r.data.token);
  if (path === '/api/logout') { setToken(''); return { status: 200, data: { ok: true } }; }
  return r;
}
