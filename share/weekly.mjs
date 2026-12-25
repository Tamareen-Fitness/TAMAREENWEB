// Lasting pages for weekly classes: tamareen.app/<studio short name>/<class name>,
// e.g. /velo-beirut/sweat-and-tone. One page per class name at a studio (all its
// repeating dates together), so search engines have an address that doesn't expire
// every week. Single dates (/class/<id>, /c/<code>) point to it as their main address,
// and a past date leads to the next ones. Events keep their own pages.
// Plain JS with no dependencies: used by the hosting function, the sitemap and the web app.
import { isShortName, classSharePath, studioSharePath } from './routes.mjs';
import { typeSlug, loadCatalog, studioPlace, groupByType, typePlacePath } from './places.mjs';

const SITE_URL = 'https://tamareen.app';
const TZ = 'Asia/Beirut';
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const startOf = (c) => new Date(c?.startTime || c?.start_time).getTime();
const nameOf = (c) => String(c?.name || c?.title || '').trim();
const isEvent = (c) => !!(c?.isEvent || c?.is_event);

/** The lasting address of a regular class, or null (events, studios without a short name, nameless classes). */
export function weeklyPath(studio, c) {
  if (!studio || !c || isEvent(c) || !isShortName(studio.slug)) return null;
  const slug = typeSlug(nameOf(c));
  return slug && slug.length <= 80 ? `/${studio.slug}/${slug}` : null;
}

/** /velo-beirut/sweat-and-tone → { kind: 'weekly', studio: 'velo-beirut', name: 'sweat-and-tone' }; else null. */
export function weeklyRoute(pathname) {
  const m = String(pathname || '').replace(/\/+$/, '').toLowerCase().match(/^\/([^/]+)\/([^/]+)$/);
  if (!m || !isShortName(m[1]) || !NAME.test(m[2]) || m[2].length > 80) return null;
  return { kind: 'weekly', studio: m[1], name: m[2] };
}

/** The upcoming dates of one weekly class from a studio's class list, soonest first. */
export function weeklyDates(classes, nameSlug, now = Date.now()) {
  const seen = new Set();
  return (classes || [])
    .filter((c) => c?.uuid && !c.deleted && !isEvent(c) && typeSlug(nameOf(c)) === nameSlug && startOf(c) > now && !seen.has(c.uuid) && seen.add(c.uuid))
    .sort((a, b) => startOf(a) - startOf(b));
}

const fmt = (ms, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts }).format(new Date(ms));
const timeOf = (ms) => fmt(ms, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** "Mondays at 7:00 PM", "Mondays and Wednesdays at 6:30 PM", "Mondays 7:00 PM, Fridays 6:00 PM". */
export function weeklyPattern(dates) {
  if (!dates.length) return '';
  const first = startOf(dates[0]);
  const slots = new Map();
  for (const c of dates.filter((d) => startOf(d) < first + 14 * 86400000)) {
    const day = fmt(startOf(c), { weekday: 'long' });
    const t = timeOf(startOf(c));
    slots.set(`${day} ${t}`, { day, t });
  }
  const list = [...slots.values()].sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day)).slice(0, 5);
  const days = [...new Set(list.map((s) => s.day))].map((d) => `${d}s`);
  const times = new Set(list.map((s) => s.t));
  const and = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  if (times.size === 1) return `${and(days)} at ${list[0].t}`;
  return list.map((s) => `${s.day}s ${s.t}`).join(', ');
}

