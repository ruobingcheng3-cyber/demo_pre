import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { mockScript } from '@/data/mockScript';
import { ScriptLine } from '@/types/script';

interface ScriptEditorProps {
  onSelectLine?: (line: ScriptLine) => void;
  selectedLineId?: string;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  onSelectLine,
  selectedLineId,
}) => {
  const getSpeakerBadge = (speaker: string) => {
    const variants: Record<string, 'info' | 'success' | 'default'> = {
      humanHost: 'info',
      robotAssistant: 'success',
      system: 'default',
    };
    const labels: Record<string, string> = {
      humanHost: '主持人',
      robotAssistant: '机器人',
      system: '系统',
    };
    return { variant: variants[speaker] || 'default', label: labels[speaker] || speaker };
  };

  return (
    <Card title="脚本编辑器" className="mb-4">
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {mockScript.map((line) => {
          const speakerBadge = getSpeakerBadge(line.speaker);
          return (
            <div
              key={line.lineId}
              onClick={() => onSelectLine?.(line)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedLineId === line.lineId
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-400 font-mono">
                  {line.lineId}
                </span>
                <Badge variant={speakerBadge.variant as 'default' | 'success' | 'warning' | 'danger' | 'info'}>
                  {speakerBadge.label}
                </Badge>
                <span className="text-xs text-gray-400">
                  {line.estimatedSpeakSec}秒
                </span>
              </div>
              <p className="text-sm text-gray-700">{line.text}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
