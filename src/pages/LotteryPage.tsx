import React from 'react';
import { CandidateList } from '@/components/lottery/CandidateList';
import { LotteryAnimation } from '@/components/lottery/LotteryAnimation';
import { WinnerResultPanel } from '@/components/lottery/WinnerResultPanel';
import { useLotteryStore } from '@/store/lotteryStore';

export const LotteryPage: React.FC = () => {
  const { animationPhase } = useLotteryStore();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">抽奖面板</h1>
        <p className="text-gray-500 mt-1">展示候选名单、抽奖动画和中奖结果</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <CandidateList />
        </div>
        <div className="col-span-2">
          <LotteryAnimation />
          {animationPhase === 'result' && <WinnerResultPanel />}
        </div>
      </div>
    </div>
  );
};
