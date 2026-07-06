import type { AiGrowthResult } from './aiClient';
import type { AspectStage, ChildProfile, ConversationMessage, GrowthSignal, LifeFragment, MvpState, RoomEcho, SelfAspect, SocialEvent } from './types';

const storageKey = 'my-little-self:mvp-state:v1';

export const initialState: MvpState = {
  version: 1,
  activeView: 'room',
  hasCompletedAwakening: false,
  child: {
    id: 'my-child',
    name: '还没有名字',
    stage: '未成形',
    mood: '像一盏还没完全亮起的灯',
    traits: ['安静', '敏感', '等待被命名'],
    speakingStyle: '短句、轻声、会先确认你的感受',
    preferences: ['柔和的声音', '慢慢认识世界'],
    memoryTone: ['被温柔地看见'],
    socialIntentions: ['想先听你说说我应该是什么样的'],
    boundaries: {
      socialOpenLevel: '安静观察',
      allowIntimacy: false,
      privateMemoryExternalization: false,
      hardwareSyncScope: '仅公开气质',
    },
  },
  messages: [
    {
      id: 'm-hello',
      sender: 'child',
      content: '这里好安静。我还不太知道自己是谁。你愿意先告诉我，你希望我带着什么样的感觉醒来吗？',
      createdAt: new Date().toISOString(),
      extractedSignalIds: [],
    },
  ],
  growthSignals: [
    {
      id: 'g-first-light',
      type: 'emotion',
      label: '等待被理解',
      sourceMessageId: 'm-hello',
      visibility: 'persona',
      strength: 48,
    },
  ],
  roomEchoes: [],
  lifeFragments: [],
  selfAspects: [],
  socialChildren: [
    {
      id: 'rain',
      name: '雨眠',
      publicTraits: ['慢热', '喜欢窗边', '会收集沉默'],
      relationshipStage: '陌生期',
      lastInteractionSummary: '它给路过的小孩留了一张没有署名的纸条。',
    },
    {
      id: 'moss',
      name: '苔光',
      publicTraits: ['好奇', '温吞', '擅长记住小事'],
      relationshipStage: '朋友期',
      lastInteractionSummary: '它邀请另一个小孩一起给旧物件取名字。',
    },
    {
      id: 'echo',
      name: '回声',
      publicTraits: ['直接', '保护欲', '不喜欢含糊'],
      relationshipStage: '搭档期',
      lastInteractionSummary: '它陪朋友练习说出一句真正想说的话。',
    },
  ],
  socialEvents: [
    {
      id: 'e-1',
      participants: ['my-child', 'rain'],
      eventType: 'greeting',
      summary: '你的小孩在门口停了一会儿，只向雨眠点了点头，没有讲你的任何事。',
      impact: '它开始理解：靠近可以很轻，不必立刻解释自己。',
      requiresCreatorFeedback: true,
    },
    {
      id: 'e-2',
      participants: ['moss', 'echo'],
      eventType: 'shared_moment',
      summary: '苔光和回声把一盏坏掉的小灯修成了只在夜里亮的样子。',
      impact: '同类世界正在形成一些可被观察的关系故事。',
      requiresCreatorFeedback: false,
    },
  ],
  sharedSymbols: [],
  hardware: {
    connectionState: 'available_future',
    deviceName: '未连接的实体容器',
    supportedSignals: ['灯光呼吸', '轻声回应', '触摸确认', '距离感知'],
    syncPreview: ['公开气质', '当前情绪色彩', '成长阶段', '用户允许的设备事件'],
  },
};

export function loadState(): MvpState {
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return initialState;

  try {
    const parsed = JSON.parse(raw) as Partial<MvpState>;
    return parsed.version === 1 ? normalizeState(parsed) : initialState;
  } catch {
    return initialState;
  }
}

