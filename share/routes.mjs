// Which addresses are shared links. Used by the pages (App.tsx), the link-preview
// step (preview.mjs) and the hosting function, so all of them always agree.
//   /class/<id>      a class or event
//   /gym/<id>        a studio, by its long id (what the app shares)
//   /<short name>    a studio, by the short name an admin gave it (Instagram bio)

// The website's own pages: never treated as a studio's short name.
// (The backend also refuses these as short names.)
export const SITE_PAGES = ['explore', 'partners', 'privacy-policy', 'support'];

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

/** → { kind: 'class' | 'gym', id } or { kind: 'short', slug } or null. */
export function sharedRoute(pathname) {
  const p = String(pathname || '').replace(/\/+$/, '');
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
  return route.kind === 'short' ? `/${route.slug}` : `/${route.kind}/${encodeURIComponent(route.id)}`;
}
