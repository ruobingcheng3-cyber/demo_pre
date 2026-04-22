import { EventTemplate, EventType, RobotAction } from '@/types/hosting';

export const eventTemplates: Record<EventType, EventTemplate> = {
  '无人回应': {
    action: '热场',
    template: '看来大家还在思考，没关系，这个问题确实值得琢磨一下。让我换个角度...',
    variations: [
      '看来大家还在消化，我稍微放慢一点，给大家一点时间...',
      '大家有什么想法都可以随时说，不用有压力...',
      '这个问题确实有点烧脑，我先给大家举个例子...',
      '嗯，我看到有人点头了，看来是理解了的...',
    ],
    context: 'any',
  },
  '少量回应': {
    action: '接话',
    template: '好，听到有声音了！看来大家对这个点挺感兴趣的...',
    variations: [
      '对对对，就是这个感觉！',
      '我听到有人笑了，看来说到点子上了...',
      '好，看来大家跟上节奏了，那我们继续...',
      '嗯，有回应了，看来这个方向是对的...',
    ],
    context: 'any',
  },
  '观众起哄': {
    action: '降姿态',
    template: '哈哈，看来大家情绪很高涨啊！好，那我加把劲...',
    variations: [
      '哎哟，看来大家很有想法嘛，来来来，说得好！',
      '哈哈，这个反应我喜欢，说明说到心坎里了...',
      '好，看来大家很投入，那我们趁热打铁...',
      '哎，这个起哄声说明大家听进去了，好现象...',
    ],
    context: 'any',
  },
  '观众提问': {
    action: '接话',
    template: '这个问题问得好！正好说到这个点，我来详细说说...',
    variations: [
      '好问题！看来大家听得很认真...',
      '嗯，这个问题很关键，让我展开讲讲...',
      '问得好！正好这是我接下来要说的...',
      '好，这个问题很有代表性，我统一回答一下...',
    ],
    context: 'any',
  },
  '观众质疑': {
    action: '解释',
    template: '我理解这个疑问，让我换个方式解释一下...',
    variations: [
      '嗯，这个角度有意思，让我补充说明...',
      '好问题，我刚才可能没说清楚，我再解释一下...',
      '这个质疑很合理，让我详细展开...',
      '嗯，我理解你的顾虑，让我换个角度说...',
    ],
    context: 'any',
  },
  '主持人补充': {
    action: '让权',
    template: '对对对，主持人说得对，我补充一点...',
    variations: [
      '嗯，主持人补充得很好，我再展开一下...',
      '对，主持人说得对，我顺着这个思路...',
      '好，主持人补充得很到位，我再接着说...',
      '嗯，主持人说得对，我刚才表达得不够完整...',
    ],
    context: 'any',
  },
  '主持人纠正': {
    action: '降姿态',
    template: '啊对对对，是这个意思，我刚才表达得不够准确...',
    variations: [
      '嗯，主持人纠正得对，我重新组织一下...',
      '对对对，是这个说法，我刚才没说清楚...',
      '好，主持人说得对，我调整一下表达...',
      '嗯，主持人纠正得好，我重新说一遍...',
    ],
    context: 'any',
  },
  '主持人接管': {
    action: '收束',
    template: '好，那主持人继续，我这边先暂停...',
    variations: [
      '嗯，主持人接过去了，我这边先收一下...',
      '好，主持人来主导，我配合一下...',
      '嗯，主持人要展开说，我这边先停一下...',
      '好，主持人接棒了，我这边先让位...',
    ],
    context: 'any',
  },
  '中奖者没反应': {
    action: '热场',
    template: '看来中奖的朋友有点不好意思啊，来，大家掌声鼓励一下...',
    variations: [
      '嗯，中奖的朋友可能在找镜头，大家再给点掌声...',
      '哈哈，看来中奖的朋友太激动了，来，掌声在哪里...',
      '嗯，中奖的朋友可能在调整状态，大家多给点掌声...',
      '好，中奖的朋友可能有点害羞，来，我们一起喊一声恭喜...',
    ],
    context: 'lottery',
  },
  '抽奖设备卡顿': {
    action: '顺延',
    template: '看来设备有点小状况，大家别急，我给大家讲个笑话...',
    variations: [
      '嗯，设备在思考，我们给它一点时间...',
      '哈哈，看来抽奖系统也在紧张，大家别急...',
      '嗯，设备在酝酿，我们给它一点时间...',
      '好，设备在加载，我给大家简单说两句...',
    ],
    context: 'lottery',
  },
  '现场时间超时': {
    action: '收束',
    template: '好，时间关系，我简单总结一下...',
    variations: [
      '嗯，时间差不多了，我快速收尾...',
      '好，时间关系，我简单带过...',
      '嗯，时间有点紧，我快速总结一下...',
      '好，时间关系，我简单说两句...',
    ],
    context: 'any',
  },
  '抽奖结束后需要回主线': {
    action: '回主线',
    template: '好，恭喜中奖的朋友！那我们回到刚才的话题...',
    variations: [
      '嗯，抽奖环节告一段落，我们回到正题...',
      '好，恭喜中奖的朋友，那我们继续...',
      '嗯，抽奖结束，我们回到刚才的内容...',
      '好，中奖的朋友请上台，我们这边继续...',
    ],
    context: 'lottery',
  },
  '无关问题': {
    action: '解释',
    template: '好的，这个问题我简单回答一下，然后我们回到主线...',
    variations: [
      '嗯，这个问题很简单，我快速回答一下...',
      '好，我简单说明一下，然后回到刚才的话题...',
      '嗯，这个问题我简单回答，然后继续...',
      '好，这个问题我快速带过，然后回到主线...',
    ],
    context: 'any',
  },
};

// 获取事件对应的动作
export function getEventAction(eventType: EventType): RobotAction {
  return eventTemplates[eventType].action;
}

// 获取随机变体
export function getRandomVariation(eventType: EventType): string {
  const template = eventTemplates[eventType];
  const variations = [...template.template, ...template.variations];
  return variations[Math.floor(Math.random() * variations.length)];
}

// 获取所有事件类型
export function getAllEventTypes(): EventType[] {
  return Object.keys(eventTemplates) as EventType[];
}
