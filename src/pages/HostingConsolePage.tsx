import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { RobotPanel } from '@/components/hosting/RobotPanel';
import { EventTrigger } from '@/components/hosting/EventTrigger';
import { DialogueLog } from '@/components/hosting/DialogueLog';
import { CurrentSegmentCard } from '@/components/console/CurrentSegmentCard';
import { RobotStatusPanel } from '@/components/console/RobotStatusPanel';
import { NextSegmentPreview } from '@/components/console/NextSegmentPreview';
import { EventLogPanel } from '@/components/console/EventLogPanel';
import { AnalysisResultPanel } from '@/components/admin/AnalysisResultPanel';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { useFallbackStore } from '@/store/fallbackStore';
import { useRuntimeStore } from '@/store/runtimeStore';
import { EventType } from '@/types/hosting';
import { Event } from '@/types/stateMachine';
import { getEventLabel, getStateLabel, getValidEvents } from '@/utils/stateMachine';

const CONTROL_EVENTS: Event[] = [
  'START_SHOW',
  'NEXT_SEGMENT',
  'TRANSITION_TO_LOTTERY',
  'START_LOTTERY',
  'JUMP_TO_LOTTERY',
  'END_LOTTERY',
  'RETURN_TO_MAIN',
  'PAUSE',
  'RESUME',
  'END_SHOW',
];

const CONTROL_EVENT_VARIANTS: Partial<Record<Event, 'primary' | 'secondary' | 'danger' | 'success'>> = {
  START_SHOW: 'success',
  START_LOTTERY: 'success',
  RETURN_TO_MAIN: 'success',
  RESUME: 'success',
  PAUSE: 'secondary',
  END_SHOW: 'danger',
  RESET: 'danger',
};

