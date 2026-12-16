export type TypePlaceRoute = { kind: 'types' } | { kind: 'type'; type: string; place: string };
export interface Place { slug: string; name: string }
export const PLACES: Place[];
export function typeSlug(name: string): string;
export function typeLabel(name: string): string;
export function typePlacePath(type: { name: string }, place?: Place): string;
export function typePlaceRoute(pathname: string): TypePlaceRoute | null;
export function studioPlace(studio: { area?: string | null; location?: string | null }): string;
export interface ClassType<C, S> { id: string; name: string; slug: string; classes: C[]; studios: S[] }
export function groupByType<C, S>(lists: { interests: { id?: string; uuid?: string; name: string }[]; classes: C[]; studios: S[] }, now?: number): ClassType<C, S>[];
