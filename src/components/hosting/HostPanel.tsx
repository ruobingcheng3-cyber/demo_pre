import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useHostingStore } from '@/store/hostingStore';

export const HostPanel: React.FC = () => {
  const { humanLine, setHumanLine, addDialogue } = useHostingStore();
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = () => {
    if (inputValue.trim()) {
      addDialogue('human', inputValue);
      setHumanLine(inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Card title="人类主持人" className="mb-4">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            当前台词
          </label>
          <div className="bg-blue-50 rounded-lg p-3 min-h-[60px]">
            <p className="text-gray-800">{humanLine || '暂无台词'}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            输入新台词
          </label>
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入主持人台词，按 Enter 发送..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            rows={3}
          />
          <div className="mt-2">
            <Button onClick={handleSubmit} className="w-full">
              发送
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
