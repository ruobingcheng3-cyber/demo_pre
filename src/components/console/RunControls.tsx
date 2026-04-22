import React from 'react';
import { Button } from '@/components/common/Button';
import { useConsoleStore } from '@/store/consoleStore';
import { getValidEvents } from '@/utils/stateMachine';
import { Event } from '@/types/stateMachine';

export const RunControls: React.FC = () => {
  const { currentState, dispatch, isPlaying } = useConsoleStore();
  const validEvents = getValidEvents(currentState);

  const handleEvent = (event: Event) => {
    dispatch(event);
  };

  const getEventButton = (event: Event) => {
    const buttonConfig: Record<Event, { label: string; variant: 'primary' | 'secondary' | 'danger' | 'success' }> = {
      START_SHOW: { label: '开始演出', variant: 'success' },
      NEXT_SEGMENT: { label: '下一环节', variant: 'primary' },
      JUMP_TO_LOTTERY: { label: '跳转抽奖', variant: 'primary' },
      TRANSITION_TO_LOTTERY: { label: '过渡到抽奖', variant: 'primary' },
      START_LOTTERY: { label: '开始抽奖', variant: 'success' },
      END_LOTTERY: { label: '结束抽奖', variant: 'primary' },
      RETURN_TO_MAIN: { label: '返回主线', variant: 'success' },
      PAUSE: { label: '暂停', variant: 'secondary' },
      RESUME: { label: '继续', variant: 'success' },
      EMERGENCY: { label: '应急模式', variant: 'danger' },
      END_SHOW: { label: '结束晚会', variant: 'danger' },
      RESET: { label: '重置', variant: 'secondary' },
      AUDIENCE_SILENT: { label: '无人回应', variant: 'secondary' },
      AUDIENCE_LOW_RESPONSE: { label: '少量回应', variant: 'secondary' },
      AUDIENCE_CHEERING: { label: '观众起哄', variant: 'secondary' },
      AUDIENCE_QUESTION: { label: '观众提问', variant: 'secondary' },
      AUDIENCE_CHALLENGE: { label: '观众质疑', variant: 'secondary' },
      AUDIENCE_OFF_TOPIC: { label: '无关问题', variant: 'secondary' },
      HOST_SUPPLEMENT: { label: '主持人补充', variant: 'secondary' },
      HOST_CORRECT: { label: '主持人纠正', variant: 'secondary' },
      HOST_TAKEOVER: { label: '主持人接管', variant: 'secondary' },
      LOTTERY_DEVICE_ERROR: { label: '设备卡顿', variant: 'secondary' },
      WINNER_NO_RESPONSE: { label: '中奖者没反应', variant: 'secondary' },
      TIMEOUT_WARNING: { label: '时间超时', variant: 'secondary' },
    };

    const config = buttonConfig[event];
    return (
      <Button
        key={event}
        variant={config.variant}
        onClick={() => handleEvent(event)}
        className="min-w-[100px]"
      >
        {config.label}
      </Button>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">控制面板</h3>
      <div className="flex flex-wrap gap-3">
        {validEvents.map((event) => getEventButton(event))}
      </div>
      <div className="mt-4 text-sm text-gray-500">
        当前状态: <span className="font-medium">{currentState}</span>
        {isPlaying && <span className="ml-2 text-green-600">● 播放中</span>}
      </div>
    </div>
  );
};
