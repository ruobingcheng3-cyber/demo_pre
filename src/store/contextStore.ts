import { create } from 'zustand';
import { Dialogue, EventType } from '@/types/hosting';

interface ContextState {
  // 当前进度
  currentSegment: 'flow1' | 'flow2' | 'lottery' | 'flow3' | 'transition' | 'returning';
  currentLineIndex: number;
  lastContentPoint: string; // 最后讲到的内容点

  // 对话历史
  dialogueHistory: Dialogue[];

  // 事件记录
  eventHistory: {
    type: EventType;
    handledBy: 'human' | 'robot';
    timestamp: Date;
  }[];

  // 状态标记
  hasReturnedToMain: boolean;
  isLotteryCompleted: boolean;

  // 动作
  setCurrentSegment: (segment: 'flow1' | 'flow2' | 'lottery' | 'flow3' | 'transition' | 'returning') => void;
  setCurrentLineIndex: (index: number) => void;
  setLastContentPoint: (point: string) => void;
  addDialogue: (dialogue: Dialogue) => void;
  addEvent: (type: EventType, handledBy: 'human' | 'robot') => void;
  markReturnedToMain: () => void;
  markLotteryCompleted: () => void;
  reset: () => void;
}

export const useContextStore = create<ContextState>((set) => ({
  currentSegment: 'flow1',
  currentLineIndex: 0,
  lastContentPoint: '',
  dialogueHistory: [],
  eventHistory: [],
  hasReturnedToMain: false,
  isLotteryCompleted: false,

  setCurrentSegment: (segment) => set({ currentSegment: segment }),

  setCurrentLineIndex: (index) => set({ currentLineIndex: index }),

  setLastContentPoint: (point) => set({ lastContentPoint: point }),

  addDialogue: (dialogue) => {
    set((state) => ({
      dialogueHistory: [...state.dialogueHistory, dialogue]
    }));
  },

  addEvent: (type, handledBy) => {
    set((state) => ({
      eventHistory: [
        ...state.eventHistory,
        {
          type,
          handledBy,
          timestamp: new Date()
        }
      ]
    }));
  },

  markReturnedToMain: () => set({ hasReturnedToMain: true }),

  markLotteryCompleted: () => set({ isLotteryCompleted: true }),

  reset: () => set({
    currentSegment: 'flow1',
    currentLineIndex: 0,
    lastContentPoint: '',
    dialogueHistory: [],
    eventHistory: [],
    hasReturnedToMain: false,
    isLotteryCompleted: false
  })
}));
