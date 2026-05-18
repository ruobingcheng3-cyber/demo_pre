/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TTS_PROVIDER?: 'piper' | 'browser';
  readonly VITE_LOCAL_TTS_ENDPOINT?: string;
  readonly VITE_LOCAL_TTS_VOICE?: string;
  readonly VITE_LOCAL_TTS_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
