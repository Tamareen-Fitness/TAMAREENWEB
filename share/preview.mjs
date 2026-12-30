// Link previews for shared class / studio links (WhatsApp, iMessage, Instagram, Google).
// Link-preview bots don't run JavaScript, so the server must put the title, photo and
// description into the HTML. This module does that; it is plain JS with no dependencies,
// so the local preview server and a hosting function can both use it.

const SITE_URL = 'https://tamareen.app';
const DEFAULT_IMAGE = `${SITE_URL}/brand/og-image.png`;
const APP_STORE_ID = '6760870297';
const TZ = 'Asia/Beirut';

import { sharedRoute, routePath, isShortName, classSharePath, studioSharePath } from './routes.mjs';
import { weeklyPath } from './weekly.mjs';

export { sharedRoute };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };

// Answers kept 60 seconds, so a busy page asks the server about once a minute.
const kept = new Map();
async function post(apiBase, path, body) {
  const key = `${apiBase}${path} ${JSON.stringify(body)}`;
  const hit = kept.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.data;
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
  });
  const json = await res.json().catch(() => null);
  const data = json?.success?.data ?? null;
  if (data !== null) {
    if (kept.size > 500) kept.clear();
    kept.set(key, { at: Date.now(), data });
  }
  return data;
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
const LEVELS = { easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' };
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const APP_STORE_URL = `https://apps.apple.com/lb/app/tamareen-fitness/id${APP_STORE_ID}`;
const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.tamareen.tamareen';

/** Opening hours as [{ day, open, close }], only well-formed days. */
const hoursList = (h) => DAYS
  .map((day) => ({ day, open: h?.[day]?.open, close: h?.[day]?.close }))
  .filter((d) => HHMM.test(d.open || '') && HHMM.test(d.close || ''));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const studioUrl = (studio) => `${SITE_URL}${studioSharePath(studio)}`;
const address = (studio, fallbackPlace) => {
  const street = String(studio?.location || fallbackPlace || '').trim();
  return {
    '@type': 'PostalAddress',
    ...(street ? { streetAddress: street } : {}),
    addressLocality: String(studio?.area || '').trim() || 'Beirut',
    addressCountry: 'LB',
  };
};
const geo = (lat, lng) => (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && (Number(lat) || Number(lng))
  ? { '@type': 'GeoCoordinates', latitude: Number(lat), longitude: Number(lng) }
  : null);
/** JSON for a <script> tag: "<" can't end the tag early. */
const jsonScript = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const getApp = `<p><a href="${APP_STORE_URL}">Get Tamareen on the App Store</a> · <a href="${PLAY_URL}">Get it on Google Play</a></p>`;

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
export async function loadPreview(route, apiBase, opts = {}) {
  if (!route || !apiBase) return null;
  if (route.kind === 'code') {
    // tamareen.app/c/<code>: the backend turns the code into the class's long id.
    const found = await post(apiBase, '/links/resolve', { classCode: route.code });
    if (found?.kind !== 'class' || !found.id) return null;
    const preview = await loadPreview({ kind: 'class', id: found.id }, apiBase, opts);
    // The app only knows /class/<id>, so "Open in app" uses the long id.
    return preview
      ? { ...preview, classId: found.id, appPath: `/class/${encodeURIComponent(found.id)}`, canonicalPath: preview.canonicalPath || `/class/${encodeURIComponent(found.id)}` }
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
    const title = studioName ? `${name} ${c.isEvent && studio?.hostOnly ? 'hosted by' : 'at'} ${studioName}` : name;
    const about = clip(c.description, 400);
    const out = {
      title,
      description: about
        ? clip(`${kind} · ${facts}. ${about}`, 158)
        : clip(`${kind} · ${facts}. Book it on Tamareen.`, 158),
      image: c.images?.[0] || c.imageUrl || studio?.imageUrl || studio?.images?.[0] || null,
    };
    // A regular class's main address is its lasting weekly page (/<studio>/<class>):
    // single dates come and go every week.
    const weekly = weeklyPath(studio, c);
    if (weekly) out.canonicalPath = weekly;
    if (opts.full) Object.assign(out, classSeo(c, studio, { name, title, kind, about, url: `${SITE_URL}/class/${encodeURIComponent(c.uuid || route.id)}`, weekly }));
    return out;
  }
  const studio = route.kind === 'short'
    ? await findStudioByShortName(apiBase, route.slug)
    : (await post(apiBase, '/gyms/list', { gymId: route.id, pageSize: 1 }))?.[0];
  if (!studio) return null;
  const place = placeLine(studio.area, studio.location);
  const about = clip(studio.description, 600);
  const classes = opts.full && studio.uuid
    ? await post(apiBase, '/classes/list', { gymId: studio.uuid, pageSize: 100 }).catch(() => null)
    : null;
  return {
    ...(opts.full ? studioSeo(studio, place, about, Array.isArray(classes) ? classes : []) : {}),
    title: studio.name,
    // Same words as StudioPage.tsx sets in the browser.
    searchTitle: Array.isArray(classes) && classes.length ? `${studio.name}: Classes & Timetable` : null,
    description: about
      ? clip(`${studio.name}, ${String(studio.area || '').trim() || 'Beirut'}: ${about}`, 158)
      : clip(`${place ? `${clip(place, 70)}. ` : ''}Book classes here with Tamareen.`, 140),
    image: studio.imageUrl || studio.images?.[0] || null,
    studioId: studio.uuid || null,
    // One main address per studio for Google: its short link when it has one.
    canonicalPath: isShortName(studio.slug) ? `/${studio.slug}` : null,
    // The app only knows /gym/<id>, so "Open in app" always uses the long id.
    appPath: studio.uuid ? `/gym/${encodeURIComponent(studio.uuid)}` : null,
  };
}

/** Text and search labels for a class or event page. */
function classSeo(c, studio, { name, title, kind, about, url, weekly }) {
  const start = c.startTime || c.start_time;
  const end = c.endTime || c.end_time;
  const studioName = studio?.name || c.host?.name || '';
  const place = placeLine(studio?.area, studio?.location || c.location);
  const facts = [
    start ? when(start) : '',
    c.durationMinutes ? `${c.durationMinutes} min` : '',
    LEVELS[c.level] || '',
    credits(c.credits),
    c.isFull ? 'Full' : Number.isFinite(c.seatsLeft) ? `${c.seatsLeft} spot${c.seatsLeft === 1 ? '' : 's'} left` : '',
    c.womenOnly ? 'Women only' : '',
  ].filter(Boolean).join(' · ');
  const studioLink = studio ? `<a href="${esc(studioSharePath(studio))}">${esc(studioName)}</a>` : esc(studioName);
  const bodyHtml = [
    '<main class="px-6 py-10 text-white">',
    `<p>${esc(kind)}${studioName ? ` at ${studioLink}` : ''}</p>`,
    `<h1>${esc(name)}</h1>`,
    place ? `<p>${esc(place)}</p>` : '',
    facts ? `<p>${esc(facts)}</p>` : '',
    about ? `<p>${esc(about)}</p>` : '',
    weekly
      ? (new Date(start).getTime() > Date.now()
        ? `<p><a href="${esc(weekly)}">All dates of ${esc(name)}</a></p>`
        : `<p>This date has passed. <a href="${esc(weekly)}">See the next dates of ${esc(name)}</a>.</p>`)
      : '',
    `<p>Book this ${kind.toLowerCase()} in the Tamareen app, with credits that work at every studio on Tamareen.</p>`,
    getApp,
    '</main>',
  ].join('');
  const where = geo(studio?.latitude ?? c.latitude, studio?.longitude ?? c.longitude);
  const jsonLd = start ? {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    ...(about ? { description: about } : {}),
    url,
    startDate: start,
    ...(end ? { endDate: end } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: studioName || place || 'Beirut',
      address: address(studio, c.location),
      ...(where ? { geo: where } : {}),
    },
    ...(studio ? { organizer: { '@type': 'Organization', name: studioName, url: studioUrl(studio) } } : {}),
    offers: {
      '@type': 'Offer',
      url,
      availability: c.isFull ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    },
  } : null;
  return { bodyHtml, jsonLd };
}

/** Links to the studio's weekly classes (their lasting pages), one per class name. */
function weeklyList(studio, classes) {
  const now = Date.now();
  const pages = new Map();
  for (const c of classes) {
    const p = new Date(c?.startTime || c?.start_time).getTime() > now ? weeklyPath(studio, c) : null;
    if (p && !pages.has(p)) pages.set(p, c.name || c.title);
  }
  return pages.size
    ? `<h2>Weekly classes</h2><ul>${[...pages].map(([p, n]) => `<li><a href="${esc(p)}">${esc(n)}</a></li>`).join('')}</ul>`
    : '';
}

/** Text and search labels for a studio (or event host) page. */
function studioSeo(studio, place, about, classes) {
  const now = Date.now();
  const seen = new Set();
  const upcoming = classes
    .filter((c) => c?.uuid && new Date(c.startTime || c.start_time).getTime() > now && !seen.has(c.uuid) && seen.add(c.uuid))
    .sort((a, b) => new Date(a.startTime || a.start_time) - new Date(b.startTime || b.start_time))
    .slice(0, 12);
  const hours = hoursList(studio.openingHours || studio.opening_hours);
  const where = geo(studio.latitude, studio.longitude);
  const bodyHtml = [
    '<main class="px-6 py-10 text-white">',
    `<h1>${esc(studio.name)}</h1>`,
    place ? `<p>${esc(place)}</p>` : '',
    about ? `<p>${esc(about)}</p>` : '',
    where ? `<p><a href="https://www.google.com/maps/search/?api=1&amp;query=${where.latitude},${where.longitude}">Directions</a></p>` : '',
    hours.length ? `<h2>Opening hours</h2><ul>${hours.map((d) => `<li>${cap(d.day)}: ${d.open}–${d.close}</li>`).join('')}</ul>` : '',
    upcoming.length
      ? `<h2>Upcoming classes</h2><ul>${upcoming.map((c) => {
        const lasting = weeklyPath(studio, c);
        const date = esc(when(c.startTime || c.start_time));
        const exact = esc(classSharePath(c.uuid));
        return `<li><a href="${lasting ? esc(lasting) : exact}">${esc(c.name || c.title || 'Class')}</a> · ${lasting ? `<a href="${exact}" rel="nofollow">${date}</a>` : date} · ${esc(credits(c.credits))}</li>`;
      }).join('')}</ul>`
      : '',
    weeklyList(studio, classes),
    `<p>Book ${esc(studio.name)} classes in the Tamareen app, with credits that work at every studio on Tamareen.</p>`,
    getApp,
    '</main>',
  ].join('');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': studio.hostOnly ? 'SportsOrganization' : 'ExerciseGym',
    name: studio.name,
    ...(about ? { description: about } : {}),
    url: studioUrl(studio),
    ...(studio.hostOnly ? { location: { '@type': 'Place', address: address(studio) } } : { address: address(studio) }),
    ...(where && !studio.hostOnly ? { geo: where } : {}),
    ...(hours.length && !studio.hostOnly ? {
      openingHoursSpecification: hours.map((d) => ({
        '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${cap(d.day)}`, opens: d.open, closes: d.close,
      })),
    } : {}),
  };
  return { bodyHtml, jsonLd };
}

/** Head tags for a shared link. `preview` null → a generic Tamareen preview that isn't indexed. */
export function renderSharedHead(route, preview) {
  const url = `${SITE_URL}${preview?.canonicalPath || routePath(route)}`;
  const title = preview ? `${preview.searchTitle || preview.title} | Tamareen` : 'Tamareen – Book fitness classes in Beirut';
  const ogTitle = preview ? preview.title : 'Tamareen';
  const description = preview?.description || 'Book pilates, reformer, yoga, dance and cycling classes in Beirut with one credit wallet.';
  const image = preview?.image && /^https:\/\//.test(preview.image) ? preview.image : DEFAULT_IMAGE;
  const big = image === DEFAULT_IMAGE || image.startsWith(`${SITE_URL}/og/`);
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${preview && !preview.noindex ? 'index, follow, max-image-preview:large' : 'noindex'}" />`,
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
    ...(preview?.jsonLd ? [jsonScript(preview.jsonLd)] : []),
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
    // Readable text for search engines and AI tools that don't run JavaScript.
    // The web app replaces it as soon as it starts.
    .replace('<div id="root"></div>', `<div id="root">${preview?.bodyHtml || ''}</div>`)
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
