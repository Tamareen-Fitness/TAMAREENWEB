// What's on (/explore/), "Tonight in Beirut": built by the website's server from the
// public class, studio and class-type lists, in the markup of docs/explore-v3.html.
//
// - Only public fields are kept (toTonightData); browsers never call the backend here.
// - Every number, time and story comes from the data; times are Beirut time.
// - The page works without JavaScript (filters are plain links and a GET form);
//   a few lines of script switch days in place and keep "In 25 min" current.

import { classSharePath, studioSharePath } from './routes.mjs';
import { weeklyPath } from './weekly.mjs';

const SITE = 'https://tamareen.app';
const TZ = 'Asia/Beirut';
import { storeClickHref } from './storeclicks.mjs';
const DAY_MS = 86_400_000;
const WEEK_DAYS = 7;
const KEEP_DAYS = 8; // sessions kept in the cached list
const LATE_HOUR = 21; // from 9 PM the page looks at tomorrow
const NEW_STUDIO_DAYS = 30;

// ---------- public data ----------

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const https = (v) => (typeof v === 'string' && /^https:\/\//.test(v) ? v : undefined);
const firstPhoto = (x) => https(Array.isArray(x?.images) ? x.images.find((u) => https(u)) : undefined) || https(x?.imageUrl) || https(x?.image_url);

/**
 * Raw lists from the backend → the public data the page is built from. Nothing else
 * (no instructors, commission, capacity, bookings) leaves this function.
 */
export function toTonightData({ classes = [], studios = [], interests = [] }, now = Date.now()) {
  const until = now + KEEP_DAYS * DAY_MS;
  const sessions = [];
  const seen = new Set();
  for (const c of classes) {
    if (!c || !c.uuid || c.hidden || c.deleted || seen.has(c.uuid)) continue;
    if (c.approval_status && c.approval_status !== 'approved') continue;
    const startTime = str(c.startTime) || str(c.start_time);
    const t = Date.parse(startTime || '');
    if (!Number.isFinite(t) || t <= now || t > until) continue;
    seen.add(c.uuid);
    sessions.push({
      uuid: c.uuid,
      name: str(c.name) || str(c.title) || 'Class',
      startTime: new Date(t).toISOString(),
      durationMinutes: num(c.durationMinutes),
      level: str(c.level),
      credits: num(c.credits),
      imageUrl: firstPhoto(c),
      isFull: c.isFull === true,
      isEvent: c.isEvent === true || c.is_event === true,
      womenOnly: c.womenOnly === true || c.women_only === true,
      gymId: str(c.gymId) || str(c.gym_id),
      types: (Array.isArray(c.categories) ? c.categories : []).filter((x) => typeof x === 'string').slice(0, 8),
    });
  }
  sessions.sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  const used = new Set(sessions.map((s) => s.gymId));
  const publicStudios = studios
    .filter((s) => s && s.uuid && !s.deleted && used.has(s.uuid))
    .map((s) => ({
      uuid: s.uuid,
      name: str(s.name) || 'Studio',
      area: areaOf(s),
      slug: str(s.slug),
      cover: firstPhoto(s),
      logo: https(s.imageUrl) || https(s.image_url),
      createdAt: str(s.created_at) || str(s.createdAt),
    }));
  const types = interests
    .filter((i) => i && (i.id || i.uuid) && str(i.name))
    .map((i) => ({ id: i.id || i.uuid, name: str(i.name) }));
  return { updatedAt: new Date(now).toISOString(), sessions, studios: publicStudios, types };
}

/** Ask the backend for the three public lists (classes and studios page by page). */
export async function fetchTonightLists(apiBase, timeoutMs = 4000) {
  const ask = async (path, body) => {
    const res = await fetch(`${apiBase}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
    const json = await res.json().catch(() => null);
    if (!json?.success) throw new Error(`${path} failed`);
    return json.success.data;
  };
  const pages = async (path, body) => {
    const out = [];
    for (let page = 1; page <= 5; page += 1) {
      const items = await ask(path, { ...body, page, pageSize: 100 });
      if (!Array.isArray(items)) break;
      out.push(...items);
      if (items.length < 100) break;
    }
    return out;
  };
  const [classes, studios, interests] = await Promise.all([
    pages('/classes/list', {}),
    pages('/gyms/list', { includeHostOnly: true }),
    ask('/interests/list', { pageSize: 1000 }),
  ]);
  return { classes, studios, interests: Array.isArray(interests) ? interests : [] };
}

/** The older What's on shape (events, classes, studios) for /api/explore. */
export const toOldExploreShape = (data) => {
  const studios = new Map((data?.studios || []).map((s) => [s.uuid, s]));
  const withHost = (s) => {
    const st = studios.get(s.gymId);
    const { types, ...rest } = s;
    return { ...rest, host: st ? { uuid: st.uuid, name: st.name, area: st.area } : undefined };
  };
  return {
    events: (data?.sessions || []).filter((s) => s.isEvent).map(withHost),
    classes: (data?.sessions || []).filter((s) => !s.isEvent).slice(0, 12).map(withHost),
    studios: (data?.studios || []).map(({ createdAt, ...st }) => ({ ...st, logo: undefined })),
    updatedAt: data?.updatedAt || null,
  };
};

/** The studio's neighbourhood, else the last plain-Latin part of its address ("Verdun"). */
/** Street names people know better as the neighbourhood. */
const AREA_ALIASES = { armenia: 'Mar Mikhael', 'armenia street': 'Mar Mikhael' };

function areaOf(s) {
  if (str(s.area)) return str(s.area);
  // Split on both commas (English and Arabic "،"), drop the country/city, plus codes and long bits.
  const all = String(s.location || '').split(/[,،]/).map((x) => x.trim()).filter(Boolean);
  const parts = all
    .filter((x) => !/^(lebanon|bayrut|beirut)$/i.test(x) && !/\d/.test(x) && !/[^\u0000-\u024F\s'’.-]/.test(x) && x.length <= 30);
  if (parts.length) return AREA_ALIASES[parts[parts.length - 1].toLowerCase()] || parts[parts.length - 1];
  // Only a street code and the city: say the city, so the board always shows "Studio · Area".
  return all.some((x) => /^(bayrut|beirut)$/i.test(x)) ? 'Beirut' : undefined;
}

/** Drop sessions that have started since the data was saved. */
export const freshenTonight = (data, now = Date.now()) => ({
  ...data,
  sessions: (data?.sessions || []).filter((s) => Date.parse(s.startTime) > now),
});

// ---------- Beirut time ----------

const fmt = (opts) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...opts });
const F = {
  ymd: fmt({ year: 'numeric', month: '2-digit', day: '2-digit' }),
  hour: fmt({ hour: 'numeric', hourCycle: 'h23' }),
  time: fmt({ hour: 'numeric', minute: '2-digit', hour12: true }),
  weekday: fmt({ weekday: 'long' }),
  wd: fmt({ weekday: 'short' }),
  dm: new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'long' }),
  d: fmt({ day: 'numeric' }),
  offset: new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' }),
};
const dayKey = (ms) => {
  const p = Object.fromEntries(F.ymd.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const hourOf = (ms) => Number(F.hour.format(new Date(ms)));
const timeOf = (ms) => F.time.format(new Date(ms)); // "6:00 PM"
const offsetOf = (ms) => (F.offset.formatToParts(new Date(ms)).find((x) => x.type === 'timeZoneName')?.value || 'GMT+02:00').replace('GMT', '') || '+02:00';
/** "2026-12-17T18:00+02:00" for <time datetime>. */
const localIso = (ms) => {
  const [h, m] = timeOf(ms).replace(/\s?[AP]M$/, '').split(':').map(Number);
  const pm = /PM$/.test(timeOf(ms));
  const hh = String((h % 12) + (pm ? 12 : 0)).padStart(2, '0');
  return `${dayKey(ms)}T${hh}:${String(m).padStart(2, '0')}${offsetOf(ms)}`;
};
const noonOf = (key) => Date.parse(`${key}T12:00:00+02:00`);
const addDays = (key, n) => dayKey(noonOf(key) + n * DAY_MS);
/** "Today" / "Tomorrow" / "Fri 18". */
const chipLabel = (key, todayKey) => (key === todayKey ? 'Today' : key === addDays(todayKey, 1) ? 'Tomorrow' : `${F.wd.format(new Date(noonOf(key)))} ${F.d.format(new Date(noonOf(key)))}`);
/** "today" / "tomorrow" / "Fri 18" for sentences. */
const dayWords = (key, todayKey) => {
  const l = chipLabel(key, todayKey);
  return l === 'Today' || l === 'Tomorrow' ? l.toLowerCase() : l;
};
const longDate = (key) => `${F.weekday.format(new Date(noonOf(key)))} ${F.dm.format(new Date(noonOf(key)))}`;

/** "In 25 min", "In 1 h 25 min", "Tomorrow", "Sat". */
export function relativeTime(startMs, now) {
  const mins = Math.max(0, Math.round((startMs - now) / 60_000));
  if (dayKey(startMs) !== dayKey(now) && mins >= 6 * 60) {
    return dayKey(startMs) === addDays(dayKey(now), 1) ? 'Tomorrow' : F.wd.format(new Date(startMs));
  }
  if (mins < 1) return 'Starting now';
  if (mins < 60) return `In ${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `In ${h} h ${m} min` : `In ${h} h`;
}

// ---------- the page model ----------

const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
/** "Stretching / flexibility" → "Stretching"; "HIIT / cardio" → "HIIT". */
const shortType = (name) => String(name).split('/')[0].trim();
const weekNumber = (ms) => Math.floor(ms / (7 * DAY_MS));

/**
 * Everything the page shows, for this moment and these filters.
 * query: { day?: 'today'|'tomorrow'|'YYYY-MM-DD', type?: slug, all?: '1' }
 */
export function buildTonight(data, now = Date.now(), query = {}) {
  const sessions = (data?.sessions || []).filter((s) => Date.parse(s.startTime) > now);
  const studios = new Map((data?.studios || []).map((s) => [s.uuid, s]));
  const typeName = new Map((data?.types || []).map((t) => [t.id, t.name]));
  const todayKey = dayKey(now);
  const tomorrowKey = addDays(todayKey, 1);
  const leftToday = sessions.filter((s) => dayKey(Date.parse(s.startTime)) === todayKey);
  const mode = hourOf(now) >= LATE_HOUR || !leftToday.length ? 'tomorrow' : 'tonight';
  const focusKey = mode === 'tonight' ? todayKey : tomorrowKey;

  const studioOf = (s) => studios.get(s.gymId);
  const place = (s) => [studioOf(s)?.name, studioOf(s)?.area].filter(Boolean).join(' · ');
  const photoOf = (s) => s.imageUrl || studioOf(s)?.cover || null;

  // The board: the next 5 on the day the page is about (tonight, or tomorrow) - never later days.
  // At most one class per studio, so one busy studio can't fill the board.
  const board = [];
  const boardStudios = new Set();
  for (const s of sessions) {
    if (board.length === 5) break;
    if (dayKey(Date.parse(s.startTime)) !== focusKey) continue;
    const who = s.gymId || s.uuid;
    if (boardStudios.has(who)) continue;
    boardStudios.add(who);
    board.push(s);
  }
  const shown = new Set(board.map((s) => s.uuid));
  const moreCount = sessions.filter((s) => dayKey(Date.parse(s.startTime)) === focusKey && !shown.has(s.uuid)).length;

  // This week: next 7 days.
  const weekEnd = now + WEEK_DAYS * DAY_MS;
  const week = sessions.filter((s) => Date.parse(s.startTime) < weekEnd);

  // Pick a type: the 4 class types with the most sessions this week.
  const counts = new Map();
  for (const s of week) for (const id of new Set(s.types)) if (typeName.has(id)) counts.set(id, (counts.get(id) || 0) + 1);
  const tiles = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || typeName.get(a[0]).localeCompare(typeName.get(b[0])))
    .slice(0, 4)
    .map(([id, count]) => {
      const list = week.filter((s) => s.types.includes(id));
      const names = [...new Set(list.map((s) => s.name))].slice(0, 3);
      // A photo from this type's real classes, changing each week.
      const photos = [...new Map(list.filter((s) => s.imageUrl).map((s) => [s.imageUrl.split('?')[0], s])).values()];
      const pick = photos.length ? photos[weekNumber(now) % photos.length] : null;
      return { id, slug: slugify(shortType(typeName.get(id))), word: shortType(typeName.get(id)).toUpperCase(), count, names, photo: pick ? { url: pick.imageUrl, owner: `c:${pick.uuid}` } : null };
    });
  const typeBySlug = new Map([...counts.keys()].map((id) => [slugify(shortType(typeName.get(id))), id]));
  const typeFilter = query.type && typeBySlug.has(query.type) ? { slug: query.type, id: typeBySlug.get(query.type), name: shortType(typeName.get(typeBySlug.get(query.type))) } : null;

  // Stories (rules, v1). Hidden when they have no sessions.
  const stories = [];
  // "{Type} this weekend": the class type with the most classes on the coming Saturday and
  // Sunday (ties: more classes over the whole week, then name). Changes as the schedule does.
  {
    const dow = new Date(noonOf(todayKey)).getUTCDay(); // 0 Sun … 6 Sat
    const sat = dow === 0 ? null : addDays(todayKey, (6 - dow + 7) % 7);
    const sun = dow === 0 ? todayKey : addDays(sat, 1);
    const days = new Set([sat, sun].filter(Boolean));
    const weekend = sessions.filter((s) => days.has(dayKey(Date.parse(s.startTime))));
    const byType = new Map();
    for (const s of weekend) for (const id of new Set(s.types)) if (typeName.has(id)) byType.set(id, (byType.get(id) || 0) + 1);
    const weekCountOf = (id) => week.filter((s) => s.types.includes(id)).length;
    const [topId] = [...byType.entries()]
      .sort((x, y) => y[1] - x[1] || weekCountOf(y[0]) - weekCountOf(x[0]) || String(typeName.get(x[0])).localeCompare(String(typeName.get(y[0]))))[0] || [];
    if (topId) {
      const label = shortType(typeName.get(topId));
      const list = weekend.filter((s) => s.types.includes(topId));
      const picks = list.slice(0, 3);
      const onDays = [...new Set(list.map((s) => dayKey(Date.parse(s.startTime))))].map((k) => F.weekday.format(new Date(noonOf(k))));
      const count = list.length === 1 ? 'One class' : list.length <= 3 ? `${['', '', 'Two', 'Three'][list.length]} ways to move` : `${list.length} ways to move`;
      const withPhoto = list.find((s) => s.imageUrl) || list.find((s) => studioOf(s)?.cover);
      stories.push({
        eyebrow: 'Busiest this weekend',
        titleLines: [label, 'this weekend.'],
        line: `${count} on ${onDays.join(' and ')}.`,
        photo: withPhoto ? { url: withPhoto.imageUrl || studioOf(withPhoto).cover, owner: withPhoto.imageUrl ? `c:${withPhoto.uuid}` : `g:${withPhoto.gymId}` } : null,
        sessions: picks,
        more: { href: `/explore/?type=${slugify(label)}#all`, label: `See all ${label.toLowerCase()} classes` },
      });
    }
  }
  const newest = [...studios.values()]
    .filter((st) => Date.parse(st.createdAt || '') > now - NEW_STUDIO_DAYS * DAY_MS)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .find((st) => week.some((s) => s.gymId === st.uuid));
  if (newest) {
    const list = week.filter((s) => s.gymId === newest.uuid);
    const kinds = [...new Set(list.flatMap((s) => s.types).map((id) => typeName.get(id)).filter(Boolean).map(shortType))].slice(0, 2);
    const firstPhotoSession = list.find((s) => s.imageUrl);
    stories.push({
      eyebrow: 'New on Tamareen',
      titleLines: [`${newest.name}.`],
      line: kinds.length ? `${kinds.map((k, i) => (i ? k.toLowerCase() : k)).join(' and ')}${newest.area ? ` in ${newest.area}` : ''}.` : newest.area ? `Now on Tamareen in ${newest.area}.` : 'Now on Tamareen.',
      photo: newest.cover ? { url: newest.cover, owner: `g:${newest.uuid}` } : firstPhotoSession ? { url: firstPhotoSession.imageUrl, owner: `c:${firstPhotoSession.uuid}` } : null,
      sessions: list.slice(0, 3),
      more: { href: studioSharePath(newest), label: `See ${newest.name}` },
    });
  }

  // Studios with classes this week, busiest first.
  const studioRow = [...studios.values()]
    .map((st) => ({ st, count: week.filter((s) => s.gymId === st.uuid).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || a.st.name.localeCompare(b.st.name));

  // All classes: Today, Tomorrow and the next 4 days.
  const dayKeys = Array.from({ length: 6 }, (_, i) => addDays(todayKey, i));
  const wanted = query.day === 'today' ? todayKey : query.day === 'tomorrow' ? tomorrowKey : dayKeys.includes(query.day) ? query.day : focusKey;
  const filtered = typeFilter ? sessions.filter((s) => s.types.includes(typeFilter.id)) : sessions;
  const days = dayKeys.map((key) => ({
    key,
    label: chipLabel(key, todayKey),
    words: dayWords(key, todayKey),
    long: longDate(key),
    rows: filtered.filter((s) => dayKey(Date.parse(s.startTime)) === key),
  }));
  const weekCount = filtered.filter((s) => Date.parse(s.startTime) < weekEnd).length;

  return {
    now, todayKey, mode, focusKey, updatedAt: data?.updatedAt || null,
    board, moreCount, tiles, stories, studioRow, days, selectedDay: wanted, showAll: query.all === '1', typeFilter, weekCount,
    empty: !sessions.length,
    helpers: { place, photoOf, studioOf, dayWords: (k) => dayWords(k, todayKey) },
  };
}

// ---------- HTML ----------

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PHOTO = /^https:\/\/tamareen-media\.s3\.[a-z0-9-]+\.amazonaws\.com\/(uploads\/[^?#]+)/;
/** A small, lasting copy of a photo (share/photos.mjs). */
const smallPhoto = (photo, width) => {
  const m = photo?.url?.match(PHOTO);
  return m ? `/img/${width}/${m[1]}?h=${photo.owner}` : photo?.url || null;
};
const bg = (url) => (url ? ` style="background-image:url('${esc(url)}')"` : '');
const classHref = (s) => classSharePath(s.uuid);
/** A class's name opens its lasting weekly page (events and studios without a short name: the date itself). */
const nameHref = (s, st) => weeklyPath(st, s) || classHref(s);
/** Book opens the exact date. Search engines are asked to skip it when there's a weekly page: dates go stale. */
const bookAttrs = (s, st) => `href="${classHref(s)}"${weeklyPath(st, s) ? ' rel="nofollow"' : ''}`;
const credits = (s) => (s.credits != null ? `${s.credits} ${s.credits === 1 ? 'credit' : 'credits'}` : '');
/** "Abs & Glutes - Ladies Only" shows as "Abs & Glutes" next to its Ladies only tag. */
const shown = (s) => (s.womenOnly ? s.name.replace(/\s*[-–—|(:]*\s*(ladies|women)[\s-]*only\)?\s*$/i, '').trim() || s.name : s.name);
/** "Vélo Beirut · Concorde" with the studio name linking to its page. */
const placeHtml = (st, ...more) => [st ? `<a class="st" href="${studioSharePath(st)}">${esc(st.name)}</a>` : '', ...[st?.area, ...more].filter(Boolean).map(esc)].filter(Boolean).join(' · ');
const LEVELS = { easy: 'Beginner', beginner: 'Beginner', medium: 'Intermediate', intermediate: 'Intermediate', hard: 'Advanced', advanced: 'Advanced' };
/** The app's level names; unknown values are left out rather than shown raw. */
const levelOf = (s) => LEVELS[String(s.level || '').trim().toLowerCase()] || '';
const tagHtml = (s) => (s.womenOnly ? '<span class="tag">Ladies only</span>' : '');
const timeParts = (ms) => {
  const t = timeOf(ms);
  return { hm: t.replace(/\s?[AP]M$/, ''), ap: t.slice(-2) };
};

const LOGO = '<a class="logo" href="/" aria-label="Tamareen home"><img src="/brand/tamareen-logo.svg" alt="" width="177" height="24"></a>';
const APPLE = '<svg viewBox="0 0 384 512" fill="currentColor" aria-hidden="true" width="22" height="22"> <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" /> </svg>';
const PLAY = '<svg viewBox="0 0 512 512" aria-hidden="true" width="22" height="22"> <path fill="#00d7fe" d="M48 59.5v393c0 9.3 5.3 17.3 13 21.3L289 256 61 38.2c-7.7 4-13 12-13 21.3z" /> <path fill="#00f076" d="M361.3 184.3 104.4 35.7c-11.7-6.8-25.3-6.3-35.9-.4L289 256z" /> <path fill="#ff3a44" d="M68.5 476.7c10.6 5.9 24.2 6.4 35.9-.4l256.9-148.6L289 256z" /> <path fill="#ffd500" d="m443.6 210.2-82.3-47.6L289 256l72.3 72.3 82.3-47.6c25.8-14.9 25.8-55.7 0-70.5z" /> </svg>';
const stores = (from) => `<div class="stores"><a class="store" href="${storeClickHref('ios', from)}" rel="nofollow">${APPLE}<span><small>Download on the</small>App Store</span></a><a class="store" href="${storeClickHref('android', from)}" rel="nofollow">${PLAY}<span><small>Get it on</small>Google Play</span></a></div>`;

function head(model) {
  // Search title says what people type; shared links keep the page's own name.
  const title = 'Fitness Classes in Beirut Today: Pilates, Yoga, Cycling';
  const shareTitle = 'Tonight in Beirut · Classes and studios · Tamareen';
  const description = "See today's and this week's fitness classes at Beirut's boutique studios: pilates, yoga, dance, cycling and more. Book in the Tamareen app.";
  const listed = [...model.board, ...(model.days.find((d) => d.key === model.selectedDay)?.rows || []).slice(0, 12)];
  const seen = new Set();
  const events = listed.filter((s) => !seen.has(s.uuid) && seen.add(s.uuid)).map((s, i) => {
    const st = model.helpers.studioOf(s);
    const start = Date.parse(s.startTime);
    const ev = {
      '@type': 'Event',
      name: s.name,
      startDate: localIso(start),
      ...(s.durationMinutes ? { endDate: localIso(start + s.durationMinutes * 60_000) } : {}),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      url: `${SITE}${classHref(s)}`,
      image: `${SITE}/og/class/${encodeURIComponent(s.uuid)}.jpg?v=2`,
      location: { '@type': 'Place', name: st?.name || 'Beirut', address: { '@type': 'PostalAddress', ...(st?.area ? { addressLocality: st.area } : {}), addressRegion: 'Beirut', addressCountry: 'LB' } },
      ...(st ? { organizer: { '@type': 'Organization', name: st.name, url: `${SITE}${studioSharePath(st)}` } } : {}),
    };
    return { '@type': 'ListItem', position: i + 1, item: ev };
  });
  const jsonLd = { '@context': 'https://schema.org', '@type': 'ItemList', name: title, itemListElement: events };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}/explore/"><meta name="robots" content="index,follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tamareen"><meta property="og:url" content="${SITE}/explore/">
<meta property="og:title" content="${esc(shareTitle)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/brand/og-image.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#121212"><link rel="icon" href="/brand/favicon.png">
<link rel="preload" href="/fonts/anton-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style></head>`;
}

function boardHtml(m) {
  const rows = m.board.map((s) => {
    const ms = Date.parse(s.startTime);
    const { hm, ap } = timeParts(ms);
    const rel = relativeTime(ms, m.now);
    const soon = ms - m.now < 60 * 60_000;
    const where = m.helpers.place(s);
    const label = `Book ${shown(s)}${m.helpers.studioOf(s) ? ` at ${m.helpers.studioOf(s).name}` : ''}, ${m.helpers.dayWords(dayKey(ms))} ${timeOf(ms)}`;
    return `<li class="dep"><time class="tm" datetime="${localIso(ms)}">${hm}<span class="ap">${ap}</span></time>
<div class="dn"><a class="nm" href="${nameHref(s, m.helpers.studioOf(s))}">${esc(shown(s))}</a>${tagHtml(s)}${where ? `<div class="mt">${placeHtml(m.helpers.studioOf(s))}</div>` : ''}</div>
<div class="when${soon ? ' soon' : ''}" data-start="${ms}">${rel}</div><div class="cr">${credits(s)}</div>
<a class="btn" ${bookAttrs(s, m.helpers.studioOf(s))} aria-label="${esc(label)}">Book</a></li>`;
  }).join('');
  const more = m.moreCount ? `<a href="/explore/?day=${m.focusKey}#all">${m.moreCount} more ${m.mode === 'tonight' ? 'tonight' : 'tomorrow'}</a>` : '';
  return `<section class="board" aria-labelledby="soon"><div class="bh"><h2 id="soon">${m.mode !== 'tonight' ? 'First up tomorrow' : m.board.length && Date.parse(m.board[0].startTime) - m.now > 3 * 60 * 60_000 ? 'Up next today' : 'Starting soon'}</h2>${more}</div><ol>${rows}</ol></section>`;
}

function emptyBoardHtml() {
  return `<section class="board" aria-labelledby="soon"><div class="bh"><h2 id="soon">The list is updating</h2></div>
<p class="mt" style="padding:8px 0 18px">Classes will show here in a moment. Meanwhile, every class is in the Tamareen app.</p>
<div class="left">${stores('explore-empty')}</div></section>`;
}

function tilesHtml(m) {
  if (!m.tiles.length) return '';
  const tiles = m.tiles.map((t) => {
    const photo = smallPhoto(t.photo, 800);
    return `<li><a class="vt" href="/explore/?type=${t.slug}#all"${photo ? bg(photo) : ' data-type="1"'}><span class="vw${t.word.length > 9 ? ' xl' : t.word.length > 6 ? ' l' : ''}">${esc(t.word)}</span><span class="vn">${t.count} ${t.count === 1 ? 'class' : 'classes'}<span class="sr"> this week: ${esc(t.names.join(', '))}</span></span></a></li>`;
  }).join('');
  return `<section aria-labelledby="types"><div class="sec"><h2 id="types">Pick a type</h2><p>This week</p></div><ul class="vts">${tiles}</ul>
<p class="alltypes"><a class="more" href="/classes">All types</a></p></section>`;
}

function miniHtml(s, m) {
  const ms = Date.parse(s.startTime);
  const st = m.helpers.studioOf(s);
  const meta = [st?.name, st?.area, levelOf(s)].filter(Boolean).join(' · ');
  const day = m.helpers.dayWords(dayKey(ms));
  const dayShort = day === 'today' ? 'Today' : day === 'tomorrow' ? 'Tmrw' : day.split(' ')[0];
  const label = `Book ${shown(s)}${st ? ` at ${st.name}` : ''}, ${day} ${timeOf(ms)}`;
  return `<li class="mini"><time class="mt2" datetime="${localIso(ms)}"><span>${esc(dayShort)}</span>${timeOf(ms)}</time><div class="mi"><a class="nm" href="${nameHref(s, st)}">${esc(shown(s))}${tagHtml(s)}</a>${meta ? `<div class="mt">${placeHtml(st, levelOf(s))}</div>` : ''}</div>
<div class="cr">${credits(s)}</div><a class="btn" ${bookAttrs(s, st)} aria-label="${esc(label)}">Book</a></li>`;
}

function storiesHtml(m) {
  if (!m.stories.length) return '';
  const arts = m.stories.map((st, i) => {
    const photo = smallPhoto(st.photo, 1200);
    return `<article class="story${i % 2 ? ' flip' : ''}" aria-labelledby="story${i}"><div class="sp2"${bg(photo)}><div class="si"><p class="eb">${esc(st.eyebrow)}</p><h3 id="story${i}">${st.titleLines.map(esc).join('<br>')}</h3><p class="sl1">${esc(st.line)}</p></div></div>
<div class="sl"><ul>${st.sessions.map((s) => miniHtml(s, m)).join('')}</ul><a class="more" href="${esc(st.more.href)}">${esc(st.more.label)}</a></div></article>`;
  }).join('');
  return `<section aria-labelledby="week"><div class="sec"><h2 id="week">This week</h2><p>From this week\u2019s schedule</p></div>${arts}</section>`;
}

const SHOW_ROWS = 6;
function rowHtml(s, m, hidden) {
  const ms = Date.parse(s.startTime);
  const st = m.helpers.studioOf(s);
  const where = m.helpers.place(s);
  const label = `Book ${shown(s)}${st ? ` at ${st.name}` : ''}, ${m.helpers.dayWords(dayKey(ms))} ${timeOf(ms)}`;
  return `<tr${hidden ? ' class="extra" hidden' : ''}><td><time datetime="${localIso(ms)}">${timeOf(ms)}</time></td><td><a class="nm" href="${nameHref(s, st)}">${esc(shown(s))}${tagHtml(s)}</a>${where ? `<span class="sub2">${placeHtml(st)}</span>` : ''}</td><td class="c-st">${placeHtml(st)}</td><td class="c-lv">${esc(levelOf(s))}</td><td class="c-cr">${credits(s)}</td><td><a class="btn" ${bookAttrs(s, st)} aria-label="${esc(label)}">Book</a></td></tr>`;
}

function studiosHtml(m) {
  if (!m.studioRow.length) return '';
  const cards = m.studioRow.map(({ st, count }) => {
    const logo = smallPhoto(st.logo ? { url: st.logo, owner: `g:${st.uuid}` } : null, 240);
    const mark = logo ? `<img src="${esc(logo)}" alt="" width="56" height="56" decoding="async">` : `<span class="ini" aria-hidden="true">${esc(st.name.charAt(0))}</span>`;
    return `<li><a class="stc" href="${studioSharePath(st)}">${mark}<span class="stt"><span class="stn">${esc(st.name)}</span><span class="sta">${esc([st.area, `${count} ${count === 1 ? 'class' : 'classes'}`].filter(Boolean).join(' · '))}</span></span></a></li>`;
  }).join('');
  return `<section aria-labelledby="studios"><div class="sec"><h2 id="studios">Studios</h2><p>${m.studioRow.length} with classes this week</p></div><ul class="sts">${cards}</ul></section>`;
}

function allClassesHtml(m) {
  const typeQ = m.typeFilter ? `&type=${m.typeFilter.slug}` : '';
  const chips = m.days.map((d) => `<button class="chip" type="submit" name="day" value="${d.key}" aria-pressed="${d.key === m.selectedDay}" data-day="${d.key}">${esc(d.label)}</button>`).join('');
  const tables = m.days.map((d) => {
    const on = d.key === m.selectedDay;
    const all = on && m.showAll;
    const rows = d.rows.length
      ? d.rows.map((s, i) => rowHtml(s, m, i >= SHOW_ROWS && !all)).join('')
      : `<tr><td colspan="6" class="none">No ${m.typeFilter ? `${esc(m.typeFilter.name.toLowerCase())} ` : ''}classes ${esc(d.words)}. Try another day.</td></tr>`;
    const more = d.rows.length > SHOW_ROWS && !all
      ? `<a class="more showall" href="/explore/?day=${d.key}${typeQ}&all=1#all" data-day="${d.key}">Show all ${d.rows.length} classes ${esc(d.words)}</a>`
      : '';
    return `<div class="day" data-day="${d.key}"${on ? '' : ' hidden'}><table><caption class="sr">${m.typeFilter ? `${esc(m.typeFilter.name)} classes` : 'Classes'} ${esc(d.words)}, ${esc(d.long)}</caption><thead><tr><th scope="col">Time</th><th scope="col">Class</th><th scope="col">Studio</th><th scope="col">Level</th><th scope="col" class="r">Price</th><th scope="col"><span class="sr">Book</span></th></tr></thead><tbody>${rows}</tbody></table>${more}</div>`;
  }).join('');
  const filterNote = m.typeFilter
    ? `<p class="filt">Showing ${esc(m.typeFilter.name.toLowerCase())} classes. <a href="/explore/?day=${m.selectedDay}#all">Show all types</a></p>`
    : '';
  return `<section aria-labelledby="all"><div class="sec"><h2 id="all">All classes</h2><p>${m.weekCount} this week</p></div>${filterNote}
<form method="get" action="/explore/#all"><div class="fr" role="group" aria-label="Day">${m.typeFilter ? `<input type="hidden" name="type" value="${m.typeFilter.slug}">` : ''}${chips}</div></form>
${tables}</section>`;
}

const SCRIPT = `(()=>{
const store=/android/i.test(navigator.userAgent)?${JSON.stringify(storeClickHref('android', 'explore-header'))}:/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&'ontouchend' in document)?${JSON.stringify(storeClickHref('ios', 'explore-header'))}:null;
if(store)document.querySelectorAll('[data-download]').forEach(a=>a.href=store);
const form=document.querySelector('.fr');
const show=(day)=>{document.querySelectorAll('.day').forEach(d=>d.hidden=d.dataset.day!==day);form.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.day===day)));};
form&&form.addEventListener('click',(e)=>{const b=e.target.closest('.chip');if(!b)return;e.preventDefault();show(b.dataset.day);const u=new URL(location.href);u.searchParams.set('day',b.dataset.day);u.searchParams.delete('all');u.hash='all';history.replaceState(null,'',u);});
document.querySelectorAll('a.showall').forEach(a=>a.addEventListener('click',(e)=>{e.preventDefault();const d=a.closest('.day');d.querySelectorAll('tr.extra').forEach(r=>r.hidden=false);const next=d.querySelector('tr.extra .nm');a.remove();next&&next.focus();}));
const rel=(ms)=>{const n=Date.now(),m=Math.max(0,Math.round((ms-n)/60000));if(m<1)return'Starting now';if(m<60)return'In '+m+' min';if(m>=360)return null;const h=Math.floor(m/60),r=m%60;return'In '+h+' h'+(r?' '+r+' min':'');};
const tick=()=>document.querySelectorAll('.when[data-start]').forEach(el=>{const ms=+el.dataset.start;const t=rel(ms);if(t){el.textContent=t;el.classList.toggle('soon',ms-Date.now()<3600000);}});
setInterval(tick,60000);
})();`;

/** The whole page. */
export function renderTonight(data, now = Date.now(), query = {}) {
  const m = buildTonight(data, now, query);
  const focusDate = longDate(m.focusKey);
  const updated = m.updatedAt ? timeOf(Date.parse(m.updatedAt)) : timeOf(now);
  const line2 = 'in Beirut.';
  const hero = `<section class="hero" aria-labelledby="h1"><div class="wrap hg"><div><p class="eb">Explore · ${esc(focusDate)}</p><h1 id="h1">${m.mode === 'tonight' ? 'Tonight' : 'Tomorrow'}<br><span>${line2}</span></h1>
<p class="lead">${m.mode === 'tonight' ? "What's starting soon across the city's studios." : "What's on tomorrow across the city's studios."} Pick one and book it in the app.</p><p class="livep"><i aria-hidden="true"></i>Live · updated ${esc(updated)}, Beirut time</p></div>
${m.empty ? emptyBoardHtml() : boardHtml(m)}</div></section>`;
  const body = m.empty ? '' : `<div class="wrap">${tilesHtml(m)}${storiesHtml(m)}${studiosHtml(m)}${allClassesHtml(m)}</div>`;
  return `${head(m)}<body>
<a class="skip" href="${m.empty ? '#main' : '#all'}">Skip to classes</a>
<header><div class="wrap hd">${LOGO}
<nav aria-label="Main"><ul><li><a href="/#how">How it works</a></li><li><a href="/#features">Features</a></li><li><a href="/#pricing">Pricing</a></li><li><a href="/explore/" aria-current="page">Explore</a></li><li><a href="/#faq">FAQ</a></li></ul></nav>
<div class="cta"><a class="b2 ghost" href="/partners/">Partner with us</a><a class="b2 lime" href="/#download" data-download>Download app</a></div></div></header>
<main id="main">
${hero}
${body}
</main>
<section class="end" aria-labelledby="move"><h2 id="move">YOUR <span>MOVE.</span></h2><p class="lead">Download Tamareen free. Book any class in seconds.</p>${stores('explore-yourmove')}</section>
<footer><div class="wrap ft"><div class="fl"><a href="/" aria-label="Tamareen home" class="flogo"><img src="/brand/tamareen-logo.svg" alt="" width="133" height="18"></a><p>© ${new Date(now).getUTCFullYear()} Tamareen, a JECG Ventures SAL product</p></div><nav aria-label="Footer"><ul><li><a href="/privacy-policy">Privacy</a></li><li><a href="/support">Support</a></li><li><a href="/partners/">For studios</a></li></ul></nav></div></footer>
<script>${SCRIPT}</script>
</body></html>`;
}

// Styles of docs/explore-v3.html (fonts served from /fonts instead of being inlined),
// plus the few rules the live data needs (filter note, empty day, "All types").
const CSS = `@font-face{font-family:O;src:url(/fonts/outfit-latin.woff2) format('woff2');font-weight:400 700;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:O;src:url(/fonts/outfit-latin-ext.woff2) format('woff2');font-weight:400 700;font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:A;src:url(/fonts/anton-latin.woff2) format('woff2');font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:A;src:url(/fonts/anton-latin-ext.woff2) format('woff2');font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
:root{--pg:#1e1e1f;--panel:#19191a;--deep:#121212;--line:#3a393c;--tx:#f5f5f3;--mu:#c2c2be;--li:#B4E443;--ui:#8e8e91}
*{box-sizing:border-box;margin:0;padding:0} html{scroll-behavior:smooth} ul,ol{list-style:none}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
body{background:var(--pg);color:var(--tx);font-family:O,system-ui,sans-serif;font-size:16px;line-height:1.5}
a{color:inherit;text-decoration:none} button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
:focus-visible{outline:3px solid var(--li);outline-offset:3px;border-radius:12px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:16px;top:-60px;z-index:9;background:var(--li);color:#121212;padding:12px 16px;border-radius:12px;font-weight:600}.skip:focus{top:12px}
.wrap{max-width:1240px;margin:0 auto;padding:0 32px}
header{position:sticky;top:0;z-index:5;background:rgba(18,18,18,.94);backdrop-filter:blur(16px);border-bottom:1px solid #2c2c2e}
.hd{display:flex;align-items:center;justify-content:space-between;height:76px}
.logo{display:flex;align-items:center;min-height:44px} .logo img{height:24px;width:auto;display:block}
nav ul{display:flex;gap:6px} nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;font-size:16px;color:var(--mu);border-radius:10px}
nav a:hover{color:#fff} nav a[aria-current]{color:#fff;box-shadow:inset 0 -2px 0 var(--li)}
.cta{display:flex;gap:10px} .b2{min-height:44px;padding:0 18px;border-radius:12px;display:inline-flex;align-items:center;font-weight:600;font-size:15px}
.ghost{border:1px solid var(--ui);color:#fff} .lime{background:var(--li);color:#121212}
.eb{font-size:14px;letter-spacing:.14em;color:var(--li);font-weight:600;text-transform:uppercase}
.hero{background:var(--deep);padding:64px 0 72px;border-bottom:1px solid #2a2a2c}
.hg{display:grid;grid-template-columns:1fr 1.4fr;gap:56px;align-items:start}
h1{font-family:A;font-weight:400;font-size:clamp(64px,9vw,124px);line-height:.88;text-transform:uppercase;margin-top:18px;letter-spacing:.2px} h1 span{color:var(--li)}
.lead{font-size:19px;color:var(--mu);margin-top:22px;max-width:30em;line-height:1.6}
.livep{display:inline-flex;gap:10px;align-items:center;font-size:15px;color:var(--mu);margin-top:22px} .livep i{width:9px;height:9px;border-radius:50%;background:var(--li);box-shadow:0 0 0 4px rgba(180,228,67,.2)}
.board{background:var(--panel);border:1px solid #2c2c2e;border-radius:24px;padding:6px 24px 10px}
.bh{display:flex;justify-content:space-between;align-items:center;min-height:52px} .bh h2{font-size:14px;letter-spacing:.14em;color:var(--mu);font-weight:600;text-transform:uppercase}
.bh a{font-size:15px;font-weight:600;min-height:44px;display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px}
.dep{display:grid;grid-template-columns:100px minmax(0,1fr) auto auto auto;gap:16px;align-items:center;padding:14px 0;border-top:1px solid #2c2c2e}
.tm{font-family:A;font-size:46px;line-height:1;white-space:nowrap} .ap{font-family:O;font-size:14px;color:var(--mu);margin-left:4px;font-weight:600}
.nm{font-size:17px;font-weight:600} a.nm{display:inline-flex;align-items:center;min-height:44px} a.nm:hover{text-decoration:underline;text-underline-offset:4px}
.mt{font-size:15px;color:var(--mu);margin-top:2px}
a.st{color:var(--tx);text-decoration:underline;text-decoration-color:var(--ui);text-underline-offset:3px} a.st:hover{text-decoration-color:var(--tx)} td.c-st a.st{display:inline-flex;align-items:center;min-height:44px}
.when{font-size:15px;color:var(--mu);text-align:right;white-space:nowrap} .when.soon{color:var(--li);font-weight:600}
.cr{font-size:15px;font-weight:600;text-align:right;white-space:nowrap}
.btn{min-height:44px;min-width:76px;padding:0 20px;border-radius:12px;background:#fff;color:#121212;font-weight:600;font-size:16px;display:inline-flex;align-items:center;justify-content:center}
.btn:hover{background:#e9e9e6}
.tag{margin-left:8px;font-size:14px;font-weight:500;color:var(--li);white-space:nowrap}
.sec{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin:64px 0 22px}
.sec h2{font-family:A;font-weight:400;font-size:clamp(40px,5vw,60px);line-height:1;text-transform:uppercase} .sec p{color:var(--mu);font-size:16px}
.vts{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.vt{position:relative;display:block;aspect-ratio:.82;border-radius:24px;overflow:hidden;background:#121212 center/cover}
.vt::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.9) 62%)}
.vt[data-type]{border:1px solid var(--line)}
.vw{position:absolute;left:20px;right:20px;bottom:46px;z-index:1;font-family:A;font-size:64px;line-height:1;overflow-wrap:anywhere} .vt[data-type] .vw{color:var(--li)}
.vn{position:absolute;left:20px;right:20px;bottom:18px;z-index:1;font-size:15px;color:#e6e6e3}
.vw.l{font-size:clamp(36px,3.6vw,52px)} .vw.xl{font-size:clamp(28px,2.8vw,40px)}
.vt:hover .vw{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:6px}
.alltypes{margin-top:8px}
.story{display:grid;grid-template-columns:1.2fr 1fr;gap:32px;align-items:center} .story.flip{grid-template-columns:1fr 1.2fr} .story.flip .sp2{order:2}
.story+.story{margin-top:40px}
.sp2{position:relative;min-height:440px;border-radius:28px;overflow:hidden;background:#121212 center/cover}
.sp2::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 20%,rgba(0,0,0,.9) 58%)}
.si{position:absolute;left:32px;right:32px;bottom:30px;z-index:1} .si h3{font-family:A;font-weight:400;font-size:clamp(44px,5.4vw,76px);line-height:.9;text-transform:uppercase;margin-top:10px}
.sl1{color:#e6e6e3;margin-top:10px;font-size:17px}
.mini{display:grid;grid-template-columns:96px minmax(0,1fr) auto auto;gap:16px;align-items:center;padding:18px 0;border-top:1px solid var(--line)} .mini:first-child{border-top:0}
.mt2{font-family:A;font-size:24px;line-height:1.05;text-transform:uppercase} .mt2 span{display:block;color:var(--mu);font-size:15px;font-family:O;font-weight:600;letter-spacing:.08em}
.more{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;font-size:16px;font-weight:600;text-decoration:underline;text-underline-offset:4px}
.more::after{content:" →";white-space:pre}
.filt{color:var(--mu);margin:-8px 0 12px} .filt a{display:inline-flex;align-items:center;min-height:44px;color:var(--tx);font-weight:600;text-decoration:underline;text-underline-offset:4px}
.sts{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.stc{display:flex;align-items:center;gap:16px;min-height:88px;padding:16px;border-radius:20px;background:var(--panel);border:1px solid var(--line)}
.stc:hover{border-color:var(--ui)} .stc:hover .stn{text-decoration:underline;text-underline-offset:4px}
.stc img,.stc .ini{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;background:#2a2a2c}
.stc .ini{display:flex;align-items:center;justify-content:center;font-family:A;font-size:26px;color:var(--li)}
.stt{display:flex;flex-direction:column;min-width:0} .stn{font-size:17px;font-weight:600} .sta{font-size:15px;color:var(--mu)}
.fr{display:flex;gap:8px;overflow-x:auto;padding:10px 4px;margin:0 -4px 8px;scrollbar-width:none}
.chip{position:relative;flex:none;height:30px;padding:0 11px;border-radius:8px;border:1px solid #47464a;color:#cfcfcb;font-size:12.5px;line-height:1;display:inline-flex;align-items:center;white-space:nowrap}
.chip::after{content:"";position:absolute;inset:-8px -4px}
.chip[aria-pressed=true]{border:1.5px solid var(--li);color:var(--li);font-weight:500;border-radius:8px 0 8px 0}
table{width:100%;border-collapse:collapse} thead th{font-size:14px;color:var(--mu);font-weight:600;text-align:left;padding:10px 0;letter-spacing:.04em}
td{padding:12px 0;border-top:1px solid var(--line);vertical-align:middle;font-size:16px} td:first-child{font-weight:600;white-space:nowrap;width:100px}
td.c-st,td.c-lv{color:var(--mu)} td.c-cr{text-align:right;font-weight:600;white-space:nowrap;padding-right:16px} td:last-child{width:96px;text-align:right}
td.none{color:var(--mu);white-space:normal;text-align:left;font-weight:400;width:auto;padding:20px 0}
th.r{text-align:right;padding-right:16px}
.sub2{display:none}
.end{margin-top:88px;background:var(--deep);padding:88px 0;text-align:center}
.end h2{font-family:A;font-weight:400;font-size:clamp(72px,11vw,150px);line-height:.9} .end h2 span{color:var(--li)} .end .lead{margin:18px auto 0}
.stores{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px} .store{min-height:52px;padding:0 18px;gap:10px;border-radius:12px;border:1px solid var(--ui);display:inline-flex;align-items:center;font-weight:600;font-size:17px;line-height:1.1;background:#000} .store span{display:flex;flex-direction:column;text-align:left} .store small{font-size:11px;font-weight:500;color:#e6e6e3} .left .stores{justify-content:flex-start;margin:0 0 16px}
footer{background:var(--deep);border-top:1px solid #2a2a2c;padding:28px 0;color:var(--mu);font-size:15px}
.ft{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap} .fl{display:flex;align-items:center;gap:20px;flex-wrap:wrap} .flogo{display:inline-flex;align-items:center;min-height:44px} .flogo img{height:18px;width:auto;display:block} .ft ul{display:flex;gap:4px;flex-wrap:wrap} .ft a{display:inline-flex;min-height:44px;align-items:center;padding:0 10px}
@media(max-width:760px){
 .wrap{padding:0 16px} header nav,.cta .ghost{display:none} .hd{height:64px} .logo img{height:20px}
 .hero{padding:36px 0 40px} .hg{grid-template-columns:1fr;gap:28px} .lead{font-size:17px}
 .board{padding:4px 16px 8px} .dep{grid-template-columns:70px minmax(0,1fr) auto;gap:12px} .tm{font-size:34px} .ap{display:block;margin:2px 0 0;font-size:13px}
 .dep .cr{display:none} .tag{margin:2px 0;display:block;width:max-content} .nm:has(.tag){flex-direction:column;align-items:flex-start;justify-content:center} .dep .when{grid-column:2;text-align:left;margin-top:-6px} .dep .btn{grid-row:1;grid-column:3} .dep .dn{grid-column:2}
 .vts{grid-template-columns:repeat(2,1fr);gap:12px} .vw{font-size:40px;left:14px;right:14px;bottom:46px} .vw.l{font-size:30px} .vw.xl{font-size:24px} .vn{left:14px;right:14px;bottom:12px;font-size:13.5px}
 .story,.story.flip{grid-template-columns:1fr;gap:8px} .story.flip .sp2{order:0} .sp2{min-height:320px} .si{left:20px;right:20px;bottom:22px}
 .sts{grid-template-columns:1fr;gap:10px} .stc{min-height:76px;padding:12px 14px} .stc img,.stc .ini{width:48px;height:48px}
 .mini{grid-template-columns:72px minmax(0,1fr) auto;gap:12px} .mini .cr{display:none} .mt2{font-size:20px}
 thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)} td.c-st,td.c-lv,td.c-cr{display:none} td:first-child{width:76px;font-size:15px}
 .sub2{display:block;font-size:14px;color:var(--mu);margin-top:2px} td:last-child{width:auto}
}`;
