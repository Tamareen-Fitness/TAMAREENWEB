// What's on (/explore/): the public list of classes, events and studios.
//
// The website's server code asks the backend for the app's home data, keeps ONLY the
// public fields below, and serves that to browsers. Browsers never call the backend for
// this page, so they never see internal fields (commission, instructor ids, etc.).
// The same public list is written into the page HTML, so Google reads real classes.

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const https = (v) => (typeof v === 'string' && /^https:\/\//.test(v) ? v : undefined);
const firstPhoto = (x) => https(Array.isArray(x.images) ? x.images.find((u) => https(u)) : undefined) || https(x.imageUrl);

/** A class or event: name, time, length, level, credits, photo, spots — nothing else. */
export const publicClass = (c, studios) => {
  const gymId = str(c.gymId) || str(c.gym_id);
  const s = gymId ? studios.get(gymId) : undefined;
  return {
    uuid: str(c.uuid),
    name: str(c.name) || str(c.title) || 'Class',
    startTime: str(c.startTime) || str(c.start_time),
    durationMinutes: num(c.durationMinutes),
    level: str(c.level),
    credits: num(c.credits),
    imageUrl: firstPhoto(c),
    seatsLeft: num(c.seatsLeft),
    isFull: c.isFull === true,
    isEvent: c.isEvent === true || c.is_event === true,
    womenOnly: c.womenOnly === true,
    gymId,
    host: s ? { uuid: s.uuid, name: s.name, area: s.area } : undefined,
  };
};

/** A studio: name, area, logo, cover — nothing else. */
export const publicStudio = (s) => ({
  uuid: str(s.uuid),
  name: str(s.name) || 'Studio',
  area: str(s.area),
  slug: str(s.slug),
  logo: https(s.imageUrl),
  cover: firstPhoto(s),
});

const upcoming = (c, now) => {
  const t = Date.parse(c.startTime || '');
  return Number.isFinite(t) && t > now;
};

/**
 * The app's home data → the public What's on list. Hidden, unapproved, deleted and past
 * classes are dropped; classes are de-duplicated, sorted by time and capped at 12.
 */
export const toPublicExplore = (home, now = Date.now()) => {
  const gyms = (home?.gymsNearYou || []).filter((s) => s && s.uuid && !s.deleted);
  const studios = new Map(gyms.map((s) => [s.uuid, publicStudio(s)]));
  const ok = (c) => c && c.uuid && !c.hidden && !c.deleted && (!c.approval_status || c.approval_status === 'approved');
  const byTime = (a, b) => Date.parse(a.startTime) - Date.parse(b.startTime);
  const events = (home?.upcomingEvents || []).filter(ok).map((c) => publicClass(c, studios)).filter((c) => upcoming(c, now)).sort(byTime);
  const seen = new Set(events.map((c) => c.uuid));
  const classes = [...(home?.recommendedClasses || []), ...(home?.randomClasses || []), ...(home?.forYouToday || [])]
    .filter(ok)
    .map((c) => publicClass(c, studios))
    .filter((c) => upcoming(c, now) && !c.isEvent && !seen.has(c.uuid) && seen.add(c.uuid))
    .sort(byTime)
    .slice(0, 12);
  return { events, classes, studios: [...studios.values()], updatedAt: new Date(now).toISOString() };
};

/** Drop anything that has started since the list was saved (for old copies). */
export const freshen = (list, now = Date.now()) => ({
  ...list,
  events: (list.events || []).filter((c) => upcoming(c, now)),
  classes: (list.classes || []).filter((c) => upcoming(c, now)),
});

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const when = (iso) => {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Beirut' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Beirut' });
  return `${day} · ${time}`;
};
const classLine = (c) => {
  const bits = [when(c.startTime), c.durationMinutes ? `${c.durationMinutes} min` : '', ({ easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' })[String(c.level || '').toLowerCase()] || '', c.credits != null ? `${c.credits} credits` : '', c.womenOnly ? 'Ladies only' : ''].filter(Boolean);
  const at = c.host?.name ? ` at ${esc(c.host.name)}${c.host.area ? `, ${esc(c.host.area)}` : ''}` : '';
  return `<li><a href="/class/${encodeURIComponent(c.uuid)}">${esc(c.name)}</a>${at}: ${esc(bits.join(' · '))}</li>`;
};

/** Plain HTML of the list for search engines; the app replaces it once it starts. */
export const exploreBodyHtml = (list) => {
  const parts = [
    '<main class="px-6 py-10 text-white">',
    "<h1>What's on in Beirut</h1>",
    '<p>Upcoming classes and fitness events at boutique studios in Beirut. Book them with credits in the Tamareen app.</p>',
  ];
  if (list.events?.length) parts.push('<h2>Upcoming events</h2><ul>', ...list.events.map(classLine), '</ul>');
  if (list.classes?.length) parts.push('<h2>Classes</h2><ul>', ...list.classes.map(classLine), '</ul>');
  if (list.studios?.length) {
    parts.push('<h2>Studios</h2><ul>', ...list.studios.map((s) => `<li><a href="/${s.slug ? encodeURIComponent(s.slug) : `gym/${encodeURIComponent(s.uuid)}`}">${esc(s.name)}</a>${s.area ? `, ${esc(s.area)}` : ''}</li>`), '</ul>');
  }
  parts.push('</main>');
  return parts.join('');
};

/** The list as a script the page reads on start, so it needs no second request. */
export const exploreDataScript = (list) =>
  `<script>window.__EXPLORE__=${JSON.stringify(list).replace(/</g, '\\u003c')}</script>`;
