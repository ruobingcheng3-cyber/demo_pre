import { create } from 'zustand';
import { State, Event, LogEvent } from '@/types/stateMachine';
import { ScriptLine } from '@/types/script';
import { transition, getValidEvents } from '@/utils/stateMachine';
import { createLogEvent } from '@/utils/logger';
import { mockScript } from '@/data/mockScript';

interface ConsoleState {
  // State machine
  currentState: State;
  previousState: State | null;

  // Script playback
  currentLineIndex: number;
  script: ScriptLine[];
  isPlaying: boolean;

  // Event log
  eventLog: LogEvent[];

  // Actions
  dispatch: (event: Event) => void;
  nextLine: () => void;
  setCurrentLineIndex: (index: number) => void;
  addLogEvent: (type: LogEvent['type'], description: string, details?: Record<string, unknown>) => void;
  reset: () => void;
  startAutoPlay: () => void;
  stopAutoPlay: () => void;
}

export const useConsoleStore = create<ConsoleState>((set, get) => ({
  currentState: 'idle',
  previousState: null,
  currentLineIndex: 0,
  script: mockScript,
  isPlaying: false,
  eventLog: [],

  dispatch: (event) => {
    const { currentState, addLogEvent } = get();
    const validEvents = getValidEvents(currentState);

    if (!validEvents.includes(event)) {
      console.warn(`Invalid event ${event} for state ${currentState}`);
      return;
    }

    // Handle PAUSE - save previous state
    if (event === 'PAUSE') {
      set({
        currentState: 'pause',
        previousState: currentState,
        isPlaying: false,
      });
      addLogEvent('state_change', `暂停演出`, { from: currentState, to: 'pause' });
      return;
    }

    // Handle RESUME from pause
    if (event === 'RESUME' && currentState === 'pause') {
      const prevState = get().previousState || 'flow1';
      set({
        currentState: prevState,
        previousState: null,
        isPlaying: true,
      });
      addLogEvent('state_change', `恢复演出`, { from: 'pause', to: prevState });
      return;
    }

    // Handle EMERGENCY
    if (event === 'EMERGENCY') {
      set({
        currentState: 'emergency',
        previousState: currentState,
        isPlaying: false,
      });
      addLogEvent('emergency', `进入应急模式`, { from: currentState });
      return;
    }

    // Handle RESUME from emergency
    if (event === 'RESUME' && currentState === 'emergency') {
      const prevState = get().previousState || 'flow1';
      set({
        currentState: prevState,
        previousState: null,
        isPlaying: true,
      });
      addLogEvent('state_change', `退出应急模式`, { from: 'emergency', to: prevState });
      return;
    }

    // Handle RESET
    if (event === 'RESET') {
      set({
        currentState: 'idle',
        previousState: null,
        currentLineIndex: 0,
        isPlaying: false,
        eventLog: [],
      });
      addLogEvent('state_change', '重置演示', { from: 'finished', to: 'idle' });
      return;
    }

    // Default transition
    const newState = transition(currentState, event);
    set({ currentState: newState, isPlaying: newState !== 'finished' });
    addLogEvent('state_change', `状态切换：${currentState} → ${newState}`, { from: currentState, to: newState });

    // Update line index based on new state
    const script = get().script;
    const newLineIndex = script.findIndex((line) => line.segmentId === newState);
    if (newLineIndex >= 0) {
      set({ currentLineIndex: newLineIndex });
    }
  },

  nextLine: () => {
    const { currentLineIndex, script, addLogEvent } = get();
    if (currentLineIndex < script.length - 1) {
      const nextIndex = currentLineIndex + 1;
      const currentLine = script[currentLineIndex];
      const nextLine = script[nextIndex];

      set({ currentLineIndex: nextIndex });
      addLogEvent('speech', `${getSpeakerLabel(currentLine.speaker)}: ${currentLine.text}`, {
        lineId: currentLine.lineId,
        nextLineId: nextLine.lineId,
      });
    }
  },

  startAutoPlay: () => {
    const { isPlaying } = get();
    if (!isPlaying) {
      set({ isPlaying: true });
    }
  },

  stopAutoPlay: () => {
    set({ isPlaying: false });
  },

  setCurrentLineIndex: (index) => set({ currentLineIndex: index }),

  addLogEvent: (type, description, details) => {
    const event = createLogEvent(type, description, details);
    set((state) => ({ eventLog: [...state.eventLog, event] }));
  },

  reset: () => {
    set({
      currentState: 'idle',
      previousState: null,
      currentLineIndex: 0,
      isPlaying: false,
      eventLog: [],
    });
  },
}));

function getSpeakerLabel(speaker: string): string {
  const labels: Record<string, string> = {
    humanHost: '人类主持人',
    robotAssistant: '机器人助手',
    system: '系统',
  };
  return labels[speaker] || speaker;
}
