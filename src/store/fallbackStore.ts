import { create } from 'zustand';
import { FallbackClip } from '@/types/runtime';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { useRuntimeStore } from '@/store/runtimeStore';
import { ttsService } from '@/services/ttsService';

interface FallbackState {
  isActive: boolean;
  isPlaying: boolean;
  currentClipIndex: number;
  clips: FallbackClip[];
  startedAt: Date | null;
  startFallback: () => void;
  pauseFallback: () => void;
  resumeFallback: () => void;
  playNextClip: () => void;
  completeCurrentClip: () => void;
  stopFallback: () => void;
}

const buildFallbackClips = (): FallbackClip[] => {
  const consoleStore = useConsoleStore.getState();
  const hostingStore = useHostingStore.getState();
  const upcomingRobotLines = consoleStore.script.filter(
    (line, index) =>
      index >= consoleStore.currentLineIndex &&
      line.speaker === 'robotAssistant' &&
      line.status !== 'covered',
  );

  const clips: FallbackClip[] = [];

  const activePendingOutput = hostingStore.getActivePendingOutput();
  if (activePendingOutput) {
    clips.push({
      id: `fallback-response-${Date.now()}`,
      label: '当前机器人回复',
      lineId: 'LIVE-RESPONSE',
      text: activePendingOutput.text,
      actionTags: ['nod'],
      voice: {
        enabled: true,
        rate: 1,
        volume: 0.9,
        pitch: 1,
      },
      source: 'response',
    });
  }

  upcomingRobotLines.forEach((line, index) => {
    clips.push({
      id: `fallback-script-${line.lineId}-${index}`,
      label: `预设脚本 ${line.lineId}`,
      lineId: line.lineId,
      text: line.text,
      actionTags: line.actionTags,
      voice: line.voice,
      source: 'script',
    });
  });

  if (clips.length === 0) {
    clips.push({
      id: `fallback-preset-${Date.now()}`,
      label: '兜底提示',
      lineId: 'FALLBACK-PRESET',
      text: '当前切换到录音兜底模式，接下来由后台人工控场推进流程。',
      actionTags: ['nod'],
      voice: {
        enabled: true,
        rate: 0.98,
        volume: 0.9,
        pitch: 1,
      },
      source: 'preset',
    });
  }

  return clips;
};

export const useFallbackStore = create<FallbackState>((set, get) => ({
  isActive: false,
  isPlaying: false,
  currentClipIndex: 0,
  clips: [],
  startedAt: null,

  startFallback: () => {
    const clips = buildFallbackClips();
    const consoleStore = useConsoleStore.getState();
    const runtimeStore = useRuntimeStore.getState();
    const hostingStore = useHostingStore.getState();
    const canPlayAudio = runtimeStore.ttsEnabled && ttsService.isSupported();

    consoleStore.stopAutoPlay();
    hostingStore.supersedePendingOutputs('录音兜底模式接管');
    consoleStore.addLogEvent('action', '切换到录音兜底模式', {
      clipCount: clips.length,
      canPlayAudio,
    });

    runtimeStore.setMode('fallback', canPlayAudio ? '已进入录音播放 + 人工控场模式' : '已进入录音兜底模式，但当前无法自动播报');
    runtimeStore.setExecutionState('waiting', canPlayAudio ? '等待播放兜底片段' : '当前无法自动播报，请开启 TTS 后继续当前条');
    runtimeStore.setManualTakeover(false, '录音兜底模式接管中');

    set({
      isActive: true,
      isPlaying: canPlayAudio,
      currentClipIndex: 0,
      clips,
      startedAt: new Date(),
    });
  },

  pauseFallback: () => {
    if (!get().isActive) return;
    useRuntimeStore.getState().setExecutionState('waiting', '兜底播放已暂停');
    set({ isPlaying: false });
  },

  resumeFallback: () => {
    const { isActive, clips } = get();
    if (!isActive || clips.length === 0) return;
    useRuntimeStore.getState().setExecutionState('waiting', '准备继续播放兜底片段');
    set({ isPlaying: true });
  },

  playNextClip: () => {
    const { clips, currentClipIndex, isActive } = get();
    if (!isActive || clips.length === 0) return;

    const nextIndex = currentClipIndex < clips.length - 1 ? currentClipIndex + 1 : currentClipIndex;
    const hasMore = currentClipIndex < clips.length - 1;

    if (hasMore) {
      useConsoleStore.getState().addLogEvent('action', `切换到下一条兜底片段: ${clips[nextIndex].lineId}`, {
        lineId: clips[nextIndex].lineId,
      });
    }

    set({
      currentClipIndex: nextIndex,
      isPlaying: true,
    });
  },

  completeCurrentClip: () => {
    if (!get().isActive) return;
    useRuntimeStore.getState().setExecutionState('waiting', '当前兜底片段播放完成，等待人工切下一条');
    set({ isPlaying: false });
  },

  stopFallback: () => {
    const { isActive } = get();
    if (!isActive) return;

    useConsoleStore.getState().addLogEvent('action', '退出录音兜底模式');
    useRuntimeStore.getState().setMode('live', '已退出录音兜底模式');
    useRuntimeStore.getState().setExecutionState('waiting', '恢复实时协同主持');
    useRuntimeStore.getState().clearActiveOutput();

    set({
      isActive: false,
      isPlaying: false,
      currentClipIndex: 0,
      clips: [],
      startedAt: null,
    });
  },
}));
