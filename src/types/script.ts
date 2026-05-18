export type Speaker = 'humanHost' | 'robotAssistant' | 'system';

export type LineStatus =
  | 'pending'
  | 'active'
  | 'spoken'
  | 'covered'
  | 'adapted'
  | 'injected';

export type Emotion =
  | 'formalWarm'
  | 'friendly'
  | 'expectant'
  | 'announcement'
  | 'energized'
  | 'transition'
  | 'confident'
  | 'curious'
  | 'clear'
  | 'playful'
  | 'formal'
  | 'excited'
  | 'joyful'
  | 'warm'
  | 'steady'
  | 'helpful'
  | 'closing'
  | 'none';

export type ActionTag =
  | 'wave'
  | 'nod'
  | 'pointStage'
  | 'showRule'
  | 'clap'
  | 'turn'
  | 'lookAtRobot'
  | 'pointScreen'
  | 'smile'
  | 'showList'
  | 'openArms'
  | 'bow'
  | 'lotteryAnimation';

export interface VoiceConfig {
  enabled: boolean;
  rate?: number;
  volume?: number;
  pitch?: number;
}

export interface ScriptLine {
  segmentId: string;
  lineId: string;
  speaker: Speaker;
  text: string;
  emotion: Emotion;
  pauseMs: number;
  estimatedSpeakSec: number;
  actionTags: ActionTag[];
  voice: VoiceConfig;
  canInterrupt: boolean;
  nextNodeId: string | null;
  status?: LineStatus;
  coveredBy?: string;
  adaptedFrom?: string;
  originalText?: string;
}

export interface ScriptSegment {
  id: string;
  name: string;
  durationSec: number;
  purpose: string;
  lines: ScriptLine[];
}
