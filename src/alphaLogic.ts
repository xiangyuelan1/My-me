import type { AiGrowthResult } from './aiClient';
import type { AlphaAwakeningResult, ChildProfile, GrowthSignal } from './types';

export function createSignalFromAi(result: AiGrowthResult, sourceMessageId: string, contentLength: number): GrowthSignal {
  return {
    id: crypto.randomUUID(),
    type: result.type,
    label: result.newTrait,
    sourceMessageId,
    visibility: result.visibility,
    strength: Math.min(98, 56 + Math.round(contentLength / 4)),
  };
}

export function createAlphaResult(params: {
  child: ChildProfile;
  signal: GrowthSignal;
  title?: string;
  visibleChange?: string;
  objectLabel?: string;
  growthRecord?: string;
  privacyNote?: string;
  nextAction?: string;
  birthCardText?: string;
  source: AlphaAwakeningResult['source'];
}): AlphaAwakeningResult {
  return {
    id: crypto.randomUUID(),
    title: params.title || (params.child.stage === '未成形' ? '它开始成形了' : '它又长出了一点'),
    visibleChange: params.visibleChange || '小我的光变得更清楚，房间里多了一个安静的角落。',
    trait: params.signal.label,
    objectLabel: params.objectLabel || inferObjectLabel(params.signal.label),
    growthRecord: params.growthRecord || `它学会了“${params.signal.label}”。`,
    privacyNote: params.privacyNote || '不会复述你的原文，只把这句话变成气质。',
    nextAction: params.nextAction || '生成诞生卡',
    birthCardText: params.birthCardText || `它学会了“${params.signal.label}”，也知道不说出你的秘密。`,
    source: params.source,
    createdAt: new Date().toISOString(),
  };
}

export function inferObjectLabel(label: string) {
  if (label.includes('温柔') || label.includes('陪')) return '一盏软灯';
  if (label.includes('世界') || label.includes('探索') || label.includes('好奇')) return '一扇小窗';
  if (label.includes('脆弱') || label.includes('秘密') || label.includes('边界')) return '半掩的门';
  if (label.includes('慢') || label.includes('安静')) return '安静的帘';
  return '一页新的纸';
}
