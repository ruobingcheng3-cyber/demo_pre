// 事件类型
export type EventType =
  | '无人回应'
  | '少量回应'
  | '观众起哄'
  | '观众提问'
  | '观众质疑'
  | '主持人补充'
  | '主持人纠正'
  | '主持人接管'
  | '中奖者没反应'
  | '抽奖设备卡顿'
  | '现场时间超时'
  | '抽奖结束后需要回主线'
  | '无关问题';

// 机器人动作
export type RobotAction =
  | '收束'
  | '热场'
  | '解释'
  | '重复'
  | '让权'
  | '接话'
  | '降姿态'
  | '纠偏'
  | '顺延'
  | '回主线'
  | '安抚'
  | '确认';

export type PendingOutputSource = 'script' | 'event' | 'operator' | 'fallback';
export type PendingOutputRiskLevel = 'low' | 'medium' | 'high';
export type PendingOutputStatus = 'pending' | 'approved' | 'rejected' | 'spoken' | 'superseded';
export type PendingOutputRecommendedAction = 'auto_speak' | 'await_approval' | 'manual_takeover';

export interface PendingRobotOutput {
  id: string;
  source: PendingOutputSource;
  text: string;
  originalText: string;
  editedText?: string;
  action: RobotAction;
  reason: string;
  riskLevel: PendingOutputRiskLevel;
  requiresApproval: boolean;
  recommendedAction: PendingOutputRecommendedAction;
  status: PendingOutputStatus;
  createdAt: Date;
  relatedEvent?: EventType;
  relatedLineId?: string;
  autoApproved: boolean;
  approvedBy: 'system' | 'operator' | null;
  decisionNote?: string;
}

// 对话记录
export interface Dialogue {
  id: string;
  speaker: 'human' | 'robot';
  text: string;
  timestamp: Date;
  action?: RobotAction;
  event?: EventType;
  outputId?: string;
}

// 事件模板
export interface EventTemplate {
  action: RobotAction;
  template: string;
  variations: string[];
  context: 'flow1' | 'flow2' | 'lottery' | 'flow3' | 'any';
}

// 响应生成结果
export interface GeneratedResponse {
  text: string;
  action: RobotAction;
  confidence: number;
}

// 脚本分析结果
export interface ScriptAnalysisResult {
  coveredLineIds: string[];
  newInfoSummary: string;
  adaptations: LineAdaptation[];
  overallAssessment: 'fully_covered' | 'partially_covered' | 'new_information';
}

export interface LineAdaptation {
  lineId: string;
  action: 'skip' | 'modify' | 'keep';
  modifiedText?: string;
  reason: string;
}

// 事件优先级定义
export const EVENT_PRIORITY = {
  HOST_TAKEOVER: 1,      // 最高：主持人接管
  HOST_CORRECT: 2,       // 主持人纠正
  LOTTERY_DEVICE_ERROR: 3, // 设备卡顿
  WINNER_NO_RESPONSE: 4,    // 中奖者没反应
  AUDIENCE_CHALLENGE: 5,    // 观众质疑
  AUDIENCE_QUESTION: 6,     // 观众提问
  AUDIENCE_CHEERING: 7,     // 起哄
  HOST_SUPPLEMENT: 8,       // 主持人补充
  AUDIENCE_LOW_RESPONSE: 9, // 少量回应
  AUDIENCE_SILENT: 10,      // 无人回应
  AUDIENCE_OFF_TOPIC: 11,   // 无关问题
  TIMEOUT_WARNING: 12,      // 时间超时
  NORMAL: 13,               // 正常讲解
} as const;
