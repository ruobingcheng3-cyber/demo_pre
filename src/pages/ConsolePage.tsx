import React, { useEffect } from 'react';
import { CurrentSegmentCard } from '@/components/console/CurrentSegmentCard';
import { NextSegmentPreview } from '@/components/console/NextSegmentPreview';
import { RunControls } from '@/components/console/RunControls';
import { EmergencyToolbar } from '@/components/console/EmergencyToolbar';
import { RobotStatusPanel } from '@/components/console/RobotStatusPanel';
import { EventLogPanel } from '@/components/console/EventLogPanel';
import { useConsoleStore } from '@/store/consoleStore';
import { Button } from '@/components/common/Button';

export const ConsolePage: React.FC = () => {
  const { script, currentLineIndex, nextLine, isPlaying, currentState, addLogEvent } = useConsoleStore();

  const handleNextLine = () => {
    nextLine();
  };

  const handleAutoPlay = () => {
    if (isPlaying && currentLineIndex < script.length - 1) {
      const currentLine = script[currentLineIndex];
      const delay = (currentLine.estimatedSpeakSec * 1000 + currentLine.pauseMs) / 10;

      const timer = setTimeout(() => {
        nextLine();
      }, delay);

      return () => clearTimeout(timer);
    }
  };

  useEffect(() => {
    const cleanup = handleAutoPlay();
    return cleanup;
  }, [currentLineIndex, isPlaying]);

  useEffect(() => {
    if (currentState !== 'idle' && currentState !== 'finished') {
      addLogEvent('action', `进入 ${currentState} 环节`, { state: currentState });
    }
  }, [currentState]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">晚会控制台</h1>
          <p className="text-gray-500 mt-1">导演实时控制流程</p>
        </div>
        <Button variant="secondary" onClick={handleNextLine}>
          下一句台词
        </Button>
      </div>

      <RunControls />
      <EmergencyToolbar />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <CurrentSegmentCard />
          <NextSegmentPreview />
        </div>
        <div className="col-span-1">
          <RobotStatusPanel />
          <EventLogPanel />
        </div>
      </div>
    </div>
  );
};
