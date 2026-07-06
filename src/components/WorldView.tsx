import { LockKeyhole, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMvpStore } from '@/store';
import type { SocialChild, SocialEvent } from '@/types';
import { deriveDreamLocations } from '@/wonderDerivations';

export function WorldView() {
  const child = useMvpStore((state) => state.child);
  const socialChildren = useMvpStore((state) => state.socialChildren);
  const socialEvents = useMvpStore((state) => state.socialEvents);
  const roomEchoes = useMvpStore((state) => state.roomEchoes);
  const giveSocialFeedback = useMvpStore((state) => state.giveSocialFeedback);
  const locations = useMemo(() => deriveDreamLocations(socialChildren), [socialChildren]);
  const exploreEchoes = useMemo(() => roomEchoes.filter((echo) => echo.kind === 'explore').slice(-3), [roomEchoes]);
  const [selectedChild, setSelectedChild] = useState<SocialChild | null>(socialChildren[0] ?? null);

  return (
    <div className="grid gap-5 pb-24 lg:grid-cols-[1fr_420px] lg:pb-0">
      <section className="soft-panel overflow-hidden p-6">
        <p className="section-kicker">同类世界</p>
        <h2 className="mt-2 max-w-2xl text-5xl font-light leading-none tracking-[-0.08em]">观察它和其他小孩的互动</h2>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-[#6d604e]">这里只展示公开气质和互动故事，不暴露用户私密内容。</p>
        {exploreEchoes.length ? (
          <div className="mt-5 rounded-[28px] border border-white/60 bg-white/40 p-4 text-sm leading-6 text-[#5f523f]">
            <p className="section-kicker">新出现的路</p>
            <p className="mt-2">{exploreEchoes.at(-1)?.description}</p>
          </div>
        ) : null}

        <div className="dream-map mt-8">
          {locations.map((location) => (
            <section key={location.id} className="dream-location" style={{ left: `${location.x}%`, top: `${location.y}%` }}>
              <div className="dream-location-ring" />
              <h3>{location.name}</h3>
              <p>{location.description}</p>
              <div className="dream-child-row">
                {location.childIds.map((childId) => {
                  const target = socialChildren.find((item) => item.id === childId);
                  if (!target) return null;
                  return (
                    <button key={target.id} className="dream-child-dot" onClick={() => setSelectedChild(target)} type="button">
                      {target.name.slice(0, 1)}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>

      <aside className="space-y-5">
        <div className="soft-card border-[#d8c3a0] bg-[#fff6df]/60">
          <div className="flex items-center gap-2 text-[#806646]">
            <ShieldCheck size={18} />
            <p className="section-kicker">当前边界</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#665843]">{child.name} 的社交开放程度是“{child.boundaries.socialOpenLevel}”。它不会向同类讲述你的私密事实。</p>
        </div>

        {selectedChild ? <DreamChildCard child={selectedChild} /> : null}

        <div className="soft-card">
          <div className="flex items-center gap-2">
            <MessageSquareText size={18} />
            <p className="section-kicker">互动故事</p>
          </div>
          <div className="mt-4 space-y-4">
            {socialEvents.map((event) => (
              <TheaterEventCard key={event.id} event={event} onFeedback={(feedback) => giveSocialFeedback(event.id, feedback)} />
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

function DreamChildCard({ child }: { child: SocialChild }) {
  return (
    <article className="soft-card bg-[#312a22] text-[#f8efe1]">
      <p className="section-kicker text-[#f3d39b]">遇见</p>
      <h3 className="mt-2 text-3xl font-light">{child.name}</h3>
      <p className="mt-2 text-sm text-[#cdbfa9]">{child.relationshipStage}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {child.publicTraits.map((trait) => (
          <span key={trait} className="rounded-full bg-white/10 px-3 py-1 text-xs text-[#f1dfc3]">{trait}</span>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-[#eadfce]">{child.lastInteractionSummary}</p>
    </article>
  );
}

function TheaterEventCard({ event, onFeedback }: { event: SocialEvent; onFeedback: (feedback: NonNullable<SocialEvent['feedback']>) => void }) {
  return (
    <article className="theater-card">
      <div className="flex items-center gap-2 text-[#806646]">
        {event.eventType === 'boundary_check' ? <LockKeyhole size={16} /> : <span className="theater-dot" />}
        <p className="section-kicker">互动记录</p>
      </div>
      <p className="mt-3 text-sm leading-6 text-[#463b30]">{event.summary}</p>
      <p className="mt-3 rounded-2xl bg-[#efe4d2] p-3 text-xs leading-5 text-[#6a5842]">{event.impact}</p>
      {event.feedback ? (
        <p className="mt-3 text-xs text-[#8b775d]">已记录反馈：{feedbackText(event.feedback)}</p>
      ) : event.requiresCreatorFeedback ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="feedback-button" onClick={() => onFeedback('like')} type="button">让这段成为它的经验</button>
          <button className="feedback-button" onClick={() => onFeedback('adjust')} type="button">下次靠近得更慢</button>
          <button className="feedback-button" onClick={() => onFeedback('tighten')} type="button">先把门关小一点</button>
        </div>
      ) : null}
    </article>
  );
}

function feedbackText(feedback: NonNullable<SocialEvent['feedback']>) {
  return feedback === 'like' ? '让这段成为它的经验' : feedback === 'adjust' ? '下次靠近得更慢' : '先把门关小一点';
}
