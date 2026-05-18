import { create } from 'zustand';
import { OperatorMemory, OperatorInjection } from '@/types/admin';

interface AdminState {
  memories: OperatorMemory[];
  pendingInjections: OperatorInjection[];
  injectionHistory: OperatorInjection[];
  isConnected: boolean;

  addMemory: (text: string, category: OperatorMemory['category']) => void;
  removeMemory: (id: string) => void;
  toggleMemory: (id: string) => void;
  injectRealtime: (text: string) => void;
  injectToMemory: (text: string, category: OperatorMemory['category']) => void;
  markInjectionDelivered: (id: string) => void;
  getActiveMemories: () => OperatorMemory[];
  getPendingRealtimeInjection: () => OperatorInjection | undefined;
}

let memoryId = 0;
let injectionId = 0;

export const useAdminStore = create<AdminState>((set, get) => ({
  memories: [],
  pendingInjections: [],
  injectionHistory: [],
  isConnected: true,

  addMemory: (text, category) => {
    const memory: OperatorMemory = {
      id: `memory-${++memoryId}`,
      text,
      addedAt: new Date(),
      category,
      isActive: true,
    };
    set(state => ({ memories: [...state.memories, memory] }));
  },

  removeMemory: (id) => {
    set(state => ({ memories: state.memories.filter(m => m.id !== id) }));
  },

  toggleMemory: (id) => {
    set(state => ({
      memories: state.memories.map(m =>
        m.id === id ? { ...m, isActive: !m.isActive } : m
      ),
    }));
  },

  injectRealtime: (text) => {
    const injection: OperatorInjection = {
      id: `inj-${++injectionId}`,
      text,
      mode: 'realtime',
      addedAt: new Date(),
      wasDelivered: false,
    };
    set(state => ({
      pendingInjections: [...state.pendingInjections, injection],
    }));
  },

  injectToMemory: (text, category) => {
    get().addMemory(text, category);
  },

  markInjectionDelivered: (id) => {
    set(state => {
      const injection = state.pendingInjections.find(i => i.id === id);
      if (injection) {
        return {
          pendingInjections: state.pendingInjections.filter(i => i.id !== id),
          injectionHistory: [...state.injectionHistory, { ...injection, wasDelivered: true }],
        };
      }
      return state;
    });
  },

  getActiveMemories: () => {
    return get().memories.filter(m => m.isActive);
  },

  getPendingRealtimeInjection: () => {
    return get().pendingInjections.find(i => i.mode === 'realtime' && !i.wasDelivered);
  },
}));
