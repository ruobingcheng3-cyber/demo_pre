import React from 'react';
import { Card } from '@/components/common/Card';
import { useConsoleStore } from '@/store/consoleStore';
import { formatTimestamp } from '@/utils/logger';

export const TimelinePlayer: React.FC = () => {
  const { eventLog } = useConsoleStore();

  const getEventIcon = (type: string) => {
    const icons: Record<string, string> = {
      state_change: '🔄',
      action: '⚡',
      speech: '💬',
      lottery: '🎰',
      emergency: '🚨',
      host_intervention: '🎛️',
    };
    return icons[type] || '📌';
  };

  return (
    <Card title="回放时间轴" className="mb-4">
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
        <div className="space-y-4 pl-10">
          {eventLog.length === 0 ? (
            <p className="text-gray-500 text-sm">暂无事件记录</p>
          ) : (
            eventLog.map((event, index) => (
              <div key={event.id} className="relative">
                <div className="absolute -left-10 w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center text-sm">
                  {getEventIcon(event.type)}
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(event.timestamp)}
                    </span>
                    <span className="text-xs font-medium text-gray-400">
                      #{index + 1}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{event.description}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
};
