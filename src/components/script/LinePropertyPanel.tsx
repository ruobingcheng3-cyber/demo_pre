import React from 'react';
import { Card } from '@/components/common/Card';
import { ScriptLine } from '@/types/script';

interface LinePropertyPanelProps {
  line: ScriptLine | null;
  onUpdate?: (line: ScriptLine) => void;
}

export const LinePropertyPanel: React.FC<LinePropertyPanelProps> = ({
  line,
  onUpdate,
}) => {
  if (!line) {
    return (
      <Card title="属性面板" className="mb-4">
        <p className="text-gray-500 text-sm">请选择一行台词查看属性</p>
      </Card>
    );
  }

  const handleTextChange = (text: string) => {
    onUpdate?.({ ...line, text });
  };

  return (
    <Card title="属性面板" className="mb-4">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            台词内容
          </label>
          <textarea
            value={line.text}
            onChange={(e) => handleTextChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              发言者
            </label>
            <select
              value={line.speaker}
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="humanHost">人类主持人</option>
              <option value="robotAssistant">机器人助手</option>
              <option value="system">系统</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              情绪
            </label>
            <select
              value={line.emotion}
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="formalWarm">正式温暖</option>
              <option value="friendly">友好</option>
              <option value="expectant">期待</option>
              <option value="announcement">公告</option>
              <option value="energized">充满活力</option>
              <option value="excited">兴奋</option>
              <option value="warm">温暖</option>
              <option value="closing">结束</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              预计时长 (秒)
            </label>
            <input
              type="number"
              value={line.estimatedSpeakSec}
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              停顿 (毫秒)
            </label>
            <input
              type="number"
              value={line.pauseMs}
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            动作标签
          </label>
          <div className="flex flex-wrap gap-2">
            {line.actionTags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={line.canInterrupt}
            className="rounded border-gray-300"
            readOnly
          />
          <label className="text-sm text-gray-700">可打断</label>
        </div>
      </div>
    </Card>
  );
};
