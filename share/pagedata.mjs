// Studio and class pages arrive with their information already in the page, so the
// browser shows them at once instead of asking the server in the US (two round trips).
// The website's server asks the same questions the page would ask, keeps each answer
// for 60 seconds, and writes them into the page as window.__PRELOAD__.

const KEEP_MS = 60_000;
const WAIT_MS = 2500; // slower than this: send the page without, the browser asks itself
const memo = new Map();

/** Same key the browser computes in config/api.ts (keys sorted, so order never matters). */
export function preloadKey(path, body) {
  const sorted = Object.keys(body || {}).sort().reduce((o, k) => { o[k] = body[k]; return o; }, {});
  return `${path} ${JSON.stringify(sorted)}`;
}

async function ask(apiBase, path, body) {
  const key = `${apiBase} ${preloadKey(path, body)}`;
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.data;
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(WAIT_MS),
  });
  const json = await res.json().catch(() => null);
  if (!json?.success) return undefined; // not kept: the browser asks and shows its own message
  const data = json.success.data;
  if (memo.size > 500) memo.clear();
  memo.set(key, { at: Date.now(), data });
  return data;
}

/**
 * The answers a page needs, keyed like the browser's own requests. Mirrors
 * pages/web/StudioPage.tsx and ClassPage.tsx: keep the two in step.
 */
export async function loadPageData(route, apiBase) {
  const out = {};
  const take = async (path, body) => {
    const data = await ask(apiBase, path, body).catch(() => undefined);
    if (data !== undefined) out[preloadKey(path, body)] = data;
    return data;
  };

  if (route.kind === 'gym' || route.kind === 'short') {
    let id = route.id;
    if (route.kind === 'short') {
      const list = await take('/gyms/list', { slug: route.slug, includeHostOnly: true, pageSize: 2 });
      id = Array.isArray(list) ? list.find((s) => s?.slug === route.slug)?.uuid || list[0]?.uuid : null;
    }
    if (!id) return out;
    await Promise.all([
      take('/gyms/list', { gymId: id, pageSize: 1 }),
      take('/classes/list', { gymId: id, pageSize: 100 }),
      take('/amenities/list', {}),
      take('/gym/similar', { gymId: id, page: 1, pageSize: 10 }),
    ]);
    return out;
  }

  if (route.kind === 'class' || route.kind === 'code') {
    let id = route.id;
    if (route.kind === 'code') {
      const found = await take('/links/resolve', { classCode: route.code });
      id = found?.kind === 'class' ? found.id : null;
    }
    if (!id) return out;
    const details = await take('/class/details', { classId: id, includeSchedules: true });
    const gymId = details?.class?.gymId || details?.class?.host?.uuid;
    await Promise.all([
      gymId ? take('/gyms/list', { gymId, pageSize: 1 }) : null,
      take('/amenities/list', {}),
      take('/class/similar', { classId: id, page: 1, pageSize: 10 }),
    ]);
    return out;
  }
  return out;
}

/** <script> that hands the answers to the page ("<" escaped so no text can end the script). */
export function preloadScript(data) {
  if (!data || !Object.keys(data).length) return '';
  return `<script>window.__PRELOAD__=${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
