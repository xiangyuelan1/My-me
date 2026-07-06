import { describe, expect, it } from 'vitest';
import type { AiGrowthResult } from './aiClient';
import { createAlphaResult, createSignalFromAi, inferObjectLabel } from './alphaLogic';
import { absorbSignal, awakenChild, createExploreSocialEvent, createGrowthSignal, createRoomEchoFromAi, deriveStage, initialState, updateChildByEcho } from './mvpLogic';
import { deriveDreamLocations, deriveMemoryEdges, deriveMemoryNodes, deriveRoomArtifacts, deriveRoomEchoArtifacts } from './wonderDerivations';

const aiResult: AiGrowthResult = {
  responseKind: 'grown',
  agentDecision: {
    absorption: 'grown',
    roomIntent: {
      effect: 'stable_object',
      objectLabel: '软灯',
      atmosphere: '柔和',
      visibleChange: '房间里多了一盏不刺眼的灯。',
    },
    profileIntent: {
      trait: '温柔慢速表达',
      visibility: 'persona',
      record: '它学会了把靠近放慢。',
    },
    socialIntent: {
      readiness: 'none',
      publicTraits: [],
      needsConsent: false,
    },
    boundary: '不复述原文，只保留抽象气质。',
  },
  transformationTitle: '它长出了一盏软灯',
  visibleChange: '房间里多了一盏不刺眼的灯。',
  newTrait: '温柔慢速表达',
  type: 'style',
  visibility: 'persona',
  roomObject: '软灯',
  growthRecord: '它学会了把靠近放慢。',
  boundary: '不复述原文，只保留抽象气质。',
  nextAction: '生成诞生卡',
  shareText: '它带着柔和的光醒来。',
};

describe('mvpLogic', () => {
  it('根据消息和信号数量推导成长阶段', () => {
    expect(deriveStage(1, 1)).toBe('未成形');
    expect(deriveStage(3, 2)).toBe('依恋期');
    expect(deriveStage(6, 5)).toBe('探索期');
    expect(deriveStage(8, 8)).toBe('表达期');
  });

  it('首次唤醒会命名小孩并保持私密外化关闭', () => {
    const signal = createGrowthSignal('你叫小我，希望你温柔一点', 'm-test');
    const child = awakenChild(initialState.child, '你叫小我，希望你温柔一点', signal);

    expect(child.name).toBe('小我');
    expect(child.stage).toBe('依恋期');
    expect(child.boundaries.privateMemoryExternalization).toBe(false);
    expect(child.traits).toContain('只把私密变成气质');
  });

  it('持续交流只沉淀抽象气质，不改变隐私边界', () => {
    const signal = createGrowthSignal('我有点害怕关系太快靠近', 'm-test');
    const child = absorbSignal(initialState.child, signal, 5, 4);

    expect(child.traits).toContain('对脆弱很敏感');
    expect(child.boundaries.privateMemoryExternalization).toBe(false);
  });

  it('奇妙交互派生数据只使用抽象信号和公开同类信息', () => {
    const signals = initialState.growthSignals;
    const artifacts = deriveRoomArtifacts(signals);
    const nodes = deriveMemoryNodes(signals);
    const edges = deriveMemoryEdges(signals);
    const locations = deriveDreamLocations(initialState.socialChildren);

    expect(artifacts[0].description).toContain('不是你的原文');
    expect(nodes[0].label).toBe(signals[0].label);
    expect(edges.every((edge) => edge.from.startsWith('node-') && edge.to.startsWith('node-'))).toBe(true);
    expect(locations.some((location) => location.childIds.includes('rain'))).toBe(true);
  });

  it('Alpha 即时成效会生成可分享但不含原文的抽象结果', () => {
    const signal = createGrowthSignal('这是一个非常私密的原文片段，希望你温柔一点', 'm-test');
    const result = createAlphaResult({ child: initialState.child, signal, source: 'local' });

    expect(result.trait).toBe(signal.label);
    expect(result.privacyNote).toContain('不会复述');
    expect(result.birthCardText).not.toContain('非常私密的原文片段');
  });

  it('Alpha 物件会从气质标签稳定推导', () => {
    expect(inferObjectLabel('偏爱温柔慢速表达')).toContain('软灯');
    expect(inferObjectLabel('想替你看看世界')).toContain('小窗');
  });

  it('只有 grown 结果适合创建成长信号', () => {
    const signal = createSignalFromAi(aiResult, 'm-test', 18);

    expect(signal.label).toBe('温柔慢速表达');
    expect(signal.visibility).toBe('persona');
  });

  it('非 grown 结果会成为房间回声，不进入成长图谱', () => {
    const placedResult = { ...aiResult, responseKind: 'placed' as const, transformationTitle: '它把纸页放在窗边' };
    const echo = createRoomEchoFromAi(placedResult, 'm-test');
    const artifacts = deriveRoomEchoArtifacts([echo]);
    const child = updateChildByEcho(initialState.child, echo);

    expect(echo.kind).toBe('placed');
    expect(artifacts[0].temporary).toBe(true);
    expect(child.traits).not.toContain(placedResult.newTrait);
  });

  it('explore 结果只生成抽象同类事件，不带用户原文', () => {
    const exploreResult = {
      ...aiResult,
      responseKind: 'explore' as const,
      agentDecision: {
        ...aiResult.agentDecision,
        absorption: 'explore' as const,
        roomIntent: {
          effect: 'path' as const,
          objectLabel: '雾门',
          atmosphere: '远光',
          visibleChange: '门后出现了一点很远的光。',
        },
        profileIntent: undefined,
        socialIntent: {
          readiness: 'observe' as const,
          publicTraits: ['安静观察'],
          needsConsent: true,
          sceneSeed: '雾门边出现了一条很浅的路。',
        },
      },
      roomObject: '雾门',
      growthRecord: '它想带着公开气质去门外看看。',
    };
    const echo = createRoomEchoFromAi(exploreResult, 'm-test');
    const event = createExploreSocialEvent(exploreResult, echo.id);

    expect(event.sourceEchoId).toBe(echo.id);
    expect(event.summary).toContain('没有讲出你的原文');
    expect(event.summary).not.toContain('m-test');
  });
});
