import { create } from 'zustand';
import { Dialogue, EventType, RobotAction } from '@/types/hosting';
import { responseGenerator } from '@/services/responseGenerator';

// 需要暂停自动播放的事件类型：主持人打断类
const INTERRUPT_EVENTS: EventType[] = ['主持人补充', '主持人纠正', '主持人接管'];

interface HostingState {
  // 当前发言者
  currentSpeaker: 'human' | 'robot';

  // 对话历史
  dialogueHistory: Dialogue[];

  // 机器人当前响应
  robotResponse: string | null;

  // 机器人当前动作
  robotAction: RobotAction | null;

  // 是否正在生成
  isGenerating: boolean;

  // 当前触发的事件
  currentEvent: EventType | null;

  // 人类主持人当前台词
  humanLine: string;

  // 方法
  setHumanLine: (line: string) => void;
  setRobotResponse: (response: string, action: RobotAction) => void;
  addDialogue: (speaker: 'human' | 'robot', text: string, action?: RobotAction, event?: EventType) => void;
  triggerEvent: (eventType: EventType) => Promise<boolean>;
  clearRobotResponse: () => void;
  clearDialogue: () => void;
  setGenerating: (generating: boolean) => void;
  setCurrentEvent: (event: EventType | null) => void;
}

let dialogueId = 0;

export const useHostingStore = create<HostingState>((set) => ({
  currentSpeaker: 'human',
  dialogueHistory: [],
  robotResponse: null,
  robotAction: null,
  isGenerating: false,
  currentEvent: null,
  humanLine: '',

  setHumanLine: (line) => set({ humanLine: line }),

  setRobotResponse: (response, action) => {
    set({
      robotResponse: response,
      robotAction: action,
      isGenerating: false,
      currentSpeaker: 'robot',
    });
  },

  addDialogue: (speaker, text, action, event) => {
    const dialogue: Dialogue = {
      id: `dialogue-${++dialogueId}`,
      speaker,
      text,
      timestamp: new Date(),
      action,
      event,
    };
    set((state) => ({
      dialogueHistory: [...state.dialogueHistory, dialogue],
    }));
  },

  triggerEvent: async (eventType) => {
    set({
      isGenerating: true,
      currentEvent: eventType,
      currentSpeaker: 'robot',
    });

    try {
      const { text, action } = await responseGenerator.handleEvent(eventType);

      set({
        robotResponse: text,
        robotAction: action,
        isGenerating: false,
      });

      // 添加到对话历史
      set((state) => ({
        dialogueHistory: [
          ...state.dialogueHistory,
          {
            id: `dialogue-${++dialogueId}`,
            speaker: 'robot',
            text,
            timestamp: new Date(),
            action,
            event: eventType,
          },
        ],
      }));

      // 返回是否需要暂停（主持人打断类事件需要手动继续）
      return INTERRUPT_EVENTS.includes(eventType);
    } catch (error) {
      console.error('Error generating response:', error);
      set({
        isGenerating: false,
        robotResponse: '抱歉，我这边有点问题...',
        robotAction: '收束',
      });
      return false;
    }
  },

  clearRobotResponse: () => set({ robotResponse: null, robotAction: null, currentEvent: null }),

  clearDialogue: () => set({ dialogueHistory: [], robotResponse: null, robotAction: null }),

  setGenerating: (generating) => set({ isGenerating: generating }),

  setCurrentEvent: (event) => set({ currentEvent: event }),
}));
