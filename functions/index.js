// Serves shared class / studio links (/class/<id>, /gym/<id>) with that class's or
// studio's own title, photo and description, so WhatsApp, iMessage, Instagram and
// Google show a real preview. The page then loads the normal web app.
//
// Photos are stored behind signed links that expire after an hour, which link-preview
// apps can't use. So the preview points at a short, permanent tamareen.app address
// (/og/class/<id>.jpg, /og/gym/<id>.jpg) and this function fetches a fresh copy.
import { onRequest } from 'firebase-functions/v2/https';
import { fillShell, sharedRoute, loadPreview } from './preview.mjs';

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

const OG_PATH = /^\/og\/(class|gym)\/([^/]+?)\.jpg$/;

async function sendPhoto(kind, id, res) {
  const preview = await loadPreview({ kind, id }, API_BASE).catch(() => null);
  const src = preview?.image && /^https:\/\//.test(preview.image) ? preview.image : `${SITE_URL}/brand/og-image.png`;
  const img = await fetch(src, { signal: AbortSignal.timeout(6000) });
  if (!img.ok) {
    res.redirect(302, `${SITE_URL}/brand/og-image.png`);
    return;
  }
  res.set('Content-Type', img.headers.get('content-type') || 'image/jpeg');
  res.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.status(200).send(Buffer.from(await img.arrayBuffer()));
}

export const sharedLink = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 15, maxInstances: 10 },
  async (req, res) => {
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

    let html;
    let found = false;
    let shell;
    try {
      shell = await getShell();
      const route = sharedRoute(req.path);
      if (route) {
        const preview = await loadPreview(route, API_BASE).catch(() => null);
        if (preview?.image) preview.image = `${SITE_URL}/og/${route.kind}/${encodeURIComponent(route.id)}.jpg`;
        html = fillShell(shell, route, preview);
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
    res.set('Cache-Control', found ? 'public, max-age=0, s-maxage=300' : 'public, max-age=0, s-maxage=60');
    res.status(200).send(html);
  },
);
