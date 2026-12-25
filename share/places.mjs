// "Type + place" pages: tamareen.app/classes/<type>-<place>, e.g. /classes/yoga-beirut,
// and the overview /classes. Built from live data: class types come from the app's
// interests (the same list studios tick when they make a class), so a new type gets
// its page by itself. A page is only indexed (and in the sitemap) while at least
// MIN_STUDIOS studios have upcoming classes of that type: one-studio pages are too thin.
// Plain JS with no dependencies: used by the hosting function, the sitemap and the web app.

const SITE_URL = 'https://tamareen.app';

// Places with their own pages. Only Beirut for now: studios' areas aren't filled in
// yet, and a page per neighbourhood with one studio would be too thin for Google.
export const PLACES = [{ slug: 'beirut', name: 'Beirut' }];

export const MIN_STUDIOS = 2;
const indexable = (t) => t.classes.length > 0 && t.studios.length >= MIN_STUDIOS;

/** "Aerial / pole" → "aerial-pole". */
export const typeSlug = (name) => String(name || '')
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "HIIT / cardio" → "HIIT / cardio"; "yoga" → "Yoga". Names as studios see them in the app. */
export const typeLabel = (name) => {
  const s = String(name || '').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const typePlacePath = (type, place = PLACES[0]) => `/classes/${typeSlug(type.name)}-${place.slug}`;

/** /classes → { kind: 'types' }; /classes/yoga-beirut → { kind: 'type', type: 'yoga', place: 'beirut' }; else null. */
export function typePlaceRoute(pathname) {
  const p = String(pathname || '').replace(/\/+$/, '').toLowerCase();
  if (p === '/classes') return { kind: 'types' };
  const m = p.match(/^\/classes\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
  if (!m) return null;
  const place = PLACES.find((pl) => m[1].endsWith(`-${pl.slug}`));
  if (!place) return null;
  const type = m[1].slice(0, -(place.slug.length + 1));
  return type ? { kind: 'type', type, place: place.slug } : null;
}

const startOf = (c) => new Date(c?.startTime || c?.start_time).getTime();
const categoriesOf = (c) => (Array.isArray(c?.categories) ? c.categories : c?.category ? [c.category] : [])
  .map((k) => (k && typeof k === 'object' ? k.id || k.uuid : k)).filter(Boolean);

/**
 * From the raw lists (interests, upcoming classes, studios) → every type with its
 * upcoming classes and the studios that run them. Types with no class are kept
 * (with empty lists) so their page can say "nothing right now".
 */
export function groupByType({ interests = [], classes = [], studios = [] }, now = Date.now()) {
  const studioById = new Map(studios.filter((s) => s?.uuid && !s.inactive && !s.deleted).map((s) => [s.uuid, s]));
  const seen = new Set();
  const upcoming = classes
    .filter((c) => c?.uuid && !c.deleted && startOf(c) > now && !seen.has(c.uuid) && seen.add(c.uuid))
    .filter((c) => studioById.has(c.gymId || c.gym_id))
    .sort((a, b) => startOf(a) - startOf(b));
  return interests
    .map((i) => ({ id: i.id || i.uuid, name: typeLabel(i.name) }))
    .filter((t) => t.id && t.name && typeSlug(t.name))
    .map((t) => {
      const list = upcoming.filter((c) => categoriesOf(c).includes(t.id));
      const studioIds = [...new Set(list.map((c) => c.gymId || c.gym_id))];
      return {
        ...t,
        slug: typeSlug(t.name),
        classes: list,
        studios: studioIds.map((id) => studioById.get(id)).filter(Boolean)
          .sort((a, b) => String(a.name).localeCompare(String(b.name))),
      };
    })
    .sort((a, b) => b.studios.length - a.studios.length || b.classes.length - a.classes.length || a.name.localeCompare(b.name));
}

// ---------- server side: reading the lists, page text, search labels ----------

async function post(apiBase, path, body) {
  const res = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  const data = (await res.json())?.success?.data;
  if (!Array.isArray(data)) throw new Error(`${path} no list`);
  return data;
}

async function postAll(apiBase, path, body, maxPages = 50) {
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const items = await post(apiBase, path, { ...body, page, pageSize: 100 });
    all.push(...items);
    if (items.length < 100) break;
  }
  return all;
}

// One copy of the lists for every type page, kept 5 minutes in the server function,
// so the backend is asked at most a few times an hour whatever the traffic.
let catalogCache = { at: 0, data: null, apiBase: '' };
export async function loadCatalog(apiBase, maxAgeMs = 5 * 60_000) {
  if (catalogCache.data && catalogCache.apiBase === apiBase && Date.now() - catalogCache.at < maxAgeMs) return catalogCache.data;
  const [interests, classes, studios] = await Promise.all([
    post(apiBase, '/interests/list', { pageSize: 1000 }),
    postAll(apiBase, '/classes/list', {}),
    postAll(apiBase, '/gyms/list', { includeHostOnly: true }),
  ]);
  const data = { interests, classes, studios };
  catalogCache = { at: Date.now(), data, apiBase };
  return data;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TZ = 'Asia/Beirut';
const when = (ms) => {
  const d = new Date(ms);
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true }).format(d).toUpperCase();
  return `${day} · ${time}`;
};
const credits = (n) => (Number(n || 0) <= 0 ? 'Free' : `${Number(n)} credit${Number(n) === 1 ? '' : 's'}`);
/** A studio's neighbourhood when it has one, else the last useful bit of its address. */
export const studioPlace = (s) => {
  const area = String(s?.area || '').trim();
  if (area) return area;
  const parts = String(s?.location || '').split(',').map((x) => x.trim()).filter(Boolean)
    .filter((x) => !/^(lebanon|bayrut|beirut)$/i.test(x) && !/^[A-Z0-9]{4}\+[A-Z0-9]{2,3}$/.test(x) && !/\d/.test(x));
  return parts.length ? parts[parts.length - 1] : '';
};
const lower = (name) => (/^[A-Z]{2,}/.test(name) ? name : name.toLowerCase());
const andList = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** Short facts sentence: "4 studios, 37 upcoming classes". */
const countLine = (t) => `${t.studios.length} studio${t.studios.length === 1 ? '' : 's'} · ${t.classes.length} upcoming class${t.classes.length === 1 ? '' : 'es'}`;

