import { create } from 'zustand';
import { Winner } from '@/types/lottery';
import { mockParticipants } from '@/data/mockActivity';

interface LotteryState {
  candidates: string[];
  winners: Winner[];
  isAnimating: boolean;
  animationPhase: 'idle' | 'rolling' | 'result';

  // Actions
  startAnimation: () => void;
  stopAnimation: () => void;
  drawWinners: () => void;
  reset: () => void;
}

const awardNames = ['一等奖', '二等奖', '三等奖'];

export const useLotteryStore = create<LotteryState>((set, get) => ({
  candidates: mockParticipants.map((p) => p.name),
  winners: [],
  isAnimating: false,
  animationPhase: 'idle',

  startAnimation: () => {
    set({ isAnimating: true, animationPhase: 'rolling' });
  },

  stopAnimation: () => {
    set({ isAnimating: false, animationPhase: 'result' });
  },

  drawWinners: () => {
    const { candidates } = get();
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    const selectedWinners: Winner[] = shuffled.slice(0, 3).map((name, index) => ({
      name,
      award: awardNames[index],
    }));
    set({ winners: selectedWinners, animationPhase: 'result' });
  },

  reset: () => {
    set({
      winners: [],
      isAnimating: false,
      animationPhase: 'idle',
    });
  },
}));
