// Which addresses are shared links. Used by the pages (App.tsx), the link-preview
// step (preview.mjs) and the hosting function, so all of them always agree.
//   /class/<id>      a class or event
//   /gym/<id>        a studio, by its long id (what the app shares)
//   /<short name>    a studio, by its short name (made from its name)
//   /c/<code>        a class or event, by its 8-character code

// The website's own pages: never treated as a studio's short name.
// (The backend also refuses these as short names.)
export const SITE_PAGES = ['explore', 'partners', 'privacy-policy', 'support', 'delete-account'];

// Words the backend never gives a studio (backend src/svc/apis/studio-slugs.js
// RESERVED_SLUGS). They keep showing the homepage, as before short links.
export const RESERVED = new Set([
  'about', 'account', 'admin', 'api', 'app', 'apps', 'assets', 'blog', 'book', 'booking',
  'bookings', 'brand', 'careers', 'class', 'classes', 'contact', 'dashboard', 'delete-account',
  'download', 'event', 'events', 'explore', 'faq', 'get', 'get-the-app', 'gym', 'gyms', 'help',
  'home', 'index', 'iologin', 'join', 'legal', 'llms', 'login', 'logout', 'partners', 'photos',
  'pricing', 'privacy', 'privacy-policy', 'robots', 'screens', 'search', 'shell', 'signin',
  'sign-in', 'signup', 'sign-up', 'sitemap', 'studio', 'studios', 'support', 'tamareen', 'terms',
  'wallet', 'www',
]);

// Same rule as the backend: 3-40 lowercase letters, digits and single hyphens.
const SHORT_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isShortName(value) {
  const s = String(value || '');
  return s.length >= 3 && s.length <= 40 && SHORT_NAME.test(s) && !SITE_PAGES.includes(s) && !RESERVED.has(s);
}

// Studios whose short name changed: old name → new name. The website sends the old
// links to the new ones, so links already shared keep working. Add a line whenever a
// studio's short name changes; remove it if another studio is ever given the old name.
export const RENAMED_STUDIOS = {
  zafir: 'zafir-monsef', // Dec 2026
};

/** "/zafir/morning-flow" → "/zafir-monsef/morning-flow"; null when the studio hasn't been renamed. */
export function movedStudio(pathname) {
  const m = String(pathname || '').replace(/\/+$/, '').toLowerCase().match(/^\/([^/]+)(\/[a-z0-9-]+)?$/);
  if (!m || !Object.hasOwn(RENAMED_STUDIOS, m[1])) return null;
  return `/${RENAMED_STUDIOS[m[1]]}${m[2] || ''}`;
}

// Class codes: the first 10 hex digits of the class id (40 bits) in base 36,
// 8 characters. Same rule as the backend (src/svc/apis/short-links.js).
const CLASS_CODE = /^[0-9a-z]{8}$/;

export function isClassCode(value) {
  const c = String(value || '');
  return CLASS_CODE.test(c) && parseInt(c, 36) < 2 ** 40;
}

/** "09a3d372-86c4-…" → "0bq7h2mk"; null for an id that isn't a normal uuid. */
export function classShortCode(classId) {
  const hex = String(classId || '').toLowerCase().replace(/-/g, '').slice(0, 10);
  if (!/^[0-9a-f]{10}$/.test(hex)) return null;
  return parseInt(hex, 16).toString(36).padStart(8, '0');
}

/** The short address to share for a class (/c/<code>), else its long one. */
export function classSharePath(classId) {
  const code = classShortCode(classId);
  return code ? `/c/${code}` : `/class/${encodeURIComponent(classId)}`;
}

/** The short address to share for a studio (/<short name>), else its long one. */
export function studioSharePath(studio) {
  const slug = String(studio?.slug || '');
  return isShortName(slug) ? `/${slug}` : `/gym/${encodeURIComponent(studio?.uuid || '')}`;
}

/** → { kind: 'class' | 'gym', id } or { kind: 'short', slug } or { kind: 'code', code } or null. */
export function sharedRoute(pathname) {
  const p = String(pathname || '').replace(/\/+$/, '');
  const coded = p.match(/^\/c\/([^/]+)$/);
  if (coded) {
    const code = coded[1].toLowerCase();
    return isClassCode(code) ? { kind: 'code', code } : null;
  }
  const m = p.match(/^\/(class|gym)\/([^/]+)$/);
  if (m) {
    let id = m[2];
    try { id = decodeURIComponent(id); } catch { /* keep raw */ }
    return { kind: m[1], id };
  }
  const short = p.match(/^\/([^/]+)$/);
  if (short) {
    const slug = short[1].toLowerCase();
    if (isShortName(slug)) return { kind: 'short', slug };
  }
  return null;
}

/** The address of a shared link on tamareen.app, without the domain. */
export function routePath(route) {
  if (route.kind === 'short') return `/${route.slug}`;
  if (route.kind === 'code') return `/c/${route.code}`;
  return `/${route.kind}/${encodeURIComponent(route.id)}`;
}