/** Everything the page needs for /classes/<type>-<place> or /classes. null = not a page. */
export async function loadTypePlace(route, apiBase, sharePaths) {
  const { classSharePath, studioSharePath, weeklyPath } = sharePaths;
  const place = PLACES.find((p) => p.slug === (route.place || PLACES[0].slug)) || PLACES[0];
  const types = groupByType(await loadCatalog(apiBase));
  const live = types.filter((t) => t.classes.length > 0);
  const typeLinks = (except) => live.filter((t) => t.slug !== except)
    .map((t) => `<li><a href="${typePlacePath(t, place)}">${esc(t.name)} classes in ${esc(place.name)}</a> (${countLine(t)})</li>`).join('');

  if (route.kind === 'types') {
    const studios = new Set(live.flatMap((t) => t.studios.map((s) => s.uuid)));
    const title = `Fitness classes in ${place.name}`;
    return {
      title,
      description: `Book ${andList(live.slice(0, 5).map((t) => lower(t.name)))} classes and more at ${studios.size} studios in ${place.name}, with one Tamareen credit wallet.`,
      canonicalPath: '/classes',
      indexable: live.length > 0,
      bodyHtml: [
        '<main class="px-6 py-10 text-white">',
        `<h1>${esc(title)}</h1>`,
        `<p>Every type of class you can book on Tamareen in ${esc(place.name)}, with one credit wallet that works at every studio.</p>`,
        live.length ? `<ul>${typeLinks('')}</ul>` : '<p>Nothing scheduled right now. New classes go up every week.</p>',
        '</main>',
      ].join(''),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        url: `${SITE_URL}/classes`,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: live.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t.name} classes in ${place.name}`, url: `${SITE_URL}${typePlacePath(t, place)}` })),
        },
      },
      types: live,
    };
  }

  const type = types.find((t) => t.slug === route.type);
  if (!type) return null;
  const path = typePlacePath(type, place);
  const title = `${type.name} classes in ${place.name}`;
  const studioNames = type.studios.map((s) => s.name);
  const studioBits = type.studios.map((s) => { const p = studioPlace(s); return p ? `${s.name} (${p})` : s.name; });
  const next = type.classes.slice(0, 20);
  const description = type.studios.length
    ? `Book ${lower(type.name)} classes in ${place.name} at ${andList(studioNames.slice(0, 4))}${studioNames.length > 4 ? ' and more' : ''}. ${type.classes.length} upcoming, one credit wallet for every studio.`
    : `${type.name} classes in ${place.name} on Tamareen. Nothing scheduled right now: new classes go up every week.`;
  const studioUrl = (s) => `${SITE_URL}${studioSharePath(s)}`;
  return {
    title,
    description: description.length > 158 ? `${description.slice(0, 157).trimEnd()}…` : description,
    canonicalPath: path,
    indexable: indexable(type),
    bodyHtml: [
      '<main class="px-6 py-10 text-white">',
      `<p><a href="/classes">Fitness classes in ${esc(place.name)}</a></p>`,
      `<h1>${esc(title)}</h1>`,
      type.studios.length
        ? `<p>${type.studios.length === 1 ? 'One studio runs' : `${type.studios.length} studios run`} ${esc(lower(type.name))} classes in and around ${esc(place.name)} on Tamareen: ${esc(andList(studioBits))}. Book any of them with one credit wallet, no membership.</p>`
        : `<p>No ${esc(lower(type.name))} classes are scheduled right now. New classes go up every week.</p>`,
      type.studios.length
        ? `<h2>Studios</h2><ul>${type.studios.map((s) => `<li><a href="${esc(studioSharePath(s))}">${esc(s.name)}</a>${studioPlace(s) ? ` · ${esc(studioPlace(s))}` : ''}</li>`).join('')}</ul>`
        : '',
      next.length
        ? `<h2>Upcoming ${esc(lower(type.name))} classes</h2><ul>${next.map((c) => {
          const s = type.studios.find((x) => x.uuid === (c.gymId || c.gym_id));
          const lasting = weeklyPath ? weeklyPath(s, c) : null;
          return `<li><a href="${esc(lasting || classSharePath(c.uuid))}">${esc(c.name || c.title || 'Class')}</a> · ${esc(s?.name || '')} · <a href="${esc(classSharePath(c.uuid))}"${lasting ? ' rel="nofollow"' : ''}>${esc(when(startOf(c)))}</a> · ${esc(credits(c.credits))}</li>`;
        }).join('')}</ul>`
        : '',
      typeLinks(type.slug) ? `<h2>Other classes in ${esc(place.name)}</h2><ul>${typeLinks(type.slug)}</ul>` : '',
      '</main>',
    ].join(''),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: title,
          url: `${SITE_URL}${path}`,
          about: { '@type': 'Thing', name: `${type.name} classes` },
          ...(type.studios.length ? {
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: type.studios.map((s, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                  '@type': 'ExerciseGym',
                  name: s.name,
                  url: studioUrl(s),
                  address: { '@type': 'PostalAddress', addressLocality: String(s.area || '').trim() || place.name, addressCountry: 'LB' },
                },
              })),
            },
          } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Tamareen', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: `Fitness classes in ${place.name}`, item: `${SITE_URL}/classes` },
            { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}${path}` },
          ],
        },
      ],
    },
    type,
  };
}

/** Addresses for the sitemap: the overview plus every type page run by enough studios. */
export async function typePlaceSitemapPaths(apiBase) {
  const live = groupByType(await loadCatalog(apiBase)).filter(indexable);
  if (!live.length) return [];
  return ['/classes', ...PLACES.flatMap((pl) => live.map((t) => typePlacePath(t, pl)))];
}
