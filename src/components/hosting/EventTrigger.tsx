import React from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EventType } from '@/types/hosting';

interface EventTriggerProps {
  onTrigger: (eventType: EventType, currentState: string) => void;
  disabled?: boolean;
}

export const EventTrigger: React.FC<EventTriggerProps> = ({ onTrigger, disabled }) => {

  const eventGroups = {
    '观众反应': ['无人回应', '少量回应', '观众起哄', '观众提问', '观众质疑'],
    '主持人互动': ['主持人补充', '主持人纠正', '主持人接管'],
    '抽奖环节': ['中奖者没反应', '抽奖设备卡顿', '抽奖结束后需要回主线'],
    '其他情况': ['现场时间超时'],
  };

  return (
    <Card title="事件触发器" className="mb-4">
      <div className="space-y-4">
        {Object.entries(eventGroups).map(([group, groupEvents]) => (
          <div key={group}>
            <h4 className="text-sm font-medium text-gray-700 mb-2">{group}</h4>
            <div className="flex flex-wrap gap-2">
              {groupEvents.map((eventType) => (
                <Button
                  key={eventType}
                  variant="secondary"
                  size="sm"
                  onClick={() => onTrigger(eventType as EventType, 'flow1')}
                  disabled={disabled}
                  className="text-xs"
                >
                  {eventType}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
