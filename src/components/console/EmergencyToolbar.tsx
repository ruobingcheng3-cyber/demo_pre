import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useConsoleStore } from '@/store/consoleStore';
import { emergencyLines } from '@/data/mockActivity';

export const EmergencyToolbar: React.FC = () => {
  const { currentState, dispatch, addLogEvent } = useConsoleStore();
  const [showModal, setShowModal] = useState(false);
  const [selectedLine, setSelectedLine] = useState<string | null>(null);

  const handleEmergency = () => {
    if (currentState !== 'idle' && currentState !== 'finished' && currentState !== 'pause' && currentState !== 'emergency') {
      dispatch('EMERGENCY');
      setShowModal(true);
    }
  };

  const handleSelectEmergencyLine = (line: string) => {
    setSelectedLine(line);
    addLogEvent('emergency', `应急话术: ${line}`, { line });
  };

  const handleResume = () => {
    dispatch('RESUME');
    setShowModal(false);
    setSelectedLine(null);
  };

  return (
    <>
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <h3 className="text-lg font-semibold text-red-800 mb-3">应急工具栏</h3>
        <div className="flex gap-3">
          <Button
            variant="danger"
            onClick={handleEmergency}
            disabled={currentState === 'idle' || currentState === 'finished' || currentState === 'pause' || currentState === 'emergency'}
          >
            插入应急话术
          </Button>
          {currentState === 'emergency' && (
            <Button variant="success" onClick={handleResume}>
              退出应急模式
            </Button>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="选择应急话术">
        <div className="space-y-3">
          <p className="text-sm text-gray-600 mb-4">选择要插入的应急话术:</p>
          {emergencyLines.map((line, index) => (
            <button
              key={index}
              onClick={() => handleSelectEmergencyLine(line)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selectedLine === line
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {line}
            </button>
          ))}
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              取消
            </Button>
            <Button variant="primary" onClick={handleResume} disabled={!selectedLine}>
              确认并返回
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
