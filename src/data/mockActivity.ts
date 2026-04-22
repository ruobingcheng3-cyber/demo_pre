import { Activity, Participant } from '@/types/activity';

export const mockActivity: Activity = {
  id: 'demo-night-001',
  name: '晚会人机协同 Demo',
  status: 'idle',
  date: '2026-04-21 19:30:00',
  location: '主舞台',
  hostName: '人类主持人A',
  robotName: '机器人助手R1',
};

export const mockParticipants: Participant[] = [
  { id: '1', name: '张三' },
  { id: '2', name: '李四' },
  { id: '3', name: '王五' },
  { id: '4', name: '赵六' },
  { id: '5', name: '钱七' },
  { id: '6', name: '孙八' },
  { id: '7', name: '周九' },
  { id: '8', name: '吴十' },
  { id: '9', name: '郑十一' },
  { id: '10', name: '王十二' },
];

export const emergencyLines: string[] = [
  '现场设备正在切换，请大家稍等片刻。',
  '我们先把节奏稳住，稍后继续。',
  '导演已接管，流程马上恢复。',
];
