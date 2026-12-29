// Serves shared class / studio links (/class/<id>, /gym/<id>, /<studio short name>, /c/<class code>) with that class's or
// studio's own title, photo and description, so WhatsApp, iMessage, Instagram and
// Google show a real preview. The page then loads the normal web app.
//
// Photos are stored behind signed links that expire after an hour, which link-preview
// apps can't use. So the preview points at a short, permanent tamareen.app address
// (/og/class/<id>.jpg, /og/gym/<id>.jpg) and this function fetches a fresh copy.
import { onRequest } from 'firebase-functions/v2/https';
import sharp from 'sharp';
import { fillShell, sharedRoute, loadPreview } from './preview.mjs';
import { liveSitemap, sitemapIndex } from './sitemap.mjs';
import { typePlaceRoute, loadTypePlace } from './places.mjs';
import { weeklyRoute, loadWeekly, weeklyPath } from './weekly.mjs';
import { classSharePath, studioSharePath, movedStudio } from './routes.mjs';
import { toTonightData, freshenTonight, fetchTonightLists, renderTonight, toOldExploreShape } from './tonight.mjs';
import { loadPageData, preloadScript } from './pagedata.mjs';
import { parsePhotoRequest, smallPhoto, learnPhotoLinks } from './photos.mjs';
import { storeDestination, looksLikeBot } from './storeclicks.mjs';

const SITE_URL = 'https://tamareen.app';
const API_BASE = 'https://tamareen-backend-main-ba4d4212e3eb.herokuapp.com';
// The page shell is read from the live site (kept 60 s), so it always matches the
// assets of whatever website version is deployed.
const SHELL_URL = `${SITE_URL}/shell.html`;
let shellCache = { html: '', at: 0 };
async function getShell() {
  if (shellCache.html && Date.now() - shellCache.at < 60_000) return shellCache.html;
  const res = await fetch(SHELL_URL, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`shell ${res.status}`);
  shellCache = { html: await res.text(), at: Date.now() };
  return shellCache.html;
}

// The homepage, for one-word addresses that aren't a studio's short link
// (so they look exactly as they did before short links).
let homeCache = { html: '', at: 0 };
async function getHome() {
  if (homeCache.html && Date.now() - homeCache.at < 60_000) return homeCache.html;
  const res = await fetch(`${SITE_URL}/index.html`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`home ${res.status}`);
  homeCache = { html: await res.text(), at: Date.now() };
  return homeCache.html;
}

// What's on: the backend's home data, cut down to public fields (share/explore.mjs),
// kept 60 s. If the backend fails or is slow, the last good list is served; on a fresh
// start with the backend down, the copy saved when the site was built. Never an error.
const EXPLORE_FRESH_MS = 60_000;
let exploreCache = { list: null, at: 0 };
let exploreFetch = null;
async function fetchExplore() {
  // Classes, studios and class types, cut down to public fields (share/tonight.mjs).
  return toTonightData(await fetchTonightLists(API_BASE));
}
async function refreshExplore() {
  try {
    exploreFetch ||= fetchExplore().finally(() => { exploreFetch = null; });
    const list = await exploreFetch;
    // An empty answer from a hiccup never replaces a good list.
    const empty = !list.sessions.length;
    if (!empty || !exploreCache.list) exploreCache = { list, at: Date.now() };
  } catch {
    if (!exploreCache.list) {
      const saved = await fetch(`${SITE_URL}/explore-snapshot.json`, { signal: AbortSignal.timeout(3000) })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      // Try the backend again in about 10 s.
      if (saved) exploreCache = { list: saved, at: Date.now() - EXPLORE_FRESH_MS + 10_000 };
    }
  }
}
async function getExplore() {
  if (exploreCache.list) learnPhotoLinks(exploreCache.list);
  if (exploreCache.list) {
    // Old copy: answer with it now, refresh behind the scenes, so a slow backend never slows the page.
    if (Date.now() - exploreCache.at >= EXPLORE_FRESH_MS) refreshExplore();
    return freshenTonight(exploreCache.list);
  }
  await refreshExplore();
  return freshenTonight(exploreCache.list || { sessions: [], studios: [], types: [], updatedAt: null });
}

