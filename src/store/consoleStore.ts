import { create } from 'zustand';
import { State, Event, LogEvent } from '@/types/stateMachine';
import { ScriptLine, LineStatus } from '@/types/script';
import { transition, getValidEvents } from '@/utils/stateMachine';
import { createLogEvent } from '@/utils/logger';
import { mockScript } from '@/data/mockScript';

const createInitialScript = () =>
  mockScript.map(line => ({ ...line, status: 'pending' as LineStatus, originalText: line.text }));

function setActiveLine(script: ScriptLine[], activeIndex: number): ScriptLine[] {
  return script.map((line, index) => {
    if (line.status === 'covered') return line;
    if (index === activeIndex) return { ...line, status: 'active' as LineStatus };
    return line.status === 'active' ? { ...line, status: 'spoken' as LineStatus } : line;
  });
}

function advanceLineStatus(script: ScriptLine[], currentIndex: number, nextIndex: number): ScriptLine[] {
  return script.map((line, index) => {
    if (line.status === 'covered') return line;
    if (index === currentIndex) return { ...line, status: 'spoken' as LineStatus };
    if (index === nextIndex) return { ...line, status: 'active' as LineStatus };
    return line;
  });
}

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

  // Dynamic script actions
  updateScriptLine: (lineId: string, updates: Partial<ScriptLine>) => void;
  markLinesCovered: (lineIds: string[], coveredBy: string) => void;
  adaptLine: (lineId: string, newText: string) => void;
  injectLine: (afterIndex: number, line: ScriptLine) => void;
  skipToNextPendingRobotLine: () => void;
  getUpcomingRobotLines: () => ScriptLine[];
}

export const useConsoleStore = create<ConsoleState>((set, get) => ({
  currentState: 'idle',
  previousState: null,
  currentLineIndex: 0,
  script: createInitialScript(),
  isPlaying: false,
  eventLog: [],

  dispatch: (event) => {
    const { currentState, addLogEvent } = get();

    // RESET should be available from any state shown by the control panel.
    if (event === 'RESET') {
      set({
        currentState: 'idle',
        previousState: null,
        currentLineIndex: 0,
        isPlaying: false,
        eventLog: [],
        script: createInitialScript(),
      });
      addLogEvent('state_change', '重置演示', { from: currentState, to: 'idle' });
      return;
    }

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

    // Default transition
    const newState = transition(currentState, event);
    set({ currentState: newState, isPlaying: newState !== 'finished' });
    addLogEvent('state_change', `状态切换：${currentState} → ${newState}`, { from: currentState, to: newState });

    // Update line index based on new state
    const script = get().script;
    const newLineIndex = script.findIndex((line) => line.segmentId === newState);
    if (newLineIndex >= 0) {
      set({ currentLineIndex: newLineIndex, script: setActiveLine(script, newLineIndex) });
    }
  },

  nextLine: () => {
    const { script, addLogEvent, currentLineIndex } = get();
    let nextIndex = currentLineIndex + 1;

    // Skip covered lines
    while (nextIndex < script.length && script[nextIndex].status === 'covered') {
      addLogEvent('action', `跳过已覆盖台词: ${script[nextIndex].lineId}`, {
        lineId: script[nextIndex].lineId,
        reason: 'covered_by_host',
      });
      nextIndex++;
    }

    if (nextIndex < script.length) {
      const currentLine = script[currentLineIndex];
      const nextLine = script[nextIndex];

      set({ currentLineIndex: nextIndex, script: advanceLineStatus(script, currentLineIndex, nextIndex) });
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

  setCurrentLineIndex: (index) => {
    const { script } = get();
    set({ currentLineIndex: index, script: setActiveLine(script, index) });
  },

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
      script: createInitialScript(),
    });
  },

  // Dynamic script actions
  updateScriptLine: (lineId, updates) => {
    set((state) => ({
      script: state.script.map(line =>
        line.lineId === lineId ? { ...line, ...updates } : line
      ),
    }));
  },

  markLinesCovered: (lineIds, coveredBy) => {
    set((state) => ({
      script: state.script.map(line =>
        lineIds.includes(line.lineId)
          ? { ...line, status: 'covered' as LineStatus, coveredBy }
          : line
      ),
    }));
    get().addLogEvent('action', `标记 ${lineIds.length} 条台词为已覆盖`, { lineIds, coveredBy });
  },

  adaptLine: (lineId, newText) => {
    set((state) => ({
      script: state.script.map(line =>
        line.lineId === lineId
          ? { ...line, text: newText, status: 'adapted' as LineStatus, adaptedFrom: line.text }
          : line
      ),
    }));
    get().addLogEvent('action', `调整台词 ${lineId}`, { lineId, newText });
  },

  injectLine: (afterIndex, line) => {
    set((state) => {
      const newScript = [...state.script];
      newScript.splice(afterIndex + 1, 0, line);
      return { script: newScript };
    });
    get().addLogEvent('action', `注入台词: ${line.lineId}`, { lineId: line.lineId, text: line.text });
  },

  skipToNextPendingRobotLine: () => {
    const { script, currentLineIndex, addLogEvent } = get();
    let nextIndex = currentLineIndex + 1;
    while (nextIndex < script.length) {
      if (script[nextIndex].speaker === 'robotAssistant' && script[nextIndex].status !== 'covered') {
        break;
      }
      nextIndex++;
    }
    if (nextIndex < script.length) {
      set({ currentLineIndex: nextIndex });
      addLogEvent('action', `跳至下一个机器人台词: ${script[nextIndex].lineId}`, { lineId: script[nextIndex].lineId });
    }
  },

  getUpcomingRobotLines: () => {
    const { script, currentLineIndex } = get();
    return script.filter(
      (line, index) =>
        index > currentLineIndex &&
        line.speaker === 'robotAssistant' &&
        line.status !== 'covered'
    );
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
