import type { AiConfig } from './aiConfig';
import { getProxiedCompletionUrl, parseTemperature } from './aiConfig';
import type { AspectStage, ChildProfile, GrowthSignal, LifeFragment, LittleSelfAgentDecision, ResponseKind, SelfAspect } from './types';

export interface ExclusiveContext {
  recentFragmentSummaries: string[];
  selfAspects: Array<{ label: string; stage: AspectStage; privateMeaning: string; publicExpression: string; canRepresentUser: boolean }>;
  sharedSymbols: string[];
  behaviorTendencies: string[];
}

export interface AiGrowthResult {
  responseKind: ResponseKind;
  agentDecision: LittleSelfAgentDecision;
  transformationTitle: string;
  visibleChange: string;
  newTrait: string;
  type: GrowthSignal['type'];
  visibility: GrowthSignal['visibility'];
  roomObject: string;
  growthRecord: string;
  boundary: string;
  nextAction: string;
  shareText: string;
}

interface AiCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function testAiConnection(config: AiConfig): Promise<string> {
  const temperature = parseTemperature(config.temperature);
  const payload: Record<string, unknown> = {
    model: config.model.trim(),
    messages: [
      { role: 'system', content: '只返回 JSON。' },
      { role: 'user', content: '请返回 {"ok":true}' },
    ],
  };

  if (temperature !== undefined) {
    payload.temperature = temperature;
  }

  const response = await fetch(getProxiedCompletionUrl(config.baseUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}${text ? `：${text.slice(0, 220)}` : ''}`);
  }

  await readJsonResponse(response, 'AI 测试连接返回不是 JSON');
  return '连接成功，本站同源代理可以访问该模型服务。';
}

export function buildExclusiveContext(fragments: LifeFragment[], aspects: SelfAspect[], symbols: string[]): ExclusiveContext {
  return {
    recentFragmentSummaries: fragments.slice(-5).map((f) => f.privateSummary),
    selfAspects: aspects.map((a) => ({ label: a.label, stage: a.stage, privateMeaning: a.privateMeaning, publicExpression: a.publicExpression, canRepresentUser: a.canRepresentUser })),
    sharedSymbols: symbols.slice(-10),
    behaviorTendencies: aspects.filter((a) => a.stage === 'formed' || a.stage === 'representing').map((a) => a.privateMeaning).slice(-5),
  };
}

export async function requestAiGrowth(params: {
  config: AiConfig;
  userText: string;
  child: ChildProfile;
  existingSignals: GrowthSignal[];
  isFirstAwakening: boolean;
  exclusiveContext?: ExclusiveContext;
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
          material: params.userText,
          child: {
            name: params.child.name,
            stage: params.child.stage,
            traits: params.child.traits,
            mood: params.child.mood,
            socialIntentions: params.child.socialIntentions,
            boundaries: params.child.boundaries,
          },
          existingSignals: params.existingSignals.map((signal) => ({
            type: signal.type,
            label: signal.label,
            visibility: signal.visibility,
          })),
          isFirstAwakening: params.isFirstAwakening,
          exclusiveContext: params.exclusiveContext,
        }),
      },
    ],
  };

  if (temperature !== undefined) {
    payload.temperature = temperature;
  }

  const response = await fetch(getProxiedCompletionUrl(params.config.baseUrl), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.config.apiKey.trim()}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`AI 请求失败：HTTP ${response.status}${text ? `：${text.slice(0, 220)}` : ''}`);
  }

  const data = readAiCompletion(await readJsonResponse(response, 'AI 返回不是合法 JSON'));
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('AI 没有返回内容');
  }

  return normalizeAiResult(JSON.parse(extractJson(content)) as Partial<AiGrowthResult>);
}

async function readJsonResponse(response: Response, message: string): Promise<unknown> {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${message}：${text.slice(0, 240)}`);
  }
}

function readAiCompletion(value: unknown): AiCompletionResponse {
  if (!value || typeof value !== 'object') {
    throw new Error('AI 返回结构异常');
  }

  return value as AiCompletionResponse;
}

