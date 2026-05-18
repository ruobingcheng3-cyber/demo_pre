import { ttsConfig, TtsProvider, getTtsProviderLabel } from '@/config/ttsConfig';
import { VoiceConfig } from '@/types/script';

export interface TtsSpeakRequest {
  key: string;
  text: string;
  voice?: VoiceConfig;
  onStart?: () => void;
  onEnd?: () => void;
  onCancel?: () => void;
  onError?: (message: string) => void;
}

type PlaybackFinishReason = 'end' | 'cancel' | 'error';

interface ActivePlayback {
  key: string;
  provider: TtsProvider;
  request: TtsSpeakRequest;
  objectUrl: string | null;
  controller: AbortController | null;
  audio: HTMLAudioElement | null;
  finished: boolean;
}

class TtsService {
  private currentKey: string | null = null;
  private cancelledKeys = new Set<string>();
  private activePlayback: ActivePlayback | null = null;

  isSupported(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    if (ttsConfig.provider === 'browser') {
      return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    }

    return typeof window.fetch === 'function' && typeof window.Audio !== 'undefined';
  }

  getProvider(): TtsProvider {
    return ttsConfig.provider;
  }

  getProviderLabel(): string {
    return getTtsProviderLabel();
  }

  getProviderEndpoint(): string | null {
    if (ttsConfig.provider === 'piper') {
      return ttsConfig.localEndpoint;
    }

    return null;
  }

  getUnavailableReason(): string {
    if (ttsConfig.provider === 'browser') {
      return '当前浏览器不支持 SpeechSynthesis';
    }

    return '当前环境不支持本地音频播放，请检查浏览器音频能力';
  }

  speak(request: TtsSpeakRequest): boolean {
    if (!this.isSupported()) {
      request.onError?.(this.getUnavailableReason());
      return false;
    }

    const trimmed = request.text.trim();
    if (!trimmed) {
      return false;
    }

    if (request.key === this.currentKey) {
      return false;
    }

    this.cancelCurrent();

    if (ttsConfig.provider === 'piper') {
      return this.speakWithPiper(request, trimmed);
    }

    return this.speakWithBrowser(request, trimmed);
  }

  stop(): void {
    if (!this.isSupported()) return;
    this.cancelCurrent();
  }

  resetHistory(): void {
    this.currentKey = null;
    this.cancelledKeys.clear();

    if (this.activePlayback?.objectUrl) {
      URL.revokeObjectURL(this.activePlayback.objectUrl);
    }

    this.activePlayback = null;
  }

  private speakWithBrowser(request: TtsSpeakRequest, text: string): boolean {
    const playback: ActivePlayback = {
      key: request.key,
      provider: 'browser',
      request,
      objectUrl: null,
      controller: null,
      audio: null,
      finished: false,
    };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = request.voice?.rate ?? 1;
    utterance.volume = request.voice?.volume ?? 1;
    utterance.pitch = request.voice?.pitch ?? 1;

    this.currentKey = request.key;
    this.activePlayback = playback;

    utterance.onstart = () => {
      request.onStart?.();
    };

    utterance.onend = () => {
      this.finishPlayback(playback, 'end');
    };

    utterance.onerror = (event) => {
      const wasCancelled = this.cancelledKeys.has(request.key) || event.error === 'interrupted';
      if (wasCancelled) {
        this.finishPlayback(playback, 'cancel');
        return;
      }

      this.finishPlayback(playback, 'error', event.error || 'TTS 播放失败');
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }

  private speakWithPiper(request: TtsSpeakRequest, text: string): boolean {
    const controller = new AbortController();
    const playback: ActivePlayback = {
      key: request.key,
      provider: 'piper',
      request,
      objectUrl: null,
      controller,
      audio: new Audio(),
      finished: false,
    };

    this.currentKey = request.key;
    this.activePlayback = playback;

    const lengthScale = this.rateToLengthScale(request.voice?.rate ?? 1);

    void fetch(ttsConfig.localEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        text,
        voice: ttsConfig.localVoice,
        length_scale: lengthScale,
      }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const message = await this.getErrorMessage(response);
          throw new Error(message);
        }

        return response.blob();
      })
      .then((blob) => {
        if (playback.finished) {
          return;
        }

        if (this.cancelledKeys.has(request.key)) {
          this.finishPlayback(playback, 'cancel');
          return;
        }

        playback.objectUrl = URL.createObjectURL(blob);
        if (!playback.audio) {
          this.finishPlayback(playback, 'cancel');
          return;
        }

        playback.audio.src = playback.objectUrl;
        playback.audio.onplaying = () => {
          request.onStart?.();
        };
        playback.audio.onended = () => {
          this.finishPlayback(playback, 'end');
        };
        playback.audio.onerror = () => {
          this.finishPlayback(playback, 'error', '本地音频播放失败，请检查系统输出设备');
        };

        void playback.audio.play().catch((error: Error) => {
          if (this.cancelledKeys.has(request.key)) {
            this.finishPlayback(playback, 'cancel');
            return;
          }

          this.finishPlayback(playback, 'error', error.message || '本地音频播放失败');
        });
      })
      .catch((error: Error) => {
        if (controller.signal.aborted || this.cancelledKeys.has(request.key)) {
          this.finishPlayback(playback, 'cancel');
          return;
        }

        this.finishPlayback(playback, 'error', error.message || 'Piper 本地 TTS 请求失败');
      });

    return true;
  }

  private cancelCurrent(): void {
    const playback = this.activePlayback;
    if (!playback) {
      return;
    }

    this.cancelledKeys.add(playback.key);

    if (playback.provider === 'browser') {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      this.currentKey = null;
      return;
    }

    playback.controller?.abort();
    if (playback.audio) {
      playback.audio.pause();
      playback.audio.currentTime = 0;
    }

    this.finishPlayback(playback, 'cancel');
  }

  private finishPlayback(playback: ActivePlayback, reason: PlaybackFinishReason, message?: string): void {
    if (playback.finished) {
      return;
    }

    playback.finished = true;

    if (playback.objectUrl) {
      URL.revokeObjectURL(playback.objectUrl);
      playback.objectUrl = null;
    }

    if (this.activePlayback === playback) {
      this.activePlayback = null;
    }

    if (this.currentKey === playback.key) {
      this.currentKey = null;
    }

    this.cancelledKeys.delete(playback.key);

    if (reason === 'end') {
      playback.request.onEnd?.();
      return;
    }

    if (reason === 'cancel') {
      playback.request.onCancel?.();
      return;
    }

    playback.request.onError?.(message || `${this.getProviderLabel()} 播放失败`);
  }

  private rateToLengthScale(rate: number): number {
    const safeRate = Math.max(0.6, Math.min(rate, 1.4));
    return Number((1 / safeRate).toFixed(3));
  }

  private async getErrorMessage(response: Response): Promise<string> {
    try {
      const payload = await response.json();
      const detail = typeof payload?.detail === 'string' ? payload.detail : null;
      const error = typeof payload?.error === 'string' ? payload.error : null;
      if (detail || error) {
        return detail || error || 'Piper 本地 TTS 服务异常';
      }
    } catch {
      // ignore JSON parsing failures and fall back to status text
    }

    if (response.status === 404) {
      return '本地 Piper TTS 服务未启动，请先运行 npm run tts:local';
    }

    return `Piper 本地 TTS 请求失败 (${response.status})`;
  }
}

export const ttsService = new TtsService();
