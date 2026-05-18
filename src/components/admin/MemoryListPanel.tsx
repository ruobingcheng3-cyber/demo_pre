import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useAdminStore } from '@/store/adminStore';
import { OperatorMemory } from '@/types/admin';

const CATEGORY_LABELS: Record<OperatorMemory['category'], string> = {
  context: '上下文',
  correction: '纠正',
  instruction: '指令',
  knowledge: '知识',
};

const CATEGORY_COLORS: Record<OperatorMemory['category'], string> = {
  context: 'info',
  correction: 'warning',
  instruction: 'success',
  knowledge: 'secondary',
};

export const MemoryListPanel: React.FC = () => {
  const memories = useAdminStore(state => state.memories);
  const removeMemory = useAdminStore(state => state.removeMemory);
  const toggleMemory = useAdminStore(state => state.toggleMemory);

  return (
    <Card title="记忆列表">
      {memories.length === 0 ? (
        <p className="text-gray-400 text-sm">暂无记忆</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {memories.map(memory => (
            <div
              key={memory.id}
              className={`p-3 rounded-lg border ${memory.isActive ? 'bg-gray-50 border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60'}`}
            >
              <div className="flex items-start gap-2">
                <Badge variant={CATEGORY_COLORS[memory.category] as any}>
                  {CATEGORY_LABELS[memory.category]}
                </Badge>
                <span className={`flex-1 text-sm ${memory.isActive ? '' : 'line-through text-gray-400'}`}>
                  {memory.text}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-gray-400">
                  {new Date(memory.addedAt).toLocaleTimeString()}
                </span>
                <div className="flex-1" />
                <Button onClick={() => toggleMemory(memory.id)} variant="secondary" size="sm">
                  {memory.isActive ? '禁用' : '启用'}
                </Button>
                <Button onClick={() => removeMemory(memory.id)} variant="danger" size="sm">
                  删除
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
