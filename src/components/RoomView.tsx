import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlphaResultPanel } from '@/components/AlphaResultPanel';
import { BirthCardModal } from '@/components/BirthCardModal';
import { useMvpStore } from '@/store';
import { deriveRoomArtifacts, touchPhrase, type RoomArtifact } from '@/wonderDerivations';

export function RoomView() {
  const child = useMvpStore((state) => state.child);
  const growthSignals = useMvpStore((state) => state.growthSignals);
  const hasCompletedAwakening = useMvpStore((state) => state.hasCompletedAwakening);
  const latestAlphaResult = useMvpStore((state) => state.latestAlphaResult);
  const aiNotice = useMvpStore((state) => state.aiNotice);
  const isSendingMessage = useMvpStore((state) => state.isSendingMessage);
  const sendMessage = useMvpStore((state) => state.sendMessage);
  const setView = useMvpStore((state) => state.setView);
  const artifacts = useMemo(() => deriveRoomArtifacts(growthSignals), [growthSignals]);
  const [text, setText] = useState('');
  const [touchText, setTouchText] = useState('');
  const [birthOpen, setBirthOpen] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<RoomArtifact | null>(null);

  const submit = async () => {
    if (!text.trim() || isSendingMessage) return;
    const nextText = text;
    setText('');
    await sendMessage(nextText);
  };

  const touchOrb = () => {
    setTouchText(touchPhrase(child.stage));
    window.setTimeout(() => setTouchText(''), 2600);
  };

  return (
    <>
      <div className="grid h-full gap-5 pb-24 lg:grid-cols-[1fr_360px] lg:pb-0">
        <section className={`room-stage room-stage-${stageClass(child.stage)} min-h-[560px] overflow-hidden rounded-[42px] border border-white/60 bg-white/30 p-6 shadow-[0_30px_100px_rgba(83,65,44,0.16)] backdrop-blur-2xl`}>
          <div className="room-window" />
          <div className="room-particles" aria-hidden="true" />
          <RoomArtifactLayer artifacts={artifacts} onSelect={setSelectedArtifact} />
          <button className={`room-orb ${isSendingMessage ? 'room-orb-awakening' : ''}`} onClick={touchOrb} type="button" aria-label="轻触小小人形的小孩">
            <div className="room-orb-aura" />
            <div className="room-child-figure" aria-hidden="true">
              <span className="room-child-head" />
              <span className="room-child-body" />
              <span className="room-child-arm room-child-arm-left" />
              <span className="room-child-arm room-child-arm-right" />
              <span className="room-child-leg room-child-leg-left" />
              <span className="room-child-leg room-child-leg-right" />
            </div>
          </button>
          {touchText ? <div className="orb-whisper">{touchText}</div> : null}
          {selectedArtifact ? <ArtifactPopover artifact={selectedArtifact} onClose={() => setSelectedArtifact(null)} /> : null}

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-kicker">我的小我 · AI 内在小孩</p>
                <h2 className="mt-3 max-w-xl text-5xl font-light leading-[0.95] tracking-[-0.08em] text-[#2e281f] md:text-7xl">
                  养一个只属于你的 AI 小孩
                </h2>
                <p className="mt-5 max-w-xl text-base leading-7 text-[#5f523f] md:text-lg">
                  说一句话，它会立刻回应、长出气质，并生成你的“小我诞生卡”。
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['AI 可配置', '即时养成', '一键分享'].map((label) => (
                    <span key={label} className="rounded-full border border-white/70 bg-white/55 px-3 py-1.5 text-xs text-[#6d604e] shadow-sm">{label}</span>
                  ))}
                </div>
              </div>
              <span className="rounded-full border border-white/70 bg-white/60 px-4 py-2 text-sm text-[#6d604e] shadow-sm">{child.stage}</span>
            </div>

            <div className="max-w-2xl rounded-[28px] border border-white/70 bg-[#fffaf1]/78 p-5 shadow-[0_18px_58px_rgba(80,57,32,0.12)] backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between gap-3 text-[#7a6a55]">
                <span className="text-sm">{child.name}</span>
                <span className="rounded-full bg-[#efe4d2] px-3 py-1 text-xs text-[#705f49]">{child.stage}</span>
              </div>
              <p className="text-lg leading-8 text-[#41382d]">{child.mood}</p>
              {!hasCompletedAwakening ? (
                <div className="mt-5 flex flex-col gap-3 md:flex-row">
                  <input
                    className="soft-input flex-1"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && submit()}
                    placeholder="比如：你叫小我，希望你替我温柔地看世界"
                  />
                  <button className="primary-button" disabled={isSendingMessage} onClick={submit} type="button">
                    {isSendingMessage ? '唤醒中' : '唤醒它'} <ArrowRight size={17} />
                  </button>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button className="primary-button" onClick={() => setView('chat')} type="button">
                    继续对话 <ArrowRight size={17} />
                  </button>
                  <button className="secondary-button" onClick={() => setBirthOpen(true)} type="button">
                    生成诞生卡
                  </button>
                  <button className="secondary-button" onClick={() => setView('profile')} type="button">
                    查看成长
                  </button>
                </div>
              )}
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

          <div className="soft-card">
            <p className="section-kicker">首次体验</p>
            <h3 className="mt-2 text-2xl font-light">一句话就有变化</h3>
            <ol className="mt-5 space-y-3 text-sm leading-6 text-[#625541]">
              <li>1. 它会回应你</li>
              <li>2. 获得一个气质</li>
              <li>3. 房间长出一个物件</li>
              <li>4. 生成可分享诞生卡</li>
            </ol>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#e0d4c3]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#a9b9a8] via-[#e4bc78] to-[#ef9f86]" style={{ width: child.stage === '未成形' ? '24%' : child.stage === '依恋期' ? '48%' : child.stage === '探索期' ? '72%' : '94%' }} />
            </div>
          </div>

          <div className="soft-card border-[#d8c3a0] bg-[#fff6df]/60">
            <div className="flex items-center gap-2 text-[#806646]">
              <ShieldCheck size={18} />
              <p className="section-kicker">隐私</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#675743]">私密内容只影响它的气质，不会被带去社交、实体设备或分享卡。</p>
          </div>
        </aside>
      </div>

      <BirthCardModal child={child} open={birthOpen} result={latestAlphaResult} onClose={() => setBirthOpen(false)} />
    </>
  );
}