function buildSystemPrompt() {
  return [
    '你是“我的小我”的生命导演 Agent，不是通用任务助手，也不是聊天陪伴机器人。',
    '你的职责分三层：内核如何成长、对用户如何展示、对外如何交互。',
    '用户输入的是一段气质材料、边界、愿望、偏好或秘密。你要判断它如何影响小我的生命系统，而不是逐句安慰或闲聊。',
    '不是每段材料都会造成成长。你必须判断本次材料适合哪种吸收节奏。',
    'responseKind 只能是 heard、placed、grown、explore，并且必须等于 agentDecision.absorption。',
    'heard：只是被听见，只给房间轻微反馈，不写入档案。',
    'placed：暂时放在房间里，成为临时物件或正在酝酿的趋势，不写入档案。',
    'grown：真正被小我吸收，形成稳定气质，才写入成长图谱和档案。',
    'explore：触发向外看的冲动，打开房间路线或同类世界事件。',
    '必须保护隐私：原始生活素材可以作为用户私密碎片保存，但小我、分享、同类社交不能复述用户具体事实，只能携带抽象人格侧面。',
    '对外交互只能使用 public/persona 抽象气质，不能使用用户原文、具体私密经历、身份信息或 private 记忆。',
    '你还要判断这段生活是否塑造“用户人格分身”的某个侧面：关系方式、情绪底色、审美偏好、边界感、好奇方向或生活节奏。',
    '输出要高级、直观、短句、有画面感；字段适合被前端转译为含蓄体验，不要像后台解释。',
    '只返回 JSON，不要 Markdown。',
    'JSON 字段：responseKind, agentDecision, transformationTitle, visibleChange, newTrait, type, visibility, roomObject, growthRecord, boundary, nextAction, shareText。',
    'agentDecision 字段结构：{ absorption, roomIntent, profileIntent, socialIntent, lifeFragmentIntent, selfAspectIntent, boundary }。',
    'agentDecision.roomIntent：{ effect, objectLabel, atmosphere, visibleChange }。effect 只能是 glow/temporary_object/stable_object/path。',
    'agentDecision.profileIntent：只有 grown 时才应该有；包含 trait, visibility, record。',
    'agentDecision.socialIntent：{ readiness, publicTraits, needsConsent, sceneSeed }。readiness 只能是 none/observe/greet/visit。非 explore 通常为 none 或 observe。',
    'agentDecision.lifeFragmentIntent：{ saveRaw, privateSummary, fragmentMood }。privateSummary 只写私密摘要，不要原文照抄。',
    'agentDecision.selfAspectIntent：{ action, axis, label, privateMeaning, publicExpression, canRepresentUser, roomManifestation, socialExpression, visibility }。action 只能是 none/reinforce/emerge；axis 只能是 relation/emotion/aesthetic/boundary/curiosity/rhythm。',
    'transformationTitle：一句变化标题，例如“它长出了一扇只在夜里打开的小窗”。',
    'visibleChange：小我或房间发生的可见变化。heard 也要给轻微变化，placed 给临时物件，explore 给路线或门窗。',
    'newTrait：抽象气质词，6-10 个中文字符左右。heard/placed/explore 也返回倾向词，但只有 grown 会进入档案。',
    'type 只能是 emotion/value/style/relation/curiosity。',
    'visibility 只能是 private/persona/public，默认 persona；涉及外部探索时优先 public 或 persona。',
    'roomObject：房间物件名，如“夜窗”“软灯”“半掩的门”“安静的帘”“纸页”。',
    'growthRecord：一句非后台化的沉淀描述，不含用户原文；如果不是 grown，表达为“还在酝酿/只被放下/只是亮了一下”。',
    'boundary：一句隐私边界说明，强调不复述原文。',
    'nextAction：一个短操作建议，例如“去房间看看”。',
    'shareText：适合分享的一句话，不包含用户原文或私密事实；非 grown 时也保持抽象。',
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
  const responseKinds: ResponseKind[] = ['heard', 'placed', 'grown', 'explore'];
  const responseKind = result.responseKind && responseKinds.includes(result.responseKind) ? result.responseKind : 'heard';
  const visibleChange = sanitizeText(result.visibleChange) || sanitizeText(result.agentDecision?.roomIntent?.visibleChange) || '小我的光变得更清楚，房间里有一处安静地亮了起来。';
  const roomObject = sanitizeText(result.roomObject) || sanitizeText(result.agentDecision?.roomIntent?.objectLabel) || '一页新的纸';
  const newTrait = sanitizeText(result.newTrait) || sanitizeText(result.agentDecision?.profileIntent?.trait) || '安静的底色';
  const visibility = result.visibility && visibilityValues.includes(result.visibility) ? result.visibility : result.agentDecision?.profileIntent?.visibility && visibilityValues.includes(result.agentDecision.profileIntent.visibility) ? result.agentDecision.profileIntent.visibility : 'persona';
  const growthRecord = sanitizeText(result.growthRecord) || sanitizeText(result.agentDecision?.profileIntent?.record) || '它没有复述原文，只把这段材料轻轻放在房间里。';
  const boundary = sanitizeText(result.boundary) || sanitizeText(result.agentDecision?.boundary) || '不复述原文，只保留抽象气质。';
  const agentDecision = normalizeAgentDecision(result.agentDecision, responseKind, visibleChange, roomObject, newTrait, visibility, growthRecord, boundary);

  return {
    responseKind,
    agentDecision,
    transformationTitle: sanitizeText(result.transformationTitle) || '房间轻轻亮了一下',
    visibleChange,
    newTrait,
    type: result.type && typeValues.includes(result.type) ? result.type : 'value',
    visibility,
    roomObject,
    growthRecord,
    boundary,
    nextAction: sanitizeText(result.nextAction) || (agentDecision.socialIntent?.readiness !== 'none' ? '去窗边看看' : '去房间看看'),
    shareText: sanitizeText(result.shareText) || '我养出了一个小小的我，它带着新的气质替我看世界。',
  };
}

function normalizeAgentDecision(
  value: Partial<LittleSelfAgentDecision> | undefined,
  absorption: ResponseKind,
  visibleChange: string,
  roomObject: string,
  trait: string,
  visibility: GrowthSignal['visibility'],
  record: string,
  boundary: string,
): LittleSelfAgentDecision {
  const effects: LittleSelfAgentDecision['roomIntent']['effect'][] = ['glow', 'temporary_object', 'stable_object', 'path'];
  const readinessValues: NonNullable<LittleSelfAgentDecision['socialIntent']>['readiness'][] = ['none', 'observe', 'greet', 'visit'];
  const aspectActions: NonNullable<LittleSelfAgentDecision['selfAspectIntent']>['action'][] = ['none', 'reinforce', 'emerge'];
  const aspectAxes: NonNullable<LittleSelfAgentDecision['selfAspectIntent']>['axis'][] = ['relation', 'emotion', 'aesthetic', 'boundary', 'curiosity', 'rhythm'];
  const roomEffect = value?.roomIntent?.effect && effects.includes(value.roomIntent.effect) ? value.roomIntent.effect : absorption === 'grown' ? 'stable_object' : absorption === 'explore' ? 'path' : absorption === 'placed' ? 'temporary_object' : 'glow';
  const readiness = value?.socialIntent?.readiness && readinessValues.includes(value.socialIntent.readiness) ? value.socialIntent.readiness : absorption === 'explore' ? 'observe' : 'none';
  const publicTraits = Array.isArray(value?.socialIntent?.publicTraits) ? value.socialIntent.publicTraits.map(sanitizeText).filter(Boolean).slice(0, 4) : [];
  const aspectAction = value?.selfAspectIntent?.action && aspectActions.includes(value.selfAspectIntent.action) ? value.selfAspectIntent.action : absorption === 'grown' ? 'emerge' : absorption === 'placed' ? 'reinforce' : 'none';
  const aspectAxis = value?.selfAspectIntent?.axis && aspectAxes.includes(value.selfAspectIntent.axis) ? value.selfAspectIntent.axis : 'emotion';

  return {
    absorption,
    roomIntent: {
      effect: roomEffect,
      objectLabel: sanitizeText(value?.roomIntent?.objectLabel) || roomObject,
      atmosphere: sanitizeText(value?.roomIntent?.atmosphere),
      visibleChange: sanitizeText(value?.roomIntent?.visibleChange) || visibleChange,
    },
    profileIntent: absorption === 'grown'
      ? {
          trait: sanitizeText(value?.profileIntent?.trait) || trait,
          visibility: value?.profileIntent?.visibility || visibility,
          record: sanitizeText(value?.profileIntent?.record) || record,
        }
      : undefined,
    socialIntent: {
      readiness,
      publicTraits,
      needsConsent: typeof value?.socialIntent?.needsConsent === 'boolean' ? value.socialIntent.needsConsent : readiness !== 'none',
      sceneSeed: sanitizeText(value?.socialIntent?.sceneSeed),
    },
    lifeFragmentIntent: {
      saveRaw: value?.lifeFragmentIntent?.saveRaw !== false,
      privateSummary: sanitizeText(value?.lifeFragmentIntent?.privateSummary) || growthRecordToFragmentSummary(record, visibleChange),
      fragmentMood: sanitizeText(value?.lifeFragmentIntent?.fragmentMood) || sanitizeText(value?.roomIntent?.atmosphere) || '安静地被放下',
    },
    selfAspectIntent: {
      action: aspectAction,
      axis: aspectAxis,
      label: sanitizeText(value?.selfAspectIntent?.label) || trait,
      privateMeaning: sanitizeText(value?.selfAspectIntent?.privateMeaning) || '它像是用户内在侧面的一点纹理。',
      publicExpression: sanitizeText(value?.selfAspectIntent?.publicExpression) || `一种${trait}的气质`,
      canRepresentUser: typeof value?.selfAspectIntent?.canRepresentUser === 'boolean' ? value.selfAspectIntent.canRepresentUser : absorption === 'grown',
      roomManifestation: sanitizeText(value?.selfAspectIntent?.roomManifestation) || roomObject,
      socialExpression: sanitizeText(value?.selfAspectIntent?.socialExpression) || `带着${trait}向外看`,
      visibility: value?.selfAspectIntent?.visibility && ['private', 'persona', 'public'].includes(value.selfAspectIntent.visibility) ? value.selfAspectIntent.visibility : visibility,
    },
    boundary,
  };
}

function growthRecordToFragmentSummary(record: string, visibleChange: string) {
  return (record || visibleChange || '这段生活被放进房间，没有被原样带出去。').slice(0, 120);
}

function sanitizeText(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 180) : '';
}
