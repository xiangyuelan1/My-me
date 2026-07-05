import { Send, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { AlphaResultPanel } from '@/components/AlphaResultPanel';
import { BirthCardModal } from '@/components/BirthCardModal';
import { MemoryStarMap } from '@/components/MemoryStarMap';
import { useMvpStore } from '@/store';

export function ChatView() {
  const child = useMvpStore((state) => state.child);
  const messages = useMvpStore((state) => state.messages);
  const growthSignals = useMvpStore((state) => state.growthSignals);
  const latestAlphaResult = useMvpStore((state) => state.latestAlphaResult);
  const aiNotice = useMvpStore((state) => state.aiNotice);
  const isSendingMessage = useMvpStore((state) => state.isSendingMessage);
  const sendMessage = useMvpStore((state) => state.sendMessage);
  const setView = useMvpStore((state) => state.setView);
  const [text, setText] = useState('');
  const [birthOpen, setBirthOpen] = useState(false);
  const latestSignal = growthSignals.at(-1);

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
            <p className="section-kicker">对话</p>
            <h2 className="mt-2 text-4xl font-light tracking-[-0.06em]">和它说话，陪它长大</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#736653]">一句话之后，它会立刻获得气质、长出物件，并生成可分享的诞生卡。</p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <article className={`message-bubble ${message.sender === 'user' ? 'message-user' : 'message-child'}`}>
                  <p>{message.content}</p>
                  {message.sender === 'child' && message.meta?.source ? (
                    <span className="mt-2 block text-[10px] uppercase tracking-[0.18em] opacity-60">
                      {message.meta.source === 'ai' ? 'AI 生成' : '本地体验'}
                    </span>
                  ) : null}
                </article>
              </div>
            ))}
            {isSendingMessage ? (
              <div className="flex justify-start">
                <article className="message-bubble message-child animate-pulse">它正在把你的话变成气质……</article>
              </div>
            ) : null}
          </div>

          <div className="border-t border-white/60 p-4">
            <div className="flex gap-3 rounded-[26px] bg-white/60 p-2 shadow-inner">
              <input
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-[#9a8b77]"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && submit()}
                placeholder="告诉它一段感受、愿望，或你希望它如何替你看世界"
              />
              <button className="primary-button" disabled={isSendingMessage} onClick={submit} type="button">
                {isSendingMessage ? '生成中' : '发送'} <Send size={16} />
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
            <p className="mt-3 text-sm leading-6 text-[#665843]">小孩会内化你的表达方式，但不会把私密事实复述给同类或硬件。</p>
          </div>

          <div className="soft-card">
            <p className="section-kicker">成长记录</p>
            <p className="mt-2 text-sm leading-6 text-[#6a5b48]">每次交流都会留下一个抽象气质信号。</p>
            <div className="mt-4">
              <MemoryStarMap signals={growthSignals} compact />
            </div>
            {latestSignal ? (
              <div className="mt-4 rounded-3xl bg-white/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#40362b]">{latestSignal.label}</span>
                  <span className="rounded-full bg-[#e9d9bf] px-2 py-1 text-[11px] text-[#755f40]">{latestSignal.visibility}</span>
                </div>
                <p className="mt-3 text-xs leading-5 text-[#766750]">这是内化后的气质，不是你的原始表达。</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <BirthCardModal child={child} open={birthOpen} result={latestAlphaResult} onClose={() => setBirthOpen(false)} />
    </>
  );
}
