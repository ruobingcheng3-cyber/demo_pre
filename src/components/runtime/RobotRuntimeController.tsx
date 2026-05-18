import React, { useEffect, useMemo, useRef } from 'react';
import { VoiceConfig } from '@/types/script';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { useRuntimeStore } from '@/store/runtimeStore';
import { useFallbackStore } from '@/store/fallbackStore';
import { ttsService } from '@/services/ttsService';

const DEFAULT_VOICE: VoiceConfig = {
  enabled: true,
  rate: 1,
  volume: 0.9,
  pitch: 1,
};

export const RobotRuntimeController: React.FC = () => {
  const currentState = useConsoleStore(state => state.currentState);
  const currentLineIndex = useConsoleStore(state => state.currentLineIndex);
  const script = useConsoleStore(state => state.script);

  const pendingOutputs = useHostingStore(state => state.pendingOutputs);
  const activePendingOutputId = useHostingStore(state => state.activePendingOutputId);
  const enqueuePendingOutput = useHostingStore(state => state.enqueuePendingOutput);
  const markPendingOutputSpoken = useHostingStore(state => state.markPendingOutputSpoken);

  const status = useRuntimeStore(state => state.status);
  const ttsEnabled = useRuntimeStore(state => state.ttsEnabled);
  const setHealthStatus = useRuntimeStore(state => state.setHealthStatus);
  const setExecutionState = useRuntimeStore(state => state.setExecutionState);
  const setActiveOutput = useRuntimeStore(state => state.setActiveOutput);
  const clearActiveOutput = useRuntimeStore(state => state.clearActiveOutput);
  const reportFailure = useRuntimeStore(state => state.reportFailure);

  const isFallbackActive = useFallbackStore(state => state.isActive);
  const isFallbackPlaying = useFallbackStore(state => state.isPlaying);
  const fallbackClips = useFallbackStore(state => state.clips);
  const fallbackClipIndex = useFallbackStore(state => state.currentClipIndex);
  const completeCurrentClip = useFallbackStore(state => state.completeCurrentClip);

  const lastRequestedKeyRef = useRef<string | null>(null);
  const currentLine = script[currentLineIndex];
  const currentFallbackClip = isFallbackActive ? fallbackClips[fallbackClipIndex] ?? null : null;
  const activePendingOutput = pendingOutputs.find(output => output.id === activePendingOutputId) ?? null;

  useEffect(() => {
    if (ttsService.isSupported()) {
      const readyMessage = ttsService.getProvider() === 'piper'
        ? 'Piper 本地 TTS 已配置，请确保本地服务已启动'
        : '浏览器 TTS 已就绪';
      setHealthStatus('speechStatus', 'normal', readyMessage);
      return;
    }

    reportFailure('speechStatus', ttsService.getUnavailableReason());
  }, [reportFailure, setHealthStatus]);

  useEffect(() => {
    if (!currentLine) return;
    if (currentState === 'idle' || currentState === 'finished') return;
    if (currentLine.speaker !== 'robotAssistant') return;
    if (!currentLine.adaptedFrom) return;

    const alreadyTracked = pendingOutputs.some((output) => output.relatedLineId === currentLine.lineId);
    if (alreadyTracked) return;

    enqueuePendingOutput({
      source: 'script',
      text: currentLine.text,
      action: '接话',
      reason: '当前机器人台词来自脚本改写，进入后台确认队列后再播报。',
      relatedLineId: currentLine.lineId,
      scriptAdjusted: true,
    });
  }, [currentLine, currentState, enqueuePendingOutput, pendingOutputs]);

  useEffect(() => {
    if (currentState === 'idle') {
      ttsService.stop();
      ttsService.resetHistory();
      lastRequestedKeyRef.current = null;
      clearActiveOutput();
      setExecutionState('waiting', '等待开始演示');
    }
  }, [clearActiveOutput, currentState, setExecutionState]);

  const speechTarget = useMemo(() => {
    if (!ttsEnabled || status.manualTakeover) {
      return null;
    }

    if (isFallbackActive) {
      if (!currentFallbackClip || !isFallbackPlaying) {
        return null;
      }

      return {
        key: `fallback:${currentFallbackClip.id}`,
        source: 'fallback' as const,
        text: currentFallbackClip.text,
        voice: currentFallbackClip.voice,
      };
    }

    if (activePendingOutput?.status === 'approved') {
      return {
        key: `pending:${activePendingOutput.id}`,
        source: activePendingOutput.source,
        text: activePendingOutput.text,
        voice: currentLine?.speaker === 'robotAssistant' ? currentLine.voice : DEFAULT_VOICE,
      };
    }

    if (
      currentLine &&
      currentLine.speaker === 'robotAssistant' &&
      currentLine.status === 'active' &&
      !currentLine.adaptedFrom &&
      !currentLine.lineId.startsWith('INJECT-') &&
      currentLine.voice.enabled &&
      currentState !== 'idle' &&
      currentState !== 'finished'
    ) {
      return {
        key: `script:${currentLine.lineId}`,
        source: 'script' as const,
        text: currentLine.text,
        voice: currentLine.voice,
      };
    }

    return null;
  }, [
    activePendingOutput,
    currentFallbackClip,
    currentLine,
    currentState,
    isFallbackActive,
    isFallbackPlaying,
    status.manualTakeover,
    ttsEnabled,
  ]);

  useEffect(() => {
    if (!ttsEnabled || status.manualTakeover || (isFallbackActive && !isFallbackPlaying)) {
      ttsService.stop();
      lastRequestedKeyRef.current = null;
      clearActiveOutput();
      if (status.manualTakeover) {
        setExecutionState('waiting', '后台人工接管中');
      }
      return;
    }

    if (!speechTarget) {
      lastRequestedKeyRef.current = null;
      return;
    }

    if (lastRequestedKeyRef.current === speechTarget.key) {
      return;
    }

    lastRequestedKeyRef.current = speechTarget.key;

    const started = ttsService.speak({
      key: speechTarget.key,
      text: speechTarget.text,
      voice: speechTarget.voice,
      onStart: () => {
        setHealthStatus('speechStatus', 'normal', 'TTS 播报中');
        setExecutionState('executing', `执行 ${speechTarget.source} 播报`);
        setActiveOutput(speechTarget.source, speechTarget.text);
      },
      onEnd: () => {
        clearActiveOutput();
        setExecutionState('waiting', speechTarget.source === 'fallback' ? '兜底片段播完，等待人工切换' : '播报结束，等待下一指令');
        if (speechTarget.source === 'fallback') {
          completeCurrentClip();
          return;
        }

        if (speechTarget.key.startsWith('pending:')) {
          markPendingOutputSpoken(speechTarget.key.replace('pending:', ''));
        }
      },
      onCancel: () => {
        clearActiveOutput();
        if (speechTarget.source === 'fallback') {
          setExecutionState('waiting', '当前兜底片段已停止');
          return;
        }
        setExecutionState('waiting', '播报已停止');
      },
      onError: (message) => {
        clearActiveOutput();
        reportFailure('speechStatus', message);
        if (speechTarget.source === 'fallback') {
          completeCurrentClip();
        }
      },
    });

    if (!started && !ttsService.isSupported()) {
      clearActiveOutput();
      reportFailure('speechStatus', ttsService.getUnavailableReason());
    }
  }, [
    clearActiveOutput,
    completeCurrentClip,
    isFallbackActive,
    isFallbackPlaying,
    markPendingOutputSpoken,
    reportFailure,
    setActiveOutput,
    setExecutionState,
    setHealthStatus,
    speechTarget,
    status.manualTakeover,
    ttsEnabled,
  ]);

  useEffect(() => {
    return () => {
      ttsService.stop();
    };
  }, []);

  return null;
};
