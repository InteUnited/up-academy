// Roles (who manages accounts and sees grades) and result tracking. The Google backend carries a copy of
// this file and checks every request with it; the pages use it only to decide which buttons to show.
// Three roles, one per account. 'staff' is shown as Employee (the id is kept so existing accounts carry over).
export const ROLES = ['staff', 'moderator', 'admin'];
// Older accounts may list several roles, or one that no longer exists: the highest one counts.
export const roleOf = u => (u.roles.includes('admin') ? 'admin' : u.roles.includes('moderator') ? 'moderator' : 'staff');

// The training tools. Every account can open all of them.
export const MODULES = [
  { id: 'academy', href: 'academy', icon: '🎓' },
  { id: 'sandbox', href: 'sandbox', icon: '🧾' },
  { id: 'decks', href: 'decks', icon: '📊' },
  { id: 'sales', href: 'sales', icon: '🤝' },
];

export const isAdmin = u => !!u.owner || roleOf(u) === 'admin';
// Moderators and admins see the list of people and everyone's grades; employees see only their own.
export const canReport = u => isAdmin(u) || roleOf(u) === 'moderator';

/**
 * Who may change whom. Only admins add, approve, rename, switch off or change the role of an account.
 *  - Only the owner can change the owner's account.
 *  - Nobody can disable themselves or take away their own admin role.
 * Returns an error code, or null when allowed. `target` is null when creating a user;
 * `change` holds only the fields being changed.
 */
export function userChangeError(actor, target, change) {
  if (!isAdmin(actor)) return 'forbidden';
  if (target?.owner && !actor.owner) return 'owner_protected';
  const self = target && target.id === actor.id;
  if (self && (change.active === false || (change.roles && roleOf(change) !== roleOf(actor)))) return 'cannot_demote_self';
  return null;
}

// ---------- results ----------
export const APPS = ['academy', 'sandbox', 'decks'];
const MAIN_KEY = { academy: 'upa-v2', sandbox: 'sbx-hist', decks: 'decks' };
export const stateKey = app => MAIN_KEY[app];
const pct = v => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
const txt = (v, n = 200) => String(v ?? '').slice(0, n);

/** Turn an app's saved state into gradebook rows. Rows are only ever added, never removed. */
export function deriveResults(app, value, catalog) {
  if (app === 'academy') {
    const names = Object.fromEntries(catalog.academy.map(i => [i.id, i.title]));
    return Object.entries(value?.results || {}).filter(([id, r]) => names[id] && r && typeof r === 'object').map(([id, r]) => ({
      item_id: id, item: names[id], pct: pct(r.pct), passed: !!r.pass, taken_at: txt(r.date, 40),
      detail: { score: Number(r.score) || 0, total: Number(r.total) || 0, grade: txt(r.grade, 4), attempt: Number(r.attempt) || 1,
        missed: (Array.isArray(r.missed) ? r.missed : []).slice(0, 60).map(m => txt(m)) },
    }));
  }
  if (app === 'sandbox') {
    return (Array.isArray(value) ? value : []).slice(0, 50).filter(r => r && /^h\d+$/.test(r.id)).map(r => ({
      item_id: r.id, item: `${txt(r.mkt, 60)} order ${txt(r.no, 30)}`, pct: pct(r.score), passed: pct(r.score) >= 80,
      taken_at: new Date(Number(r.id.slice(1))).toISOString(),
      detail: { level: txt(r.level, 20), missed: (Array.isArray(r.it) ? r.it : []).filter(x => x && !x.ok).slice(0, 40).map(x => `${txt(x.label, 80)}: ${txt(x.msg)}`) },
    }));
  }
  return [];
}
