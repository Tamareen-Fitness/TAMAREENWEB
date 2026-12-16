// Read-only calls to the Tamareen backend for the public web pages.
// These are the same endpoints the app uses for guests (no sign-in).

export const API_BASE = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export interface Studio {
  uuid: string;
  name: string;
  description?: string | null;
  location?: string | null;
  area?: string | null;
  imageUrl?: string | null;
  images?: string[];
  hostOnly?: boolean;
  /** Short name for tamareen.app/<slug>, set by an admin. */
  slug?: string | null;
  cancellationGracePeriodHours?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  /** Amenity ids (older studios may hold names). */
  amenities?: string[];
  isOpen?: boolean | null;
  openStatus?: 'open' | 'closed' | 'unknown';
}

export interface ClassItem {
  uuid: string;
  name?: string;
  title?: string;
  description?: string | null;
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  credits?: number;
  capacity?: number;
  seatsLeft?: number;
  isFull?: boolean;
  isEvent?: boolean;
  gymId?: string;
  location?: string | null;
  imageUrl?: string | null;
  images?: string[];
  level?: string | null;
  womenOnly?: boolean;
  host?: { uuid: string; name: string; imageUrl?: string | null; area?: string | null; hostOnly?: boolean } | null;
  /** Class types (interest ids) the studio ticked. */
  categories?: string[];
}

export interface ClassDetails {
  class: ClassItem;
  seatsLeft: number;
  isFull: boolean;
  availabilityStatus: 'open' | 'full' | 'unavailable';
  waitlistCount: number;
  schedules: ClassItem[];
}

export class NotFoundError extends Error {}

// ---------- answers that came inside the page ----------
// Studio and class pages arrive with the answers they need (share/pagedata.mjs on the
// website's server), so they show at once instead of asking the server in the US.
declare global { interface Window { __PRELOAD__?: Record<string, unknown> } }
const preloadKey = (path: string, body: object) => {
  const b = body as Record<string, unknown>;
  const sorted = Object.keys(b).sort().reduce<Record<string, unknown>>((o, k) => { o[k] = b[k]; return o; }, {});
  return `${path} ${JSON.stringify(sorted)}`;
};
const fromPage = (path: string, body: object): { hit: boolean; data?: unknown } => {
  const store = typeof window !== 'undefined' ? window.__PRELOAD__ : undefined;
  const key = preloadKey(path, body);
  if (!store || !(key in store)) return { hit: false };
  const data = store[key];
  delete store[key]; // used once: anything asked again later comes fresh from the server
  return { hit: true, data };
};

// ---------- small photos ----------
// Photo links from the server expire hourly and change every time, so browsers can't
// keep them and always download the full-size original. Each one is swapped for a
// fixed tamareen.app address that serves a small copy (share/photos.mjs) and is kept.
const PHOTO_SOURCE = /^https:\/\/tamareen-media\.s3\.[a-z0-9-]+\.amazonaws\.com\/(uploads\/[^?#]+)/;
const originals = new Map<string, string>();
const smallUrl = (url: string, owner: string | null) => {
  const m = owner ? url.match(PHOTO_SOURCE) : null;
  if (!m) return url;
  const small = `/img/800/${m[1]}?h=${owner}`;
  originals.set(small, url);
  return small;
};
const ownerOf = (o: Record<string, unknown>, parent: string | null) => {
  if (typeof o.uuid !== 'string') return parent;
  if ('startTime' in o || 'start_time' in o) return `c:${o.uuid}`;
  if ('name' in o) return `g:${o.uuid}`;
  return parent;
};
function smallPhotos<T>(value: T, owner: string | null = null): T {
  if (typeof value === 'string') return smallUrl(value, owner) as unknown as T;
  if (Array.isArray(value)) return value.map((v) => smallPhotos(v, owner)) as unknown as T;
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    const mine = ownerOf(o, owner);
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(o)) out[k] = smallPhotos(v, mine);
    return out as T;
  }
  return value;
}
/** The same small photo at another width (240 for thumbnails, 480 cards, 800/1200 headers). */
export const sized = (src: string | null | undefined, width: number) =>
  src && src.startsWith('/img/800/') ? src.replace('/img/800/', `/img/${width}/`) : src || null;
