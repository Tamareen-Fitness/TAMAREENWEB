export type WeeklyRoute = { kind: 'weekly'; studio: string; name: string };
type StudioLike = { uuid?: string; slug?: string | null } | null | undefined;
type ClassLike = { uuid?: string; name?: string; title?: string; isEvent?: boolean; startTime?: string } | null | undefined;
export function weeklyPath(studio: StudioLike, c: ClassLike): string | null;
export function weeklyRoute(pathname: string): WeeklyRoute | null;
export function weeklyDates<C>(classes: C[], nameSlug: string, now?: number): C[];
export function weeklyPattern(dates: { startTime?: string }[]): string;
