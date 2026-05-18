import { create } from 'zustand';
import { OperatorMemory } from '@/types/admin';
import {
  Dialogue,
  EventType,
  PendingOutputSource,
  PendingRobotOutput,
  RobotAction,
  ScriptAnalysisResult,
} from '@/types/hosting';
import { responseGenerator } from '@/services/responseGenerator';
import { buildControlPolicy } from '@/services/controlPolicy';
import { shouldInterruptForHostingEvent } from '@/data/eventRegistry';
import { useAdminStore } from '@/store/adminStore';
import { useConsoleStore } from '@/store/consoleStore';
import { useRuntimeStore } from '@/store/runtimeStore';

interface EnqueuePendingOutputInput {
  source: PendingOutputSource;
  text: string;
  action: RobotAction;
  reason?: string;
  relatedEvent?: EventType;
  relatedLineId?: string;
  scriptAdjusted?: boolean;
}

interface EnqueuePendingOutputResult {
  output: PendingRobotOutput;
  isActive: boolean;
  requiresApproval: boolean;
  autoApproved: boolean;
  canAutoSpeak: boolean;
}

interface HostingState {
  currentSpeaker: 'human' | 'robot';
  dialogueHistory: Dialogue[];
  robotResponse: string | null;
  robotResponseId: string | null;
  robotAction: RobotAction | null;
  isGenerating: boolean;
  currentEvent: EventType | null;
  humanLine: string;
  scriptAnalysisResult: ScriptAnalysisResult | null;
  pendingOutputs: PendingRobotOutput[];
  activePendingOutputId: string | null;
  approvalLock: boolean;
  approvalLockReason: string | null;

  setHumanLine: (line: string) => void;
  addDialogue: (speaker: 'human' | 'robot', text: string, action?: RobotAction, event?: EventType, outputId?: string) => void;
  triggerEvent: (eventType: EventType) => Promise<boolean>;
  clearRobotResponse: () => void;
  clearDialogue: () => void;
  setGenerating: (generating: boolean) => void;
  setCurrentEvent: (event: EventType | null) => void;
  setScriptAnalysisResult: (result: ScriptAnalysisResult | null) => void;
  analyzeAndAdaptScript: (hostText: string) => Promise<void>;
  enqueuePendingOutput: (input: EnqueuePendingOutputInput) => EnqueuePendingOutputResult;
  approvePendingOutput: (id: string, editedText?: string) => void;
  rejectPendingOutput: (id: string) => void;
  deferPendingOutput: (id: string) => void;
  markPendingOutputSpoken: (id: string) => void;
  supersedePendingOutputs: (reason: string) => void;
  getActivePendingOutput: () => PendingRobotOutput | null;
  clearApprovalLock: (message?: string) => void;
}

let dialogueId = 0;
let pendingOutputId = 0;

const OPEN_STATUSES = new Set<PendingRobotOutput['status']>(['pending', 'approved']);
const HOST_APPROVAL_EVENTS = new Set<EventType>(['主持人补充', '主持人纠正', '主持人接管']);

function getActiveOutput(outputs: PendingRobotOutput[], activeId: string | null): PendingRobotOutput | null {
  if (!activeId) return null;
  return outputs.find((output) => output.id === activeId) ?? null;
}

function getNextActiveOutputId(outputs: PendingRobotOutput[]): string | null {
  return outputs.find((output) => OPEN_STATUSES.has(output.status))?.id ?? null;
}

function syncRuntimeState(
  outputs: PendingRobotOutput[],
  activeId: string | null,
  approvalLock: boolean,
  approvalLockReason: string | null,
): void {
  const runtimeStore = useRuntimeStore.getState();
  const activeOutput = getActiveOutput(outputs, activeId);

  if (runtimeStore.status.mode !== 'live') {
    return;
  }

  if (activeOutput?.status === 'pending' && activeOutput.requiresApproval) {
    runtimeStore.setControlState('awaiting_approval', activeOutput.reason, '等待后台确认当前待播内容');
    runtimeStore.setExecutionState('waiting', '等待后台确认当前待播内容');
    return;
  }

  runtimeStore.setControlState(
    'auto',
    approvalLock ? approvalLockReason : null,
    approvalLock ? '当前处于谨慎协同模式，后续输出默认需确认' : '自动协同已恢复',
  );
}

function buildPreviewPatch(activeOutput: PendingRobotOutput | null) {
  return {
    robotResponse: activeOutput?.text ?? null,
    robotResponseId: activeOutput?.id ?? null,
    robotAction: activeOutput?.action ?? null,
    currentEvent: activeOutput?.relatedEvent ?? null,
  };
}

