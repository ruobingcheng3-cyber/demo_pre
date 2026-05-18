import React, { useMemo, useState } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useHostingStore } from '@/store/hostingStore';
import { useRuntimeStore } from '@/store/runtimeStore';
import { useConsoleStore } from '@/store/consoleStore';
import { useFallbackStore } from '@/store/fallbackStore';
import { ttsService } from '@/services/ttsService';

const SOURCE_LABELS = {
  script: '脚本改写',
  event: '事件响应',
  operator: '后台建议',
  fallback: '兜底',
};

const RISK_BADGES = {
  low: 'success' as const,
  medium: 'warning' as const,
  high: 'danger' as const,
};

const STATUS_BADGES = {
  pending: { label: '等待确认', variant: 'warning' as const },
  approved: { label: '已批准', variant: 'success' as const },
  rejected: { label: '已驳回', variant: 'danger' as const },
  spoken: { label: '已播报', variant: 'info' as const },
  superseded: { label: '已废弃', variant: 'default' as const },
};

export const PendingApprovalPanel: React.FC = () => {
  const pendingOutputs = useHostingStore(state => state.pendingOutputs);
  const activePendingOutputId = useHostingStore(state => state.activePendingOutputId);
  const approvalLock = useHostingStore(state => state.approvalLock);
  const approvalLockReason = useHostingStore(state => state.approvalLockReason);
  const approvePendingOutput = useHostingStore(state => state.approvePendingOutput);
  const rejectPendingOutput = useHostingStore(state => state.rejectPendingOutput);
  const deferPendingOutput = useHostingStore(state => state.deferPendingOutput);
  const supersedePendingOutputs = useHostingStore(state => state.supersedePendingOutputs);
  const clearApprovalLock = useHostingStore(state => state.clearApprovalLock);
  const setManualTakeover = useRuntimeStore(state => state.setManualTakeover);
  const runtimeMode = useRuntimeStore(state => state.status.mode);
  const stopAutoPlay = useConsoleStore(state => state.stopAutoPlay);
  const addLogEvent = useConsoleStore(state => state.addLogEvent);
  const stopFallback = useFallbackStore(state => state.stopFallback);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');

  const openOutputs = useMemo(
    () => pendingOutputs.filter(output => output.status === 'pending' || output.status === 'approved'),
    [pendingOutputs],
  );
  const activeOutput = useMemo(
    () => openOutputs.find(output => output.id === activePendingOutputId) ?? null,
    [activePendingOutputId, openOutputs],
  );
  const queuedOutputs = useMemo(
    () => openOutputs.filter(output => output.id !== activePendingOutputId),
    [activePendingOutputId, openOutputs],
  );

  const handleApprove = () => {
    if (!activeOutput) return;
    approvePendingOutput(activeOutput.id);
  };

  const handleApproveEdited = () => {
    if (!activeOutput || !editedText.trim()) return;
    approvePendingOutput(activeOutput.id, editedText);
    setIsEditing(false);
    setEditedText('');
  };

  const handleReject = () => {
    if (!activeOutput) return;
    rejectPendingOutput(activeOutput.id);
    setIsEditing(false);
    setEditedText('');
  };

  const handleDefer = () => {
    if (!activeOutput) return;
    deferPendingOutput(activeOutput.id);
    setIsEditing(false);
    setEditedText('');
  };

  const handleTakeover = () => {
    stopAutoPlay();
    ttsService.stop();
    supersedePendingOutputs('后台人工接管');
    stopFallback();
    setManualTakeover(true, '后台人工接管中');
    addLogEvent('host_intervention', '后台切入人工接管', {
      decision: 'manual_takeover',
      from: runtimeMode,
    });
  };

  const handleRestoreAuto = () => {
    clearApprovalLock('后台显式恢复自动协同');
  };

  const currentStatus = activeOutput ? STATUS_BADGES[activeOutput.status] : null;

  return (
    <Card title="待播审批面板">
      <div className="space-y-4">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
          <div className="flex flex-wrap items-center gap-3">
            <span>开放待播数: {openOutputs.length}</span>
            <span>当前模式: {runtimeMode === 'fallback' ? '录音兜底中' : runtimeMode === 'manual_takeover' ? '人工接管中' : '自动协同'}</span>
          </div>
          {approvalLock && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">
              <div>{approvalLockReason || '当前处于谨慎协同模式，后续机器人输出默认需要后台确认。'}</div>
              <div className="mt-2">
                <Button size="sm" variant="success" onClick={handleRestoreAuto}>
                  恢复自动协同
                </Button>
              </div>
            </div>
          )}
        </div>

        {activeOutput ? (
          <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={currentStatus?.variant || 'default'}>{currentStatus?.label || activeOutput.status}</Badge>
              <Badge variant="info">{SOURCE_LABELS[activeOutput.source]}</Badge>
              <Badge variant={RISK_BADGES[activeOutput.riskLevel]}>{activeOutput.riskLevel.toUpperCase()}</Badge>
              {activeOutput.relatedEvent && <Badge variant="default">{activeOutput.relatedEvent}</Badge>}
              <span className="text-xs text-gray-400 ml-auto">{activeOutput.id}</span>
            </div>

            <div className="space-y-1">
              <div className="text-xs text-gray-500">生成原因</div>
              <p className="text-sm text-gray-700">{activeOutput.reason}</p>
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editedText}
                  onChange={(event) => setEditedText(event.target.value)}
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="primary" onClick={handleApproveEdited} disabled={!editedText.trim()}>
                    保存并播报
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setIsEditing(false)}>
                    取消编辑
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <div className="text-xs text-green-700 mb-2">当前待播内容</div>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">{activeOutput.text}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={handleApprove}
                disabled={activeOutput.status !== 'pending'}
              >
                确认播报
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setEditedText(activeOutput.text);
                  setIsEditing(true);
                }}
              >
                编辑后播报
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={handleReject}
                disabled={activeOutput.status !== 'pending'}
              >
                驳回
              </Button>
              <Button size="sm" variant="secondary" onClick={handleDefer}>
                稍后处理
              </Button>
              <Button size="sm" variant="danger" onClick={handleTakeover}>
                切人工接管
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
            当前没有待后台处理的待播内容，机器人会按实时协同策略继续执行。
          </div>
        )}

        {queuedOutputs.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">队列中其余待播</div>
            {queuedOutputs.slice(0, 3).map((output) => (
              <div key={output.id} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant={STATUS_BADGES[output.status].variant}>{STATUS_BADGES[output.status].label}</Badge>
                  <Badge variant="default">{SOURCE_LABELS[output.source]}</Badge>
                  <Badge variant={RISK_BADGES[output.riskLevel]}>{output.riskLevel.toUpperCase()}</Badge>
                </div>
                <p className="text-sm text-gray-700 line-clamp-2">{output.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
