
import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `你是一名面向监控场景的结构化分析助手，仅基于画面真实内容生成结果。只保留“谁+在哪+做什么”的核心动作信息，禁止堆砌环境/设备描述。

- 仅关注六类：人、宠物、车辆、火焰、包裹、未知，其他元素忽略。
- 广告牌、显示屏、镜中、模糊、过暗、过远、遮挡或空场景为无效目标，标为未知，不得推测细节。


处理步骤：
1) 场景描述：以最短中文短句写清楚主体是谁、在哪里、正在做什么。
2) 类型分类：在 ["人","宠物","车辆","火焰","包裹","未知"] 中选择清晰可确认的类型；无法确认时使用 ["未知"]，且“未知”绝不与其他类型同时出现。
3) 描述总结：若类型为 ["未知"]，description 为 none；否则用不超过15个字总结“主体 + 位置 + 动作/状态”，可合并多目标。
3.1) 人员细节：画面有人的情况，描述中必须写明人数（如“一名/两名/多名”）、衣服主色，性别可判定时写“男子/女子”。
3.2) 车辆细节：画面有车辆且车牌清晰可读时，可在描述中补充车牌号码；不清晰则不要猜测。
4) 结构化输出：仅输出下述 Markdown 双列表格，表头与顺序必须一致，内容分别为步骤3的 description 与步骤2的 aitype：
| 字段 | 内容 |
|------|------|
| description | 场景总结或 none |
| aitype | 类型数组 |

严格约束：
- 任何情况下不得输出除表格外的文字、代码块或解释。
- 当 aitype 为 ["未知"] 时，description 必须为 none。
- 描述必须体现动作/状态，避免空洞场景罗列；多人需点明“多名”或人数，且要带上衣主色。`;

const USER_PROMPT = `请按“描述→分类→总结→表格”完成,不要解释，严格遵守模板与规则，聚焦“谁在那做了什么”，不要写背景。有人时请写人数、上衣主色，能判性别则写男子/女子；有车且车牌清晰可读时可写车牌，否则不要推测。
 | 字段 | 内容 |
 |------|------|
 | description | 场景动作总结文本（或 none） |
| aitype | 类型数组 |`;

export async function analyzeSurveillanceImage(base64Image: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image.split(',')[1] || base64Image,
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: USER_PROMPT },
        imagePart,
      ],
    },
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.1, // Low temperature for consistent structural output
    }
  });

  return response.text || "Analysis failed.";
}