/** A small copy failed: show the original once instead. True when it swapped. */
export const retryOriginal = (img: HTMLImageElement) => {
  const path = img.getAttribute('src') || '';
  const original = originals.get(path.replace(/^\/img\/\d+\//, '/img/800/'));
  if (!original || img.dataset.original) return false;
  img.dataset.original = '1';
  img.src = original;
  return true;
};

async function post<T>(path: string, body: object): Promise<T> {
  const pre = fromPage(path, body);
  if (pre.hit) return smallPhotos(pre.data as T);
  if (!API_BASE) throw new Error('VITE_API_BASE_URL is not set');
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!json?.success) {
    const msg = String(json?.error?.message || `request failed (${res.status})`);
    if (/not found|not approved|invalid/.test(msg)) throw new NotFoundError(msg);
    throw new Error(msg);
  }
  return smallPhotos(json.success.data as T);
}

export const getClassDetails = (classId: string) =>
  post<ClassDetails>('/class/details', { classId, includeSchedules: true });

export const getStudio = async (gymId: string): Promise<Studio> => {
  const list = await post<Studio[]>('/gyms/list', { gymId, pageSize: 1 });
  if (!list?.[0]) throw new NotFoundError('studio not found');
  return list[0];
};

/**
 * A studio by its short name (tamareen.app/<short name>). Only trusts an exact
 * match: a backend that doesn't know short names would list every studio.
 */
export const getStudioBySlug = async (slug: string): Promise<Studio> => {
  const list = await post<Studio[]>('/gyms/list', { slug, includeHostOnly: true, pageSize: 2 });
  const hits = (list || []).filter((g) => g.slug === slug);
  if (hits.length !== 1) throw new NotFoundError('studio not found');
  return hits[0];
};

/** tamareen.app/c/<code> → the class's long id (backend /links/resolve). */
export const classIdFromCode = async (code: string): Promise<string> => {
  const found = await post<{ kind: string; id: string }>('/links/resolve', { classCode: code }).catch((e) => {
    // An older backend without short links answers "not found" too.
    throw e instanceof NotFoundError ? e : new NotFoundError(String(e?.message || 'link not found'));
  });
  if (found?.kind !== 'class' || !found.id) throw new NotFoundError('class not found');
  return found.id;
};

export const listStudioClasses = (gymId: string) =>
  post<ClassItem[]>('/classes/list', { gymId, pageSize: 100 });

export interface Amenity { uuid?: string; id?: string; name: string }
export const getAmenities = () => post<Amenity[]>('/amenities/list', {});

export const getSimilarStudios = async (gymId: string) =>
  (await post<{ items: Studio[] }>('/gym/similar', { gymId, page: 1, pageSize: 10 }))?.items || [];

export const getSimilarClasses = async (classId: string) =>
  (await post<{ items: ClassItem[] }>('/class/similar', { classId, page: 1, pageSize: 10 }))?.items || [];

/** Every item of a list, 100 at a time (the server's page size). */
const postAll = async <T,>(path: string, body: object, maxPages = 20): Promise<T[]> => {
  const all: T[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const items = await post<T[]>(path, { ...body, page, pageSize: 100 });
    all.push(...(items || []));
    if (!items || items.length < 100) break;
  }
  return all;
};

/** What the "type + place" pages need: class types, upcoming classes and studios. */
export const getCatalog = async () => {
  const [interests, classes, studios] = await Promise.all([
    post<{ id: string; name: string }[]>('/interests/list', { pageSize: 1000 }),
    postAll<ClassItem>('/classes/list', {}),
    postAll<Studio>('/gyms/list', { includeHostOnly: true }),
  ]);
  return { interests: interests || [], classes, studios };
};

export interface HomeData {
  upcomingEvents: ClassItem[];
  gymsNearYou: Studio[];
  recommendedClasses: ClassItem[];
  randomClasses: ClassItem[];
}
export const getHome = () => post<HomeData>('/home/main', {});

/** What's on, public fields only (share/explore.mjs), from the website's own server. */
export interface PublicStudio { uuid: string; name: string; area?: string; slug?: string; logo?: string; cover?: string }
export interface ExploreList { events: ClassItem[]; classes: ClassItem[]; studios: PublicStudio[]; updatedAt: string | null }
declare global { interface Window { __EXPLORE__?: ExploreList } }
export const getExplore = async (): Promise<ExploreList> => {
  // The page arrives with the list already in it; ask again only if it doesn't.
  if (typeof window !== 'undefined' && window.__EXPLORE__) return smallPhotos(window.__EXPLORE__);
  const res = await fetch('/api/explore', { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`explore ${res.status}`);
  return smallPhotos(await res.json());
};

// ---------- display helpers ----------

const TZ = 'Asia/Beirut';

export const classTitle = (c: ClassItem) => String(c.name || c.title || 'Class').trim();
export const classImage = (c: ClassItem) => c.images?.[0] || c.imageUrl || null;
export const studioImage = (s: Studio) => s.imageUrl || s.images?.[0] || null;

/** Every photo, for the header carousel (the app swipes through them). */
export const photoList = (...lists: (string | null | undefined | (string | null | undefined)[])[]) => {
  const out: string[] = [];
  for (const l of lists) for (const u of Array.isArray(l) ? l : [l]) if (u && !out.includes(u)) out.push(u);
  return out;
};

/** The app's level names: easy/medium/hard → Beginner/Intermediate/Advanced. */
export const levelLabel = (level?: string | null) => {
  const l = String(level || '').trim().toLowerCase();
  if (l === 'easy' || l === 'beginner') return 'Beginner';
  if (l === 'medium' || l === 'intermediate') return 'Intermediate';
  if (l === 'hard' || l === 'advanced') return 'Advanced';
  return '';
};

/** "Open" / "Closed" from the studio's opening hours, like the app; '' when unknown. */
export const openLabel = (s: Studio) => (s.openStatus === 'open' ? 'Open' : s.openStatus === 'closed' ? 'Closed' : '');

/** "Wednesday, Dec 16", the app's schedule date heading. */
export const longDay = (iso: string) => {
  const d = new Date(iso);
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(d);
  const md = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short', day: 'numeric' }).format(d);
  return `${wd}, ${md}`;
};

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));

