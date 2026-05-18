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
    autoBroadcasts: eventLog.filter((e) => e.type === 'host_intervention' && e.details?.decision === 'auto_approved').length,
    confirmedBroadcasts: eventLog.filter((e) => e.type === 'host_intervention' && (e.details?.decision === 'approved' || e.details?.decision === 'approved_edited')).length,
    rejectedBroadcasts: eventLog.filter((e) => e.type === 'host_intervention' && e.details?.decision === 'rejected').length,
    manualTakeovers: eventLog.filter((e) => e.type === 'host_intervention' && e.details?.decision === 'manual_takeover').length,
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
        <Card className="text-center">
          <div className="text-3xl font-bold text-green-600">
            {statistics.autoBroadcasts}
          </div>
          <div className="text-sm text-gray-500 mt-1">自动播报</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">
            {statistics.confirmedBroadcasts}
          </div>
          <div className="text-sm text-gray-500 mt-1">后台确认播报</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-orange-600">
            {statistics.rejectedBroadcasts}
          </div>
          <div className="text-sm text-gray-500 mt-1">后台驳回</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-amber-700">
            {statistics.manualTakeovers}
          </div>
          <div className="text-sm text-gray-500 mt-1">人工接管</div>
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
