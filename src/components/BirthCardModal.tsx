import { Copy, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AlphaAwakeningResult, ChildProfile } from '@/types';

interface BirthCardModalProps {
  open: boolean;
  child: ChildProfile;
  result?: AlphaAwakeningResult;
  onClose: () => void;
}

export function BirthCardModal({ open, child, result, onClose }: BirthCardModalProps) {
  const [copied, setCopied] = useState(false);
  const shareText = useMemo(() => buildShareText(child, result), [child, result]);

  if (!open) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="我的小我诞生卡">
      <section className="birth-modal">
        <button className="icon-button birth-close" onClick={onClose} type="button" aria-label="关闭诞生卡">
          <X size={18} />
        </button>

        <div className="birth-card-share">
          <p className="section-kicker">我的小我诞生卡</p>
          <div className="birth-figure-mini" aria-hidden="true">
            <span />
          </div>
          <h2>{child.name === '还没有名字' ? '小我' : child.name}</h2>
          <p className="birth-card-line">{result?.birthCardText ?? '我刚刚养出了一个小小的我。它会带着我的气质，温柔地看世界。'}</p>
          <div className="birth-traits">
            {child.traits.slice(-3).map((trait) => (
              <span key={trait}>{trait}</span>
            ))}
          </div>
          <p className="birth-privacy">私密内容不会出现在分享卡里，只留下抽象气质。</p>
        </div>

        <div className="mt-5 rounded-3xl bg-white/60 p-4">
          <p className="text-xs leading-6 text-[#6d5c46] whitespace-pre-line">{shareText}</p>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button className="secondary-button" onClick={onClose} type="button">稍后再说</button>
          <button className="primary-button" onClick={copy} type="button">
            {copied ? '已复制' : '复制分享文案'} <Copy size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}

function buildShareText(child: ChildProfile, result?: AlphaAwakeningResult) {
  const name = child.name === '还没有名字' ? '小我' : child.name;
  const traits = child.traits.slice(-3).join('、');
  return [
    `我刚刚养出了一个小小的我：${name}。`,
    result?.birthCardText ?? '它会带着我的气质，温柔地看世界。',
    traits ? `它现在的气质：${traits}` : '',
    '私密内容不会被带去社交或设备。',
  ].filter(Boolean).join('\n');
}
