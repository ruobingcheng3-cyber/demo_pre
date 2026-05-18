export interface OperatorMemory {
  id: string;
  text: string;
  addedAt: Date;
  category: 'context' | 'correction' | 'instruction' | 'knowledge';
  isActive: boolean;
}

export interface OperatorInjection {
  id: string;
  text: string;
  mode: 'realtime' | 'memory';
  addedAt: Date;
  wasDelivered: boolean;
}
