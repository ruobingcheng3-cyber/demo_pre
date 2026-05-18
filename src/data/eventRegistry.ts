import { EventType } from '@/types/hosting';
import { Event, State } from '@/types/stateMachine';

export interface HostingEventDefinition {
  type: EventType;
  machineEvent: Event;
  group: '观众反应' | '主持人互动' | '抽奖环节' | '其他情况';
  interrupt: boolean;
  autoAdvance: boolean;
  states: State[];
}

export const hostingEventRegistry: HostingEventDefinition[] = [
  { type: '无人回应', machineEvent: 'AUDIENCE_SILENT', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '少量回应', machineEvent: 'AUDIENCE_LOW_RESPONSE', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '观众起哄', machineEvent: 'AUDIENCE_CHEERING', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '观众提问', machineEvent: 'AUDIENCE_QUESTION', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '观众质疑', machineEvent: 'AUDIENCE_CHALLENGE', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '无关问题', machineEvent: 'AUDIENCE_OFF_TOPIC', group: '观众反应', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
  { type: '主持人补充', machineEvent: 'HOST_SUPPLEMENT', group: '主持人互动', interrupt: true, autoAdvance: false, states: ['flow1', 'flow2', 'flow3'] },
  { type: '主持人纠正', machineEvent: 'HOST_CORRECT', group: '主持人互动', interrupt: true, autoAdvance: false, states: ['flow1', 'flow2', 'flow3'] },
  { type: '主持人接管', machineEvent: 'HOST_TAKEOVER', group: '主持人互动', interrupt: true, autoAdvance: false, states: ['flow1', 'flow2', 'flow3'] },
  { type: '中奖者没反应', machineEvent: 'WINNER_NO_RESPONSE', group: '抽奖环节', interrupt: false, autoAdvance: true, states: ['lottery'] },
  { type: '抽奖设备卡顿', machineEvent: 'LOTTERY_DEVICE_ERROR', group: '抽奖环节', interrupt: false, autoAdvance: true, states: ['lottery'] },
  { type: '抽奖结束后需要回主线', machineEvent: 'RETURN_TO_MAIN', group: '抽奖环节', interrupt: false, autoAdvance: true, states: ['lottery'] },
  { type: '现场时间超时', machineEvent: 'TIMEOUT_WARNING', group: '其他情况', interrupt: false, autoAdvance: true, states: ['flow1', 'flow2', 'flow3'] },
];

export function getHostingEventDefinition(eventType: EventType): HostingEventDefinition | undefined {
  return hostingEventRegistry.find((event) => event.type === eventType);
}

export function shouldInterruptForHostingEvent(eventType: EventType): boolean {
  return getHostingEventDefinition(eventType)?.interrupt ?? false;
}

export function isHostingEventValidForState(eventType: EventType, state: State): boolean {
  return getHostingEventDefinition(eventType)?.states.includes(state) ?? false;
}

export function getHostingEventsByGroup(): Record<HostingEventDefinition['group'], HostingEventDefinition[]> {
  return hostingEventRegistry.reduce((groups, event) => {
    groups[event.group].push(event);
    return groups;
  }, {
    '观众反应': [],
    '主持人互动': [],
    '抽奖环节': [],
    '其他情况': [],
  } as Record<HostingEventDefinition['group'], HostingEventDefinition[]>);
}
