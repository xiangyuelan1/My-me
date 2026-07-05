import { describe, expect, it } from 'vitest';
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
});
