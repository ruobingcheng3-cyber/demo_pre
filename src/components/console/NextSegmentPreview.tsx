import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useConsoleStore } from '@/store/consoleStore';

const STATUS_CONFIG: Record<string, { label: string; variant: string }> = {
  pending: { label: '待说', variant: 'info' },
  active: { label: '当前', variant: 'success' },
  spoken: { label: '已说', variant: 'secondary' },
  covered: { label: '已覆盖', variant: 'danger' },
  adapted: { label: '已调整', variant: 'warning' },
  injected: { label: '后台注入', variant: 'success' },
};

export const NextSegmentPreview: React.FC = () => {
  const { script, currentLineIndex } = useConsoleStore();
  const nextLine = script[currentLineIndex + 1];

  const getSpeakerLabel = (speaker: string) => {
    const labels: Record<string, string> = {
      humanHost: '主持人',
      robotAssistant: '机器人',
      system: '系统',
    };
    return labels[speaker] || speaker;
  };

  if (!nextLine) {
    return (
      <Card title="下一句预览" className="mb-4">
        <p className="text-gray-500 text-sm">已到达脚本末尾</p>
      </Card>
    );
  }

  const statusInfo = STATUS_CONFIG[nextLine.status || 'pending'];

  return (
    <Card title="下一句预览" className="mb-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant={statusInfo.variant as any}>{statusInfo.label}</Badge>
          <span className="text-xs font-medium text-gray-500">
            [{nextLine.lineId}]
          </span>
          <span className="text-sm font-medium text-primary-600">
            {getSpeakerLabel(nextLine.speaker)}
          </span>
        </div>
        <p className={`text-gray-700 text-sm line-clamp-2 ${nextLine.status === 'covered' ? 'line-through text-gray-400' : ''}`}>
          {nextLine.text}
        </p>
      </div>
    </Card>
  );
};
