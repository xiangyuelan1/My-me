import { useMemo, useState } from 'react';
import type { GrowthSignal } from '@/types';
import { deriveMemoryEdges, deriveMemoryNodes, type MemoryNode } from '@/wonderDerivations';

interface MemoryStarMapProps {
  signals: GrowthSignal[];
  compact?: boolean;
}

export function MemoryStarMap({ signals, compact = false }: MemoryStarMapProps) {
  const nodes = useMemo(() => deriveMemoryNodes(signals), [signals]);
  const edges = useMemo(() => deriveMemoryEdges(signals), [signals]);
  const [selectedNode, setSelectedNode] = useState<MemoryNode | null>(nodes.at(-1) ?? null);

  const selected = selectedNode && nodes.some((node) => node.id === selectedNode.id) ? selectedNode : nodes.at(-1);

  return (
    <div className={`memory-map ${compact ? 'memory-map-compact' : ''}`}>
      <div className="memory-map-sky">
        <svg className="memory-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {edges.map((edge) => {
            const from = nodes.find((node) => node.id === edge.from);
            const to = nodes.find((node) => node.id === edge.to);
            if (!from || !to) return null;
            return (
              <line
                key={edge.id}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={edge.visibility === 'private' ? 'rgba(80,67,53,0.18)' : 'rgba(238,194,123,0.48)'}
                strokeWidth={Math.max(0.35, edge.strength / 120)}
              />
            );
          })}
        </svg>

        {nodes.map((node) => (
          <button
            key={node.id}
            className={`memory-node memory-node-${node.visibility} ${selected?.id === node.id ? 'memory-node-active' : ''}`}
            style={{ left: `${node.x}%`, top: `${node.y}%`, width: node.radius * 2.5, height: node.radius * 2.5, background: node.color }}
            onClick={() => setSelectedNode(node)}
            type="button"
            aria-label={`查看记忆星点：${node.label}`}
          />
        ))}
      </div>

      {!compact && selected ? (
        <aside className="memory-detail">
          <p className="section-kicker">星点详情</p>
          <h3>{selected.label}</h3>
          <dl>
            <div><dt>类型</dt><dd>{typeText(selected.type)}</dd></div>
            <div><dt>可见性</dt><dd>{visibilityText(selected.visibility)}</dd></div>
            <div><dt>强度</dt><dd>{selected.strength}</dd></div>
          </dl>
          <p>这里展示的是它形成的气质，不展示你的原始内容。</p>
        </aside>
      ) : null}
    </div>
  );
}

function typeText(type: GrowthSignal['type']) {
  const map: Record<GrowthSignal['type'], string> = {
    emotion: '情绪星',
    value: '价值星',
    style: '风格星',
    relation: '关系星',
    curiosity: '好奇星',
  };
  return map[type];
}

function visibilityText(visibility: GrowthSignal['visibility']) {
  const map: Record<GrowthSignal['visibility'], string> = {
    private: '私密层：只影响内部气质',
    persona: '人格层：影响表达但不复述事实',
    public: '公开层：可用于同类世界',
  };
  return map[visibility];
}
