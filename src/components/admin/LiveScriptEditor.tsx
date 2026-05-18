import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useConsoleStore } from '@/store/consoleStore';
import { ScriptLine } from '@/types/script';

const STATUS_LABELS: Record<string, { label: string; variant: string }> = {
  pending: { label: '待说', variant: 'info' },
  active: { label: '当前', variant: 'success' },
  spoken: { label: '已说', variant: 'secondary' },
  covered: { label: '已覆盖', variant: 'danger' },
  adapted: { label: '已调整', variant: 'warning' },
  injected: { label: '后台注入', variant: 'success' },
};

export const LiveScriptEditor: React.FC = () => {
  const { script, currentLineIndex, markLinesCovered, adaptLine, setCurrentLineIndex } = useConsoleStore();
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const upcomingLines = script.slice(currentLineIndex);

  const handleEdit = (line: ScriptLine) => {
    setEditingLineId(line.lineId);
    setEditText(line.text);
  };

  const handleSaveEdit = (lineId: string) => {
    if (editText.trim()) {
      adaptLine(lineId, editText.trim());
    }
    setEditingLineId(null);
    setEditText('');
  };

  const handleSkip = (lineId: string) => {
    markLinesCovered([lineId], 'operator_skip');
  };

  return (
    <Card title="实时脚本编辑器">
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {upcomingLines.map((line, index) => {
          const isCurrent = index === 0;
          const statusInfo = STATUS_LABELS[line.status || 'pending'];

          return (
            <div
              key={line.lineId}
              className={`p-3 rounded-lg border ${isCurrent ? 'border-primary-300 bg-primary-50' : 'border-gray-200 bg-white'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={statusInfo.variant as any}>
                  {statusInfo.label}
                </Badge>
                <Badge variant={line.speaker === 'robotAssistant' ? 'success' : 'info'}>{line.speaker === 'robotAssistant' ? '机器人' : '主持人'}</Badge>
                <span className="text-xs text-gray-400">{line.lineId}</span>
              </div>

              {editingLineId === line.lineId ? (
                <div className="space-y-2">
                  <textarea
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded text-sm"
                    rows={2}
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button size="sm" variant="primary" onClick={() => handleSaveEdit(line.lineId)}>
                      保存
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setEditingLineId(null)}>
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <p className={`flex-1 text-sm ${line.status === 'covered' ? 'line-through text-gray-400' : ''}`}>
                    {line.text}
                  </p>
                  <div className="flex gap-1">
                    {line.status !== 'covered' && line.status !== 'spoken' && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => handleEdit(line)}>
                          编辑
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleSkip(line.lineId)}>
                          跳过
                        </Button>
                      </>
                    )}
                    {isCurrent && (
                      <Button size="sm" variant="primary" onClick={() => setCurrentLineIndex(currentLineIndex)}>
                        定位
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
