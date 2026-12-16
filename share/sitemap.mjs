// Sitemaps for search engines: every live studio and upcoming class, read from the
// same public data the app shows. Plain JS, used by the hosting function.
import { studioSharePath } from './routes.mjs';

const SITE_URL = 'https://tamareen.app';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function post(apiBase, path, body) {
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  const json = await res.json();
  const data = json?.success?.data;
  if (!Array.isArray(data)) throw new Error(`${path} no list`);
  return data;
}

/**
 * Every item of a list, page by page (the server gives at most 100 at a time).
 * Stops at `maxPages` so a fault can't loop forever (100 x 200 = 20,000 items).
 */
async function postAll(apiBase, path, body, maxPages = 200) {
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const items = await post(apiBase, path, { ...body, page, pageSize: 100 });
    all.push(...items);
    if (items.length < 100) break;
  }
  return all;
}

/** /sitemap.xml: points at the fixed pages and the live list. */
export function sitemapIndex() {
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemap-pages.xml</loc></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-live.xml</loc><lastmod>${now}</lastmod></sitemap>
</sitemapindex>
`;
}

/** /sitemap-live.xml: studios (their main address) and upcoming classes. */
export async function liveSitemap(apiBase) {
  const [studios, classes] = await Promise.all([
    postAll(apiBase, '/gyms/list', { includeHostOnly: true }),
    postAll(apiBase, '/classes/list', {}),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const now = Date.now();
  const urls = new Map();
  for (const g of studios) {
    if (!g?.uuid || g.inactive || g.deleted) continue;
    urls.set(`${SITE_URL}${studioSharePath(g)}`, { lastmod: today, priority: '0.8' });
  }
  for (const c of classes) {
    const start = new Date(c?.startTime || c?.start_time).getTime();
    if (!c?.uuid || !(start > now) || c.deleted) continue;
    urls.set(`${SITE_URL}/class/${encodeURIComponent(c.uuid)}`, { lastmod: today, priority: '0.6' });
  }
  const body = [...urls].map(([loc, u]) => `  <url><loc>${esc(loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}
