import { ScriptLine, LineStatus } from '@/types/script';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { useAdminStore } from '@/store/adminStore';

export class AdminInjectionService {
  processRealtimeInjection(text: string): void {
    const consoleStore = useConsoleStore.getState();
    const hostingStore = useHostingStore.getState();
    const adminStore = useAdminStore.getState();

    adminStore.injectRealtime(text);

    const injectedLine: ScriptLine = {
      segmentId: consoleStore.currentState,
      lineId: `INJECT-${Date.now()}`,
      speaker: 'robotAssistant',
      text,
      emotion: 'friendly',
      pauseMs: 300,
      estimatedSpeakSec: Math.ceil(text.length / 6),
      actionTags: ['nod'],
      voice: { enabled: true, rate: 1.0, volume: 0.9, pitch: 1.0 },
      canInterrupt: true,
      nextNodeId: null,
      status: 'injected' as LineStatus,
    };

    consoleStore.injectLine(consoleStore.currentLineIndex, injectedLine);
    hostingStore.enqueuePendingOutput({
      source: 'operator',
      text,
      action: '接话',
      reason: '后台操作员生成了实时待播建议，默认需要确认后再播报。',
      relatedLineId: injectedLine.lineId,
    });

    const pending = adminStore.getPendingRealtimeInjection();
    if (pending) {
      adminStore.markInjectionDelivered(pending.id);
    }
  }

  getMemoryContext(): string {
    const activeMemories = useAdminStore.getState().getActiveMemories();
    if (activeMemories.length === 0) return '';
    return activeMemories.map((m: { text: string; category: string }) => `- [${m.category}] ${m.text}`).join('\n');
  }
}

export const adminInjectionService = new AdminInjectionService();
