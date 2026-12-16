// Writes static HTML for every page so search engines (and first paint) get real content.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render, pages, exploreHead, exploreIntroHtml, SITE_URL } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

for (const page of Object.keys(pages)) {
  const { html, head, path: route } = render(page);
  const out = template.replace('<!--seo-head-->', head).replace('<!--app-html-->', html);
  const file = path.join(dist, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, out);
  console.log(`prerendered ${route} (${(out.length / 1024).toFixed(0)} KB)`);
}

// Shell for pages that load live data in the browser (class, studio, explore).
// shell.html keeps the <!--seo-head--> marker: share/preview.mjs fills it per shared link.
const shell = template.replace('<!--app-html-->', '');
fs.writeFileSync(path.join(dist, 'shell.html'), shell);
// What's on is served by the website's server code (functions/index.js), which puts the
// live, public-only class list into this frame. No static /explore/index.html, or hosting
// would serve that instead.
fs.writeFileSync(path.join(dist, 'explore-shell.html'), template.replace('<!--seo-head-->', exploreHead()).replace('<!--app-html-->', exploreIntroHtml));
fs.rmSync(path.join(dist, 'explore'), { recursive: true, force: true });

// A copy of today's public What's on list, used only if the backend is down when a fresh
// server copy starts (so the page is never empty).
const { toPublicExplore } = await import(pathToFileURL(path.join(root, 'share', 'explore.mjs')).href);
const apiBase = String(process.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
if (/^https?:\/\//.test(apiBase)) {
  try {
    const res = await fetch(`${apiBase}/home/main`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000) });
    const json = await res.json();
    const list = toPublicExplore(json?.success?.data ?? json?.data ?? {});
    fs.writeFileSync(path.join(dist, 'explore-snapshot.json'), JSON.stringify(list));
    console.log(`saved What's on copy (${list.classes.length} classes, ${list.events.length} events, ${list.studios.length} studios)`);
  } catch (e) {
    console.warn(`What's on copy not saved: ${e.message}`);
  }
}
// /class/* and /gym/* are served this file (see firebase.json) until per-link previews exist.
fs.writeFileSync(path.join(dist, 'web-shell.html'), template.replace('<!--seo-head-->', exploreHead()).replace('<!--app-html-->', ''));
console.log('wrote shell.html, web-shell.html and explore-shell.html');

const today = new Date().toISOString().slice(0, 10);
const urls = [...Object.values(pages), { path: '/explore/' }].map((p) => `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`);
// /sitemap.xml itself is made by the hosting function: it lists this file plus every studio and class.
fs.writeFileSync(path.join(dist, 'sitemap-pages.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log('wrote sitemap-pages.xml');
