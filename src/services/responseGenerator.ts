import { EventType, GeneratedResponse, RobotAction } from '@/types/hosting';
import { getEventAction } from '@/data/eventTemplates';
import { ollamaClient } from './ollamaClient';
import { getSystemPrompt, buildContext, buildContextWithMemory } from '@/data/prompts';
import { useHostingStore } from '@/store/hostingStore';
import { useConsoleStore } from '@/store/consoleStore';
import { useAdminStore } from '@/store/adminStore';

// 响应生成器
export class ResponseGenerator {
  private readonly fallbackDelayMs: number = 500;

  /**
   * 生成机器人响应（使用 LLM）
   */
  async generateResponse(
    eventType: EventType,
    stage: string,
    humanLine: string,
    dialogueHistory: Array<{ speaker: string; text: string }>
  ): Promise<GeneratedResponse> {
    const action = getEventAction(eventType);

    // 尝试使用 LLM 生成
    try {
      const llmResponse = await this.generateWithLLM(eventType, stage, humanLine, dialogueHistory);
      return {
        text: llmResponse,
        action,
        confidence: 0.95,
      };
    } catch (error) {
      console.warn('LLM generation failed, using fallback:', error);
      // 降级到模板
      return this.generateFallback(eventType);
    }
  }

  /**
   * 使用 LLM 生成响应
   */
  private async generateWithLLM(
    eventType: EventType,
    stage: string,
    humanLine: string,
    dialogueHistory: Array<{ speaker: string; text: string }>
  ): Promise<string> {
    const activeMemories = useAdminStore.getState().getActiveMemories();
    const memoryData = activeMemories.map(m => ({ text: m.text, category: m.category }));

    const systemPrompt = getSystemPrompt(stage, humanLine);
    const userPrompt = memoryData.length > 0
      ? buildContextWithMemory(stage, humanLine, eventType, dialogueHistory, memoryData)
      : buildContext(stage, humanLine, eventType, dialogueHistory);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userPrompt },
    ];

    const response = await ollamaClient.chat({
      model: 'qwen2.5:3b-instruct',
      messages,
      stream: false,
      temperature: 0.7,
      top_p: 0.9,
    });

    // 清理响应（去除多余的空格和换行）
    return response.trim();
  }

  /**
   * 降级到模板生成
   */
  private async generateFallback(eventType: EventType): Promise<GeneratedResponse> {
    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, this.fallbackDelayMs));

    // 从模板中随机选择一个
    const templates = {
      '无人回应': [
        '嗯，看来大家还在思考，没关系，这个问题确实值得琢磨一下。让我换个角度...',
        '好，大家还在消化，我稍微放慢一点...',
        '哎，大家有什么想法都可以随时说，不用有压力...',
      ],
      '少量回应': [
        '嗯，听到有声音了！看来大家对这个点挺感兴趣的...',
        '好，对对对，就是这个感觉！',
        '哎，我听到有人笑了，看来说到点子上了...',
      ],
      '观众起哄': [
        '哈哈，看来大家情绪很高涨啊！好，那我加把劲...',
        '哎哟，看来大家很有想法嘛，来来来，说得好！',
        '哈哈，这个反应我喜欢，说明说到心坎里了...',
      ],
      '观众提问': [
        '嗯，这个问题问得好！正好说到这个点，我来详细说说...',
        '好问题！看来大家听得很认真...',
        '哎，这个问题很关键，让我展开讲讲...',
      ],
      '观众质疑': [
        '嗯，我理解这个疑问，让我换个方式解释一下...',
        '好问题，我刚才可能没说清楚，我再解释一下...',
        '哎，这个质疑很合理，让我详细展开...',
      ],
      '主持人补充': [
        '嗯，主持人补充得很好，我再展开一下...',
        '对，主持人说得对，我顺着这个思路...',
        '好，主持人补充得很到位，我再接着说...',
      ],
      '主持人纠正': [
        '啊对对对，是这个意思，我刚才表达得不够准确...',
        '嗯，主持人纠正得对，我重新组织一下...',
        '对对对，是这个说法，我刚才没说清楚...',
      ],
      '主持人接管': [
        '好，那主持人继续，我这边先暂停...',
        '嗯，主持人接过去了，我这边先收一下...',
        '好，主持人来主导，我配合一下...',
      ],
      '中奖者没反应': [
        '嗯，看来中奖的朋友有点不好意思啊，来，大家掌声鼓励一下...',
        '哈哈，看来中奖的朋友太激动了，来，掌声在哪里...',
        '哎，中奖的朋友可能在找镜头，大家再给点掌声...',
      ],
      '抽奖设备卡顿': [
        '嗯，设备在思考，我们给它一点时间...',
        '哈哈，看来抽奖系统也在紧张，大家别急...',
        '哎，设备在酝酿，我们给它一点时间...',
      ],
      '抽奖结束后需要回主线': [
        '好，恭喜中奖的朋友！那我们回到刚才的话题...',
        '嗯，抽奖环节告一段落，我们回到正题...',
        '好，恭喜中奖的朋友，那我们继续...',
      ],
      '现场时间超时': [
        '好，时间关系，我简单总结一下...',
        '嗯，时间差不多了，我快速收尾...',
        '哎，时间有点紧，我快速总结一下...',
      ],
      '无关问题': [
        '好的，这个问题我简单回答一下，然后我们回到主线...',
        '嗯，这个问题很简单，我快速回答一下...',
        '好，我简单说明一下，然后回到刚才的话题...',
      ],
    };

    const fallbackTemplates = templates[eventType] || ['好，我们继续...'];
    const text = fallbackTemplates[Math.floor(Math.random() * fallbackTemplates.length)];

    return {
      text,
      action: getEventAction(eventType),
      confidence: 0.7,
    };
  }

  /**
   * 根据事件类型生成响应
   */
  public async handleEvent(
    eventType: EventType
  ): Promise<{ text: string; action: RobotAction }> {
    // 获取当前状态
    const { currentState } = useConsoleStore.getState();
    const { humanLine, dialogueHistory } = useHostingStore.getState();

    // 构建对话历史
    const dialogueContext = dialogueHistory.map((d) => ({
      speaker: d.speaker === 'human' ? '主持人' : '机器人',
      text: d.text,
    }));

    const response = await this.generateResponse(
      eventType,
      currentState,
      humanLine,
      dialogueContext
    );

    return {
      text: response.text,
      action: response.action,
    };
  }
}

// 导出单例
export const responseGenerator = new ResponseGenerator();
