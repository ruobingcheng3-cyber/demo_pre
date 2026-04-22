import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useHostingStore } from '@/store/hostingStore';

export const RobotPanel: React.FC = () => {
  const { robotResponse, robotAction, isGenerating, currentEvent } = useHostingStore();

  const getActionBadge = (action: string) => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
      收束: 'default',
      热场: 'success',
      解释: 'info',
      重复: 'warning',
      让权: 'default',
      接话: 'success',
      降姿态: 'warning',
      纠偏: 'danger',
      顺延: 'info',
      回主线: 'success',
    };
    return variants[action] || 'default';
  };

  return (
    <Card title="机器人助手" className="mb-4">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">状态:</span>
            {isGenerating ? (
              <Badge variant="warning">
                <span className="animate-pulse">生成中...</span>
              </Badge>
            ) : (
              <Badge variant="success">就绪</Badge>
            )}
          </div>
          {robotAction && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">动作:</span>
              <Badge variant={getActionBadge(robotAction)}>
                {robotAction}
              </Badge>
            </div>
          )}
        </div>

        {currentEvent && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">当前事件:</span>
            <Badge variant="info">{currentEvent}</Badge>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            机器人响应
          </label>
          <div className="bg-green-50 rounded-lg p-4 min-h-[80px]">
            {isGenerating ? (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
              </div>
            ) : robotResponse ? (
              <p className="text-gray-800 text-lg">{robotResponse}</p>
            ) : (
              <p className="text-gray-400">等待事件触发...</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
