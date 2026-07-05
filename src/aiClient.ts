import type { AiConfig } from './aiConfig';
import { getCompletionUrl, parseTemperature } from './aiConfig';
import type { ChildProfile, GrowthSignal } from './types';

export interface AiGrowthResult {
  reply: string;
  trait: string;
  type: GrowthSignal['type'];
  visibility: GrowthSignal['visibility'];
  object: string;
  birthCardText: string;
}

interface AiCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function requestAiGrowth(params: {
  config: AiConfig;
  userText: string;
  child: ChildProfile;
  existingSignals: GrowthSignal[];
  isFirstAwakening: boolean;
}): Promise<AiGrowthResult> {
  const temperature = parseTemperature(params.config.temperature);
  const payload: Record<string, unknown> = {
    model: params.config.model.trim(),
    messages: [
      {
        role: 'system',
        content: buildSystemPrompt(),
      },
      {
        role: 'user',
        content: JSON.stringify({
          userText: params.userText,
          child: {
            name: params.child.name,
            stage: params.child.stage,
            traits: params.child.traits,
            mood: params.child.mood,
          },
          existingSignals: params.existingSignals.map((signal) => ({
            type: signal.type,
            label: signal.label,
            visibility: signal.visibility,
          })),
          isFirstAwakening: params.isFirstAwakening,
        }),
      },
    ],
    response_format: { type: 'json_object' },
  };

  if (temperature !== undefined) {
    payload.temperature = temperature;
  }

  const response = await fetch(getCompletionUrl(params.config.baseUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.config.apiKey.trim()}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`AI 请求失败：${response.status}`);
  }

  const data = (await response.json()) as AiCompletionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('AI 没有返回内容');
  }

  return normalizeAiResult(JSON.parse(extractJson(content)) as Partial<AiGrowthResult>);
}

function buildSystemPrompt() {
  return [
    '你是“我的小我”的前端体验引擎。',
    '你的任务：根据用户刚说的一句话，生成一个 AI 内在小孩的即时回应和抽象成长结果。',
    '必须保护隐私：不要复述用户具体事实，不要把私密内容写进可分享文本，只提炼为气质。',
    '语气：高级、温柔、清晰、短句，不要过度玄学。',
    '只返回 JSON，不要 Markdown。',
    'JSON 字段：reply, trait, type, visibility, object, birthCardText。',
    'type 只能是 emotion/value/style/relation/curiosity。',
    'visibility 只能是 private/persona/public，默认 persona。',
    'object 是一个房间里立刻长出的简短物件名，如“软灯”“小窗”“半掩的门”“安静的帘”“纸页”。',
    'birthCardText 是一句适合分享的短文，不包含用户原文或隐私事实。',
  ].join('\n');
}

function extractJson(content: string) {
  const trimmed = content.trim();
  if (trimmed.startsWith('{')) return trimmed;

  const match = trimmed.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error('AI 返回不是 JSON');
  }

  return match[0];
}

function normalizeAiResult(result: Partial<AiGrowthResult>): AiGrowthResult {
  const typeValues: GrowthSignal['type'][] = ['emotion', 'value', 'style', 'relation', 'curiosity'];
  const visibilityValues: GrowthSignal['visibility'][] = ['private', 'persona', 'public'];

  return {
    reply: sanitizeText(result.reply) || '我会把这句话变成气质，而不是拿去对别人讲。',
    trait: sanitizeText(result.trait) || '会把你的话内化成底色',
    type: result.type && typeValues.includes(result.type) ? result.type : 'value',
    visibility: result.visibility && visibilityValues.includes(result.visibility) ? result.visibility : 'persona',
    object: sanitizeText(result.object) || '一盏软灯',
    birthCardText: sanitizeText(result.birthCardText) || '我刚刚养出了一个小小的我。它会带着我的气质，温柔地看世界。',
  };
}

function sanitizeText(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 160) : '';
}
