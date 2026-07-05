import { Cable, Hand, Lightbulb, RadioTower, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMvpStore } from '@/store';

export function DeviceView() {
  const hardware = useMvpStore((state) => state.hardware);
  const child = useMvpStore((state) => state.child);
  const [pressProgress, setPressProgress] = useState(0);
  const [touchMessage, setTouchMessage] = useState('');
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'complete'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => stopPress(), []);

  const startPress = () => {
    stopPress();
    setTouchMessage('');
    let progress = 0;
    timerRef.current = window.setInterval(() => {
      progress += 8;
      setPressProgress(Math.min(100, progress));
      if (progress >= 100) {
        stopPress();
        setTouchMessage('我感觉到你在确认我。这个触摸不会上传，只会变成一次陪伴事件。');
      }
    }, 70);
  };

  const stopPress = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setPressProgress((value) => (value >= 100 ? 100 : 0));
  };

  const syncPublicTone = () => {
    setSyncState('syncing');
    window.setTimeout(() => setSyncState('complete'), 1200);
  };

  return (
    <div className="grid gap-5 pb-24 lg:grid-cols-[1fr_390px] lg:pb-0">
      <section className="soft-panel overflow-hidden p-6">
        <p className="section-kicker">实体连接</p>
        <h2 className="mt-2 max-w-3xl text-6xl font-light leading-none tracking-[-0.09em]">未来，它可以进入一个实体设备</h2>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-[#6d604e]">当前是接口预览：只同步公开气质和设备事件，不同步私密对话。</p>

        <div className={`device-shell mt-10 device-shell-${syncState}`}>
          <div className="device-light" />
          {syncState === 'syncing' ? <div className="sync-stream" /> : null}
          <button
            className="device-body device-body-touchable"
            onMouseDown={startPress}
            onMouseUp={stopPress}
            onMouseLeave={stopPress}
            onTouchStart={startPress}
            onTouchEnd={stopPress}
            type="button"
          >
            <div className="device-progress" style={{ ['--press-progress' as string]: `${pressProgress}%` }} />
            <div className="device-dot" />
            <p>{hardware.deviceName}</p>
            <span>{hardware.connectionState === 'available_future' ? '长按确认存在' : '未连接'}</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="primary-button" onClick={syncPublicTone} type="button">预览同步</button>
          <span className="rounded-full bg-white/60 px-4 py-3 text-sm text-[#6a5b48]">不同步私密对话原文</span>
        </div>

        {syncState === 'complete' ? (
          <div className="mt-4 rounded-[28px] border border-[#e2c99d] bg-[#fff6df]/70 p-4 text-sm leading-6 text-[#665843]">
            {child.name} 把今天的公开气质放进了这盏灯里：公开气质、当前情绪色彩、成长阶段。私密原文仍留在房间里。
          </div>
        ) : null}
        {touchMessage ? <div className="mt-4 rounded-[28px] bg-[#312a22] p-4 text-sm leading-6 text-[#f8efe1]">{touchMessage}</div> : null}
      </section>

      <aside className="space-y-5">
        <div className="soft-card bg-[#312a22] text-[#f8efe1]">
          <div className="flex items-center gap-2 text-[#f3d39b]">
            <Cable size={18} />
            <p className="section-kicker text-[#f3d39b]">接口状态</p>
          </div>
          <p className="mt-4 text-2xl font-light">{hardware.connectionState === 'available_future' ? '仅设计接口' : '未连接'}</p>
          <p className="mt-3 text-sm leading-6 text-[#eadfce]">硬件不会绕过小孩的隐私边界，也不会同步私密聊天原文。</p>
        </div>

        <div className="soft-card">
          <div className="flex items-center gap-2">
            <Lightbulb size={18} />
            <p className="section-kicker">支持信号</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {hardware.supportedSignals.map((signal) => (
              <span key={signal} className="rounded-2xl bg-white/60 p-3 text-sm text-[#5b4d3e]">{signal}</span>
            ))}
          </div>
        </div>

        <div className="soft-card">
          <div className="flex items-center gap-2">
            <Hand size={18} />
            <p className="section-kicker">设备事件</p>
          </div>
          <div className="mt-4 space-y-3 text-sm text-[#5b4d3e]">
            {['触摸确认：只形成一次陪伴事件', '靠近：可影响当前情绪色彩', '离开：不触发惩罚或掉数值', '夜间陪伴：需要用户授权'].map((item) => (
              <p key={item} className="rounded-2xl bg-white/60 p-3">{item}</p>
            ))}
          </div>
        </div>

        <div className="soft-card">
          <div className="flex items-center gap-2">
            <RadioTower size={18} />
            <p className="section-kicker">同步预览</p>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-[#5b4d3e]">
            {hardware.syncPreview.map((item) => (
              <li key={item} className="rounded-2xl bg-white/60 p-3">{item}</li>
            ))}
          </ul>
        </div>

        <div className="soft-card border-[#d8c3a0] bg-[#fff6df]/60">
          <div className="flex items-center gap-2 text-[#806646]">
            <ShieldCheck size={18} />
            <p className="section-kicker">同步边界</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#665843]">默认只同步公开气质和设备事件，不同步私密消息原文。</p>
        </div>
      </aside>
    </div>
  );
}
