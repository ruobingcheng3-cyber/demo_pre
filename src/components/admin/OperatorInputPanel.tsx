import React, { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useAdminStore } from '@/store/adminStore';
import { adminInjectionService } from '@/services/adminInjectionService';

const CATEGORIES = [
  { value: 'context', label: '上下文' },
  { value: 'correction', label: '纠正' },
  { value: 'instruction', label: '指令' },
  { value: 'knowledge', label: '知识' },
] as const;

export const OperatorInputPanel: React.FC = () => {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]['value']>('context');
  const injectToMemory = useAdminStore(state => state.injectToMemory);

  const handleRealtime = () => {
    if (!text.trim()) return;
    adminInjectionService.processRealtimeInjection(text);
    setText('');
  };

  const handleMemory = () => {
    if (!text.trim()) return;
    injectToMemory(text, category);
    setText('');
  };

  return (
    <Card title="操作员输入">
      <div className="space-y-3">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="输入一条后台建议，系统会先生成待播项，确认后才会播报..."
          className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
          rows={4}
        />
        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={e => setCategory(e.target.value as typeof category)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <div className="flex-1" />
          <Button onClick={handleRealtime} variant="primary" size="sm" disabled={!text.trim()}>
            生成待播建议
          </Button>
          <Button onClick={handleMemory} variant="secondary" size="sm" disabled={!text.trim()}>
            加记忆
          </Button>
        </div>
      </div>
    </Card>
  );
};
