import { ActionTag, VoiceConfig } from '@/types/script';

export type RuntimeHealth = 'normal' | 'failed';
export type RuntimeExecutionState = 'waiting' | 'executing' | 'failed';
export type RuntimeMode = 'live' | 'manual_takeover' | 'fallback';
export type RuntimeSource = 'script' | 'event' | 'operator' | 'fallback' | null;
export type RuntimeControlState = 'auto' | 'awaiting_approval' | 'manual_takeover' | 'fallback';

export interface RobotRuntimeStatus {
  speechStatus: RuntimeHealth;
  motionStatus: RuntimeHealth;
  networkStatus: RuntimeHealth;
  executionState: RuntimeExecutionState;
  mode: RuntimeMode;
  controlState: RuntimeControlState;
  manualTakeover: boolean;
  activeSource: RuntimeSource;
  activeText: string | null;
  pendingReason: string | null;
  lastMessage: string | null;
  updatedAt: Date;
}

export interface FallbackClip {
  id: string;
  label: string;
  lineId: string;
  text: string;
  actionTags: ActionTag[];
  voice: VoiceConfig;
  source: 'script' | 'response' | 'preset';
}
