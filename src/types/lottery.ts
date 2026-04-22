export interface Winner {
  name: string;
  award: string;
}

export interface LotteryResult {
  winners: Winner[];
  timestamp: Date;
}

export interface LotteryAnimationStep {
  name: string;
  durationMs: number;
  description: string;
}
