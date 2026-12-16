export type SharedRoute = { kind: 'class' | 'gym'; id: string } | { kind: 'short'; slug: string };
export const SITE_PAGES: string[];
export function isShortName(value: unknown): boolean;
export function sharedRoute(pathname: string): SharedRoute | null;
export function routePath(route: SharedRoute): string;
