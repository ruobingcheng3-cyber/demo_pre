import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useConsoleStore } from '@/store/consoleStore';

export const RobotStatusPanel: React.FC = () => {
  const { currentState, script, currentLineIndex } = useConsoleStore();
  const currentLine = script[currentLineIndex];

  const isRobotSpeaking = currentLine?.speaker === 'robotAssistant';
  const isRobotActive = ['flow1', 'flow2', 'lottery', 'flow3'].includes(currentState);

  return (
    <Card title="机器人状态" className="mb-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">连接状态</span>
          <Badge variant="success">在线</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">工作状态</span>
          <Badge variant={isRobotActive ? 'success' : 'default'}>
            {isRobotActive ? '工作中' : '待机'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">发言状态</span>
          <Badge variant={isRobotSpeaking ? 'info' : 'default'}>
            {isRobotSpeaking ? '发言中' : '静默'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">可打断</span>
          <Badge variant={currentLine?.canInterrupt ? 'warning' : 'default'}>
            {currentLine?.canInterrupt ? '是' : '否'}
          </Badge>
        </div>
      </div>
    </Card>
  );
};
