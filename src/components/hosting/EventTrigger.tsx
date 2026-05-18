import React from 'react';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EventType } from '@/types/hosting';
import { State } from '@/types/stateMachine';
import { getHostingEventsByGroup, isHostingEventValidForState } from '@/data/eventRegistry';

interface EventTriggerProps {
  onTrigger: (eventType: EventType, currentState: State) => void;
  currentState: State;
  disabled?: boolean;
}

export const EventTrigger: React.FC<EventTriggerProps> = ({ onTrigger, currentState, disabled }) => {
  const eventGroups = getHostingEventsByGroup();

  return (
    <Card title="事件触发器" className="mb-4">
      <div className="space-y-4">
        {Object.entries(eventGroups).map(([group, groupEvents]) => (
          <div key={group}>
            <h4 className="text-sm font-medium text-gray-700 mb-2">{group}</h4>
            <div className="flex flex-wrap gap-2">
              {groupEvents.map((event) => {
                const eventDisabled = disabled || !isHostingEventValidForState(event.type, currentState);
                return (
                  <Button
                    key={event.type}
                    variant="secondary"
                    size="sm"
                    onClick={() => onTrigger(event.type as EventType, currentState)}
                    disabled={eventDisabled}
                    className="text-xs"
                  >
                    {event.type}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