export const HostingConsolePage: React.FC = () => {
  const { currentState, dispatch, script, currentLineIndex, nextLine, addLogEvent, isPlaying, startAutoPlay, stopAutoPlay } = useConsoleStore();
  const {
    setHumanLine,
    triggerEvent,
    scriptAnalysisResult,
    setScriptAnalysisResult,
    analyzeAndAdaptScript,
    addDialogue,
    isGenerating,
    setGenerating,
    pendingOutputs,
    activePendingOutputId,
    clearDialogue,
  } = useHostingStore();
  const runtimeMode = useRuntimeStore(state => state.status.mode);
  const controlState = useRuntimeStore(state => state.status.controlState);

  const [audienceQuestion, setAudienceQuestion] = useState('');
  const [hostSupplement, setHostSupplement] = useState('');
  const eventAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentLine = script[currentLineIndex];
  const controlEvents = [...getValidEvents(currentState).filter((event) => CONTROL_EVENTS.includes(event)), 'RESET' as Event];
  const activePendingOutput = pendingOutputs.find(output => output.id === activePendingOutputId) ?? null;
  const isAutoRobotFlowLocked = runtimeMode !== 'live' || controlState === 'awaiting_approval';

  const displayLine = activePendingOutput?.status === 'approved' ? {
    lineId: 'robot-response',
    text: activePendingOutput.text,
    speaker: 'robotAssistant'
  } : currentLine;

  // 自动设置主持人台词
  useEffect(() => {
    if (currentLine && currentLine.speaker === 'humanHost') {
      setHumanLine(currentLine.text);
    }
  }, [currentLineIndex, currentLine, setHumanLine]);

  // 状态变化时记录日志
  useEffect(() => {
    if (currentState !== 'idle' && currentState !== 'finished') {
      addLogEvent('action', `进入 ${getStateLabel(currentState)} 环节`, { state: currentState });
    }
  }, [currentState]);

  // 自动播放台词
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const { currentLineIndex, script, currentState, isPlaying: stillPlaying } = useConsoleStore.getState();
      if (stillPlaying && currentLineIndex < script.length - 1 && currentState !== 'pause' && currentState !== 'finished') {
        nextLine();
      }
    }, 10000); // 每 10 秒自动播放下一句

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (eventAdvanceTimerRef.current) {
        clearTimeout(eventAdvanceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isAutoRobotFlowLocked) {
      clearPendingEventAdvance();
      stopAutoPlay();
    }
  }, [isAutoRobotFlowLocked, stopAutoPlay]);

  const clearPendingEventAdvance = () => {
    if (eventAdvanceTimerRef.current) {
      clearTimeout(eventAdvanceTimerRef.current);
      eventAdvanceTimerRef.current = null;
    }
  };

  const scheduleEventAdvance = (resumeAutoPlay: boolean) => {
    if (useRuntimeStore.getState().status.mode !== 'live') return;
    clearPendingEventAdvance();
    eventAdvanceTimerRef.current = setTimeout(() => {
      if (useRuntimeStore.getState().status.mode !== 'live') {
        eventAdvanceTimerRef.current = null;
        return;
      }
      nextLine();
      if (resumeAutoPlay) {
        startAutoPlay();
      }
      eventAdvanceTimerRef.current = null;
    }, 10000);
  };

  const handleEventTrigger = async (eventType: EventType) => {
    const wasAutoPlaying = useConsoleStore.getState().isPlaying;
    if (wasAutoPlaying) {
      stopAutoPlay();
    }
    clearPendingEventAdvance();

    // 记录事件
    addLogEvent('action', `触发场景：${eventType}`, { eventType });

    // 触发事件处理，返回是否需要暂停
    const needsPause = await triggerEvent(eventType);

    // 如果不是主持人打断类事件，延迟后自动继续流程
    if (!needsPause) {
      scheduleEventAdvance(wasAutoPlaying);
    }
  };

  const handleNextLine = () => {
    nextLine();
  };

  // 处理观众提问
  const handleAudienceQuestion = async () => {
    if (!audienceQuestion.trim()) return;

    const questionText = audienceQuestion.trim();
    const wasAutoPlaying = useConsoleStore.getState().isPlaying;
    if (wasAutoPlaying) {
      stopAutoPlay();
    }
    clearPendingEventAdvance();

    addLogEvent('speech', `观众提问：${questionText}`, { speaker: 'audience' });

    // 通过 triggerEvent 处理，会自动注入操作员记忆，降级时正确返回主线
    const needsPause = await triggerEvent('观众提问');
    setAudienceQuestion('');

    if (!needsPause) {
      scheduleEventAdvance(wasAutoPlaying);
    }
  };

  // 处理主持人补充
  const handleHostSupplement = async () => {
    if (!hostSupplement.trim()) return;

    const supplementText = hostSupplement.trim();
    const wasAutoPlaying = useConsoleStore.getState().isPlaying;
    if (wasAutoPlaying) {
      stopAutoPlay();
    }
    clearPendingEventAdvance();

    addLogEvent('speech', `主持人补充：${supplementText}`, { speaker: 'human' });
    addDialogue('human', supplementText);

    // 通过 triggerEvent 处理，自动注入操作员记忆
    await triggerEvent('主持人补充');

    setHostSupplement('');

    // 触发脚本分析（无论 LLM 成功还是降级都执行）
    setGenerating(true);
    await analyzeAndAdaptScript(supplementText);
    setGenerating(false);
  };

  const handleConfirmAnalysis = () => {
    setScriptAnalysisResult(null);
  };

  const handleDismissAnalysis = () => {
    setScriptAnalysisResult(null);
  };

  // 返回主线
  const handleReturnToMain = () => {
    addLogEvent('action', '返回主线流程', { action: 'return_to_main' });
    // 继续下一句台词
    nextLine();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">人机协同主持控制台</h1>
        <p className="text-gray-500 mt-1">智云 X1 新品发布会 - 机器人与人类共同主持</p>
      </div>

      {/* 状态控制 */}
      <div className="mb-6">
        <Card title="状态控制">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">当前状态:</span>
              <Badge variant="success">{getStateLabel(currentState)}</Badge>
              <span className="text-sm text-gray-500">当前台词:</span>
              <Badge variant="info">{currentLine?.lineId || '无'}</Badge>
              {isPlaying && (
                <Badge variant="warning">自动播放中</Badge>
              )}
              {isAutoRobotFlowLocked && (
                <Badge variant={runtimeMode === 'fallback' ? 'info' : 'warning'}>
                  {runtimeMode === 'fallback'
                    ? '录音兜底接管中'
                    : controlState === 'awaiting_approval'
                      ? '等待后台确认中'
                      : '后台人工接管中'}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {controlEvents.map((event) => (
                <Button
                  key={event}
                  variant={CONTROL_EVENT_VARIANTS[event] || 'primary'}
                  size="sm"
                  disabled={isAutoRobotFlowLocked && event !== 'RESET'}
                  onClick={() => {
                    if (event === 'RESET') {
                      clearPendingEventAdvance();
                      clearDialogue();
                      useFallbackStore.getState().stopFallback();
                      useRuntimeStore.getState().restoreNominal('控制台重置，恢复实时协同');
                    }
                    if (event === 'START_SHOW') {
                      startAutoPlay();
                    }
                    dispatch(event);
                  }}
                >
                  {getEventLabel(event)}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 主持人台词显示 */}
      <div className="mb-6">
        <Card title="当前台词">
          <div className="bg-blue-50 rounded-lg p-4 min-h-[80px]">
            {displayLine ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={displayLine.speaker === 'humanHost' ? 'info' : 'success'}>
                    {displayLine.speaker === 'humanHost' ? '主持人' : '机器人'}
                  </Badge>
                  <span className="text-xs text-gray-400">{displayLine.lineId}</span>
                </div>
                <p className="text-gray-800 text-lg">{displayLine.text}</p>
              </div>
            ) : (
              <p className="text-gray-400">暂无台词</p>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={handleNextLine} variant="primary">
              下一句台词
            </Button>
            <Button onClick={handleReturnToMain} variant="success">
              返回主线
            </Button>
          </div>
        </Card>
      </div>

      {/* 观众提问和主持人补充 */}
      <div className="mb-6 grid grid-cols-2 gap-6">
        <Card title="观众提问">
          <textarea
            value={audienceQuestion}
            onChange={(e) => setAudienceQuestion(e.target.value)}
            placeholder="输入观众的问题..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            rows={4}
          />
          <div className="mt-3 flex gap-2">
            <Button
              onClick={handleAudienceQuestion}
              variant="primary"
              disabled={isGenerating || !audienceQuestion.trim() || isAutoRobotFlowLocked}
            >
              {isGenerating ? '生成中...' : '机器人回答'}
            </Button>
          </div>
        </Card>

        <Card title="主持人补充">
          <textarea
            value={hostSupplement}
            onChange={(e) => setHostSupplement(e.target.value)}
            placeholder="输入主持人的补充内容..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            rows={4}
          />
          <div className="mt-3 flex gap-2">
            <Button
              onClick={handleHostSupplement}
              variant="primary"
              disabled={isGenerating || !hostSupplement.trim() || isAutoRobotFlowLocked}
            >
              {isGenerating ? '生成中...' : '机器人回应'}
            </Button>
          </div>
        </Card>
      </div>

      {/* 机器人状态面板 */}
      <div className="mb-6">
        <RobotPanel />
      </div>

      {/* 脚本分析结果 */}
      {scriptAnalysisResult && (
        <div className="mb-6">
          <AnalysisResultPanel
            result={scriptAnalysisResult}
            onConfirm={handleConfirmAnalysis}
            onDismiss={handleDismissAnalysis}
          />
        </div>
      )}

      {/* 当前环节卡片 */}
      <div className="mb-6">
        <CurrentSegmentCard />
      </div>

      {/* 下一句预览 */}
      <div className="mb-6">
        <NextSegmentPreview />
      </div>

      {/* 机器人状态面板 */}
      <div className="mb-6">
        <RobotStatusPanel />
      </div>

      {/* 事件日志 */}
      <div className="mb-6">
        <EventLogPanel />
      </div>

      {/* 事件触发器 */}
      <div className="mb-6">
        <EventTrigger
          onTrigger={handleEventTrigger}
          currentState={currentState}
          disabled={currentState === 'idle' || currentState === 'finished' || isAutoRobotFlowLocked}
        />
      </div>

      {/* 对话记录 */}
      <DialogueLog />
    </div>
  );
};
