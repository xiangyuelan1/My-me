import { LockKeyhole, Sparkles } from 'lucide-react';
import { MemoryStarMap } from '@/components/MemoryStarMap';
import { useMvpStore } from '@/store';

export function ProfileView() {
  const child = useMvpStore((state) => state.child);
  const growthSignals = useMvpStore((state) => state.growthSignals);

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
