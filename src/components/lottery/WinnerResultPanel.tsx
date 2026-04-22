import React from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { useLotteryStore } from '@/store/lotteryStore';

export const WinnerResultPanel: React.FC = () => {
  const { winners, animationPhase } = useLotteryStore();

  if (animationPhase !== 'result' || winners.length === 0) {
    return null;
  }

  const getAwardBadge = (award: string) => {
    const variants: Record<string, 'success' | 'warning' | 'info'> = {
      一等奖: 'success',
      二等奖: 'warning',
      三等奖: 'info',
    };
    return variants[award] || 'default';
  };

  const getAwardEmoji = (award: string) => {
    const emojis: Record<string, string> = {
      一等奖: '🏆',
      二等奖: '🥈',
      三等奖: '🥉',
    };
    return emojis[award] || '🎁';
  };

  return (
    <Card title="中奖结果" className="mb-4">
      <div className="space-y-3">
        {winners.map((winner, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getAwardEmoji(winner.award)}</span>
              <span className="font-medium text-gray-800">{winner.name}</span>
            </div>
            <Badge variant={getAwardBadge(winner.award)}>{winner.award}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
};
