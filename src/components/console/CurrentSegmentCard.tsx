import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useConsoleStore } from '@/store/consoleStore';
import { getStateLabel } from '@/utils/stateMachine';

export const CurrentSegmentCard: React.FC = () => {
  const { currentState, script, currentLineIndex } = useConsoleStore();
  const currentLine = script[currentLineIndex];

  const getSpeakerLabel = (speaker: string) => {
    const labels: Record<string, string> = {
      humanHost: '人类主持人',
      robotAssistant: '机器人助手',
      system: '系统',
    };
    return labels[speaker] || speaker;
  };

  const getSpeakerColor = (speaker: string) => {
    const colors: Record<string, string> = {
      humanHost: 'bg-blue-500',
      robotAssistant: 'bg-green-500',
      system: 'bg-gray-500',
    };
    return colors[speaker] || 'bg-gray-500';
  };

  const getEmotionBadge = (emotion: string) => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
      formalWarm: 'info',
      friendly: 'success',
      expectant: 'info',
      announcement: 'warning',
      energized: 'success',
      transition: 'default',
      confident: 'success',
      curious: 'info',
      clear: 'info',
      playful: 'success',
      formal: 'default',
      excited: 'success',
      joyful: 'success',
      warm: 'success',
      steady: 'default',
      helpful: 'info',
      closing: 'default',
      none: 'default',
    };
    return variants[emotion] || 'default';
  };

  return (
    <Card title="当前环节" className="mb-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">状态:</span>
          <Badge variant={currentState === 'idle' ? 'default' : 'success'}>
            {getStateLabel(currentState)}
          </Badge>
        </div>

        {currentLine && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">发言者:</span>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getSpeakerColor(currentLine.speaker)}`} />
                <span className="font-medium">{getSpeakerLabel(currentLine.speaker)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">情绪:</span>
              <Badge variant={getEmotionBadge(currentLine.emotion)}>
                {currentLine.emotion}
              </Badge>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-800 text-lg leading-relaxed">{currentLine.text}</p>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>预计时长: {currentLine.estimatedSpeakSec}秒</span>
              <span>停顿: {currentLine.pauseMs}ms</span>
              <span>
                动作: {currentLine.actionTags.map((tag) => `#${tag}`).join(' ')}
              </span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
};
