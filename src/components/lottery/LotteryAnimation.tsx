import React, { useEffect, useState } from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useLotteryStore } from '@/store/lotteryStore';

export const LotteryAnimation: React.FC = () => {
  const { candidates, winners, animationPhase, startAnimation, stopAnimation, drawWinners } =
    useLotteryStore();
  const [displayNames, setDisplayNames] = useState<string[]>(['', '', '']);

  useEffect(() => {
    if (animationPhase === 'rolling') {
      const interval = setInterval(() => {
        const randomNames = candidates
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        setDisplayNames(randomNames);
      }, 100);

      const timeout = setTimeout(() => {
        clearInterval(interval);
        drawWinners();
        stopAnimation();
      }, 3000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [animationPhase, candidates, drawWinners, stopAnimation]);

  useEffect(() => {
    if (winners.length > 0) {
      setDisplayNames(winners.map((w) => w.name));
    }
  }, [winners]);

  return (
    <Card title="抽奖动画" className="mb-4">
      <div className="space-y-4">
        <div className="flex justify-center gap-4 py-8">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className={`w-32 h-32 rounded-xl flex items-center justify-center text-xl font-bold transition-all duration-300 ${
                animationPhase === 'rolling'
                  ? 'bg-gradient-to-br from-blue-400 to-purple-500 text-white animate-pulse'
                  : winners[index]
                  ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {displayNames[index] || '???'}
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          {animationPhase === 'idle' && (
            <Button variant="success" size="lg" onClick={startAnimation}>
              开始抽奖
            </Button>
          )}
          {animationPhase === 'rolling' && (
            <Button variant="secondary" size="lg" disabled>
              抽奖中...
            </Button>
          )}
          {animationPhase === 'result' && (
            <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
              重新抽奖
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
