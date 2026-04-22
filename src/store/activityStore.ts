import { create } from 'zustand';
import { Activity, ActivityStatus } from '@/types/activity';
import { mockActivity } from '@/data/mockActivity';

interface ActivityState {
  activities: Activity[];
  currentActivity: Activity | null;
  setCurrentActivity: (activity: Activity | null) => void;
  updateActivityStatus: (id: string, status: ActivityStatus) => void;
}

export const useActivityStore = create<ActivityState>((set) => ({
  activities: [mockActivity],
  currentActivity: null,
  setCurrentActivity: (activity) => set({ currentActivity: activity }),
  updateActivityStatus: (id, status) =>
    set((state) => ({
      activities: state.activities.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
      currentActivity:
        state.currentActivity?.id === id
          ? { ...state.currentActivity, status }
          : state.currentActivity,
    })),
}));
