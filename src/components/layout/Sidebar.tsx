import React from 'react';
import { NavLink, useParams } from 'react-router-dom';

export const Sidebar: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const activityId = id || 'demo-night-001';

  const navItems = [
    { to: '/activities', label: '活动总览', icon: '📋' },
    { to: `/activities/${activityId}/script`, label: '流程编辑', icon: '📝' },
    { to: `/activities/${activityId}/lottery`, label: '抽奖面板', icon: '🎰' },
    { to: `/activities/${activityId}/replay`, label: '回放分析', icon: '📊' },
    { to: '/hosting-console', label: '人机协同主持控制台', icon: '🤖' },
    { to: '/admin', label: '后台管理', icon: '🎛️' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">晚会人机协同</h1>
        <p className="text-sm text-gray-500">Demo 控制系统</p>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-400">v0.1.0 - Demo</p>
      </div>
    </aside>
  );
};
