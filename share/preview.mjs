// Link previews for shared class / studio links (WhatsApp, iMessage, Instagram, Google).
// Link-preview bots don't run JavaScript, so the server must put the title, photo and
// description into the HTML. This module does that; it is plain JS with no dependencies,
// so the local preview server and a hosting function can both use it.

const SITE_URL = 'https://tamareen.app';
const DEFAULT_IMAGE = `${SITE_URL}/brand/og-image.png`;
const APP_STORE_ID = '6760870297';
const TZ = 'Asia/Beirut';

import { sharedRoute, routePath, isShortName } from './routes.mjs';

export { sharedRoute };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };

async function post(apiBase, path, body) {
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
  });
  const json = await res.json().catch(() => null);
  return json?.success?.data ?? null;
}

const when = (iso) => {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true }).format(d).toUpperCase();
  return `${day} · ${time}`;
};
const placeLine = (area, location) => {
  const a = String(area || '').trim(); const l = String(location || '').trim();
  if (!a) return l;
  if (!l || l.toLowerCase().includes(a.toLowerCase())) return l || a;
  return `${a}, ${l}`;
};
const credits = (n) => (Number(n || 0) <= 0 ? 'Free' : `${Number(n)} credit${Number(n) === 1 ? '' : 's'}`);

/**
 * The studio with this short name. Only trusts an exact match: a backend that
 * doesn't know short names yet would ignore the filter and list every studio.
 */
export async function findStudioByShortName(apiBase, slug) {
  const list = await post(apiBase, '/gyms/list', { slug, includeHostOnly: true, pageSize: 2 });
  const hits = (Array.isArray(list) ? list : []).filter((g) => g?.slug === slug);
  return hits.length === 1 ? hits[0] : null;
}

/** Looks up the class or studio and returns what the preview should show (null if not found). */
export async function loadPreview(route, apiBase) {
  if (!route || !apiBase) return null;
  if (route.kind === 'code') {
    // tamareen.app/c/<code>: the backend turns the code into the class's long id.
    const found = await post(apiBase, '/links/resolve', { classCode: route.code });
    if (found?.kind !== 'class' || !found.id) return null;
    const preview = await loadPreview({ kind: 'class', id: found.id }, apiBase);
    // The app only knows /class/<id>, so "Open in app" uses the long id.
    return preview
      ? { ...preview, classId: found.id, appPath: `/class/${encodeURIComponent(found.id)}`, canonicalPath: `/class/${encodeURIComponent(found.id)}` }
      : null;
  }
  if (route.kind === 'class') {
    const details = await post(apiBase, '/class/details', { classId: route.id });
    const c = details?.class;
    if (!c) return null;
    const gymId = c.gymId || c.gym_id || c.host?.uuid;
    const studio = gymId ? (await post(apiBase, '/gyms/list', { gymId, pageSize: 1 }))?.[0] : null;
    const name = c.name || c.title || 'Class';
    const studioName = studio?.name || c.host?.name;
    const kind = c.isEvent ? 'Event' : 'Class';
    const facts = [when(c.startTime || c.start_time), studio?.area, credits(c.credits)].filter(Boolean).join(' · ');
    return {
      title: studioName ? `${name} ${c.isEvent && studio?.hostOnly ? 'hosted by' : 'at'} ${studioName}` : name,
      description: clip(`${kind} · ${facts}. Book it on Tamareen.`, 140),
      image: c.images?.[0] || c.imageUrl || studio?.imageUrl || studio?.images?.[0] || null,
    };
  }
  const studio = route.kind === 'short'
    ? await findStudioByShortName(apiBase, route.slug)
    : (await post(apiBase, '/gyms/list', { gymId: route.id, pageSize: 1 }))?.[0];
  if (!studio) return null;
  const place = placeLine(studio.area, studio.location);
  return {
    title: studio.name,
    description: clip(`${place ? `${clip(place, 70)}. ` : ''}Book classes here with Tamareen.`, 140),
    image: studio.imageUrl || studio.images?.[0] || null,
    studioId: studio.uuid || null,
    // One main address per studio for Google: its short link when it has one.
    canonicalPath: isShortName(studio.slug) ? `/${studio.slug}` : null,
    // The app only knows /gym/<id>, so "Open in app" always uses the long id.
    appPath: studio.uuid ? `/gym/${encodeURIComponent(studio.uuid)}` : null,
  };
}

/** Head tags for a shared link. `preview` null → a generic Tamareen preview that isn't indexed. */
export function renderSharedHead(route, preview) {
  const url = `${SITE_URL}${preview?.canonicalPath || routePath(route)}`;
  const title = preview ? `${preview.title} | Tamareen` : 'Tamareen – Book fitness classes in Beirut';
  const ogTitle = preview ? preview.title : 'Tamareen';
  const description = preview?.description || 'Book pilates, reformer, yoga, boxing and dance classes in Beirut with one credit wallet.';
  const image = preview?.image && /^https:\/\//.test(preview.image) ? preview.image : DEFAULT_IMAGE;
  const big = image === DEFAULT_IMAGE || image.startsWith(`${SITE_URL}/og/`);
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${preview ? 'index, follow, max-image-preview:large' : 'noindex'}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Tamareen" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(ogTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    ...(big ? ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />'] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ].join('\n    ');
}

/**
 * Fills the page shell (dist/shell.html) for a shared link.
 * Also points Safari's "Open in app" banner at this exact class / studio.
 */
export function fillShell(shell, route, preview) {
  const appArg = `${SITE_URL}${preview?.appPath || routePath(route)}`;
  return shell
    .replace('<!--seo-head-->', renderSharedHead(route, preview))
    .replace(
      /<meta name="apple-itunes-app" content="[^"]*" \/>/,
      `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${esc(appArg)}" />`,
    );
}

/** Whole job for one request: HTML for a shared link, or null if the path isn't one. */
export async function renderSharedPage(pathname, shell, apiBase) {
  const route = sharedRoute(pathname);
  if (!route) return null;
  const preview = await loadPreview(route, apiBase).catch(() => null);
  return { html: fillShell(shell, route, preview), found: !!preview };
}