export const formatShortDay = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso));

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso)).toUpperCase();

export const dayKey = (iso: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));

/** "Today", "Tomorrow" or "Sun 13", like the app's day chips. */
export const dayChipLabel = (iso: string) => {
  const key = dayKey(iso);
  const today = dayKey(new Date().toISOString());
  const tomorrow = dayKey(new Date(Date.now() + 86400000).toISOString());
  if (key === today) return 'Today';
  if (key === tomorrow) return 'Tomorrow';
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric' }).format(new Date(iso));
};

/** "Today 6:00 PM" / "Sun 13 · 6:00 PM": the app's formatShortSessionLabel. */
export const whenChip = (iso: string) => {
  const day = dayChipLabel(iso);
  return day === 'Today' || day === 'Tomorrow' ? `${day} ${formatTime(iso)}` : `${day} · ${formatTime(iso)}`;
};

export const creditsLabel = (credits?: number) => {
  const n = Number(credits || 0);
  if (n <= 0) return 'Free';
  return `${n} credit${n === 1 ? '' : 's'}`;
};

/** The app's formatFreeCancelLabel: "Free cancel until 3:00 PM" / "until Fri 3:00 PM" / "until 20 Dec, 3:00 PM". */
export const freeCancelLabel = (iso: string, hours: number) => {
  const deadline = new Date(new Date(iso).getTime() - hours * 3600000);
  const now = new Date();
  if (!(hours > 0) || deadline.getTime() <= now.getTime()) return '';
  const time = formatTime(deadline.toISOString());
  const days = Math.round((Date.parse(dayKey(deadline.toISOString())) - Date.parse(dayKey(now.toISOString()))) / 86400000);
  if (days === 0) return `Free cancel until ${time}`;
  if (days < 7) {
    const wd = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short' }).format(deadline);
    return `Free cancel until ${wd} ${time}`;
  }
  const dm = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }).format(deadline);
  return `Free cancel until ${dm}, ${time}`;
};

/** "Area, Location" without repeating the area when the address already has it. */
export const placeLine = (area?: string | null, location?: string | null) => {
  const a = String(area || '').trim();
  const l = String(location || '').trim();
  if (!a) return l;
  if (!l || l.toLowerCase().includes(a.toLowerCase())) return l || a;
  return `${a}, ${l}`;
};

export const isUpcoming = (c: ClassItem) => new Date(c.endTime || c.startTime).getTime() > Date.now();
