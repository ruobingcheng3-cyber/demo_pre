import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useFallbackStore } from '@/store/fallbackStore';
import { useRuntimeStore } from '@/store/runtimeStore';
import { ttsService } from '@/services/ttsService';
import { getTtsProviderHint } from '@/config/ttsConfig';

export const FallbackControlPanel: React.FC = () => {
  const isActive = useFallbackStore(state => state.isActive);
  const isPlaying = useFallbackStore(state => state.isPlaying);
  const clips = useFallbackStore(state => state.clips);
  const currentClipIndex = useFallbackStore(state => state.currentClipIndex);
  const startFallback = useFallbackStore(state => state.startFallback);
  const pauseFallback = useFallbackStore(state => state.pauseFallback);
  const resumeFallback = useFallbackStore(state => state.resumeFallback);
  const playNextClip = useFallbackStore(state => state.playNextClip);
  const stopFallback = useFallbackStore(state => state.stopFallback);
  const mode = useRuntimeStore(state => state.status.mode);
  const providerLabel = ttsService.getProviderLabel();
  const providerHint = getTtsProviderHint();

  const currentClip = clips[currentClipIndex] ?? null;

  const handleStart = () => {
    ttsService.stop();
    startFallback();
  };

  const handlePause = () => {
    ttsService.stop();
    pauseFallback();
  };

  const handleResume = () => {
    resumeFallback();
  };

  const handleNext = () => {
    ttsService.stop();
    playNextClip();
  };

  const handleExit = () => {
    ttsService.stop();
    stopFallback();
  };

  return (
    <Card title="录音兜底模式">
      <div className="space-y-4">
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          当前 demo 里优先使用 {providerLabel} 播放兜底片段，动作展示沿用脚本里的预设动作标签，切入后由后台人工控节奏。
          <div className="mt-2 text-blue-700">连接方式：{providerHint}</div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={isActive ? 'info' : 'default'}>
            {isActive ? '兜底模式已接管' : '兜底模式未启用'}
          </Badge>
          <Badge variant={isPlaying ? 'warning' : 'default'}>
            {isPlaying ? '播放中' : '等待人工切换'}
          </Badge>
          <span className="text-sm text-gray-500">
            当前运行模式: {mode === 'fallback' ? '录音兜底' : '实时协同'}
          </span>
        </div>

        {currentClip ? (
          <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{currentClip.label}</Badge>
              <span className="text-xs text-gray-400">{currentClip.lineId}</span>
              <span className="text-xs text-gray-400">
                {currentClipIndex + 1}/{clips.length}
              </span>
            </div>
            <p className="text-sm text-gray-800">{currentClip.text}</p>
            <div className="flex flex-wrap gap-2 text-xs text-gray-500">
              {currentClip.actionTags.length > 0 ? (
                currentClip.actionTags.map(tag => (
                  <span key={tag} className="rounded bg-gray-100 px-2 py-1">
                    动作 #{tag}
                  </span>
                ))
              ) : (
                <span>当前片段没有预设动作</span>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            还没有可播放的兜底片段，切入后会根据当前脚本自动生成队列。
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {!isActive ? (
            <Button size="sm" variant="primary" onClick={handleStart}>
              一键切入兜底
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={isPlaying ? handlePause : handleResume}
              >
                {isPlaying ? '暂停当前条' : '继续当前条'}
              </Button>
              <Button size="sm" variant="primary" onClick={handleNext}>
                下一条预录
              </Button>
              <Button size="sm" variant="danger" onClick={handleExit}>
                退出兜底
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};
