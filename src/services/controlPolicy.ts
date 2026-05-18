import { OperatorMemory } from '@/types/admin';
import {
  EventType,
  PendingOutputRecommendedAction,
  PendingOutputRiskLevel,
  PendingOutputSource,
} from '@/types/hosting';
import { RuntimeMode } from '@/types/runtime';
import { State } from '@/types/stateMachine';

export interface ControlPolicyInput {
  currentState: State;
  runtimeMode: RuntimeMode;
  source: PendingOutputSource;
  eventType?: EventType;
  memoryCategories: Array<OperatorMemory['category']>;
  approvalLock: boolean;
  scriptAdjusted?: boolean;
}

export interface ControlPolicyDecision {
  riskLevel: PendingOutputRiskLevel;
  requiresApproval: boolean;
  recommendedAction: PendingOutputRecommendedAction;
  canAutoSpeak: boolean;
  reason: string;
}

const LOW_RISK_EVENTS = new Set<EventType>([
  '无人回应',
  '少量回应',
  '观众起哄',
  '抽奖设备卡顿',
  '中奖者没反应',
]);

const HIGH_RISK_EVENTS = new Set<EventType>([
  '观众提问',
  '观众质疑',
  '无关问题',
  '主持人补充',
  '主持人纠正',
  '主持人接管',
]);

const elevateRisk = (
  current: PendingOutputRiskLevel,
  target: PendingOutputRiskLevel,
): PendingOutputRiskLevel => {
  const weight = { low: 1, medium: 2, high: 3 };
  return weight[target] > weight[current] ? target : current;
};

export function buildControlPolicy(input: ControlPolicyInput): ControlPolicyDecision {
  const reasons: string[] = [];

  if (input.runtimeMode === 'manual_takeover') {
    return {
      riskLevel: 'high',
      requiresApproval: true,
      recommendedAction: 'manual_takeover',
      canAutoSpeak: false,
      reason: '后台人工接管中，禁止自动播报。',
    };
  }

  if (input.runtimeMode === 'fallback') {
    return {
      riskLevel: 'high',
      requiresApproval: true,
      recommendedAction: 'manual_takeover',
      canAutoSpeak: false,
      reason: '录音兜底模式中，实时机器人输出应暂停。',
    };
  }

  let riskLevel: PendingOutputRiskLevel = 'low';
  let requiresApproval = false;

  if (input.source === 'operator') {
    riskLevel = 'high';
    requiresApproval = true;
    reasons.push('后台实时建议默认高风险，必须确认。');
  }

  if (input.scriptAdjusted) {
    riskLevel = elevateRisk(riskLevel, 'medium');
    requiresApproval = true;
    reasons.push('这是改写后的脚本台词，建议后台确认。');
  }

  if (input.eventType) {
    if (LOW_RISK_EVENTS.has(input.eventType)) {
      riskLevel = elevateRisk(riskLevel, 'low');
      reasons.push('属于常规热场/抽奖稳定场景，可自动协同。');
    }

    if (HIGH_RISK_EVENTS.has(input.eventType)) {
      riskLevel = elevateRisk(riskLevel, 'medium');
      requiresApproval = true;
      reasons.push('涉及主持人互动或观众问答，需后台确认。');
    }
  }

  if (input.memoryCategories.includes('correction') || input.memoryCategories.includes('instruction')) {
    riskLevel = elevateRisk(riskLevel, 'medium');
    requiresApproval = true;
    reasons.push('当前存在纠正/指令类记忆，避免机器人自动扩写。');
  }

  if (input.approvalLock) {
    riskLevel = elevateRisk(riskLevel, 'medium');
    requiresApproval = true;
    reasons.push('主持人最近有补充/纠正/接管，需显式恢复自动协同后再自动播报。');
  }

  const recommendedAction: PendingOutputRecommendedAction = requiresApproval ? 'await_approval' : 'auto_speak';

  return {
    riskLevel,
    requiresApproval,
    recommendedAction,
    canAutoSpeak: !requiresApproval,
    reason: reasons.join(' ') || `当前处于 ${input.currentState}，可沿主线自动协同。`,
  };
}