// The What's on page frame (head, fonts, app script), built with the site.
let exploreShell = { html: '', at: 0 };
async function getExploreShell() {
  if (exploreShell.html && Date.now() - exploreShell.at < 60_000) return exploreShell.html;
  const res = await fetch(`${SITE_URL}/explore-shell.html`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`explore shell ${res.status}`);
  exploreShell = { html: await res.text(), at: Date.now() };
  return exploreShell.html;
}

// Per-address limit on What's on (each server copy counts on its own). Normal visitors
// never get near it; the CDN answers most requests before they arrive here anyway.
const LIMIT_PER_MIN = 120;
const hits = new Map();
function overLimit(req, limit = LIMIT_PER_MIN, map = hits) {
  const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  if (map.size > 5000) for (const [k, v] of map) if (now - v.start > 60_000) map.delete(k);
  const h = map.get(ip);
  if (!h || now - h.start > 60_000) { map.set(ip, { n: 1, start: now }); return false; }
  h.n += 1;
  return h.n > limit;
}

const photoHits = new Map();

const OG_PATH = /^\/og\/(class|gym)\/([^/]+?)\.jpg$/;

/**
 * Every preview photo becomes a 1200x630 card (the shape WhatsApp, iMessage and
 * Instagram expect). Class photos fill it, cropped around the people; studio logos
 * and small images sit centred on the app's charcoal instead of being cut off.
 */
