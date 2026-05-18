import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ScriptAnalysisResult } from '@/types/hosting';
import { useConsoleStore } from '@/store/consoleStore';

interface AnalysisResultPanelProps {
  result: ScriptAnalysisResult;
  onConfirm: () => void;
  onDismiss: () => void;
}

export const AnalysisResultPanel: React.FC<AnalysisResultPanelProps> = ({ result, onConfirm, onDismiss }) => {
  const script = useConsoleStore(state => state.script);

  const getLineText = (lineId: string) => {
    const line = script.find(l => l.lineId === lineId);
    return line?.text || lineId;
  };

  return (
    <Card title="脚本分析结果">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant={result.overallAssessment === 'fully_covered' ? 'danger' : result.overallAssessment === 'partially_covered' ? 'warning' : 'info'}>
            {result.overallAssessment === 'fully_covered' ? '完全覆盖' : result.overallAssessment === 'partially_covered' ? '部分覆盖' : '新信息'}
          </Badge>
          {result.newInfoSummary && (
            <span className="text-sm text-gray-600">新信息: {result.newInfoSummary}</span>
          )}
        </div>

        {result.coveredLineIds.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-red-600 mb-2">将被跳过的台词:</h4>
            <ul className="space-y-1">
              {result.coveredLineIds.map(id => (
                <li key={id} className="flex items-center gap-2 text-sm">
                  <Badge variant="danger">跳过</Badge>
                  <span className="line-through text-gray-500">{getLineText(id)}</span>
                  <span className="text-gray-400 text-xs">({id})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.adaptations.filter(a => a.action === 'modify').length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-yellow-600 mb-2">将调整的台词:</h4>
            <ul className="space-y-1">
              {result.adaptations.filter(a => a.action === 'modify').map(a => (
                <li key={a.lineId} className="text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">调整</Badge>
                    <span className="text-gray-500 line-through mr-2">{getLineText(a.lineId)}</span>
                    <span className="text-green-600">→ {a.modifiedText}</span>
                  </div>
                  <div className="text-gray-400 text-xs ml-6">原因: {a.reason}</div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.adaptations.filter(a => a.action === 'keep').length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-green-600 mb-2">保持不变的台词:</h4>
            <ul className="space-y-1">
              {result.adaptations.filter(a => a.action === 'keep').map(a => (
                <li key={a.lineId} className="flex items-center gap-2 text-sm">
                  <Badge variant="success">保留</Badge>
                  <span>{getLineText(a.lineId)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button onClick={onConfirm} variant="primary" size="sm">确认调整</Button>
          <Button onClick={onDismiss} variant="secondary" size="sm">忽略</Button>
        </div>
      </div>
    </Card>
  );
};
