import React, { useMemo } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useRuntimeStore } from '@/store/runtimeStore';
import { useConsoleStore } from '@/store/consoleStore';
import { useFallbackStore } from '@/store/fallbackStore';
import { ttsService } from '@/services/ttsService';
import { getTtsProviderHint } from '@/config/ttsConfig';
import { useHostingStore } from '@/store/hostingStore';

const HEALTH_LABELS = {
  normal: { label: '正常', variant: 'success' as const },
  failed: { label: '异常', variant: 'danger' as const },
};

const EXECUTION_LABELS = {
  waiting: { label: '等待中', variant: 'default' as const },
  executing: { label: '执行中', variant: 'info' as const },
  failed: { label: '失败', variant: 'danger' as const },
};

const MODE_LABELS = {
  live: { label: '实时协同', variant: 'success' as const },
  manual_takeover: { label: '人工接管', variant: 'warning' as const },
  fallback: { label: '录音兜底', variant: 'info' as const },
};

const CONTROL_LABELS = {
  auto: { label: '自动协同', variant: 'success' as const },
  awaiting_approval: { label: '等待后台确认', variant: 'warning' as const },
  manual_takeover: { label: '人工接管中', variant: 'danger' as const },
  fallback: { label: '录音兜底中', variant: 'info' as const },
};

