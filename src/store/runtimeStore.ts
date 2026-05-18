import { create } from 'zustand';
import {
  RuntimeControlState,
  RobotRuntimeStatus,
  RuntimeExecutionState,
  RuntimeHealth,
  RuntimeMode,
  RuntimeSource,
} from '@/types/runtime';

type HealthChannel = 'speechStatus' | 'motionStatus' | 'networkStatus';

interface RuntimeState {
  status: RobotRuntimeStatus;
  ttsEnabled: boolean;
  setTtsEnabled: (enabled: boolean) => void;
  setHealthStatus: (channel: HealthChannel, value: RuntimeHealth, message?: string) => void;
  setExecutionState: (value: RuntimeExecutionState, message?: string) => void;
  setMode: (mode: RuntimeMode, message?: string) => void;
  setControlState: (value: RuntimeControlState, pendingReason?: string | null, message?: string) => void;
  setManualTakeover: (enabled: boolean, message?: string) => void;
  setActiveOutput: (source: Exclude<RuntimeSource, null>, text: string) => void;
  clearActiveOutput: () => void;
  reportFailure: (channel: HealthChannel | 'executionState', message: string) => void;
  restoreNominal: (message?: string) => void;
}

const createInitialStatus = (): RobotRuntimeStatus => ({
  speechStatus: 'normal',
  motionStatus: 'normal',
  networkStatus: 'normal',
  executionState: 'waiting',
  mode: 'live',
  controlState: 'auto',
  manualTakeover: false,
  activeSource: null,
  activeText: null,
  pendingReason: null,
  lastMessage: '运行正常',
  updatedAt: new Date(),
});

const updateTimestamp = <T extends Partial<RobotRuntimeStatus>>(patch: T): T & Pick<RobotRuntimeStatus, 'updatedAt'> => ({
  ...patch,
  updatedAt: new Date(),
});

export const useRuntimeStore = create<RuntimeState>((set) => ({
  status: createInitialStatus(),
  ttsEnabled: true,

  setTtsEnabled: (enabled) => {
    set((state) => ({
      ttsEnabled: enabled,
      status: {
        ...state.status,
        ...updateTimestamp({
          speechStatus: enabled ? 'normal' : 'failed',
          lastMessage: enabled ? 'TTS 已启用' : 'TTS 已关闭',
        }),
      },
    }));
  },

  setHealthStatus: (channel, value, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          [channel]: value,
          lastMessage: message ?? state.status.lastMessage,
        }),
      },
    }));
  },

  setExecutionState: (value, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          executionState: value,
          lastMessage: message ?? state.status.lastMessage,
        }),
      },
    }));
  },

  setMode: (mode, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          mode,
          controlState:
            mode === 'fallback'
              ? 'fallback'
              : mode === 'manual_takeover'
                ? 'manual_takeover'
                : ['manual_takeover', 'fallback'].includes(state.status.controlState)
                  ? 'auto'
                  : state.status.controlState,
          manualTakeover: mode === 'manual_takeover',
          pendingReason: mode === 'live' ? state.status.pendingReason : null,
          lastMessage: message ?? state.status.lastMessage,
        }),
      },
    }));
  },

  setControlState: (value, pendingReason, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          controlState: value,
          pendingReason: pendingReason ?? null,
          lastMessage: message ?? state.status.lastMessage,
        }),
      },
    }));
  },

  setManualTakeover: (enabled, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          mode: enabled ? 'manual_takeover' : state.status.mode === 'manual_takeover' ? 'live' : state.status.mode,
          controlState: enabled ? 'manual_takeover' : state.status.controlState === 'manual_takeover' ? 'auto' : state.status.controlState,
          manualTakeover: enabled,
          executionState: enabled ? 'waiting' : state.status.executionState,
          pendingReason: enabled ? null : state.status.pendingReason,
          lastMessage: message ?? (enabled ? '后台已接管机器人' : '解除后台接管'),
        }),
      },
    }));
  },

  setActiveOutput: (source, text) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          activeSource: source,
          activeText: text,
        }),
      },
    }));
  },

  clearActiveOutput: () => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp({
          activeSource: null,
          activeText: null,
          pendingReason: null,
        }),
      },
    }));
  },

  reportFailure: (channel, message) => {
    set((state) => ({
      status: {
        ...state.status,
        ...updateTimestamp(
          channel === 'executionState'
            ? {
                executionState: 'failed',
                lastMessage: message,
              }
            : {
                [channel]: 'failed',
                executionState: 'failed',
                lastMessage: message,
              },
        ),
      },
    }));
  },

  restoreNominal: (message) => {
    set({
      ttsEnabled: true,
      status: {
        ...createInitialStatus(),
        lastMessage: message ?? '状态已恢复正常',
      },
    });
  },
}));
