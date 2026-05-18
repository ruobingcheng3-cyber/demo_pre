import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useConsoleStore } from '@/store/consoleStore';
import { useRuntimeStore } from '@/store/runtimeStore';

export const RobotStatusPanel: React.FC = () => {
  const { currentState, script, currentLineIndex } = useConsoleStore();
  const runtimeStatus = useRuntimeStore(state => state.status);
  const currentLine = script[currentLineIndex];

  const isRobotActive = ['flow1', 'flow2', 'lottery', 'flow3'].includes(currentState);
  const modeLabel = runtimeStatus.mode === 'live' ? '实时协同' : runtimeStatus.mode === 'fallback' ? '录音兜底' : '人工接管';
  const executionLabel = runtimeStatus.executionState === 'executing' ? '执行中' : runtimeStatus.executionState === 'failed' ? '失败' : '等待中';
  const controlLabel = runtimeStatus.controlState === 'awaiting_approval'
    ? '等待后台确认'
    : runtimeStatus.controlState === 'fallback'
      ? '录音兜底中'
      : runtimeStatus.controlState === 'manual_takeover'
        ? '人工接管中'
        : '自动协同';

  return (
    <Card title="机器人状态" className="mb-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">连接状态</span>
          <Badge variant={runtimeStatus.networkStatus === 'normal' ? 'success' : 'danger'}>
            {runtimeStatus.networkStatus === 'normal' ? '在线' : '异常'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">工作状态</span>
          <Badge variant={isRobotActive ? 'success' : 'default'}>
            {isRobotActive ? '工作中' : '待机'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">运行模式</span>
          <Badge variant={runtimeStatus.mode === 'live' ? 'success' : runtimeStatus.mode === 'fallback' ? 'info' : 'warning'}>
            {modeLabel}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">控场状态</span>
          <Badge variant={runtimeStatus.controlState === 'awaiting_approval' ? 'warning' : runtimeStatus.controlState === 'fallback' ? 'info' : runtimeStatus.controlState === 'manual_takeover' ? 'danger' : 'success'}>
            {controlLabel}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">发言状态</span>
          <Badge variant={runtimeStatus.executionState === 'executing' ? 'info' : 'default'}>
            {executionLabel}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">语音 / 动作</span>
          <Badge variant={runtimeStatus.speechStatus === 'normal' && runtimeStatus.motionStatus === 'normal' ? 'success' : 'danger'}>
            {runtimeStatus.speechStatus === 'normal' && runtimeStatus.motionStatus === 'normal' ? '正常' : '异常'}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">可打断</span>
          <Badge variant={currentLine?.canInterrupt ? 'warning' : 'default'}>
            {currentLine?.canInterrupt ? '是' : '否'}
          </Badge>
        </div>
        {runtimeStatus.activeText && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="text-xs text-gray-500 mb-1">当前执行内容</div>
            <p className="text-sm text-gray-700 line-clamp-3">{runtimeStatus.activeText}</p>
          </div>
        )}
        {runtimeStatus.pendingReason && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
            <div className="text-xs text-amber-700 mb-1">控场提示</div>
            <p className="text-sm text-amber-800 line-clamp-3">{runtimeStatus.pendingReason}</p>
          </div>
        )}
      </div>
    </Card>
  );
};