async function toCard(buf, kind) {
  const W = 1200, H = 630;
  const meta = await sharp(buf).metadata();
  const isLogo = kind === 'gym' || (meta.width || 0) < 600;
  if (!isLogo) {
    return sharp(buf).rotate().resize(W, H, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  }
  const side = 420;
  const logo = await sharp(buf).rotate().resize(side, side, { fit: 'contain', background: '#333333' }).toBuffer();
  return sharp({ create: { width: W, height: H, channels: 3, background: '#333333' } })
    .composite([{ input: logo, left: Math.round((W - side) / 2), top: Math.round((H - side) / 2) }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

async function sendPhoto(kind, id, res) {
  const preview = await loadPreview({ kind, id }, API_BASE).catch(() => null);
  const src = preview?.image && /^https:\/\//.test(preview.image) ? preview.image : `${SITE_URL}/brand/og-image.png`;
  const img = await fetch(src, { signal: AbortSignal.timeout(6000) });
  if (!img.ok) {
    res.redirect(302, `${SITE_URL}/brand/og-image.png`);
    return;
  }
  const out = await toCard(Buffer.from(await img.arrayBuffer()), kind);
  res.set('Content-Type', 'image/jpeg');
  res.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.status(200).send(out);
}

export const sharedLink = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 15, maxInstances: 10 },
  async (req, res) => {
    // Store buttons on What's on: count the tap (one log line, no personal data), then go to the store.
    const go = req.path.match(/^\/_go\/(ios|android)\/?$/);
    if (go) {
      const from = typeof req.query?.from === 'string' ? req.query.from.slice(0, 40) : '';
      const dest = storeDestination(go[1], from);
      if (!looksLikeBot(req.get('user-agent'))) console.log(JSON.stringify({ event: 'store_click', store: go[1], from: dest.spot }));
      res.set('Cache-Control', 'no-store');
      res.set('X-Robots-Tag', 'noindex');
      res.redirect(302, dest.url);
      return;
    }
    // A studio's old short name: on to its new one, for good (a class without dates has its own page there).
    const moved = movedStudio(req.path);
    if (moved) {
      const at = req.originalUrl.indexOf('?');
      res.set('Cache-Control', 'public, max-age=0, s-maxage=3600');
      res.redirect(301, moved + (at >= 0 ? req.originalUrl.slice(at) : ''));
      return;
    }
    // Small photos (/img/<width>/<photo path>?h=...). The CDN answers repeat requests,
    // so only a page's first visitor after a new photo ever reaches this.
    if (req.path.startsWith('/img/')) {
      const ask = parsePhotoRequest(req.path, req.query);
      if (!ask) { res.set('Cache-Control', 'public, max-age=3600'); res.status(404).send('Not found'); return; }
      if (overLimit(req, 600, photoHits)) { res.set('Retry-After', '60'); res.set('Cache-Control', 'no-store'); res.status(429).send('Too many requests'); return; }
      try {
        const photo = await smallPhoto(ask, API_BASE);
        if (!photo) { res.set('Cache-Control', 'public, max-age=300, s-maxage=300'); res.status(404).send('Not found'); return; }
        res.set('Content-Type', photo.type);
        // A photo path never changes picture, so everyone may keep it for a year.
        res.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
        res.status(200).send(photo.body);
      } catch {
        res.set('Cache-Control', 'no-store');
        res.status(502).send('Photo unavailable');
      }
      return;
    }

    const og = req.path.match(OG_PATH);
    if (og) {
      let id = og[2];
      try { id = decodeURIComponent(id); } catch { /* keep raw */ }
      try {
        await sendPhoto(og[1], id, res);
      } catch {
        res.redirect(302, `${SITE_URL}/brand/og-image.png`);
      }
      return;
    }

    // What's on: public list as JSON, and the page with the list already in its HTML.
    if (req.path === '/api/explore' || req.path === '/explore' || req.path === '/explore/') {
      if (req.path === '/explore') { res.redirect(301, '/explore/'); return; }
      if (overLimit(req)) {
        res.set('Retry-After', '60');
        res.set('Cache-Control', 'no-store');
        res.status(429).send(req.path === '/api/explore' ? { error: 'Too many requests' } : 'Too many requests, please try again in a minute.');
        return;
      }
      const list = await getExplore();
      res.set('Cache-Control', 'public, max-age=0, s-maxage=60');
      if (req.path === '/api/explore') { res.status(200).json(toOldExploreShape(list)); return; }
      // "Tonight in Beirut": the whole page is built here (share/tonight.mjs). Filters
      // (?day=, ?type=, ?all=1) are plain links, so it works without scripts too.
      const q = (k) => (typeof req.query?.[k] === 'string' ? req.query[k].slice(0, 40) : undefined);
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.status(200).send(renderTonight(list, Date.now(), { day: q('day'), type: q('type'), all: q('all') }));
      return;
    }

    // Sitemaps: the fixed pages (built with the site) plus every studio and upcoming class.
    if (req.path === '/sitemap.xml' || req.path === '/sitemap-live.xml') {
      try {
        const xml = req.path === '/sitemap.xml' ? sitemapIndex() : await liveSitemap(API_BASE);
        res.set('Content-Type', 'application/xml; charset=utf-8');
        // Kept 6 hours: schedules change slowly, and the server is asked at most 4 times a day.
        res.set('Cache-Control', 'public, max-age=3600, s-maxage=21600');
        res.status(200).send(xml);
      } catch {
        res.redirect(302, '/sitemap-pages.xml');
      }
      return;
    }

    // "Type + place" pages: /classes (overview) and /classes/<type>-<place>, e.g. /classes/yoga-beirut.
    const typeRoute = typePlaceRoute(req.path);
    if (typeRoute) {
      let page = null;
      let shell = null;
      let failed = false;
      try {
        shell = await getShell();
        page = await loadTypePlace(typeRoute, API_BASE, { classSharePath, studioSharePath, weeklyPath });
      } catch {
        failed = true; // server busy: shown as a generic page below, search engines told to come back
      }
      if (!shell) {
        res.redirect(302, '/explore/');
        return;
      }
      const preview = page
        ? { ...page, noindex: !page.indexable, appPath: '/' }
        : { title: 'Fitness classes in Beirut', description: 'Book fitness classes in Beirut with one Tamareen credit wallet.', canonicalPath: '/classes', noindex: true, appPath: '/' };
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.set('Cache-Control', page ? 'public, max-age=0, s-maxage=300' : 'public, max-age=0, s-maxage=60');
      // An unknown type is a real "not found" for search engines (the web app still shows a
      // friendly page); a failed lookup is "try again later", so the page keeps its place.
      res.status(page ? 200 : failed ? 503 : 404).send(fillShell(shell, { kind: 'class', id: '' }, preview));
      return;
    }

    // Lasting pages of weekly classes: /<studio short name>/<class name>, e.g. /velo-beirut/sweat-and-tone.
    const weekRoute = weeklyRoute(req.path);
    if (weekRoute) {
      let page = null;
      let shell = null;
      let failed = false;
      try {
        shell = await getShell();
        page = await loadWeekly(weekRoute, API_BASE);
      } catch {
        failed = true;
      }
      if (!shell || (!page && !failed)) {
        // Not a studio of ours: same as any unknown address (the homepage).
        try {
          res.set('Content-Type', 'text/html; charset=utf-8');
          res.set('Cache-Control', 'public, max-age=0, s-maxage=300');
          res.status(404).send(await getHome());
        } catch {
          res.redirect(302, '/');
        }
        return;
      }
      const preview = page
        ? {
          ...page,
          noindex: false,
          image: page.ogClassId && page.image ? `${SITE_URL}/og/class/${encodeURIComponent(page.ogClassId)}.jpg?v=2` : null,
        }
        : { title: 'Tamareen', canonicalPath: weekRoute ? `/${weekRoute.studio}` : '/', noindex: true, appPath: '/' };
      if (preview.image && preview.jsonLd?.['@graph']) preview.jsonLd['@graph'].forEach((n) => { if (n['@type'] === 'Event') n.image = preview.image; });
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.set('Cache-Control', page ? 'public, max-age=0, s-maxage=300' : 'public, max-age=0, s-maxage=60');
      // No upcoming dates: the page stays (a paused class keeps its place); lookup failed: try later.
      res.status(page ? 200 : 503).send(fillShell(shell, { kind: 'class', id: '' }, preview));
      return;
    }

    if (!sharedRoute(req.path)) {
      try {
        res.set('Content-Type', 'text/html; charset=utf-8');
        res.set('Cache-Control', 'public, max-age=0, s-maxage=300');
        res.status(200).send(await getHome());
      } catch {
        res.redirect(302, '/');
      }
      return;
    }
    let html;
    let found = false;
    let shell;
    let preload = '';
    try {
      shell = await getShell();
      const route = sharedRoute(req.path);
      if (route) {
        // The page's own answers come along in the page (see pagedata.mjs), asked at the same time as the preview.
        const [preview, pageData] = await Promise.all([
          loadPreview(route, API_BASE, { full: true }).catch(() => null),
          loadPageData(route, API_BASE).catch(() => ({})),
        ]);
        preload = preloadScript(pageData);
        learnPhotoLinks(pageData);
        if (preview?.image) {
          // Short links show the photo card of the studio or class they lead to.
          const ogKind = route.kind === 'short' ? 'gym' : route.kind === 'code' ? 'class' : route.kind;
          const ogId = route.kind === 'short' ? preview.studioId : route.kind === 'code' ? preview.classId : route.id;
          preview.image = ogId ? `${SITE_URL}/og/${ogKind}/${encodeURIComponent(ogId)}.jpg?v=2` : null;
          if (preview.image && preview.jsonLd) preview.jsonLd.image = preview.image;
        }
        html = fillShell(shell, route, preview);
        if (preload) html = html.replace('</head>', `${preload}</head>`);
        found = !!preview;
      }
    } catch {
      /* fall through to the generic page */
    }
    if (!html && shell) {
      const route = sharedRoute(req.path) || { kind: 'class', id: '' };
      html = fillShell(shell, route, null);
    }
    if (!html) {
      // Shell unreachable: send people to the static fallback page instead of an error.
      res.redirect(302, '/web-shell.html');
      return;
    }
    res.set('Content-Type', 'text/html; charset=utf-8');
    // Let the CDN keep a copy for a few minutes; browsers always ask again.
    // With the page's answers inside, spots left are at most a minute old.
    res.set('Cache-Control', found && !preload ? 'public, max-age=0, s-maxage=300' : 'public, max-age=0, s-maxage=60');
    res.status(200).send(html);
  },
);
