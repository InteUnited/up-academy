// Shared runtime for every portal page: language, API, top bar, helpers.
import { DICT } from './i18n.js?v=f6f4acf79f';
import { roleOf } from './rules.mjs?v=f6f4acf79f';

// ---------- language ----------
const LANG_KEY = 'up_lang';
let current = localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'en';
const listeners = new Set();

export const lang = () => current;
export function t(key, vars = {}) {
  const s = DICT[current][key] ?? DICT.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}
export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.documentElement.lang = current;
}
export function setLang(l) {
  current = l === 'ru' ? 'ru' : 'en';
  localStorage.setItem(LANG_KEY, current);
  applyI18n();
  listeners.forEach(fn => fn(current));
}
export const toggleLang = () => setLang(current === 'en' ? 'ru' : 'en');
export const onLang = fn => listeners.add(fn);

// ---------- formatting ----------
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function fmtDate(v, withTime = false) {
  if (!v) return t('none');
  const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T12:00:00') : new Date(v.includes('T') || v.endsWith('Z') ? v : v.replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return esc(v);
  const opts = withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' };
  return new Intl.DateTimeFormat(current === 'ru' ? 'ru-RU' : 'en-US', opts).format(d);
}
// ---------- API ----------
// The GitHub Pages build adds <meta name="up-static">: there is no server, so API calls are
// answered by js/demo-api.js inside this browser. Otherwise they go to the Node server.
export const STATIC = !!document.querySelector('meta[name="up-static"]');
// The Google build has <meta name="up-google">: accounts and grades live in a Google Sheet.
export const GOOGLE = !!document.querySelector('meta[name="up-google"]');

async function send(path, { method, body }) {
  if (GOOGLE) return (await import('./sheets-api.js?v=f6f4acf79f')).sheetsApi(path, { method, body });
  if (STATIC) return (await import('./demo-api.js?v=f6f4acf79f')).demoApi(path, { method, body });
  const opts = { method, headers: {}, credentials: 'same-origin' };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  const res = await fetch(new URL(path.replace(/^\//, ''), document.baseURI), opts);
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

export async function api(path, { method = 'GET', body, form } = {}) {
  const { status, data } = await send(path, { method, body, form });
  if (status === 401 && !path.startsWith('/api/login')) {
    location.href = 'login?next=' + encodeURIComponent(location.pathname + location.search);
    throw new Error('not_authenticated');
  }
  if (status >= 400) { const e = new Error(data.error || 'error'); e.status = status; e.data = data; throw e; }
  return data;
}

export async function resetDemo() {
  await (await import('./demo-api.js?v=f6f4acf79f')).resetDemo();
  location.href = 'login';
}

// ---------- page shell ----------
// Filled in by boot(). `report` is true for people who see everyone's grades (moderators and admins).
export const portal = { report: false };
// Academy, sandbox, decks and sales techniques live together under Training.
const TRAINING = ['academy', 'sandbox', 'decks', 'sales'];
const NAV = [
  { href: 'training', id: 'training' },
  { href: 'report-card', id: 'report_card' },
  { href: 'users', id: 'users' },
];
export async function boot({ active } = {}) {
  applyI18n();
  let user;
  try {
    ({ user } = await api('/api/me'));
    Object.assign(portal, await api('/api/portal/me'));
  } catch (e) {
    if (e.message !== 'not_authenticated') {   // say why, instead of leaving an empty page
      document.body.innerHTML = `<main><div class="alert alert-bad">${esc(errorText(e.message))}</div><p><button class="btn" type="button" onclick="location.reload()">↻</button></p></main>`;
    }
    throw e;
  }
  renderTopbar(user, active);
  return user;
}

function renderTopbar(user, active) {
  const section = TRAINING.includes(active) ? 'training' : active;
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = `
    <div class="topbar-inner">
      <a class="brand" href="training"><img src="logo-mark.svg" alt=""><span class="wordmark"><b>United</b> Porte</span>
        <span class="brand-sub" data-i18n="app_name"></span></a>
      <nav class="nav">${NAV.map(n =>
        `<a href="${n.href}" class="${n.id === section ? 'active' : ''}"><span data-i18n="nav_${n.id}"></span></a>`).join('')}</nav>
      <span class="spacer"></span>
      <div class="user-box">
        <button class="lang-btn" id="langBtn" type="button" data-i18n-title="lang_switch_title"><span aria-hidden="true">🌐</span><span data-i18n="lang_switch"></span></button>
        <span><b>${esc(user.name)}</b><br><span class="muted small"><span data-i18n="role_${user.owner ? 'admin' : roleOf(user)}"></span></span></span>
        <button class="btn btn-sm" id="logoutBtn" type="button" data-i18n="logout"></button>
      </div>
    </div>`;
  document.body.prepend(bar);
  let after = bar;
  if (STATIC) {
    const demo = document.createElement('div');
    demo.className = 'demo-bar no-print';
    demo.innerHTML = `<span>🧪 <b data-i18n="demo_title"></b> <span data-i18n="demo_banner"></span></span>
      <button type="button" class="btn btn-sm" id="demoReset" data-i18n="demo_reset"></button>`;
    after.after(demo);
    applyI18n(demo);
    demo.querySelector('#demoReset').onclick = async () => {
      if (await modal({ title: esc(t('demo_reset')), body: `<p>${esc(t('demo_reset_confirm'))}</p>`,
        actions: [{ label: t('cancel'), value: false }, { label: t('demo_reset'), cls: 'btn-bad', value: true }] })) resetDemo();
    };
  }
  applyI18n(bar);
  bar.querySelector('#langBtn').onclick = toggleLang;
  bar.querySelector('#logoutBtn').onclick = async () => { await api('/api/logout', { method: 'POST' }); location.href = 'login'; };
}

// ---------- UI helpers ----------
export function toast(msg, ms = 2600) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

export function errorText(code) { return t('err_' + code) !== 'err_' + code ? t('err_' + code) : t('err_generic'); }

// Show server/client validation errors next to inputs carrying data-field="name".
export function showFieldErrors(root, errors) {
  root.querySelectorAll('.err[data-for]').forEach(e => e.remove());
  root.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));
  let first = null;
  for (const { field, code } of errors) {
    const host = root.querySelector(`[data-field="${field}"]`);
    if (!host) continue;
    host.classList.add('invalid');
    host.insertAdjacentHTML('beforeend', `<span class="err" data-for="${field}">${esc(errorText(code))}</span>`);
    first = first || host;
  }
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  first?.querySelector('input,select,textarea')?.focus({ preventScroll: true });
  return !!first;
}
export function clearFieldErrors(root) { showFieldErrors(root, []); }

export function modal({ title, body, actions }) {
  return new Promise(resolve => {
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${title}</h2></div>
      <div class="modal-body"></div><div class="modal-foot"></div></div>`;
    const bodyEl = back.querySelector('.modal-body');
    if (typeof body === 'string') bodyEl.innerHTML = body; else bodyEl.appendChild(body);
    const foot = back.querySelector('.modal-foot');
    const close = v => { back.remove(); resolve(v); };
    for (const a of actions) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ' + (a.cls || ''); b.textContent = a.label;
      b.onclick = async () => { if (a.onClick && (await a.onClick(bodyEl)) === false) return; close(a.value); };
      foot.appendChild(b);
    }
    document.body.appendChild(back);
    back.querySelector('input,select,textarea,button')?.focus();
  });
}

