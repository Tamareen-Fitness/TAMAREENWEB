// Serves shared class / studio links (/class/<id>, /gym/<id>) with that class's or
// studio's own title, photo and description, so WhatsApp, iMessage, Instagram and
// Google show a real preview. The page then loads the normal web app.
import { onRequest } from 'firebase-functions/v2/https';
import { renderSharedPage, fillShell, sharedRoute } from './preview.mjs';

const API_BASE = 'https://tamareen-backend-main-ba4d4212e3eb.herokuapp.com';
// The page shell is read from the live site (kept 60 s), so it always matches the
// assets of whatever website version is deployed.
const SHELL_URL = 'https://tamareen.app/shell.html';
let shellCache = { html: '', at: 0 };
async function getShell() {
  if (shellCache.html && Date.now() - shellCache.at < 60_000) return shellCache.html;
  const res = await fetch(SHELL_URL, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`shell ${res.status}`);
  shellCache = { html: await res.text(), at: Date.now() };
  return shellCache.html;
}

export const sharedLink = onRequest(
  { region: 'us-central1', memory: '256MiB', timeoutSeconds: 10, maxInstances: 10 },
  async (req, res) => {
    let html;
    let found = false;
    let shell;
    try {
      shell = await getShell();
      const out = await renderSharedPage(req.path, shell, API_BASE);
      if (out) ({ html, found } = out);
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
