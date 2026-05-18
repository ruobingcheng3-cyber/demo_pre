import { ollamaClient } from './ollamaClient';
import { ScriptLine } from '@/types/script';
import { ScriptAnalysisResult, LineAdaptation } from '@/types/hosting';

const ANALYSIS_SYSTEM_PROMPT = `你是一个脚本分析助手，负责分析人类主持人的补充内容与机器人脚本之间的关系。

你的任务：
1. 对比主持人补充的内容和机器人即将说的台词
2. 判断主持人的补充是否已经涵盖了机器人计划说的内容
3. 如果有覆盖，指出哪些机器人台词应该跳过
4. 如果主持人引入了新信息，建议如何调整机器人的后续台词

输出格式（必须严格遵循JSON格式）：
{
  "assessment": "fully_covered" | "partially_covered" | "new_information",
  "covered_line_ids": ["lineId1", "lineId2"],
  "new_info_summary": "主持人引入的新信息概述",
  "adaptations": [
    {
      "line_id": "F2-L4",
      "action": "skip" | "modify" | "keep",
      "modified_text": "修改后的台词（仅当action为modify时）",
      "reason": "原因说明"
    }
  ]
}

判断标准：
- "skip": 主持人已经完整说了该台词的核心内容，机器人再说一遍会显得重复
- "modify": 主持人部分说了该台词的内容，但还有补充空间，需要调整措辞避免重复
- "keep": 主持人的补充与该台词内容无关，机器人应照常说出

注意：
- 宁可保守判断（倾向于modify而非skip），避免遗漏重要内容
- 修改后的台词应自然衔接，不生硬
- 保持机器人的角色特点和说话风格`;

export class ScriptAnalysisService {
  async analyzeHostSupplement(
    hostText: string,
    upcomingRobotLines: ScriptLine[],
    currentSegmentId: string,
    dialogueHistory: Array<{ speaker: string; text: string }>
  ): Promise<ScriptAnalysisResult> {
    if (upcomingRobotLines.length === 0) {
      return {
        coveredLineIds: [],
        newInfoSummary: hostText,
        adaptations: [],
        overallAssessment: 'new_information',
      };
    }

    const linesFormatted = upcomingRobotLines
      .map(l => `- [${l.lineId}] ${l.text}`)
      .join('\n');

    const historyText = dialogueHistory
      .map(d => `${d.speaker}: ${d.text}`)
      .join('\n');

    const userPrompt = `当前流程阶段：${currentSegmentId}

主持人刚刚补充的内容：
"${hostText}"

机器人接下来计划说的台词：
${linesFormatted}

最近的对话历史：
${historyText || '（暂无）'}

请分析主持人的补充内容与机器人台词的关系，按JSON格式输出。`;

    try {
      const response = await ollamaClient.chat({
        model: 'qwen2.5:3b-instruct',
        messages: [
          { role: 'system', content: ANALYSIS_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        top_p: 0.85,
      });

      return this.parseAnalysisResponse(response, upcomingRobotLines);
    } catch (error) {
      console.warn('Script analysis LLM failed, using heuristic fallback:', error);
      return this.heuristicAnalysis(hostText, upcomingRobotLines);
    }
  }

  private parseAnalysisResponse(
    response: string,
    upcomingRobotLines: ScriptLine[]
  ): ScriptAnalysisResult {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      const adaptations: LineAdaptation[] = (parsed.adaptations || []).map((a: any) => ({
        lineId: a.line_id || a.lineId,
        action: a.action,
        modifiedText: a.modified_text || a.modifiedText,
        reason: a.reason || '',
      }));

      const coveredLineIds: string[] = parsed.covered_line_ids || parsed.coveredLineIds || [];

      // Ensure all covered_line_ids are in adaptations with action 'skip'
      coveredLineIds.forEach(id => {
        if (!adaptations.find(a => a.lineId === id && a.action === 'skip')) {
          adaptations.push({ lineId: id, action: 'skip', reason: 'LLM判定覆盖' });
        }
      });

      return {
        coveredLineIds,
        newInfoSummary: parsed.new_info_summary || parsed.newInfoSummary || '',
        adaptations,
        overallAssessment: parsed.assessment || parsed.overallAssessment || 'partially_covered',
      };
    } catch (error) {
      console.warn('Failed to parse analysis response:', error, 'Raw response:', response);
      return this.heuristicAnalysis('', upcomingRobotLines);
    }
  }

  private heuristicAnalysis(
    hostText: string,
    upcomingRobotLines: ScriptLine[]
  ): ScriptAnalysisResult {
    // Simple keyword overlap heuristic
    const hostWords = new Set(hostText.replace(/[^\w\u4e00-\u9fa5]/g, ' ').split(/\s+/).filter(w => w.length > 1));

    const adaptations: LineAdaptation[] = [];
    const coveredLineIds: string[] = [];

    upcomingRobotLines.forEach(line => {
      const lineWords = new Set(line.text.replace(/[^\w\u4e00-\u9fa5]/g, ' ').split(/\s+/).filter(w => w.length > 1));
      const overlap = [...hostWords].filter(w => lineWords.has(w)).length;
      const overlapRatio = lineWords.size > 0 ? overlap / lineWords.size : 0;

      if (overlapRatio > 0.6) {
        adaptations.push({ lineId: line.lineId, action: 'skip', reason: `关键词重叠率${Math.round(overlapRatio * 100)}%` });
        coveredLineIds.push(line.lineId);
      } else if (overlapRatio > 0.3) {
        adaptations.push({ lineId: line.lineId, action: 'modify', reason: `关键词重叠率${Math.round(overlapRatio * 100)}%` });
      } else {
        adaptations.push({ lineId: line.lineId, action: 'keep', reason: '无明显重叠' });
      }
    });

    return {
      coveredLineIds,
      newInfoSummary: '',
      adaptations,
      overallAssessment: coveredLineIds.length === 0 ? 'new_information' : 'partially_covered',
    };
  }
}

export const scriptAnalysisService = new ScriptAnalysisService();
