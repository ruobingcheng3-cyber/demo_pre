import React, { useState } from 'react';
import { TimelinePlayer } from '@/components/replay/TimelinePlayer';
import { EventFilter } from '@/components/replay/EventFilter';
import { Card } from '@/components/common/Card';
import { useConsoleStore } from '@/store/consoleStore';
import { LogEvent } from '@/types/stateMachine';

export const ReplayPage: React.FC = () => {
  const { eventLog } = useConsoleStore();
  const [_, setFilteredEvents] = useState<LogEvent[]>(eventLog);

  const handleFilterChange = (types: LogEvent['type'][]) => {
    const filtered = eventLog.filter((event) => types.includes(event.type));
    setFilteredEvents(filtered);
  };

  const statistics = {
    totalEvents: eventLog.length,
    stateChanges: eventLog.filter((e) => e.type === 'state_change').length,
    speeches: eventLog.filter((e) => e.type === 'speech').length,
    emergencies: eventLog.filter((e) => e.type === 'emergency').length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">回放分析</h1>
        <p className="text-gray-500 mt-1">查看晚会完整过程和事件日志</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <div className="text-3xl font-bold text-primary-600">
            {statistics.totalEvents}
          </div>
          <div className="text-sm text-gray-500 mt-1">总事件数</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">
            {statistics.stateChanges}
          </div>
          <div className="text-sm text-gray-500 mt-1">状态切换</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-purple-600">
            {statistics.speeches}
          </div>
          <div className="text-sm text-gray-500 mt-1">发言次数</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-red-600">
            {statistics.emergencies}
          </div>
          <div className="text-sm text-gray-500 mt-1">应急次数</div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-1">
          <EventFilter onFilterChange={handleFilterChange} />
        </div>
        <div className="col-span-3">
          <TimelinePlayer />
        </div>
      </div>
    </div>
  );
};
