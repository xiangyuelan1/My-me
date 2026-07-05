import { Cable, Home, MessageCircle, Settings2, Sparkles, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import type { AppView } from '@/types';
import { useMvpStore } from '@/store';

const navItems: Array<{ view: AppView; label: string; icon: typeof Home }> = [
  { view: 'room', label: '房间', icon: Home },
  { view: 'chat', label: '对话', icon: MessageCircle },
  { view: 'profile', label: '档案', icon: Sparkles },
  { view: 'world', label: '同类', icon: UsersRound },
  { view: 'device', label: '实体', icon: Cable },
];

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const activeView = useMvpStore((state) => state.activeView);
  const setView = useMvpStore((state) => state.setView);
  const child = useMvpStore((state) => state.child);
  const resetExperience = useMvpStore((state) => state.resetExperience);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f3eee6] text-[#312a22]">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.9),transparent_32%),radial-gradient(circle_at_84%_22%,rgba(226,183,126,0.32),transparent_30%),linear-gradient(135deg,#f7f1e8_0%,#e8ddd0_52%,#d8e1dc_100%)]" />
      <div className="fixed inset-0 pointer-events-none opacity-[0.18] [background-image:linear-gradient(rgba(60,45,31,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(60,45,31,0.12)_1px,transparent_1px)] [background-size:42px_42px]" />

      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] gap-5 px-5 py-5 lg:px-8">
        <aside className="hidden w-[250px] shrink-0 flex-col justify-between rounded-[32px] border border-white/60 bg-white/40 p-5 shadow-[0_24px_80px_rgba(91,72,48,0.14)] backdrop-blur-2xl lg:flex">
          <div>
            <div className="mb-8">
              <p className="text-xs tracking-[0.42em] text-[#8d7d68]">MY LITTLE SELF</p>
              <h1 className="mt-3 text-3xl font-light tracking-[-0.06em]">我的小我</h1>
            </div>
            <nav className="space-y-2" aria-label="主导航">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.view;
                return (
                  <button
                    key={item.view}
                    className={`nav-button ${isActive ? 'nav-button-active' : ''}`}
                    onClick={() => setView(item.view)}
                    type="button"
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="mt-5 space-y-2">
              <button className="nav-button" onClick={() => setSettingsOpen(true)} type="button">
                <Settings2 size={18} />
                <span>AI 配置</span>
              </button>
              <a className="nav-button" href="https://wj.qq.com/" rel="noreferrer" target="_blank">
                <span className="text-lg leading-none">↗</span>
                <span>反馈内测</span>
              </a>
            </div>
          </div>

          <div className="rounded-[26px] bg-[#3a3026] p-4 text-[#f8efe1] shadow-inner">
            <p className="text-xs text-[#cabca6]">当前小孩</p>
            <p className="mt-2 text-2xl font-light">{child.name}</p>
            <p className="mt-3 text-sm leading-6 text-[#eadfce]">{child.mood}</p>
            <button className="mt-4 text-xs text-[#f5c980] underline underline-offset-4" onClick={resetExperience} type="button">
              重新相遇
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="mb-4 flex items-center justify-between rounded-[28px] border border-white/60 bg-white/40 px-5 py-3 shadow-[0_18px_70px_rgba(91,72,48,0.1)] backdrop-blur-2xl lg:hidden">
            <div>
              <p className="text-[10px] tracking-[0.34em] text-[#8d7d68]">MY LITTLE SELF</p>
              <h1 className="text-xl font-light">我的小我</h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="icon-button" onClick={() => setSettingsOpen(true)} type="button" aria-label="AI 配置">
                <Settings2 size={17} />
              </button>
              <span className="rounded-full bg-[#3a3026] px-3 py-1 text-xs text-[#f8efe1]">{child.stage}</span>
            </div>
          </header>

          <div className="min-h-0 flex-1">{children}</div>

          <nav className="fixed inset-x-4 bottom-4 z-20 grid grid-cols-5 rounded-[24px] border border-white/70 bg-white/70 p-2 shadow-[0_18px_50px_rgba(73,55,35,0.18)] backdrop-blur-2xl lg:hidden" aria-label="移动端主导航">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  className={`mobile-nav-button ${isActive ? 'mobile-nav-button-active' : ''}`}
                  onClick={() => setView(item.view)}
                  type="button"
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>
      <AiSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
