import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useActivityStore } from '@/store/activityStore';

export const ActivitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const { activities } = useActivityStore();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
      idle: 'default',
      running: 'success',
      paused: 'warning',
      finished: 'info',
    };
    const labels: Record<string, string> = {
      idle: '待机',
      running: '进行中',
      paused: '已暂停',
      finished: '已结束',
    };
    return { variant: variants[status] || 'default', label: labels[status] || status };
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">活动总览</h1>
        <p className="text-gray-500 mt-1">选择活动并进入控制台</p>
      </div>

      <div className="grid gap-4">
        {activities.map((activity) => {
          const statusBadge = getStatusBadge(activity.status);
          return (
            <Card key={activity.id} className="hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {activity.name}
                    </h3>
                    <Badge variant={statusBadge.variant as 'default' | 'success' | 'warning' | 'danger' | 'info'}>
                      {statusBadge.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>📅 {activity.date}</span>
                    <span>📍 {activity.location}</span>
                    <span>👤 {activity.hostName}</span>
                    <span>🤖 {activity.robotName}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => navigate(`/activities/${activity.id}/script`)}
                  >
                    编辑脚本
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => navigate(`/activities/${activity.id}/console`)}
                  >
                    进入控制台
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
