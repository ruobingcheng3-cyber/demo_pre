export type TtsProvider = 'piper' | 'browser';

const normalizeProvider = (value: string | undefined): TtsProvider => {
  if (value === 'browser') {
    return 'browser';
  }

  return 'piper';
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const provider = normalizeProvider(import.meta.env.VITE_TTS_PROVIDER);
const endpoint = stripTrailingSlash(import.meta.env.VITE_LOCAL_TTS_ENDPOINT || '/api/local-tts');

export const ttsConfig = {
  provider,
  localEndpoint: endpoint,
  localVoice: import.meta.env.VITE_LOCAL_TTS_VOICE || 'zh_CN-huayan-x_low',
  localProxyTarget: import.meta.env.VITE_LOCAL_TTS_PROXY_TARGET || 'http://127.0.0.1:5000',
};

export const getTtsProviderLabel = (): string => {
  if (ttsConfig.provider === 'piper') {
    return 'Piper 本地 TTS';
  }

  return '浏览器 TTS';
};

export const getTtsProviderHint = (): string => {
  if (ttsConfig.provider === 'piper') {
    return `本地服务地址 ${ttsConfig.localEndpoint}`;
  }

  return '使用浏览器 SpeechSynthesis';
};
