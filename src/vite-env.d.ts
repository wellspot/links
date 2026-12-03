/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** GA4 measurement ID. Falls back to the production ID when unset. */
  readonly VITE_GA_MEASUREMENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
