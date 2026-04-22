import { LogEvent } from '@/types/stateMachine';

let eventId = 0;

export function createLogEvent(
  type: LogEvent['type'],
  description: string,
  details?: Record<string, unknown>
): LogEvent {
  return {
    id: `event-${++eventId}`,
    timestamp: new Date(),
    type,
    description,
    details,
  };
}

export function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
