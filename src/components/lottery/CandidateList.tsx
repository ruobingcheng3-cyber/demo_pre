import React from 'react';
import { Card } from '@/components/common/Card';
import { useLotteryStore } from '@/store/lotteryStore';

export const CandidateList: React.FC = () => {
  const { candidates, winners } = useLotteryStore();
  const winnerNames = winners.map((w) => w.name);

  return (
    <Card title="候选名单" className="mb-4">
      <div className="grid grid-cols-2 gap-2">
        {candidates.map((name, index) => (
          <div
            key={index}
            className={`p-2 rounded-lg text-center text-sm ${
              winnerNames.includes(name)
                ? 'bg-yellow-100 text-yellow-800 font-medium'
                : 'bg-gray-50 text-gray-700'
            }`}
          >
            {name}
            {winnerNames.includes(name) && (
              <span className="ml-1">🎉</span>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-3">
        共 {candidates.length} 位参与者
      </p>
    </Card>
  );
};
