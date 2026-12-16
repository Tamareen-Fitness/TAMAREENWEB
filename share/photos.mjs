// Small, lasting copies of studio and class photos.
//
// Photos live in a private store; the server hands out links that expire after an hour
// and change on every request, so browsers could never keep them and always downloaded
// the full-size original (often 150-250 KB each). Pages now ask for
//   /img/<width>/<photo path>?h=<c|g>:<class or studio id>
// The website's server finds the current link for that photo (through the class or
// studio it belongs to), makes a small WebP copy once, and lets browsers and the CDN
// keep it for a year: a photo path is never reused for a different picture.

import sharp from 'sharp';

export const PHOTO_WIDTHS = [240, 480, 800, 1200];
const KEY = /^uploads\/\d+\/[a-z-]+\/[A-Za-z0-9_-]+\.(jpe?g|png|webp)$/i;
const SOURCE = /^https:\/\/tamareen-media\.s3\.[a-z0-9-]+\.amazonaws\.com\/([^?#]+)/;
const HINT = /^([cg]):([A-Za-z0-9-]{8,64})$/;

/** /img/480/uploads/1/classes/x.jpg?h=c:<id> → { width, key, hint } or null. */
export function parsePhotoRequest(path, query) {
  const m = String(path).match(/^\/img\/(\d+)\/(.+)$/);
  if (!m) return null;
  const width = Number(m[1]);
  let key = m[2];
  try { key = decodeURIComponent(key); } catch { return null; }
  const hint = String(query?.h || '').match(HINT);
  if (!PHOTO_WIDTHS.includes(width) || !KEY.test(key) || !hint) return null;
  return { width, key, hint: { kind: hint[1], id: hint[2] } };
}

// Current link for each photo path, learned from server answers (links last an hour).
const links = new Map();
const LINK_MS = 45 * 60_000;
function learn(value) {
  if (typeof value === 'string') {
    const m = value.match(SOURCE);
    if (m) {
      if (links.size > 5000) links.clear();
      links.set(decodeURIComponent(m[1]), { url: value, at: Date.now() });
    }
  } else if (Array.isArray(value)) value.forEach(learn);
  else if (value && typeof value === 'object') Object.values(value).forEach(learn);
}
const known = (key) => {
  const l = links.get(key);
  return l && Date.now() - l.at < LINK_MS ? l.url : null;
};

/** Remember photo links seen in any answer the website's server already fetched. */
export const learnPhotoLinks = learn;

async function ask(apiBase, path, body) {
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
  });
  const json = await res.json().catch(() => null);
  return json?.success?.data ?? null;
}

// One lookup per class or studio at a time, however many of its photos are asked for.
const lookups = new Map();
function lookUp(hint, apiBase) {
  const k = `${hint.kind}:${hint.id}`;
  if (!lookups.has(k)) {
    const p = (hint.kind === 'c'
      ? ask(apiBase, '/class/details', { classId: hint.id, includeSchedules: false })
      : ask(apiBase, '/gyms/list', { gymId: hint.id, includeHostOnly: true, pageSize: 1 }))
      .then(learn, () => null)
      .finally(() => setTimeout(() => lookups.delete(k), 30_000));
    lookups.set(k, p);
  }
  return lookups.get(k);
}

/** → { body, type } of the small copy, or null when the photo isn't one of that class or studio. */
export async function smallPhoto({ width, key, hint }, apiBase) {
  let url = known(key);
  if (!url) {
    await lookUp(hint, apiBase);
    url = known(key);
  }
  if (!url) return null;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const body = await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 74 })
    .toBuffer();
  return { body, type: 'image/webp' };
}
