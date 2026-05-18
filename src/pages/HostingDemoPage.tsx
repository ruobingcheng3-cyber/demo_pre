import React, { useEffect } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { HostPanel } from '@/components/hosting/HostPanel';
import { RobotPanel } from '@/components/hosting/RobotPanel';
import { EventTrigger } from '@/components/hosting/EventTrigger';
import { DialogueLog } from '@/components/hosting/DialogueLog';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { EventType } from '@/types/hosting';
import { getStateLabel } from '@/utils/stateMachine';

export const HostingDemoPage: React.FC = () => {
  const { currentState, dispatch, script, currentLineIndex, nextLine } = useConsoleStore();
  const { setHumanLine, triggerEvent } = useHostingStore();

  const currentLine = script[currentLineIndex];

  // 自动设置主持人台词
  useEffect(() => {
    if (currentLine) {
      setHumanLine(currentLine.text);
    }
  }, [currentLineIndex, currentLine, setHumanLine]);

  const handleEventTrigger = (eventType: EventType) => {
    triggerEvent(eventType);
  };

  const handleNextLine = () => {
    nextLine();
  };

  const getEventButton = (event: string) => {
    const eventMap: Record<string, string> = {
      START_SHOW: '开始演出',
      NEXT_SEGMENT: '下一环节',
      JUMP_TO_LOTTERY: '跳转抽奖',
      END_LOTTERY: '结束抽奖',
      PAUSE: '暂停',
      RESUME: '继续',
      END_SHOW: '结束晚会',
      RESET: '重置',
    };
    return eventMap[event] || event;
  };

  const validEvents = ['START_SHOW', 'NEXT_SEGMENT', 'JUMP_TO_LOTTERY', 'END_LOTTERY', 'PAUSE', 'RESUME', 'END_SHOW', 'RESET'];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">人机协同主持 Demo</h1>
        <p className="text-gray-500 mt-1">机器人与人类共同主持的演示系统</p>
      </div>

      <div className="mb-6">
        <Card title="状态控制">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">当前状态:</span>
              <Badge variant="success">{getStateLabel(currentState)}</Badge>
            </div>
            <div className="flex gap-2">
              {validEvents.map((event) => (
                <Button
                  key={event}
                  variant={event === 'START_SHOW' || event === 'RESUME' ? 'success' : event === 'END_SHOW' || event === 'RESET' ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => dispatch(event as any)}
                >
                  {getEventButton(event)}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <HostPanel />
          <div className="mt-4">
            <Button onClick={handleNextLine} variant="primary" className="w-full">
              下一句台词
            </Button>
          </div>
        </div>
        <div>
          <RobotPanel />
        </div>
      </div>

      <EventTrigger
        onTrigger={handleEventTrigger}
        currentState={currentState}
        disabled={currentState === 'idle' || currentState === 'finished'}
      />

      <DialogueLog />
    </div>
  );
};
