export type SharedRoute =
  | { kind: 'class' | 'gym'; id: string }
  | { kind: 'short'; slug: string }
  | { kind: 'code'; code: string };
export const SITE_PAGES: string[];
export const RESERVED: Set<string>;
export function isShortName(value: unknown): boolean;
export function isClassCode(value: unknown): boolean;
export function classShortCode(classId: string): string | null;
export function classSharePath(classId: string): string;
export function studioSharePath(studio: { uuid?: string; slug?: string | null } | null | undefined): string;
export function sharedRoute(pathname: string): SharedRoute | null;
export function routePath(route: SharedRoute): string;
export const RENAMED_STUDIOS: Record<string, string>;
export function movedStudio(pathname: string): string | null;
