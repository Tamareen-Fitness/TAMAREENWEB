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
  host?: { uuid: string; name: string; imageUrl?: string | null; area?: string | null; hostOnly?: boolean } | null;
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

async function post<T>(path: string, body: object): Promise<T> {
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
  return json.success.data as T;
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
  post<ClassItem[]>('/classes/list', { gymId, pageSize: 60 });

export interface HomeData {
  upcomingEvents: ClassItem[];
  gymsNearYou: Studio[];
  recommendedClasses: ClassItem[];
  randomClasses: ClassItem[];
}
export const getHome = () => post<HomeData>('/home/main', {});

// ---------- display helpers ----------

const TZ = 'Asia/Beirut';

export const classTitle = (c: ClassItem) => String(c.name || c.title || 'Class').trim();
export const classImage = (c: ClassItem) => c.images?.[0] || c.imageUrl || null;
export const studioImage = (s: Studio) => s.imageUrl || s.images?.[0] || null;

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
