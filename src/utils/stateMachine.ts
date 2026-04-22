import { State, Event, StateTransition } from '@/types/stateMachine';

const transitions: StateTransition[] = [
  // 主流程
  { from: 'idle', to: 'flow1', event: 'START_SHOW', condition: '点击开始演出', role: 'director', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow2', event: 'NEXT_SEGMENT', condition: '流程 1 结束', role: 'director', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'transition', event: 'TRANSITION_TO_LOTTERY', condition: '第二部分收尾，准备抽奖', role: 'robot', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'lottery', event: 'JUMP_TO_LOTTERY', condition: '流程 2 结束或导演手动触发抽奖', role: 'director', canInterrupt: false, rollback: false },
  { from: 'transition', to: 'lottery', event: 'START_LOTTERY', condition: '开始抽奖', role: 'human', canInterrupt: false, rollback: false },
  { from: 'lottery', to: 'returning', event: 'END_LOTTERY', condition: '抽奖完成', role: 'director', canInterrupt: false, rollback: false },
  { from: 'lottery', to: 'returning', event: 'RETURN_TO_MAIN', condition: '抽奖结束，回主线', role: 'robot', canInterrupt: false, rollback: false },
  { from: 'returning', to: 'flow3', event: 'NEXT_SEGMENT', condition: '进入第三部分', role: 'director', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'finished', event: 'END_SHOW', condition: '流程 3 结束', role: 'director', canInterrupt: false, rollback: false },

  // 暂停控制
  { from: 'flow1', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },
  { from: 'flow2', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },
  { from: 'transition', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },
  { from: 'lottery', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },
  { from: 'returning', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },
  { from: 'flow3', to: 'pause', event: 'PAUSE', condition: '导演暂停', role: 'director', canInterrupt: true, rollback: false },

  // 恢复
  { from: 'pause', to: 'flow1', event: 'RESUME', condition: '恢复到流程 1', role: 'director', canInterrupt: false, rollback: false },
  { from: 'pause', to: 'flow2', event: 'RESUME', condition: '恢复到流程 2', role: 'director', canInterrupt: false, rollback: false },
  { from: 'pause', to: 'transition', event: 'RESUME', condition: '恢复到过渡', role: 'director', canInterrupt: false, rollback: false },
  { from: 'pause', to: 'lottery', event: 'RESUME', condition: '恢复到抽奖', role: 'director', canInterrupt: false, rollback: false },
  { from: 'pause', to: 'returning', event: 'RESUME', condition: '恢复到回主线', role: 'director', canInterrupt: false, rollback: false },
  { from: 'pause', to: 'flow3', event: 'RESUME', condition: '恢复到流程 3', role: 'director', canInterrupt: false, rollback: false },

  // 应急模式
  { from: 'flow1', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },
  { from: 'flow2', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },
  { from: 'transition', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },
  { from: 'lottery', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },
  { from: 'returning', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },
  { from: 'flow3', to: 'emergency', event: 'EMERGENCY', condition: '插入应急话术', role: 'director', canInterrupt: true, rollback: true },

  // 应急恢复
  { from: 'emergency', to: 'flow1', event: 'RESUME', condition: '应急结束返回流程 1', role: 'director', canInterrupt: false, rollback: false },
  { from: 'emergency', to: 'flow2', event: 'RESUME', condition: '应急结束返回流程 2', role: 'director', canInterrupt: false, rollback: false },
  { from: 'emergency', to: 'transition', event: 'RESUME', condition: '应急结束返回过渡', role: 'director', canInterrupt: false, rollback: false },
  { from: 'emergency', to: 'lottery', event: 'RESUME', condition: '应急结束返回抽奖', role: 'director', canInterrupt: false, rollback: false },
  { from: 'emergency', to: 'returning', event: 'RESUME', condition: '应急结束返回回主线', role: 'director', canInterrupt: false, rollback: false },
  { from: 'emergency', to: 'flow3', event: 'RESUME', condition: '应急结束返回流程 3', role: 'director', canInterrupt: false, rollback: false },

  // 重置
  { from: 'finished', to: 'idle', event: 'RESET', condition: '重置演示', role: 'director', canInterrupt: false, rollback: false },

  // 观众事件（不改变状态，只触发响应）
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_SILENT', condition: '无人回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_SILENT', condition: '无人回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_SILENT', condition: '无人回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_LOW_RESPONSE', condition: '少量回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_LOW_RESPONSE', condition: '少量回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_LOW_RESPONSE', condition: '少量回应', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_CHEERING', condition: '观众起哄', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_CHEERING', condition: '观众起哄', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_CHEERING', condition: '观众起哄', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_QUESTION', condition: '观众提问', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_QUESTION', condition: '观众提问', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_QUESTION', condition: '观众提问', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_CHALLENGE', condition: '观众质疑', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_CHALLENGE', condition: '观众质疑', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_CHALLENGE', condition: '观众质疑', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'AUDIENCE_OFF_TOPIC', condition: '无关问题', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'AUDIENCE_OFF_TOPIC', condition: '无关问题', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'AUDIENCE_OFF_TOPIC', condition: '无关问题', role: 'system', canInterrupt: false, rollback: false },

  // 主持人事件（不改变状态，只触发响应）
  { from: 'flow1', to: 'flow1', event: 'HOST_SUPPLEMENT', condition: '主持人补充', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'HOST_SUPPLEMENT', condition: '主持人补充', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'HOST_SUPPLEMENT', condition: '主持人补充', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'HOST_CORRECT', condition: '主持人纠正', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'HOST_CORRECT', condition: '主持人纠正', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'HOST_CORRECT', condition: '主持人纠正', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow1', to: 'flow1', event: 'HOST_TAKEOVER', condition: '主持人接管', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'HOST_TAKEOVER', condition: '主持人接管', role: 'human', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'HOST_TAKEOVER', condition: '主持人接管', role: 'human', canInterrupt: false, rollback: false },

  // 抽奖事件
  { from: 'lottery', to: 'lottery', event: 'LOTTERY_DEVICE_ERROR', condition: '设备卡顿', role: 'system', canInterrupt: false, rollback: false },
  { from: 'lottery', to: 'lottery', event: 'WINNER_NO_RESPONSE', condition: '中奖者没反应', role: 'system', canInterrupt: false, rollback: false },

  // 系统事件
  { from: 'flow1', to: 'flow1', event: 'TIMEOUT_WARNING', condition: '时间超时', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow2', to: 'flow2', event: 'TIMEOUT_WARNING', condition: '时间超时', role: 'system', canInterrupt: false, rollback: false },
  { from: 'flow3', to: 'flow3', event: 'TIMEOUT_WARNING', condition: '时间超时', role: 'system', canInterrupt: false, rollback: false },
];

export function transition(currentState: State, event: Event): State {
  const transitionRule = transitions.find(
    (t) => t.from === currentState && t.event === event
  );
  return transitionRule ? transitionRule.to : currentState;
}

export function getValidEvents(state: State): Event[] {
  return transitions
    .filter((t) => t.from === state)
    .map((t) => t.event);
}

export function getStateLabel(state: State): string {
  const labels: Record<State, string> = {
    idle: '待机',
    flow1: '流程 1：开场欢迎',
    flow2: '流程 2：节目/互动段',
    transition: '过渡中：准备抽奖',
    lottery: '抽奖环节',
    returning: '回主线中',
    flow3: '流程 3：收尾总结',
    pause: '暂停',
    emergency: '应急模式',
    finished: '已结束',
  };
  return labels[state];
}

export function getEventLabel(event: Event): string {
  const labels: Record<Event, string> = {
    START_SHOW: '开始演出',
    NEXT_SEGMENT: '下一环节',
    JUMP_TO_LOTTERY: '跳转抽奖',
    TRANSITION_TO_LOTTERY: '过渡到抽奖',
    START_LOTTERY: '开始抽奖',
    END_LOTTERY: '结束抽奖',
    RETURN_TO_MAIN: '返回主线',
    PAUSE: '暂停',
    RESUME: '继续',
    EMERGENCY: '应急模式',
    END_SHOW: '结束晚会',
    RESET: '重置',
    AUDIENCE_SILENT: '无人回应',
    AUDIENCE_LOW_RESPONSE: '少量回应',
    AUDIENCE_CHEERING: '观众起哄',
    AUDIENCE_QUESTION: '观众提问',
    AUDIENCE_CHALLENGE: '观众质疑',
    AUDIENCE_OFF_TOPIC: '无关问题',
    HOST_SUPPLEMENT: '主持人补充',
    HOST_CORRECT: '主持人纠正',
    HOST_TAKEOVER: '主持人接管',
    LOTTERY_DEVICE_ERROR: '设备卡顿',
    WINNER_NO_RESPONSE: '中奖者没反应',
    TIMEOUT_WARNING: '时间超时',
  };
  return labels[event];
}
