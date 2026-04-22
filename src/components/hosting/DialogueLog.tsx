import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useHostingStore } from '@/store/hostingStore';
import { formatTimestamp } from '@/utils/logger';

export const DialogueLog: React.FC = () => {
  const { dialogueHistory } = useHostingStore();
  const logContainerRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [dialogueHistory]);

  const getSpeakerColor = (speaker: 'human' | 'robot') => {
    return speaker === 'human' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  const getSpeakerLabel = (speaker: 'human' | 'robot') => {
    return speaker === 'human' ? '人类主持人' : '机器人助手';
  };

  return (
    <Card title="对话记录" className="h-96">
      <div ref={logContainerRef} className="h-full overflow-y-auto space-y-3 pr-2">
        {dialogueHistory.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">暂无对话记录</p>
        ) : (
          dialogueHistory.map((dialogue) => (
            <div
              key={dialogue.id}
              className={`flex gap-3 p-3 rounded-lg ${
                dialogue.speaker === 'human' ? 'bg-blue-50' : 'bg-green-50'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${getSpeakerColor(dialogue.speaker)}`}
                  >
                    {getSpeakerLabel(dialogue.speaker)}
                  </span>
                  {dialogue.action && (
                    <Badge variant="default">{dialogue.action}</Badge>
                  )}
                  {dialogue.event && (
                    <Badge variant="info">{dialogue.event}</Badge>
                  )}
                  <span className="text-xs text-gray-400 ml-auto">
                    {formatTimestamp(dialogue.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{dialogue.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