export const RuntimeStatusPanel: React.FC = () => {
  const status = useRuntimeStore(state => state.status);
  const ttsEnabled = useRuntimeStore(state => state.ttsEnabled);
  const reportFailure = useRuntimeStore(state => state.reportFailure);
  const restoreNominal = useRuntimeStore(state => state.restoreNominal);
  const setManualTakeover = useRuntimeStore(state => state.setManualTakeover);
  const setTtsEnabled = useRuntimeStore(state => state.setTtsEnabled);
  const stopAutoPlay = useConsoleStore(state => state.stopAutoPlay);
  const addLogEvent = useConsoleStore(state => state.addLogEvent);
  const isFallbackActive = useFallbackStore(state => state.isActive);
  const supersedePendingOutputs = useHostingStore(state => state.supersedePendingOutputs);
  const clearApprovalLock = useHostingStore(state => state.clearApprovalLock);
  const providerLabel = ttsService.getProviderLabel();
  const providerHint = getTtsProviderHint();

  const alerts = useMemo(() => {
    const nextAlerts: string[] = [];
    if (status.speechStatus === 'failed') nextAlerts.push(`${providerLabel}异常，机器人播报已不可信。`);
    if (status.motionStatus === 'failed') nextAlerts.push('动作链路异常，建议切到纯语音或人工控场。');
    if (status.networkStatus === 'failed') nextAlerts.push('网络链路异常，建议切换为本地兜底模式。');
    if (status.executionState === 'failed') nextAlerts.push('当前执行失败，建议后台人工接管。');
    if (status.manualTakeover) nextAlerts.push('后台已接管机器人自动播报，当前由人工控场。');
    if (status.controlState === 'awaiting_approval' && status.pendingReason) nextAlerts.push(status.pendingReason);
    return nextAlerts;
  }, [providerLabel, status.controlState, status.executionState, status.manualTakeover, status.motionStatus, status.networkStatus, status.pendingReason, status.speechStatus]);

  const handleTakeoverToggle = () => {
    const nextValue = !status.manualTakeover;
    if (nextValue) {
      stopAutoPlay();
      ttsService.stop();
      supersedePendingOutputs('后台人工接管');
      setManualTakeover(true, '后台人工接管机器人');
      addLogEvent('host_intervention', '后台人工接管机器人', { decision: 'manual_takeover' });
      return;
    }

    setManualTakeover(false, '解除后台人工接管');
    addLogEvent('host_intervention', '解除后台人工接管', { decision: 'release_takeover' });
  };

  const handleSimulateFailure = (channel: 'speechStatus' | 'motionStatus' | 'networkStatus', label: string) => {
    if (channel === 'speechStatus') {
      ttsService.stop();
    }
    reportFailure(channel, `${label}模拟异常`);
    addLogEvent('action', `${label}状态切为异常`, { channel });
  };

  const handleRestore = () => {
    clearApprovalLock();
    restoreNominal('后台已恢复机器人运行状态');
    addLogEvent('host_intervention', '恢复机器人运行态为正常', { decision: 'restore_nominal' });
  };

  const handleTtsToggle = () => {
    const nextValue = !ttsEnabled;
    if (!nextValue) {
      ttsService.stop();
    }
    setTtsEnabled(nextValue);
    addLogEvent('action', nextValue ? '开启机器人 TTS' : '关闭机器人 TTS');
  };

  const modeInfo = MODE_LABELS[status.mode];
  const executionInfo = EXECUTION_LABELS[status.executionState];
  const controlInfo = CONTROL_LABELS[status.controlState];

  return (
    <Card title="运行态状态回传">
      <div className="space-y-4">
        <div className="grid grid-cols-2 xl:grid-cols-6 gap-3">
          <StatusItem label="运行模式">
            <Badge variant={modeInfo.variant}>{modeInfo.label}</Badge>
          </StatusItem>
          <StatusItem label="控场状态">
            <Badge variant={controlInfo.variant}>{controlInfo.label}</Badge>
          </StatusItem>
          <StatusItem label="执行状态">
            <Badge variant={executionInfo.variant}>{executionInfo.label}</Badge>
          </StatusItem>
          <StatusItem label="语音">
            <Badge variant={HEALTH_LABELS[status.speechStatus].variant}>
              {HEALTH_LABELS[status.speechStatus].label}
            </Badge>
          </StatusItem>
          <StatusItem label="动作">
            <Badge variant={HEALTH_LABELS[status.motionStatus].variant}>
              {HEALTH_LABELS[status.motionStatus].label}
            </Badge>
          </StatusItem>
          <StatusItem label="网络">
            <Badge variant={HEALTH_LABELS[status.networkStatus].variant}>
              {HEALTH_LABELS[status.networkStatus].label}
            </Badge>
          </StatusItem>
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
          <div className="flex flex-wrap items-center gap-3">
            <span>TTS: {ttsEnabled ? '已启用' : '已关闭'}</span>
            <span>提供方: {providerLabel}</span>
            <span className="truncate">连接: {providerHint}</span>
            <span>最后状态: {status.lastMessage || '无'}</span>
          </div>
          {status.pendingReason && (
            <p className="mt-2 text-gray-600">
              控场提示: {status.pendingReason}
            </p>
          )}
          {status.activeText && (
            <p className="mt-2 text-gray-600">
              当前内容: {status.activeText}
            </p>
          )}
        </div>

        <div className="space-y-2">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div key={alert} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {alert}
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              当前没有运行态告警，机器人可继续实时协同。
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={status.manualTakeover ? 'secondary' : 'danger'}
            onClick={handleTakeoverToggle}
            disabled={isFallbackActive}
          >
            {status.manualTakeover ? '解除人工接管' : '人工接管'}
          </Button>
          <Button size="sm" variant="secondary" onClick={handleTtsToggle}>
            {ttsEnabled ? '关闭 TTS' : '开启 TTS'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleSimulateFailure('speechStatus', '语音')}>
            模拟语音异常
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleSimulateFailure('motionStatus', '动作')}>
            模拟动作异常
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleSimulateFailure('networkStatus', '网络')}>
            模拟网络异常
          </Button>
          <Button size="sm" variant="success" onClick={handleRestore} disabled={isFallbackActive}>
            恢复正常
          </Button>
        </div>
      </div>
    </Card>
  );
};

const StatusItem: React.FC<React.PropsWithChildren<{ label: string }>> = ({ label, children }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-3">
    <div className="text-xs text-gray-500 mb-2">{label}</div>
    {children}
  </div>
);
