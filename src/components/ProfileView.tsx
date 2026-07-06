import { LockKeyhole, Sparkles } from 'lucide-react';
import { MemoryStarMap } from '@/components/MemoryStarMap';
import { useMvpStore } from '@/store';
import type { AspectStage } from '@/types';

export function ProfileView() {
  const child = useMvpStore((state) => state.child);
  const growthSignals = useMvpStore((state) => state.growthSignals);
  const lifeFragments = useMvpStore((state) => state.lifeFragments);
  const selfAspects = useMvpStore((state) => state.selfAspects);
  const sharedSymbols = useMvpStore((state) => state.sharedSymbols);

  return (
    <div className="grid gap-5 pb-24 lg:grid-cols-[1.1fr_0.9fr] lg:pb-0">
      <section className="soft-panel p-6">
        <p className="section-kicker">小孩档案</p>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-7xl font-light tracking-[-0.1em] text-[#2f281f]">{child.name}</h2>
            <p className="mt-4 max-w-xl text-lg leading-8 text-[#675b49]">{child.speakingStyle}</p>
          </div>
          <span className="w-fit rounded-full bg-[#3a3026] px-5 py-2 text-sm text-[#f8efe1]">{child.stage}</span>
        </div>

        <div className="mt-8 rounded-[34px] border border-white/60 bg-[#fffaf1]/48 p-4">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="section-kicker">成长图谱</p>
              <p className="mt-2 text-sm leading-6 text-[#6a5c49]">展示它逐渐形成的气质，不展示你的原文。</p>
            </div>
            <span className="rounded-full bg-[#efe4d2] px-3 py-1 text-xs text-[#76624a]">{growthSignals.length} 颗星</span>
          </div>
          <MemoryStarMap signals={growthSignals} />
        </div>

        <div className="mt-6 rounded-[34px] border border-white/60 bg-white/45 p-5">
          <p className="section-kicker">它替你保留的侧面</p>
          <p className="mt-2 text-sm leading-6 text-[#6a5c49]">这些来自生活碎片，但不会把原文带出去。</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {selfAspects.length ? (
              selfAspects.map((aspect) => (
                <article key={aspect.id} className="rounded-3xl bg-[#fffaf1]/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-normal text-[#3f352a]">{aspect.label}</h3>
                    <span className="rounded-full bg-[#efe4d2] px-2 py-1 text-[11px] text-[#755f40]">{aspectStageLabel(aspect.stage)}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#665743]">{aspect.privateMeaning}</p>
                  <p className="mt-3 text-xs leading-5 text-[#8a7860]">可外化为：{aspect.publicExpression}</p>
                </article>
              ))
            ) : (
              <p className="rounded-3xl bg-[#fffaf1]/70 p-4 text-sm text-[#81715a] md:col-span-2">还没有足够稳定的人格侧面。生活碎片会先在房间里酝酿。</p>
            )}
          </div>
        </div>

        {sharedSymbols.length ? (
          <div className="mt-6 rounded-[34px] border border-white/60 bg-white/45 p-5">
            <p className="section-kicker">你们之间的暗语</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {sharedSymbols.map((symbol) => (
                <span key={symbol} className="rounded-full bg-[#efe4d2] px-3 py-1.5 text-sm text-[#5b4d3d]">{symbol}</span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InfoGroup title="气质标签" items={child.traits} />
          <InfoGroup title="偏好" items={child.preferences} />
          <InfoGroup title="内化底色" items={child.memoryTone} />
          <InfoGroup title="社交愿望" items={child.socialIntentions} />
        </div>
      </section>

      <aside className="space-y-5">
        <div className="soft-card bg-[#312a22] text-[#f8efe1]">
          <div className="flex items-center gap-2 text-[#f3d39b]">
            <LockKeyhole size={18} />
            <p className="section-kicker text-[#f3d39b]">隐私边界</p>
          </div>
          <div className="mt-5 space-y-3 text-sm leading-6 text-[#eadfce]">
            <p>私密内容外化：{child.boundaries.privateMemoryExternalization ? '允许' : '禁止'}</p>
            <p>社交开放程度：{child.boundaries.socialOpenLevel}</p>
            <p>亲密关系：{child.boundaries.allowIntimacy ? '允许' : '暂不允许'}</p>
            <p>硬件同步范围：{child.boundaries.hardwareSyncScope}</p>
          </div>
        </div>

        <div className="soft-card">
          <p className="section-kicker">放进来的碎片</p>
          <p className="mt-2 text-sm leading-6 text-[#6a5b48]">这里保存的是你的私密原文入口。小我对外只携带抽象侧面。</p>
          <div className="mt-4 space-y-3">
            {lifeFragments.slice(-5).map((fragment) => (
              <details key={fragment.id} className="rounded-2xl bg-white/60 px-4 py-3 text-sm">
                <summary className="cursor-pointer text-[#40362b]">{fragment.fragmentMood}</summary>
                <p className="mt-3 text-xs leading-5 text-[#766750]">{fragment.privateSummary}</p>
                <p className="mt-3 rounded-2xl bg-[#fffaf1]/80 p-3 text-xs leading-5 text-[#5f513f]">{fragment.rawContent}</p>
              </details>
            ))}
            {!lifeFragments.length ? <p className="rounded-2xl bg-white/40 p-3 text-xs leading-5 text-[#81715a]">还没有生活碎片被保存。</p> : null}
          </div>
        </div>

        <div className="soft-card">
          <div className="flex items-center gap-2">
            <Sparkles size={18} />
            <p className="section-kicker">成长信号</p>
          </div>
          <div className="mt-4 space-y-3">
            {growthSignals.map((signal) => (
              <div key={signal.id} className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3 text-sm">
                <span>{signal.label}</span>
                <span className="text-[#8b775d]">{signal.visibility}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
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

function InfoGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[30px] border border-white/60 bg-white/45 p-5">
      <p className="section-kicker">{title}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="rounded-full bg-[#efe4d2] px-3 py-1.5 text-sm text-[#5b4d3d]">{item}</span>
        ))}
      </div>
    </div>
  );
}
