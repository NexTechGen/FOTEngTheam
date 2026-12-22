/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DOWNLOAD_REQUEST_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
