import { Send, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlphaResultPanel } from '@/components/AlphaResultPanel';
import { BirthCardModal } from '@/components/BirthCardModal';
import { MemoryStarMap } from '@/components/MemoryStarMap';
import { maybeGenerateRecall } from '@/recallBehavior';
import { useMvpStore } from '@/store';
import type { AspectStage } from '@/types';

export function ChatView() {
  const child = useMvpStore((state) => state.child);
  const roomEchoes = useMvpStore((state) => state.roomEchoes);
  const lifeFragments = useMvpStore((state) => state.lifeFragments);
  const selfAspects = useMvpStore((state) => state.selfAspects);
  const growthSignals = useMvpStore((state) => state.growthSignals);
  const latestAlphaResult = useMvpStore((state) => state.latestAlphaResult);
  const aiNotice = useMvpStore((state) => state.aiNotice);
  const isSendingMessage = useMvpStore((state) => state.isSendingMessage);
  const sendMessage = useMvpStore((state) => state.sendMessage);
  const setView = useMvpStore((state) => state.setView);
  const [text, setText] = useState('');
  const [birthOpen, setBirthOpen] = useState(false);
  // 打开养成页时有概率触发一次回忆
  const recall = useMemo(() => maybeGenerateRecall(
    useMvpStore.getState().lifeFragments,
    useMvpStore.getState().roomEchoes,
    useMvpStore.getState().selfAspects,
    useMvpStore.getState().sharedSymbols,
  ), []);
  const latestSignal = growthSignals.at(-1);
  const brewingEchoes = useMemo(() => roomEchoes.filter((echo) => echo.kind === 'placed').slice(-3), [roomEchoes]);
  const exploreEchoes = useMemo(() => roomEchoes.filter((echo) => echo.kind === 'explore').slice(-3), [roomEchoes]);
  const recentFragments = useMemo(() => lifeFragments.slice(-3), [lifeFragments]);
  const recentAspects = useMemo(() => selfAspects.slice(-3), [selfAspects]);
  const latestEcho = roomEchoes.at(-1);

  const submit = async () => {
    if (!text.trim() || isSendingMessage) return;
    const nextText = text;
    setText('');
    await sendMessage(nextText);
  };

  return (
    <>
      <div className="grid h-full gap-5 pb-24 lg:grid-cols-[1fr_360px] lg:pb-0">
        <section className="soft-panel flex min-h-[680px] flex-col overflow-hidden">
          <div className="border-b border-white/60 p-6">
            <p className="section-kicker">养成台</p>
            <h2 className="mt-2 text-4xl font-light tracking-[-0.06em]">小我的近日状态</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#736653]">你给它材料，它会用房间、酝酿、沉淀和偶尔出现的路来回应。</p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            {recall ? (
              <div className="rounded-[28px] bg-white/40 p-4 text-sm leading-6 text-[#6b5b45] italic">
                {recall.text}
              </div>
            ) : null}
            <div className="rounded-[32px] border border-[#dfcfb8] bg-[#fffaf1]/80 p-5 shadow-[0_16px_48px_rgba(90,65,39,0.1)]">
              <p className="section-kicker">近日状态</p>
              <h3 className="mt-2 text-3xl font-light tracking-[-0.05em]">{child.name}</h3>
              <p className="mt-3 text-sm leading-7 text-[#5f513f]">{latestEcho?.description || child.mood}</p>
              {latestAlphaResult ? (
                <div className="mt-4 rounded-3xl bg-white/60 p-4">
                  <p className="text-xs text-[#8d7d68]">最近真正长成的部分</p>
                  <p className="mt-2 text-lg text-[#3f352a]">{latestAlphaResult.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[#665743]">{latestAlphaResult.visibleChange}</p>
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <NurtureSection title="正在酝酿" empty="房间里暂时没有新的临时物件。" items={brewingEchoes.map((echo) => ({ id: echo.id, title: echo.objectLabel || echo.label, body: echo.description }))} />
              <NurtureSection title="最近长成" empty="真正沉淀的变化会慢慢出现。" items={growthSignals.slice(-3).map((signal) => ({ id: signal.id, title: signal.label, body: '它不是你的原文，只是被内化后的气质。' }))} />
              <NurtureSection title="可以去看看" empty="还没有新的门或路。" items={exploreEchoes.map((echo) => ({ id: echo.id, title: echo.objectLabel || echo.label, body: echo.description }))} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <NurtureSection title="它见过的片段" empty="你放进来的生活碎片会安静收在这里。" items={recentFragments.map((fragment) => ({ id: fragment.id, title: fragment.fragmentMood, body: fragment.privateSummary }))} />
              <NurtureSection title="最近浮现的你" empty="人格侧面会从多次生活里慢慢浮现。" items={recentAspects.map((aspect) => ({ id: aspect.id, title: `${aspect.label}・${aspectStageLabel(aspect.stage)}`, body: aspect.privateMeaning }))} />
            </div>

            {isSendingMessage ? (
              <div className="rounded-[28px] bg-white/60 p-4 text-sm text-[#6b5b45] animate-pulse">房间正在听，先不要急着解释它。</div>
            ) : null}
          </div>

          <div className="border-t border-white/60 p-4">
            <div className="flex gap-3 rounded-[26px] bg-white/60 p-2 shadow-inner">
              <input
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-[#9a8b77]"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && submit()}
                placeholder="放进一段生活、气质、边界、偏好或愿望"
              />
              <button className="primary-button" disabled={isSendingMessage} onClick={submit} type="button">
                {isSendingMessage ? '吸收中' : '放进房间'} <Send size={16} />
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <AlphaResultPanel
            aiNotice={aiNotice}
            result={latestAlphaResult}
            onOpenBirthCard={() => setBirthOpen(true)}
            onViewGrowth={() => setView('profile')}
          />

          <div className="soft-card border-[#d8c3a0] bg-[#fff6df]/60">
            <div className="flex items-center gap-2 text-[#806646]">
              <ShieldCheck size={18} />
              <p className="section-kicker">记忆边界</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#665843]">房间可以接住很多材料，但档案只收真正沉淀后的抽象气质；分享卡不展示原文。</p>
          </div>

          <div className="soft-card">
            <p className="section-kicker">档案星图</p>
            <p className="mt-2 text-sm leading-6 text-[#6a5b48]">只有真正长进小我身体里的东西，才会在这里变成星。</p>
            <div className="mt-4">
              <MemoryStarMap signals={growthSignals} compact />
            </div>
            {latestSignal ? (
              <div className="mt-4 rounded-3xl bg-white/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#40362b]">{latestSignal.label}</span>
                  <span className="rounded-full bg-[#e9d9bf] px-2 py-1 text-[11px] text-[#755f40]">已沉淀</span>
                </div>
                <p className="mt-3 text-xs leading-5 text-[#766750]">这是 AI 内化后的气质，不是你的原始表达。</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <BirthCardModal child={child} open={birthOpen} result={latestAlphaResult} onClose={() => setBirthOpen(false)} />
    </>
  );
}

function NurtureSection({ title, empty, items }: { title: string; empty: string; items: Array<{ id: string; title: string; body: string }> }) {
  return (
    <div className="soft-card bg-white/35">
      <p className="section-kicker">{title}</p>
      <div className="mt-4 space-y-3">
        {items.length ? (
          items.map((item) => (
            <article key={item.id} className="rounded-2xl bg-white/55 p-3 text-sm leading-6 text-[#5f513f]">
              <h4 className="text-base font-normal text-[#3f352a]">{item.title}</h4>
              <p className="mt-2 text-xs leading-5 text-[#766750]">{item.body}</p>
            </article>
          ))
        ) : (
          <p className="rounded-2xl bg-white/40 p-3 text-xs leading-5 text-[#81715a]">{empty}</p>
        )}
      </div>
    </div>
  );
}

/** 将 AspectStage 转为面向用户的中文描述 */
const aspectStageLabelMap: Record<AspectStage, string> = {
  seed: '刚浮现',
  brewing: '正在酝酿',
  formed: '已经成形',
  representing: '它可以带着这一面去看世界',
};

function aspectStageLabel(stage: AspectStage): string {
  return aspectStageLabelMap[stage];
}
