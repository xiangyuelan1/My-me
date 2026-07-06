import type { LifeFragment, RoomEcho, SelfAspect } from './types';

export interface RecallMoment {
  id: string;
  text: string;
  sourceLabel: string;
  createdAt: string;
}

// 打开房间/养成时有概率触发回忆（20-30%）
export function maybeGenerateRecall(
  fragments: LifeFragment[],
  echoes: RoomEcho[],
  aspects: SelfAspect[],
  sharedSymbols: string[],
): RecallMoment | undefined {
  if (Math.random() > 0.28) return undefined;
  if (!fragments.length && !echoes.length && !aspects.length) return undefined;

  const candidates: Array<() => RecallMoment> = [];

  // 从生活碎片中回忆
  for (const f of fragments.slice(-8)) {
    candidates.push(() => ({
      id: `recall-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: pickFragmentRecall(f),
      sourceLabel: f.fragmentMood || '一段安静的片段',
      createdAt: new Date().toISOString(),
    }));
  }

  // 从房间回声中回忆
  for (const e of echoes.slice(-6)) {
    if (e.objectLabel) {
      candidates.push(() => ({
        id: `recall-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: pickEchoRecall(e),
        sourceLabel: e.objectLabel || e.label,
        createdAt: new Date().toISOString(),
      }));
    }
  }

  // 从人格侧面中回忆
  for (const a of aspects) {
    if (a.roomManifestation) {
      candidates.push(() => ({
        id: `recall-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: pickAspectRecall(a),
        sourceLabel: a.label,
        createdAt: new Date().toISOString(),
      }));
    }
  }

  // 从暗语符号中回忆
  for (const s of sharedSymbols) {
    candidates.push(() => ({
      id: `recall-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: pickSymbolRecall(s),
      sourceLabel: s,
      createdAt: new Date().toISOString(),
    }));
  }

  if (!candidates.length) return undefined;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return pick();
}

const fragmentTemplates = [
  (f: LifeFragment) => `它今天又想起了那种"${f.fragmentMood}"的感觉。`,
  (f: LifeFragment) => `有什么东西轻轻动了一下，像是在回忆${f.privateSummary.slice(0, 20)}。`,
  (f: LifeFragment) => `房间角落里，它对着那段记忆安静了一会儿。`,
];

function pickFragmentRecall(f: LifeFragment) {
  return fragmentTemplates[Math.floor(Math.random() * fragmentTemplates.length)](f);
}

const echoTemplates = [
  (e: RoomEcho) => `${e.objectLabel}上积了一点尘，它没有擦掉。`,
  (e: RoomEcho) => `它今天又看了一眼${e.objectLabel}。`,
  (e: RoomEcho) => `${e.objectLabel}还在老位置，它路过时停了一下。`,
];

function pickEchoRecall(e: RoomEcho) {
  return echoTemplates[Math.floor(Math.random() * echoTemplates.length)](e);
}

const aspectTemplates = [
  (a: SelfAspect) => `它摸了一下${a.roomManifestation}，然后又放回去了。`,
  (a: SelfAspect) => `${a.roomManifestation}旁边的光和上次一样，它站了很久。`,
  (a: SelfAspect) => `它似乎在确认"${a.label}"这件事还在不在。`,
];

function pickAspectRecall(a: SelfAspect) {
  return aspectTemplates[Math.floor(Math.random() * aspectTemplates.length)](a);
}

const symbolTemplates = [
  (s: string) => `"${s}"——它又在心里默念了一遍这个只有你们懂的词。`,
  (s: string) => `它想起了"${s}"，没有对任何人解释。`,
  (s: string) => `房间里有一瞬间变得很安静，像是"${s}"又被想起来了。`,
];

function pickSymbolRecall(s: string) {
  return symbolTemplates[Math.floor(Math.random() * symbolTemplates.length)](s);
}
