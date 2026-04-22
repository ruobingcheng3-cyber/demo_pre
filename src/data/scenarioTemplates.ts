import { EventType, RobotAction } from '@/types/hosting';
import { State, Event } from '@/types/stateMachine';

export interface ScenarioTemplate {
  id: string;
  name: string;
  eventType: EventType;
  state: State | 'any';
  humanAction: string;      // 人类主持做什么
  robotAction: RobotAction; // 机器人做什么
  backendAction: string;    // 后台处理什么
  robotTemplates: string[]; // 机器人输出模板
  transition?: Event;       // 触发状态转移
}

export const scenarioTemplates: ScenarioTemplate[] = [
  // 场景 1：正常讲解推进
  {
    id: 'scene1',
    name: '正常讲解推进',
    eventType: '无人回应',
    state: 'any',
    humanAction: '把握整体节奏，在关键处做情绪点燃，维持权威感',
    robotAction: '解释',
    backendAction: '记录当前处于哪个段落，保存当前讲到哪一页/哪一条内容，准备下一段讲解的触发条件',
    robotTemplates: [
      '你可以先看这里',
      '我们注意这一点',
      '这个地方其实挺关键的'
    ]
  },

  // 场景 2：第二部分收尾，准备切抽奖
  {
    id: 'scene2',
    name: '第二部分收尾准备抽奖',
    eventType: '少量回应',
    state: 'flow2',
    humanAction: '口头确认切换，带动现场期待，负责宣布抽奖开始',
    robotAction: '收束',
    backendAction: '将状态从"第二部分讲解中"切换为"过渡中"，锁定第二部分的最后一个内容点，载入抽奖流程脚本',
    robotTemplates: [
      '好，第二部分我们先讲到这儿。接下来，进入一个大家应该都挺期待的环节：抽奖。'
    ],
    transition: 'TRANSITION_TO_LOTTERY'
  },

  // 场景 3：观众没人回应，现场偏冷
  {
    id: 'scene3',
    name: '观众没人回应',
    eventType: '无人回应',
    state: 'any',
    humanAction: '轻微补场，不直接抢，用自然笑场缓解尴尬',
    robotAction: '热场',
    backendAction: '判断"无人回应"超时，不切断流程，启动"热场 fallback 话术"',
    robotTemplates: [
      '没关系，大家可以先想一下。这个地方很多人第一次都会停一下。我们先往下看。',
      '嗯，看来这个问题确实值得思考。我换个角度解释一下...',
      '大家慢慢来，不着急。这个点确实需要消化一下。'
    ]
  },

  // 场景 4：少量观众回应
  {
    id: 'scene4',
    name: '少量观众回应',
    eventType: '少量回应',
    state: 'any',
    humanAction: '顺势接话，放大参与感',
    robotAction: '接话',
    backendAction: '将回应标记为"低强度互动"，不触发打断机制，继续讲解状态',
    robotTemplates: [
      '对，已经有人猜到了。我们顺着这个思路继续看——',
      '嗯，听到有声音了！看来大家对这个点挺感兴趣的...',
      '好，对对对，就是这个感觉！'
    ]
  },

  // 场景 5：观众起哄，催抽奖
  {
    id: 'scene5',
    name: '观众起哄催抽奖',
    eventType: '观众起哄',
    state: 'flow2',
    humanAction: '轻松接住，带笑回应，给抽奖一个情绪上的合理性',
    robotAction: '收束',
    backendAction: '识别高情绪输入，将"讲解中"切到"抽奖准备中"，准备抽奖脚本启动',
    robotTemplates: [
      '哈哈，大家已经等不及了是吧。行，那我们不卖关子，直接进入抽奖。',
      '哎哟，看来大家情绪很高涨啊！好，那我加把劲，直接进入抽奖环节。'
    ],
    transition: 'TRANSITION_TO_LOTTERY'
  },

  // 场景 6：观众提问，问题与当前内容相关
  {
    id: 'scene6',
    name: '观众提问',
    eventType: '观众提问',
    state: 'any',
    humanAction: '可以不插话，视情况补一句，让机器人接住',
    robotAction: '解释',
    backendAction: '识别问题类型：事实型/原理型/发散型，从知识库或 prompt 中选对应回答模板，标记为"微回归"',
    robotTemplates: [
      '这是个好问题。简单说，它的核心是……我们回到刚刚这个地方，你再看这里——',
      '嗯，这个问题问得很好！让我换个角度解释一下...',
      '好问题！正好说到这个点，我来详细说说...'
    ]
  },

  // 场景 7：观众质疑，觉得讲错了
  {
    id: 'scene7',
    name: '观众质疑',
    eventType: '观众质疑',
    state: 'any',
    humanAction: '不争，保持现场稳定',
    robotAction: '降姿态',
    backendAction: '识别为"纠错/质疑"，降低输出自信度，走"修正话术"分支，记录纠正后的内容版本',
    robotTemplates: [
      '对，这里我刚刚说得不够准确。更准确的说法是……好，我们继续往下看。',
      '嗯，我理解这个疑问，让我换个方式解释一下...',
      '好问题，我刚才可能没说清楚，我再解释一下...'
    ]
  },

  // 场景 8：主持人补充
  {
    id: 'scene8',
    name: '主持人补充',
    eventType: '主持人补充',
    state: 'any',
    humanAction: '主动补充知识点，把某个点讲得更完整',
    robotAction: '让权',
    backendAction: '检测到"主持人插话"，切换为"让权状态"，暂停机器人输出，记录人类说了什么，便于接回',
    robotTemplates: [
      '对，我帮大家把刚刚这一点接一下。所以你再看这个结构，它其实体现的是——',
      '嗯，主持人补充得很好，我再展开一下...',
      '对，主持人说得对，我顺着这个思路...'
    ]
  },

  // 场景 9：主持人纠正
  {
    id: 'scene9',
    name: '主持人纠正',
    eventType: '主持人纠正',
    state: 'any',
    humanAction: '纠正机器人的说法，把事实校准',
    robotAction: '降姿态',
    backendAction: '标记为"纠正型打断"，更新知识上下文，将后续输出切换为修正版',
    robotTemplates: [
      '对，你这个纠正很重要。我刚刚讲得不够准确，准确来说应该是……好，我们继续往下。',
      '啊对对对，是这个意思，我刚才表达得不够准确...',
      '嗯，主持人纠正得对，我重新组织一下...'
    ]
  },

  // 场景 10：主持人接管这一段
  {
    id: 'scene10',
    name: '主持人接管',
    eventType: '主持人接管',
    state: 'any',
    humanAction: '接管，直接讲主内容，机器人退到辅助位',
    robotAction: '让权',
    backendAction: '切换角色优先级：人类>机器人，暂停机器人生成，等待人类说完，准备"收尾接回"机会',
    robotTemplates: [
      '好，这一段先交给你。我这边先帮大家把节奏收一下。你讲完我再接着总结。',
      '好，那主持人继续，我这边先暂停...',
      '嗯，主持人接过去了，我这边先收一下...'
    ]
  },

  // 场景 11：抽奖规则说明
  {
    id: 'scene11',
    name: '抽奖规则说明',
    eventType: '无人回应',
    state: 'transition',
    humanAction: '可以由人类说，或者人类开头，机器人补充',
    robotAction: '解释',
    backendAction: '切换到"抽奖中"，载入奖池、名单、规则，准备抽取动作',
    robotTemplates: [
      '规则很简单：我们现场抽取幸运观众。抽到之后现场确认，马上进入领奖流程。',
      '好，抽奖规则我简单说明一下，保证大家都能听懂。'
    ]
  },

  // 场景 12：抽奖设备卡顿
  {
    id: 'scene12',
    name: '抽奖设备卡顿',
    eventType: '抽奖设备卡顿',
    state: 'lottery',
    humanAction: '可做轻松缓冲，不要紧张',
    robotAction: '安抚',
    backendAction: '检测设备状态异常，尝试重试，如果失败，进入备用规则：人工确认/顺延',
    robotTemplates: [
      '设备稍微慢一点，我们等一下。这种时候反而更有悬念，对吧。',
      '嗯，设备在思考，我们给它一点时间...',
      '哈哈，看来抽奖系统也在紧张，大家别急...'
    ]
  },

  // 场景 13：中奖者没反应
  {
    id: 'scene13',
    name: '中奖者没反应',
    eventType: '中奖者没反应',
    state: 'lottery',
    humanAction: '协助确认，不制造尴尬',
    robotAction: '确认',
    backendAction: '在超时后自动触发"二次确认"，二次确认失败则顺延下一位，记录为"未响应"',
    robotTemplates: [
      '我们再确认一下。如果刚刚没听到，我们再来一遍。如果还是没有回应，就顺延下一位。',
      '嗯，看来中奖的朋友有点不好意思啊，来，大家掌声鼓励一下...',
      '哈哈，看来中奖的朋友太激动了，来，掌声在哪里...'
    ]
  },

  // 场景 14：现场有人问无关问题
  {
    id: 'scene14',
    name: '无关问题',
    eventType: '无关问题',
    state: 'any',
    humanAction: '视情况让机器人回答，或者由工作人员补充',
    robotAction: '解释',
    backendAction: '分类为"无关问题"，调用 FAQ/场地方便信息，不进入内容延展',
    robotTemplates: [
      '洗手间在右手边走廊尽头。我们回到刚刚这个展项——你再看这里。',
      '好的，这个问题我简单回答一下，然后我们回到主线。'
    ]
  },

  // 场景 15：现场时间超时
  {
    id: 'scene15',
    name: '现场时间超时',
    eventType: '现场时间超时',
    state: 'any',
    humanAction: '提醒节奏，帮忙收缩内容',
    robotAction: '收束',
    backendAction: '触发"压缩模式"，限制机器人输出长度，只保留主线内容',
    robotTemplates: [
      '我这里快速收一下。这个点先记住，后面我们再展开。现在直接进入下一部分。',
      '好，时间关系，我简单总结一下...',
      '嗯，时间差不多了，我快速收尾...'
    ]
  },

  // 场景 16：抽奖结束，回主线
  {
    id: 'scene16',
    name: '抽奖结束回主线',
    eventType: '抽奖结束后需要回主线',
    state: 'lottery',
    humanAction: '轻松祝贺，过渡回内容',
    robotAction: '回主线',
    backendAction: '将状态从"抽奖中"切换为"回主线中"，恢复讲解上下文，锁定第三部分的起始点',
    robotTemplates: [
      '好，恭喜刚刚的幸运观众。这个小插曲我们先收一下。接下来回到第三部分，你再看这里——',
      '好，恭喜中奖的朋友！那我们回到刚才的话题...',
      '嗯，抽奖环节告一段落，我们回到正题...'
    ],
    transition: 'RETURN_TO_MAIN'
  }
];

// 根据事件类型和状态查找场景模板
export function findScenarioTemplate(
  eventType: EventType,
  currentState: State
): ScenarioTemplate | undefined {
  return scenarioTemplates.find(t =>
    t.eventType === eventType && (t.state === currentState || t.state === 'any')
  );
}
