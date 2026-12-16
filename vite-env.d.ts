/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  /** Website-only Google key, locked to tamareen.app and the free Maps Embed API. */
  readonly VITE_GOOGLE_MAPS_EMBED_KEY?: string;
}
