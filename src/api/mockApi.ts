import { Activity } from '@/types/activity';
import { ScriptLine } from '@/types/script';
import { mockActivity, mockParticipants } from '@/data/mockActivity';
import { mockScript } from '@/data/mockScript';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  // 获取活动列表
  async getActivities(): Promise<Activity[]> {
    await delay(200);
    return [mockActivity];
  },

  // 获取活动详情
  async getActivity(id: string): Promise<Activity | null> {
    await delay(100);
    if (id === mockActivity.id) {
      return mockActivity;
    }
    return null;
  },

  // 获取脚本
  async getScript(activityId: string): Promise<ScriptLine[]> {
    await delay(150);
    if (activityId === mockActivity.id) {
      return mockScript;
    }
    return [];
  },

  // 开始演出
  async startShow(activityId: string): Promise<{ success: boolean }> {
    await delay(100);
    console.log(`Starting show for activity: ${activityId}`);
    return { success: true };
  },

  // 暂停演出
  async pauseShow(activityId: string): Promise<{ success: boolean }> {
    await delay(100);
    console.log(`Pausing show for activity: ${activityId}`);
    return { success: true };
  },

  // 继续演出
  async resumeShow(activityId: string): Promise<{ success: boolean }> {
    await delay(100);
    console.log(`Resuming show for activity: ${activityId}`);
    return { success: true };
  },

  // 跳转到抽奖
  async jumpToLottery(activityId: string): Promise<{ success: boolean }> {
    await delay(100);
    console.log(`Jumping to lottery for activity: ${activityId}`);
    return { success: true };
  },

  // 插入应急话术
  async insertEmergency(
    activityId: string,
    line: string
  ): Promise<{ success: boolean }> {
    await delay(100);
    console.log(`Inserting emergency for activity: ${activityId}, line: ${line}`);
    return { success: true };
  },

  // 获取回放数据
  async getReplay(sessionId: string): Promise<{ events: unknown[] }> {
    await delay(200);
    console.log(`Getting replay for session: ${sessionId}`);
    return { events: [] };
  },

  // 获取参与者列表
  async getParticipants(activityId: string): Promise<typeof mockParticipants> {
    await delay(100);
    if (activityId === mockActivity.id) {
      return mockParticipants;
    }
    return [];
  },
};
