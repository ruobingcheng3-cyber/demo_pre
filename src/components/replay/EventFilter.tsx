import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { LogEvent } from '@/types/stateMachine';

interface EventFilterProps {
  onFilterChange: (types: LogEvent['type'][]) => void;
}

export const EventFilter: React.FC<EventFilterProps> = ({ onFilterChange }) => {
  const [selectedTypes, setSelectedTypes] = useState<LogEvent['type'][]>([
    'state_change',
    'action',
    'speech',
    'lottery',
    'emergency',
    'host_intervention',
  ]);

  const eventTypes: { type: LogEvent['type']; label: string }[] = [
    { type: 'state_change', label: '状态变化' },
    { type: 'action', label: '动作' },
    { type: 'speech', label: '发言' },
    { type: 'lottery', label: '抽奖' },
    { type: 'emergency', label: '应急' },
    { type: 'host_intervention', label: '控场' },
  ];

  const toggleType = (type: LogEvent['type']) => {
    const newTypes = selectedTypes.includes(type)
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(newTypes);
    onFilterChange(newTypes);
  };

  return (
    <Card title="事件筛选" className="mb-4">
      <div className="flex flex-wrap gap-2">
        {eventTypes.map(({ type, label }) => (
          <button
            key={type}
            onClick={() => toggleType(type)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedTypes.includes(type)
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </Card>
  );
};
