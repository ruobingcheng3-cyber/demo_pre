import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/common/Card';
import { useConsoleStore } from '@/store/consoleStore';
import { formatTimestamp } from '@/utils/logger';

export const EventLogPanel: React.FC = () => {
  const { eventLog } = useConsoleStore();
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [eventLog]);

  const getEventTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      state_change: 'text-blue-600 bg-blue-50',
      action: 'text-green-600 bg-green-50',
      speech: 'text-purple-600 bg-purple-50',
      lottery: 'text-yellow-600 bg-yellow-50',
      emergency: 'text-red-600 bg-red-50',
      host_intervention: 'text-amber-700 bg-amber-50',
    };
    return colors[type] || 'text-gray-600 bg-gray-50';
  };

  const getEventTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      state_change: '状态',
      action: '动作',
      speech: '发言',
      lottery: '抽奖',
      emergency: '应急',
      host_intervention: '控场',
    };
    return labels[type] || type;
  };

  return (
    <Card title="事件日志" className="h-96">
      <div ref={logContainerRef} className="h-full overflow-y-auto space-y-2 pr-2">
        {eventLog.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">暂无事件记录</p>
        ) : (
          eventLog.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-2 p-2 rounded-lg bg-gray-50"
            >
              <span className="text-xs text-gray-400 whitespace-nowrap">
                {formatTimestamp(event.timestamp)}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded ${getEventTypeColor(event.type)}`}
              >
                {getEventTypeLabel(event.type)}
              </span>
              <span className="text-sm text-gray-700 flex-1">
                {event.description}
              </span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