function RoomArtifactLayer({ artifacts, onSelect }: { artifacts: RoomArtifact[]; onSelect: (artifact: RoomArtifact) => void }) {
  return (
    <div className="room-artifact-layer" aria-label="房间气质物件">
      {artifacts.map((artifact) => (
        <button
          key={artifact.id}
          className={`room-artifact room-artifact-${artifact.kind}`}
          style={{ left: `${artifact.x}%`, top: `${artifact.y}%` }}
          onClick={() => onSelect(artifact)}
          type="button"
          aria-label={`查看物件：${artifact.label}`}
        >
          {artifactIcon(artifact.kind)}
        </button>
      ))}
    </div>
  );
}

function ArtifactPopover({ artifact, onClose }: { artifact: RoomArtifact; onClose: () => void }) {
  return (
    <div className="artifact-popover">
      <button className="artifact-close" onClick={onClose} type="button">×</button>
      <p className="section-kicker">内化后的形状</p>
      <h3>{artifactIcon(artifact.kind)} {artifact.label}</h3>
      <p>{artifact.description}</p>
    </div>
  );
}

function artifactIcon(kind: RoomArtifact['kind']) {
  const map: Record<RoomArtifact['kind'], string> = {
    lamp: '灯',
    door: '门',
    fabric: '帘',
    telescope: '窗',
    note: '页',
  };
  return map[kind];
}

function stageClass(stage: string) {
  if (stage === '未成形') return 'forming';
  if (stage === '依恋期') return 'attached';
  if (stage === '探索期') return 'exploring';
  return 'expressing';
}
