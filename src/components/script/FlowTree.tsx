import React from 'react';
import { Card } from '@/components/common/Card';
import { segments } from '@/data/mockScript';

export const FlowTree: React.FC = () => {
  return (
    <Card title="流程结构" className="mb-4">
      <div className="space-y-4">
        {segments.map((segment, index) => (
          <div key={segment.id} className="border-l-4 border-primary-500 pl-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-primary-600">
                {index + 1}. {segment.name}
              </span>
              <span className="text-xs text-gray-400">
                ({segment.durationSec}秒)
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{segment.purpose}</p>
            <div className="text-xs text-gray-500">
              {segment.lines.length} 句台词
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
