import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { OperatorInputPanel } from '@/components/admin/OperatorInputPanel';
import { MemoryListPanel } from '@/components/admin/MemoryListPanel';
import { LiveScriptEditor } from '@/components/admin/LiveScriptEditor';
import { RuntimeStatusPanel } from '@/components/admin/RuntimeStatusPanel';
import { FallbackControlPanel } from '@/components/admin/FallbackControlPanel';
import { PendingApprovalPanel } from '@/components/admin/PendingApprovalPanel';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { getStateLabel } from '@/utils/stateMachine';
import { useRuntimeStore } from '@/store/runtimeStore';

export const AdminPage: React.FC = () => {
  const { currentState, currentLineIndex, script, isPlaying } = useConsoleStore();
  const { pendingOutputs, activePendingOutputId } = useHostingStore();
  const runtimeStatus = useRuntimeStore(state => state.status);

  const currentLine = script[currentLineIndex];
  const openOutputs = pendingOutputs.filter((output) => output.status === 'pending' || output.status === 'approved');
  const activeOutput = openOutputs.find((output) => output.id === activePendingOutputId) ?? null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">后台管理</h1>
        <p className="text-gray-500 mt-1">实时干预机器人输出与脚本管理</p>
      </div>

      {/* 状态概览 */}
      <div className="mb-6">
        <Card title="状态概览">
          <div className="flex items-center flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">当前状态:</span>
              <Badge variant="success">{getStateLabel(currentState)}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">当前台词:</span>
              <Badge variant="info">{currentLine?.lineId || '无'}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">播放状态:</span>
              <Badge variant={isPlaying ? 'warning' : 'default'}>
                {isPlaying ? '播放中' : '已停止'}
              </Badge>
            </div>
            {activeOutput && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">当前待播:</span>
                <Badge variant={activeOutput.requiresApproval ? 'warning' : 'success'}>
                  {activeOutput.requiresApproval ? '等待确认' : '自动播报'}
                </Badge>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">待播队列:</span>
              <Badge variant={openOutputs.length > 0 ? 'info' : 'default'}>
                {openOutputs.length} 条
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">控场状态:</span>
              <Badge variant={runtimeStatus.controlState === 'awaiting_approval' ? 'warning' : runtimeStatus.controlState === 'fallback' ? 'info' : runtimeStatus.controlState === 'manual_takeover' ? 'danger' : 'success'}>
                {runtimeStatus.controlState === 'awaiting_approval'
                  ? '等待后台确认'
                  : runtimeStatus.controlState === 'fallback'
                    ? '录音兜底中'
                    : runtimeStatus.controlState === 'manual_takeover'
                      ? '人工接管中'
                      : '自动协同'}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">运行模式:</span>
              <Badge variant={runtimeStatus.mode === 'live' ? 'success' : runtimeStatus.mode === 'fallback' ? 'info' : 'warning'}>
                {runtimeStatus.mode === 'live' ? '实时协同' : runtimeStatus.mode === 'fallback' ? '录音兜底' : '人工接管'}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* 运行态与兜底 */}
      <div className="mb-6 grid grid-cols-2 gap-6">
        <RuntimeStatusPanel />
        <FallbackControlPanel />
      </div>

      <div className="mb-6">
        <PendingApprovalPanel />
      </div>

      {/* 输入与记忆 */}
      <div className="mb-6 grid grid-cols-2 gap-6">
        <OperatorInputPanel />
        <MemoryListPanel />
      </div>

      {/* 实时脚本编辑器 */}
      <div className="mb-6">
        <LiveScriptEditor />
      </div>
    </div>
  );
};