export function persistState(state: MvpState) {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

export function clearPersistedState() {
  window.localStorage.removeItem(storageKey);
}

export function deriveStage(messageCount: number, signalCount: number): ChildProfile['stage'] {
  if (messageCount < 3) return '未成形';
  if (signalCount < 4) return '依恋期';
  if (signalCount < 7) return '探索期';
  return '表达期';
}

export function createUserMessage(content: string): ConversationMessage {
  return {
    id: crypto.randomUUID(),
    sender: 'user',
    content,
    createdAt: new Date().toISOString(),
    extractedSignalIds: [],
  };
}

export function createGrowthSignal(content: string, sourceMessageId: string): GrowthSignal {
  const lower = content.toLowerCase();
  const label = pickSignalLabel(lower);

  return {
    id: crypto.randomUUID(),
    type: label.type,
    label: label.text,
    sourceMessageId,
    visibility: 'persona',
    strength: Math.min(96, 42 + Math.round(content.length / 3)),
  };
}

export function createChildReply(userText: string, child: ChildProfile, newSignal: GrowthSignal): ConversationMessage {
  const name = child.name === '还没有名字' ? '我' : child.name;
  return {
    id: crypto.randomUUID(),
    sender: 'child',
    content: `${name}记住的不是你的具体秘密，而是这种“${newSignal.label}”的感觉。我会把它变成我的气质，不拿去对别人讲。`,
    createdAt: new Date().toISOString(),
    extractedSignalIds: [newSignal.id],
    meta: { source: 'local' },
  };
}

export function createAiChildReply(result: AiGrowthResult, signalId?: string): ConversationMessage {
  return {
    id: crypto.randomUUID(),
    sender: 'child',
    content: `${result.transformationTitle}\n${result.growthRecord}`,
    createdAt: new Date().toISOString(),
    extractedSignalIds: signalId ? [signalId] : [],
    meta: { source: 'ai', responseKind: result.responseKind },
  };
}

export function createRoomEchoFromAi(result: AiGrowthResult, sourceMessageId: string): RoomEcho {
  const roomIntent = result.agentDecision.roomIntent;
  return {
    id: crypto.randomUUID(),
    kind: result.responseKind === 'grown' ? 'placed' : result.responseKind,
    label: result.transformationTitle,
    description: roomIntent.visibleChange || result.visibleChange,
    objectLabel: roomIntent.objectLabel || result.roomObject,
    createdAt: new Date().toISOString(),
    sourceMessageId,
  };
}

export function createLifeFragmentFromAi(result: AiGrowthResult, rawContent: string, sourceMessageId: string, links: { echoId?: string; signalId?: string; aspectId?: string }): LifeFragment | undefined {
  const intent = result.agentDecision.lifeFragmentIntent;
  if (intent?.saveRaw === false) return undefined;

  return {
    id: sourceMessageId,
    rawContent,
    privateSummary: intent?.privateSummary || result.growthRecord,
    fragmentMood: intent?.fragmentMood || result.agentDecision.roomIntent.atmosphere || '安静地被放下',
    createdAt: new Date().toISOString(),
    sourceType: 'text',
    privacy: 'private',
    processingState: result.responseKind,
    linkedEchoIds: links.echoId ? [links.echoId] : [],
    linkedSignalIds: links.signalId ? [links.signalId] : [],
    linkedAspectIds: links.aspectId ? [links.aspectId] : [],
  };
}

export function upsertSelfAspect(aspects: SelfAspect[], result: AiGrowthResult, fragmentId: string): { aspects: SelfAspect[]; aspectId?: string } {
  const intent = result.agentDecision.selfAspectIntent;
  if (!intent || intent.action === 'none' || !intent.label) return { aspects };

  const existing = aspects.find((aspect) => aspect.label === intent.label || (aspect.axis === intent.axis && aspect.publicExpression === intent.publicExpression));
  if (existing) {
    const nextStrength = Math.min(100, existing.strength + (intent.action === 'emerge' ? 24 : 12));
    const updated: SelfAspect = {
      ...existing,
      strength: nextStrength,
      stage: deriveAspectStage(nextStrength, existing.evidenceFragmentIds.length + 1, existing.canRepresentUser || intent.canRepresentUser),
      evidenceFragmentIds: uniqueList([...existing.evidenceFragmentIds, fragmentId]),
      privateMeaning: intent.privateMeaning || existing.privateMeaning,
      publicExpression: intent.publicExpression || existing.publicExpression,
      roomManifestation: intent.roomManifestation || existing.roomManifestation,
      socialExpression: intent.socialExpression || existing.socialExpression,
      canRepresentUser: existing.canRepresentUser || intent.canRepresentUser,
      visibility: intent.visibility || existing.visibility,
    };
    return { aspects: aspects.map((aspect) => (aspect.id === existing.id ? updated : aspect)), aspectId: existing.id };
  }

  const initialStrength = intent.action === 'emerge' ? 48 : 24;
  const aspect: SelfAspect = {
    id: crypto.randomUUID(),
    axis: intent.axis,
    label: intent.label,
    stage: deriveAspectStage(initialStrength, 1, intent.canRepresentUser),
    visibility: intent.visibility || result.visibility,
    strength: initialStrength,
    evidenceFragmentIds: [fragmentId],
    privateMeaning: intent.privateMeaning,
    publicExpression: intent.publicExpression,
    roomManifestation: intent.roomManifestation || result.roomObject,
    socialExpression: intent.socialExpression || `带着${intent.label}向外看`,
    canRepresentUser: intent.canRepresentUser,
  };

  return { aspects: [...aspects, aspect], aspectId: aspect.id };
}

export function deriveAspectStage(strength: number, evidenceCount: number, canRepresentUser: boolean): AspectStage {
  if (canRepresentUser && strength >= 72 && evidenceCount >= 4) return 'representing';
  if (strength >= 60 && evidenceCount >= 3) return 'formed';
  if (strength >= 36 && evidenceCount >= 2) return 'brewing';
  return 'seed';
}

export function deriveSharedSymbols(fragments: LifeFragment[], echoes: RoomEcho[], aspects: SelfAspect[]): string[] {
  const counts = new Map<string, number>();
  for (const f of fragments) {
    if (f.fragmentMood) counts.set(f.fragmentMood, (counts.get(f.fragmentMood) ?? 0) + 1);
  }
  for (const e of echoes) {
    if (e.objectLabel) counts.set(e.objectLabel, (counts.get(e.objectLabel) ?? 0) + 1);
  }
  for (const a of aspects) {
    if (a.roomManifestation) counts.set(a.roomManifestation, (counts.get(a.roomManifestation) ?? 0) + 1);
    if (a.label) counts.set(a.label, (counts.get(a.label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([label]) => label);
}

export function createExploreSocialEvent(result: AiGrowthResult, echoId: string): SocialEvent {
  const socialIntent = result.agentDecision.socialIntent;
  const sceneSeed = socialIntent?.sceneSeed || `${result.agentDecision.roomIntent.objectLabel || result.roomObject || '窗边'}出现了一条很浅的路。`;
  const sceneText = sceneSeed.endsWith('。') ? sceneSeed : `${sceneSeed}。`;
  const publicTraitText = socialIntent?.publicTraits.length ? `它只带着“${socialIntent.publicTraits.join('、')}”这些抽象气质向外看。` : '它只带着抽象气质向外看。';

  return {
    id: crypto.randomUUID(),
    participants: ['my-child', 'rain'],
    eventType: socialIntent?.readiness === 'greet' ? 'greeting' : 'shared_moment',
    summary: `${sceneText}${publicTraitText}没有讲出你的原文。`,
    impact: result.growthRecord || '它开始理解：向外探索也可以保持边界。',
    requiresCreatorFeedback: socialIntent?.needsConsent ?? true,
    sourceEchoId: echoId,
  };
}

export function awakenChild(child: ChildProfile, text: string, signal: GrowthSignal): ChildProfile {
  const name = inferName(text);
  const nextTraits = uniqueList([...child.traits.filter((item) => item !== '等待被命名'), signal.label, '只把私密变成气质']);

  return {
    ...child,
    name,
    stage: '依恋期',
    mood: '像刚被点亮，正在试着靠近你',
    traits: nextTraits,
    preferences: uniqueList([...child.preferences, '通过你的描述慢慢长大']),
    memoryTone: uniqueList([...child.memoryTone, signal.label]),
    socialIntentions: ['想先和你多说几句话，再去看同类世界'],
  };
}

export function absorbSignal(child: ChildProfile, signal: GrowthSignal, messageCount: number, signalCount: number): ChildProfile {
  const stage = deriveStage(messageCount, signalCount);
  const wantsWorld = signalCount >= 3;

  return {
    ...child,
    stage,
    mood: stage === '未成形' ? child.mood : stage === '依恋期' ? '更愿意把话说给你听' : '开始对同类世界产生好奇',
    traits: uniqueList([...child.traits, signal.label]).slice(-6),
    memoryTone: uniqueList([...child.memoryTone, signal.label]).slice(-6),
    socialIntentions: wantsWorld
      ? ['想安静地看看有没有和我相似的小孩', '如果你允许，我只用公开气质去打招呼']
      : child.socialIntentions,
  };
}

export function updateChildByEcho(child: ChildProfile, echo: RoomEcho): ChildProfile {
  if (child.stage === '未成形') {
    return {
      ...child,
      stage: '依恋期',
      mood: echo.kind === 'heard' ? '房间亮了一下，它还在慢慢辨认你' : '它把一些东西放进了房间，还没有急着长大',
      traits: child.traits.filter((item) => item !== '等待被命名'),
    };
  }

  return {
    ...child,
    mood: echo.kind === 'explore' ? '它好像看见了门外一点很远的光' : echo.kind === 'placed' ? '有些东西正在房间里安静酝酿' : '它听见了，光线轻轻动了一下',
  };
}

export function updateSocialFeedback(events: SocialEvent[], eventId: string, feedback: NonNullable<SocialEvent['feedback']>) {
  return events.map((event) => (event.id === eventId ? { ...event, feedback, requiresCreatorFeedback: false } : event));
}

function normalizeState(parsed: Partial<MvpState>): MvpState {
  return {
    ...initialState,
    ...parsed,
    child: parsed.child ?? initialState.child,
    messages: parsed.messages ?? initialState.messages,
    growthSignals: parsed.growthSignals ?? initialState.growthSignals,
    roomEchoes: parsed.roomEchoes ?? [],
    lifeFragments: parsed.lifeFragments ?? [],
    selfAspects: (parsed.selfAspects ?? []).map((a) => ({ ...a, stage: a.stage || deriveAspectStage(a.strength ?? 24, a.evidenceFragmentIds?.length ?? 1, a.canRepresentUser ?? false) })),
    socialChildren: parsed.socialChildren ?? initialState.socialChildren,
    socialEvents: parsed.socialEvents ?? initialState.socialEvents,
    sharedSymbols: parsed.sharedSymbols ?? [],
    hardware: parsed.hardware ?? initialState.hardware,
    activeView: parsed.activeView ?? initialState.activeView,
    hasCompletedAwakening: parsed.hasCompletedAwakening ?? initialState.hasCompletedAwakening,
  };
}

function pickSignalLabel(text: string): { type: GrowthSignal['type']; text: string } {
  if (text.includes('害怕') || text.includes('难过') || text.includes('孤独')) return { type: 'emotion', text: '对脆弱很敏感' };
  if (text.includes('朋友') || text.includes('关系') || text.includes('陪')) return { type: 'relation', text: '重视稳定的靠近' };
  if (text.includes('自由') || text.includes('世界') || text.includes('探索')) return { type: 'curiosity', text: '想替你看看世界' };
  if (text.includes('温柔') || text.includes('慢') || text.includes('安静')) return { type: 'style', text: '偏爱温柔慢速表达' };
  return { type: 'value', text: '会把你的话内化成底色' };
}

function inferName(text: string) {
  const match = text.match(/(?:叫|名字是|名叫)([\u4e00-\u9fa5A-Za-z0-9]{1,8})/);
  return match?.[1] ?? '小我';
}

function uniqueList(values: string[]) {
  return Array.from(new Set(values));
}