// ---------- server side ----------

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };
const when = (ms) => `${fmt(ms, { weekday: 'short', day: 'numeric', month: 'short' })} · ${timeOf(ms)}`;
const credits = (n) => (Number(n || 0) <= 0 ? 'Free' : `${Number(n)} credit${Number(n) === 1 ? '' : 's'}`);
const LEVELS = { easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' };

/**
 * Everything the page needs for /<studio>/<class>. null = no such studio.
 * { found: false } = the studio exists but has no upcoming dates of that class (page kept, "no dates right now").
 */
export async function loadWeekly(route, apiBase) {
  const catalog = await loadCatalog(apiBase);
  const studio = catalog.studios.find((s) => s?.slug === route.studio && !s.inactive && !s.deleted);
  if (!studio) return null;
  const studioClasses = catalog.classes.filter((c) => (c.gymId || c.gym_id) === studio.uuid);
  const dates = weeklyDates(studioClasses, route.name);
  const studioPath = studioSharePath(studio);
  if (!dates.length) {
    // Paused (or renamed) class: the page stays up and keeps its place in search, says
    // so, and shows what else is on at the studio. Search engines drop it in their own time.
    const guess = route.name.replace(/-and-/g, ' & ').replace(/-/g, ' ');
    const label = guess.charAt(0).toUpperCase() + guess.slice(1);
    const others = new Map();
    for (const c of studioClasses) {
      const p = startOf(c) > Date.now() ? weeklyPath(studio, c) : null;
      if (p && !others.has(p)) others.set(p, nameOf(c));
    }
    return {
      found: false,
      studio,
      title: `${label} at ${studio.name}`,
      description: `${label} at ${studio.name} has no dates right now. See what else is on at ${studio.name} and book with Tamareen.`,
      canonicalPath: `/${studio.slug}/${route.name}`,
      appPath: studio.uuid ? `/gym/${encodeURIComponent(studio.uuid)}` : '/',
      bodyHtml: [
        '<main class="px-6 py-10 text-white">',
        `<p>Weekly class at <a href="${esc(studioPath)}">${esc(studio.name)}</a></p>`,
        `<h1>${esc(label)}</h1>`,
        `<p>No dates right now. Classes often pause and come back: <a href="${esc(studioPath)}">see what's on at ${esc(studio.name)}</a>.</p>`,
        others.size ? `<h2>Other weekly classes at ${esc(studio.name)}</h2><ul>${[...others].map(([p, n]) => `<li><a href="${esc(p)}">${esc(n)}</a></li>`).join('')}</ul>` : '',
        '</main>',
      ].join(''),
    };
  }
  const next = dates[0];
  const name = nameOf(next);
  const path = `/${studio.slug}/${route.name}`;
  const title = `${name} at ${studio.name}`;
  const pattern = weeklyPattern(dates);
  const place = studioPlace(studio);
  const about = clip(next.description, 600);
  const facts = [
    next.durationMinutes ? `${next.durationMinutes} min` : '',
    LEVELS[next.level] || '',
    credits(next.credits),
    next.womenOnly ? 'Women only' : '',
  ].filter(Boolean).join(' · ');
  const types = groupByType(catalog).filter((t) => t.classes.length && t.classes.some((c) => c.uuid === next.uuid));
  const description = clip(`${name} at ${studio.name}${place ? `, ${place}` : ''}: ${pattern}. ${facts}.${about ? ` ${about}` : ''}`, 158);
  const listed = dates.slice(0, 12);
  const bodyHtml = [
    '<main class="px-6 py-10 text-white">',
    `<p>Weekly class at <a href="${esc(studioPath)}">${esc(studio.name)}</a>${place ? ` · ${esc(place)}` : ''}</p>`,
    `<h1>${esc(name)}</h1>`,
    `<p>${esc(pattern)}</p>`,
    facts ? `<p>${esc(facts)}</p>` : '',
    about ? `<p>${esc(about)}</p>` : '',
    `<h2>Next dates</h2><ul>${listed.map((c) => `<li><a href="${esc(classSharePath(c.uuid))}" rel="nofollow">${esc(when(startOf(c)))}</a>${c.isFull ? ' · Full' : ''}</li>`).join('')}</ul>`,
    types.length ? `<p>More like this: ${types.map((t) => `<a href="${typePlacePath(t)}">${esc(t.name)} classes in Beirut</a>`).join(' · ')}</p>` : '',
    `<p>Book ${esc(name)} in the Tamareen app, with credits that work at every studio on Tamareen.</p>`,
    '</main>',
  ].join('');
  const address = {
    '@type': 'PostalAddress',
    ...(studio.location ? { streetAddress: String(studio.location).trim() } : {}),
    addressLocality: String(studio.area || '').trim() || 'Beirut',
    addressCountry: 'LB',
  };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      ...listed.slice(0, 8).map((c) => ({
        '@type': 'Event',
        name: title,
        ...(about ? { description: about } : {}),
        url: `${SITE_URL}/class/${encodeURIComponent(c.uuid)}`,
        startDate: c.startTime || c.start_time,
        ...(c.endTime || c.end_time ? { endDate: c.endTime || c.end_time } : {}),
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: studio.name, address },
        organizer: { '@type': 'Organization', name: studio.name, url: `${SITE_URL}${studioPath}` },
        offers: { '@type': 'Offer', url: `${SITE_URL}/class/${encodeURIComponent(c.uuid)}`, availability: c.isFull ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock' },
      })),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Tamareen', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: studio.name, item: `${SITE_URL}${studioPath}` },
          { '@type': 'ListItem', position: 3, name, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };
  return {
    found: true,
    studio,
    title,
    description,
    canonicalPath: path,
    image: next.images?.[0] || next.imageUrl || studio.imageUrl || studio.images?.[0] || null,
    ogClassId: next.uuid,
    appPath: `/class/${encodeURIComponent(next.uuid)}`,
    bodyHtml,
    jsonLd,
  };
}

/** Every weekly class with upcoming dates, for the sitemap. */
export async function weeklySitemapPaths(apiBase) {
  const { classes, studios } = await loadCatalog(apiBase);
  const byId = new Map(studios.filter((s) => !s.inactive && !s.deleted).map((s) => [s.uuid, s]));
  const now = Date.now();
  const paths = new Set();
  for (const c of classes) {
    if (c?.deleted || startOf(c) <= now) continue;
    const p = weeklyPath(byId.get(c.gymId || c.gym_id), c);
    if (p) paths.add(p);
  }
  return [...paths];
}