export const useHostingStore = create<HostingState>((set, get) => ({
  currentSpeaker: 'human',
  dialogueHistory: [],
  robotResponse: null,
  robotResponseId: null,
  robotAction: null,
  isGenerating: false,
  currentEvent: null,
  humanLine: '',
  scriptAnalysisResult: null,
  pendingOutputs: [],
  activePendingOutputId: null,
  approvalLock: false,
  approvalLockReason: null,

  setHumanLine: (line) => set({ humanLine: line }),

  addDialogue: (speaker, text, action, event, outputId) => {
    const dialogue: Dialogue = {
      id: `dialogue-${++dialogueId}`,
      speaker,
      text,
      timestamp: new Date(),
      action,
      event,
      outputId,
    };

    set((state) => ({
      dialogueHistory: [...state.dialogueHistory, dialogue],
      currentSpeaker: speaker,
    }));
  },

  enqueuePendingOutput: (input) => {
    const consoleStore = useConsoleStore.getState();
    const runtimeStore = useRuntimeStore.getState();
    const activeMemories = useAdminStore.getState().getActiveMemories();
    const state = get();
    const memoryCategories = activeMemories.map((memory) => memory.category) as Array<OperatorMemory['category']>;

    const policy = buildControlPolicy({
      currentState: consoleStore.currentState,
      runtimeMode: runtimeStore.status.mode,
      source: input.source,
      eventType: input.relatedEvent,
      memoryCategories,
      approvalLock: state.approvalLock,
      scriptAdjusted: input.scriptAdjusted,
    });

    const output: PendingRobotOutput = {
      id: `pending-output-${++pendingOutputId}`,
      source: input.source,
      text: input.text,
      originalText: input.text,
      action: input.action,
      reason: input.reason || policy.reason,
      riskLevel: policy.riskLevel,
      requiresApproval: policy.requiresApproval,
      recommendedAction: policy.recommendedAction,
      status: policy.requiresApproval ? 'pending' : 'approved',
      createdAt: new Date(),
      relatedEvent: input.relatedEvent,
      relatedLineId: input.relatedLineId,
      autoApproved: !policy.requiresApproval,
      approvedBy: policy.requiresApproval ? null : 'system',
    };

    const nextOutputs = [...state.pendingOutputs, output];
    const nextActiveId = state.activePendingOutputId ?? output.id;
    const activeOutput = getActiveOutput(nextOutputs, nextActiveId);

    set({
      pendingOutputs: nextOutputs,
      activePendingOutputId: nextActiveId,
      currentSpeaker: 'robot',
      isGenerating: false,
      ...buildPreviewPatch(activeOutput),
    });

    consoleStore.addLogEvent('host_intervention', `生成待播建议：${output.text}`, {
      decision: 'created',
      outputId: output.id,
      source: output.source,
      relatedEvent: output.relatedEvent ?? null,
      riskLevel: output.riskLevel,
      requiresApproval: output.requiresApproval,
      reason: output.reason,
      isActive: nextActiveId === output.id,
    });

    if (!output.requiresApproval && nextActiveId === output.id) {
      consoleStore.addLogEvent('host_intervention', `自动播报已排入执行：${output.text}`, {
        decision: 'auto_approved',
        outputId: output.id,
        source: output.source,
        riskLevel: output.riskLevel,
      });
    }

    syncRuntimeState(nextOutputs, nextActiveId, state.approvalLock, state.approvalLockReason);

    return {
      output,
      isActive: nextActiveId === output.id,
      requiresApproval: output.requiresApproval,
      autoApproved: output.autoApproved,
      canAutoSpeak: policy.canAutoSpeak,
    };
  },

  approvePendingOutput: (id, editedText) => {
    const state = get();
    const target = state.pendingOutputs.find((output) => output.id === id);
    if (!target) return;

    const nextOutputs = state.pendingOutputs.map((output) =>
      output.id === id
        ? {
            ...output,
            status: 'approved' as const,
            text: editedText?.trim() ? editedText.trim() : output.text,
            editedText: editedText?.trim() ? editedText.trim() : output.editedText,
            approvedBy: 'operator' as const,
            decisionNote: editedText?.trim() ? '编辑后播报' : '后台确认播报',
          }
        : output,
    );
    const activeOutput = getActiveOutput(nextOutputs, state.activePendingOutputId);

    set({
      pendingOutputs: nextOutputs,
      ...buildPreviewPatch(activeOutput),
    });

    useConsoleStore.getState().addLogEvent(
      'host_intervention',
      editedText?.trim() ? `后台改写后确认播报：${target.text}` : `后台确认播报：${target.text}`,
      {
        decision: editedText?.trim() ? 'approved_edited' : 'approved',
        outputId: id,
        editedText: editedText?.trim() || null,
      },
    );

    syncRuntimeState(nextOutputs, state.activePendingOutputId, state.approvalLock, state.approvalLockReason);
  },

  rejectPendingOutput: (id) => {
    const state = get();
    const target = state.pendingOutputs.find((output) => output.id === id);
    if (!target) return;

    const nextOutputs = state.pendingOutputs.map((output) =>
      output.id === id
        ? { ...output, status: 'rejected' as const, decisionNote: '后台驳回' }
        : output,
    );
    const nextActiveId = state.activePendingOutputId === id ? getNextActiveOutputId(nextOutputs) : state.activePendingOutputId;
    const activeOutput = getActiveOutput(nextOutputs, nextActiveId);

    set({
      pendingOutputs: nextOutputs,
      activePendingOutputId: nextActiveId,
      ...buildPreviewPatch(activeOutput),
    });

    useConsoleStore.getState().addLogEvent('host_intervention', `后台驳回待播内容：${target.text}`, {
      decision: 'rejected',
      outputId: id,
      source: target.source,
    });

    syncRuntimeState(nextOutputs, nextActiveId, state.approvalLock, state.approvalLockReason);
  },

  deferPendingOutput: (id) => {
    const state = get();
    const target = state.pendingOutputs.find((output) => output.id === id);
    if (!target) return;

    const remainingOutputs = state.pendingOutputs.filter((output) => output.id !== id);
    const deferredOutput = { ...target, decisionNote: '稍后处理' };
    const nextOutputs = [...remainingOutputs, deferredOutput];
    const nextActiveId =
      state.activePendingOutputId === id
        ? getNextActiveOutputId(remainingOutputs) ?? deferredOutput.id
        : state.activePendingOutputId;
    const activeOutput = getActiveOutput(nextOutputs, nextActiveId);

    set({
      pendingOutputs: nextOutputs,
      activePendingOutputId: nextActiveId,
      ...buildPreviewPatch(activeOutput),
    });

    useConsoleStore.getState().addLogEvent('host_intervention', `待播内容稍后处理：${target.text}`, {
      decision: 'deferred',
      outputId: id,
      source: target.source,
    });

    syncRuntimeState(nextOutputs, nextActiveId, state.approvalLock, state.approvalLockReason);
  },

  markPendingOutputSpoken: (id) => {
    const state = get();
    const consoleStore = useConsoleStore.getState();
    const target = state.pendingOutputs.find((output) => output.id === id);
    if (!target) return;

    const nextOutputs = state.pendingOutputs.map((output) =>
      output.id === id ? { ...output, status: 'spoken' as const, decisionNote: '已播报' } : output,
    );
    const nextActiveId = state.activePendingOutputId === id ? getNextActiveOutputId(nextOutputs) : state.activePendingOutputId;
    const activeOutput = getActiveOutput(nextOutputs, nextActiveId);

    set((current) => ({
      pendingOutputs: nextOutputs,
      activePendingOutputId: nextActiveId,
      currentSpeaker: 'robot',
      dialogueHistory: [
        ...current.dialogueHistory,
        {
          id: `dialogue-${++dialogueId}`,
          speaker: 'robot',
          text: target.text,
          timestamp: new Date(),
          action: target.action,
          event: target.relatedEvent,
          outputId: target.id,
        },
      ],
      ...buildPreviewPatch(activeOutput),
    }));

    if (target.relatedLineId?.startsWith('INJECT-')) {
      consoleStore.markLinesCovered([target.relatedLineId], 'operator_injection_spoken');
    }

    consoleStore.addLogEvent('speech', `机器人播报：${target.text}`, {
      outputId: target.id,
      source: target.source,
      relatedEvent: target.relatedEvent ?? null,
      approval: target.autoApproved ? 'auto' : target.approvedBy,
    });

    syncRuntimeState(nextOutputs, nextActiveId, state.approvalLock, state.approvalLockReason);
  },

  supersedePendingOutputs: (reason) => {
    const state = get();
    const affectedOutputs = state.pendingOutputs.filter((output) => OPEN_STATUSES.has(output.status));
    if (affectedOutputs.length === 0) {
      return;
    }

    const nextOutputs = state.pendingOutputs.map((output) =>
      OPEN_STATUSES.has(output.status)
        ? { ...output, status: 'superseded' as const, decisionNote: reason }
        : output,
    );

    set({
      pendingOutputs: nextOutputs,
      activePendingOutputId: null,
      ...buildPreviewPatch(null),
    });

    useConsoleStore.getState().addLogEvent('host_intervention', `待播队列已废弃：${reason}`, {
      decision: 'superseded',
      reason,
      count: affectedOutputs.length,
      outputIds: affectedOutputs.map((output) => output.id),
    });

    syncRuntimeState(nextOutputs, null, state.approvalLock, state.approvalLockReason);
  },

  getActivePendingOutput: () => {
    const state = get();
    return getActiveOutput(state.pendingOutputs, state.activePendingOutputId);
  },

  clearApprovalLock: (message) => {
    const state = get();
    set({
      approvalLock: false,
      approvalLockReason: null,
    });
    useConsoleStore.getState().addLogEvent('host_intervention', '后台显式恢复自动协同', {
      decision: 'clear_approval_lock',
      previousReason: state.approvalLockReason,
    });
    syncRuntimeState(state.pendingOutputs, state.activePendingOutputId, false, null);
    if (message) {
      useRuntimeStore.getState().setControlState('auto', null, message);
    }
  },

  triggerEvent: async (eventType) => {
    const shouldApplyApprovalLock = HOST_APPROVAL_EVENTS.has(eventType);

    set({
      isGenerating: true,
      currentEvent: eventType,
      currentSpeaker: 'robot',
    });

    try {
      const { text, action } = await responseGenerator.handleEvent(eventType);
      const enqueueResult = get().enqueuePendingOutput({
        source: 'event',
        text,
        action,
        relatedEvent: eventType,
      });

      if (shouldApplyApprovalLock) {
        set({
          approvalLock: true,
          approvalLockReason: `主持人事件 ${eventType} 后，后续机器人输出需后台确认`,
        });
        useConsoleStore.getState().addLogEvent('host_intervention', `进入谨慎协同模式：${eventType}`, {
          decision: 'approval_lock',
          eventType,
        });
        syncRuntimeState(
          get().pendingOutputs,
          get().activePendingOutputId,
          true,
          `主持人事件 ${eventType} 后，后续机器人输出需后台确认`,
        );
      }

      return shouldInterruptForHostingEvent(eventType)
        || enqueueResult.requiresApproval
        || !enqueueResult.isActive
        || !enqueueResult.autoApproved;
    } catch (error) {
      console.error('Error generating response:', error);
      get().enqueuePendingOutput({
        source: 'event',
        text: '抱歉，我这边有点问题...',
        action: '收束',
        relatedEvent: eventType,
        reason: '生成失败后的兜底响应，建议后台确认后播报。',
      });
      return true;
    } finally {
      set({ isGenerating: false });
    }
  },

  clearRobotResponse: () => set({
    robotResponse: null,
    robotResponseId: null,
    robotAction: null,
    currentEvent: null,
  }),

  clearDialogue: () => set({
    dialogueHistory: [],
    robotResponse: null,
    robotResponseId: null,
    robotAction: null,
    currentEvent: null,
    pendingOutputs: [],
    activePendingOutputId: null,
    approvalLock: false,
    approvalLockReason: null,
  }),

  setGenerating: (generating) => set({ isGenerating: generating }),

  setCurrentEvent: (event) => set({ currentEvent: event }),

  setScriptAnalysisResult: (result) => set({ scriptAnalysisResult: result }),

  analyzeAndAdaptScript: async (hostText) => {
    const { scriptAnalysisService } = await import('@/services/scriptAnalysisService');

    const consoleStore = useConsoleStore.getState();
    const hostingStore = get();

    const upcomingRobotLines = consoleStore.getUpcomingRobotLines();
    if (upcomingRobotLines.length === 0) return;

    const dialogueContext = hostingStore.dialogueHistory.slice(-10).map(d => ({
      speaker: d.speaker === 'human' ? '主持人' : '机器人',
      text: d.text,
    }));

    try {
      const result = await scriptAnalysisService.analyzeHostSupplement(
        hostText,
        upcomingRobotLines,
        consoleStore.currentState,
        dialogueContext,
      );

      set({ scriptAnalysisResult: result });

      const skipLineIds = result.adaptations
        .filter(a => a.action === 'skip')
        .map(a => a.lineId);

      if (skipLineIds.length > 0) {
        consoleStore.markLinesCovered(skipLineIds, 'host_supplement');
      }

      result.adaptations
        .filter(a => a.action === 'modify' && a.modifiedText)
        .forEach(a => {
          consoleStore.adaptLine(a.lineId, a.modifiedText!);
        });
    } catch (error) {
      console.error('Script analysis failed:', error);
    }
  },
}));
