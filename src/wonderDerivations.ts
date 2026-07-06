import type { GrowthSignal, RoomEcho, SignalVisibility, SocialChild } from './types';

export interface RoomArtifact {
  id: string;
  signalId: string;
  kind: 'lamp' | 'door' | 'fabric' | 'telescope' | 'note';
  label: string;
  description: string;
  x: number;
  y: number;
  temporary?: boolean;
}

export interface MemoryNode {
  id: string;
  signalId: string;
  x: number;
  y: number;
  color: string;
  radius: number;
  visibility: SignalVisibility;
  label: string;
  type: GrowthSignal['type'];
  strength: number;
}

export interface MemoryEdge {
  id: string;
  from: string;
  to: string;
  strength: number;
  visibility: SignalVisibility;
}

export interface DreamLocation {
  id: string;
  name: string;
  description: string;
  childIds: string[];
  x: number;
  y: number;
}

const signalMeta: Record<GrowthSignal['type'], { color: string; kind: RoomArtifact['kind']; description: string; anchor: [number, number] }> = {
  emotion: { color: '#efb56f', kind: 'lamp', description: '这盏软灯代表被看见、被安抚的部分。', anchor: [24, 70] },
  relation: { color: '#91a895', kind: 'door', description: '这扇半掩的门代表关系边界和慢速靠近。', anchor: [76, 70] },
  style: { color: '#d8a9a0', kind: 'fabric', description: '这片织物代表它说话的节奏和表达风格。', anchor: [25, 26] },
  curiosity: { color: '#8fb6bd', kind: 'telescope', description: '这个望远镜代表它替你看向世界的愿望。', anchor: [76, 26] },
  value: { color: '#c8ad78', kind: 'note', description: '这张纸页代表它从你话里沉淀出的价值底色。', anchor: [50, 50] },
};

const echoMeta: Record<RoomEcho['kind'], { kind: RoomArtifact['kind']; description: string; anchor: [number, number] }> = {
  heard: { kind: 'lamp', description: '它只是轻轻亮了一下，还没有把这件事变成自己。', anchor: [38, 42] },
  placed: { kind: 'note', description: '这件事被暂时放在房间里，像一枚还没发芽的种子。', anchor: [56, 62] },
  explore: { kind: 'door', description: '门后出现了一点远光，它也许想带着抽象气质去外面看看。', anchor: [82, 48] },
};

export function deriveRoomArtifacts(signals: GrowthSignal[]): RoomArtifact[] {
  return signals.slice(-7).map((signal, index) => {
    const meta = signalMeta[signal.type];
    const offset = (index % 3) * 5;
    return {
      id: `artifact-${signal.id}`,
      signalId: signal.id,
      kind: meta.kind,
      label: signal.label,
      description: `${meta.description} 它不是你的原文，只是内化后的形状。`,
      x: Math.min(88, meta.anchor[0] + offset),
      y: Math.min(82, meta.anchor[1] + (index % 2) * 4),
    };
  });
}

export function deriveRoomEchoArtifacts(echoes: RoomEcho[]): RoomArtifact[] {
  return echoes.slice(-5).map((echo, index) => {
    const meta = echoMeta[echo.kind];
    return {
      id: `echo-${echo.id}`,
      signalId: echo.id,
      kind: meta.kind,
      label: echo.objectLabel || echo.label,
      description: `${echo.description} ${meta.description}`,
      x: Math.min(90, meta.anchor[0] + (index % 2) * 6),
      y: Math.min(84, meta.anchor[1] + (index % 3) * 5),
      temporary: true,
    };
  });
}

export function deriveMemoryNodes(signals: GrowthSignal[]): MemoryNode[] {
  return signals.map((signal, index) => {
    const meta = signalMeta[signal.type];
    const ring = Math.floor(index / 5) * 7;
    const drift = (index % 5) * 4 - 8;
    return {
      id: `node-${signal.id}`,
      signalId: signal.id,
      x: clamp(meta.anchor[0] + drift, 10, 90),
      y: clamp(meta.anchor[1] + ring - drift / 2, 12, 88),
      color: meta.color,
      radius: clamp(7 + signal.strength / 12, 9, 16),
      visibility: signal.visibility,
      label: signal.label,
      type: signal.type,
      strength: signal.strength,
    };
  });
}

export function deriveMemoryEdges(signals: GrowthSignal[]): MemoryEdge[] {
  const edges: MemoryEdge[] = [];

  for (let index = 1; index < signals.length; index += 1) {
    edges.push({
      id: `edge-recent-${signals[index - 1].id}-${signals[index].id}`,
      from: `node-${signals[index - 1].id}`,
      to: `node-${signals[index].id}`,
      strength: 42 + Math.min(signals[index].strength, signals[index - 1].strength) / 2,
      visibility: signals[index].visibility,
    });
  }

  signals.forEach((signal, index) => {
    const previousSameType = signals.slice(0, index).reverse().find((item) => item.type === signal.type);
    if (previousSameType) {
      edges.push({
        id: `edge-type-${previousSameType.id}-${signal.id}`,
        from: `node-${previousSameType.id}`,
        to: `node-${signal.id}`,
        strength: 58,
        visibility: signal.visibility,
      });
    }
  });

  return edges;
}

export function deriveDreamLocations(children: SocialChild[]): DreamLocation[] {
  return [
    {
      id: 'window',
      name: '窗边',
      description: '慢热的小孩会先在这里观察光线。',
      x: 24,
      y: 30,
      childIds: children.filter((child) => child.publicTraits.some((trait) => ['慢热', '喜欢窗边'].includes(trait))).map((child) => child.id),
    },
    {
      id: 'mailbox',
      name: '信箱',
      description: '适合轻轻留下话，不急着靠近。',
      x: 70,
      y: 26,
      childIds: children.filter((child) => child.relationshipStage === '陌生期').map((child) => child.id),
    },
    {
      id: 'old-lamp',
      name: '旧灯下',
      description: '搭档会在这里共同修复一件小东西。',
      x: 60,
      y: 68,
      childIds: children.filter((child) => child.relationshipStage === '搭档期').map((child) => child.id),
    },
    {
      id: 'fog-door',
      name: '雾门口',
      description: '所有关系先在这里确认边界。',
      x: 30,
      y: 72,
      childIds: children.filter((child) => child.relationshipStage === '朋友期').map((child) => child.id),
    },
  ];
}

export function touchPhrase(stage: string) {
  if (stage === '未成形') return '我还在等你给我一个轮廓。';
  if (stage === '依恋期') return '我把有些话先放在房间里。';
  if (stage === '探索期') return '我想看看窗外，但会先问你。';
  return '我开始能说出更像自己的话了。';
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
