export type State =
  | 'idle'
  | 'flow1'           // 第一部分讲解
  | 'flow2'           // 第二部分讲解
  | 'transition'      // 过渡中（第二部分结束，准备抽奖）
  | 'lottery'         // 抽奖环节
  | 'returning'       // 回主线中（抽奖结束，回到第三部分）
  | 'flow3'           // 第三部分讲解
  | 'pause'
  | 'emergency'
  | 'finished';

export type Event =
  // 主流程
  | 'START_SHOW'
  | 'NEXT_SEGMENT'
  | 'JUMP_TO_LOTTERY'
  | 'TRANSITION_TO_LOTTERY'  // 第二部分收尾，准备抽奖
  | 'START_LOTTERY'
  | 'END_LOTTERY'
  | 'RETURN_TO_MAIN'         // 抽奖结束，回主线
  | 'END_SHOW'
  | 'RESET'
  // 控制
  | 'PAUSE'
  | 'RESUME'
  | 'EMERGENCY'
  // 观众事件
  | 'AUDIENCE_SILENT'        // 无人回应
  | 'AUDIENCE_LOW_RESPONSE'  // 少量回应
  | 'AUDIENCE_CHEERING'      // 起哄催抽奖
  | 'AUDIENCE_QUESTION'      // 观众提问
  | 'AUDIENCE_CHALLENGE'     // 观众质疑
  | 'AUDIENCE_OFF_TOPIC'     // 无关问题
  // 主持人事件
  | 'HOST_SUPPLEMENT'        // 主持人补充
  | 'HOST_CORRECT'           // 主持人纠正
  | 'HOST_TAKEOVER'          // 主持人接管
  // 抽奖事件
  | 'LOTTERY_DEVICE_ERROR'   // 设备卡顿
  | 'WINNER_NO_RESPONSE'     // 中奖者没反应
  // 系统事件
  | 'TIMEOUT_WARNING';       // 时间超时

export interface StateTransition {
  from: State;
  to: State;
  event: Event;
  condition: string;
  role: 'director' | 'human' | 'robot' | 'system';
  canInterrupt: boolean;
  rollback: boolean;
}

export interface LogEvent {
  id: string;
  timestamp: Date;
  type: 'state_change' | 'action' | 'speech' | 'lottery' | 'emergency' | 'host_intervention';
  description: string;
  details?: Record<string, unknown>;
  speaker?: 'human' | 'robot' | 'audience';
}
