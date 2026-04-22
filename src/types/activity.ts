export interface Activity {
  id: string;
  name: string;
  status: ActivityStatus;
  date: string;
  location: string;
  hostName: string;
  robotName: string;
}

export type ActivityStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface Participant {
  id: string;
  name: string;
}
