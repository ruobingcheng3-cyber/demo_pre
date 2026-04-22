import React, { useEffect, useState } from 'react';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { RobotPanel } from '@/components/hosting/RobotPanel';
import { EventTrigger } from '@/components/hosting/EventTrigger';
import { DialogueLog } from '@/components/hosting/DialogueLog';
import { CurrentSegmentCard } from '@/components/console/CurrentSegmentCard';
import { RobotStatusPanel } from '@/components/console/RobotStatusPanel';
import { NextSegmentPreview } from '@/components/console/NextSegmentPreview';
import { EventLogPanel } from '@/components/console/EventLogPanel';
import { useConsoleStore } from '@/store/consoleStore';
import { useHostingStore } from '@/store/hostingStore';
import { EventType } from '@/types/hosting';
import { getStateLabel } from '@/utils/stateMachine';
import { ollamaClient } from '@/services/ollamaClient';

export const HostingConsolePage: React.FC = () => {
  const { currentState, dispatch, script, currentLineIndex, nextLine, addLogEvent, isPlaying, startAutoPlay } = useConsoleStore();
  const { setHumanLine, triggerEvent, addDialogue, robotResponse, setRobotResponse } = useHostingStore();

  const [audienceQuestion, setAudienceQuestion] = useState('');
  const [hostSupplement, setHostSupplement] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const currentLine = script[currentLineIndex];

  // 如果机器人有响应，则使用机器人响应作为当前台词
  const displayLine = robotResponse ? {
    lineId: 'robot-response',
    text: robotResponse,
    speaker: 'robotAssistant'
  } : currentLine;

  // 自动设置主持人台词
  useEffect(() => {
    if (currentLine && currentLine.speaker === 'humanHost') {
      setHumanLine(currentLine.text);
    }
  }, [currentLineIndex, currentLine, setHumanLine]);

  // 状态变化时记录日志
  useEffect(() => {
    if (currentState !== 'idle' && currentState !== 'finished') {
      addLogEvent('action', `进入 ${getStateLabel(currentState)} 环节`, { state: currentState });
    }
  }, [currentState]);

  // 自动播放台词
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const { currentLineIndex, script, currentState } = useConsoleStore.getState();
      if (currentLineIndex < script.length - 1 && currentState !== 'pause' && currentState !== 'finished') {
        nextLine();
      }
    }, 10000); // 每 10 秒自动播放下一句

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleEventTrigger = async (eventType: EventType) => {
    // 记录事件
    addLogEvent('action', `触发场景：${eventType}`, { eventType });

    // 触发事件处理，返回是否需要暂停
    const needsPause = await triggerEvent(eventType);

    // 如果不是主持人打断类事件，延迟后自动继续流程
    if (!needsPause) {
      // 延迟 10 秒后自动继续下一句
      setTimeout(() => {
        // 清除机器人响应，恢复显示脚本台词
        useHostingStore.getState().clearRobotResponse();
        // 继续下一句
        nextLine();
      }, 10000);
    }
  };

  const handleNextLine = () => {
    nextLine();
  };

  const handleStartShow = () => {
    startAutoPlay();
    dispatch('START_SHOW');
  };

  // 构建系统提示词
  const buildSystemPrompt = () => {
    return `你是一个智云 X1 智能手表发布会的 AI 助手。

产品信息：
- 产品名称：智云 X1
- 官方售价：1999 元
- 首发早鸟价：1599 元（前 1000 名）
- 发售时间：明天零点
- 销售渠道：官网和各大电商平台

产品特点：
- 表身：航空级钛合金，重量 32 克
- 续航：正常使用 14 天，重度使用 7 天
- 防水：IP68 级，10 米防水
- 语音助手：0.5 秒响应，支持 50+ 种指令，支持离线
- 健康监测：心率、血氧、睡眠、心电图、压力指数、女性健康追踪

当前流程阶段：${getStateLabel(currentState)}
主持人当前台词：${currentLine?.text || '无'}

请根据产品信息和当前流程，自然、专业地回答观众问题或补充主持人内容。回答要简洁、有对象感，面向"大家"、"你"、"我们"。`;
  };

  // 处理观众提问
  const handleAudienceQuestion = async () => {
    if (!audienceQuestion.trim()) return;

    setIsGenerating(true);
    addLogEvent('speech', `观众提问：${audienceQuestion}`, { speaker: 'audience' });

    try {
      const response = await ollamaClient.chat({
        model: 'qwen2.5:3b-instruct',
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: `有观众提问：${audienceQuestion}

请作为机器人助手回答这个问题，回答要自然、专业，并且最后要引导回到发布会主线。` },
        ],
        temperature: 0.7,
        top_p: 0.9,
      });

      // 显示机器人响应（存到 robotResponse 以便在当前台词中显示）
      setRobotResponse(response, '接话');
      addLogEvent('speech', `机器人回答：${response}`, { speaker: 'robot' });

      // 添加到对话历史
      addDialogue('robot', response, '接话', '观众提问');

      setAudienceQuestion('');

      // 延迟 10 秒后自动继续下一句
      setTimeout(() => {
        useHostingStore.getState().clearRobotResponse();
        nextLine();
      }, 10000);
    } catch (error) {
      console.error('LLM error:', error);
      // 降级到模板
      const fallbackResponse = '嗯，这个问题问得很好！让我换个角度解释一下...智云 X1 的设计确实考虑到了很多细节。好，那我们回到刚才的话题。';
      setRobotResponse(fallbackResponse, '接话');
      addLogEvent('speech', `机器人回答（降级）：${fallbackResponse}`, { speaker: 'robot' });
      addDialogue('robot', fallbackResponse, '接话', '观众提问');

      setAudienceQuestion('');

      // 延迟 10 秒后自动继续下一句
      setTimeout(() => {
        useHostingStore.getState().clearRobotResponse();
        nextLine();
      }, 10000);
    } finally {
      setIsGenerating(false);
    }
  };

  // 处理主持人补充
  const handleHostSupplement = async () => {
    if (!hostSupplement.trim()) return;

    setIsGenerating(true);
    addLogEvent('speech', `主持人补充：${hostSupplement}`, { speaker: 'human' });

    try {
      const response = await ollamaClient.chat({
        model: 'qwen2.5:3b-instruct',
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: `主持人补充了以下内容：${hostSupplement}

请作为机器人助手回应主持人的补充，要表示认可、顺势接话，然后自然过渡回发布会主线。` },
        ],
        temperature: 0.7,
        top_p: 0.9,
      });

      // 显示机器人响应（存到 robotResponse 以便在当前台词中显示）
      setRobotResponse(response, '让权');
      addLogEvent('speech', `机器人回应：${response}`, { speaker: 'robot' });

      // 添加到对话历史
      addDialogue('robot', response, '让权', '主持人补充');

      setHostSupplement('');
    } catch (error) {
      console.error('LLM error:', error);
      // 降级到模板
      const fallbackResponse = '嗯，主持人补充得很好！我再展开一下...好，那我们继续。';
      setRobotResponse(fallbackResponse, '让权');
      addLogEvent('speech', `机器人回应（降级）：${fallbackResponse}`, { speaker: 'robot' });
      addDialogue('robot', fallbackResponse, '让权', '主持人补充');
    } finally {
      setIsGenerating(false);
    }
  };

  // 返回主线
  const handleReturnToMain = () => {
    addLogEvent('action', '返回主线流程', { action: 'return_to_main' });
    // 继续下一句台词
    nextLine();
  };

  const getEventButton = (event: string) => {
    const eventMap: Record<string, string> = {
      START_SHOW: '开始演出',
      NEXT_SEGMENT: '下一环节',
      JUMP_TO_LOTTERY: '跳转抽奖',
      END_LOTTERY: '结束抽奖',
      PAUSE: '暂停',
      RESUME: '继续',
      END_SHOW: '结束晚会',
      RESET: '重置',
    };
    return eventMap[event] || event;
  };

  const validEvents = ['NEXT_SEGMENT', 'JUMP_TO_LOTTERY', 'END_LOTTERY', 'PAUSE', 'RESUME', 'END_SHOW', 'RESET'];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">人机协同主持控制台</h1>
        <p className="text-gray-500 mt-1">智云 X1 新品发布会 - 机器人与人类共同主持</p>
      </div>

      {/* 状态控制 */}
      <div className="mb-6">
        <Card title="状态控制">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">当前状态:</span>
              <Badge variant="success">{getStateLabel(currentState)}</Badge>
              <span className="text-sm text-gray-500">当前台词:</span>
              <Badge variant="info">{currentLine?.lineId || '无'}</Badge>
              {isPlaying && (
                <Badge variant="warning">自动播放中</Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="success"
                size="sm"
                onClick={handleStartShow}
              >
                开始演出
              </Button>
              {validEvents.map((event) => (
                <Button
                  key={event}
                  variant={event === 'RESUME' ? 'success' : event === 'END_SHOW' || event === 'RESET' ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => dispatch(event as any)}
                >
                  {getEventButton(event)}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 主持人台词显示 */}
      <div className="mb-6">
        <Card title="当前台词">
          <div className="bg-blue-50 rounded-lg p-4 min-h-[80px]">
            {displayLine ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={displayLine.speaker === 'humanHost' ? 'info' : 'success'}>
                    {displayLine.speaker === 'humanHost' ? '主持人' : '机器人'}
                  </Badge>
                  <span className="text-xs text-gray-400">{displayLine.lineId}</span>
                </div>
                <p className="text-gray-800 text-lg">{displayLine.text}</p>
              </div>
            ) : (
              <p className="text-gray-400">暂无台词</p>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={handleNextLine} variant="primary">
              下一句台词
            </Button>
            <Button onClick={handleReturnToMain} variant="success">
              返回主线
            </Button>
          </div>
        </Card>
      </div>

      {/* 观众提问和主持人补充 */}
      <div className="mb-6 grid grid-cols-2 gap-6">
        <Card title="观众提问">
          <textarea
            value={audienceQuestion}
            onChange={(e) => setAudienceQuestion(e.target.value)}
            placeholder="输入观众的问题..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            rows={4}
          />
          <div className="mt-3 flex gap-2">
            <Button
              onClick={handleAudienceQuestion}
              variant="primary"
              disabled={isGenerating || !audienceQuestion.trim()}
            >
              {isGenerating ? '生成中...' : '机器人回答'}
            </Button>
          </div>
        </Card>

        <Card title="主持人补充">
          <textarea
            value={hostSupplement}
            onChange={(e) => setHostSupplement(e.target.value)}
            placeholder="输入主持人的补充内容..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            rows={4}
          />
          <div className="mt-3 flex gap-2">
            <Button
              onClick={handleHostSupplement}
              variant="primary"
              disabled={isGenerating || !hostSupplement.trim()}
            >
              {isGenerating ? '生成中...' : '机器人回应'}
            </Button>
          </div>
        </Card>
      </div>

      {/* 机器人状态面板 */}
      <div className="mb-6">
        <RobotPanel />
      </div>

      {/* 当前环节卡片 */}
      <div className="mb-6">
        <CurrentSegmentCard />
      </div>

      {/* 下一句预览 */}
      <div className="mb-6">
        <NextSegmentPreview />
      </div>

      {/* 机器人状态面板 */}
      <div className="mb-6">
        <RobotStatusPanel />
      </div>

      {/* 事件日志 */}
      <div className="mb-6">
        <EventLogPanel />
      </div>

      {/* 事件触发器 */}
      <div className="mb-6">
        <EventTrigger onTrigger={handleEventTrigger} disabled={currentState === 'idle' || currentState === 'finished'} />
      </div>

      {/* 对话记录 */}
      <DialogueLog />
    </div>
  );
};
