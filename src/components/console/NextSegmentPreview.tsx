import React from 'react';
import { Card } from '@/components/common/Card';
import { useConsoleStore } from '@/store/consoleStore';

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

  return (
    <Card title="下一句预览" className="mb-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">
            [{nextLine.lineId}]
          </span>
          <span className="text-sm font-medium text-primary-600">
            {getSpeakerLabel(nextLine.speaker)}
          </span>
        </div>
        <p className="text-gray-700 text-sm line-clamp-2">{nextLine.text}</p>
      </div>
    </Card>
  );
};
