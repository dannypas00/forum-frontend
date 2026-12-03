/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_TYPE?: string
  /** Spring origin, e.g. `https://api.example.com`. Unset: same origin (dev proxy). */
  readonly VITE_SPRING_BASE_URL?: string
  /** HTTP Basic credentials for Spring. Bundled into the client — dev use only. */
  readonly VITE_SPRING_USERNAME?: string
  readonly VITE_SPRING_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
