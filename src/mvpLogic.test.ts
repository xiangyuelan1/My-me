import { describe, expect, it } from 'vitest';
import { createAlphaResult, inferObjectLabel } from './alphaLogic';
import { absorbSignal, awakenChild, createGrowthSignal, deriveStage, initialState } from './mvpLogic';
import { deriveDreamLocations, deriveMemoryEdges, deriveMemoryNodes, deriveRoomArtifacts } from './wonderDerivations';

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
});
