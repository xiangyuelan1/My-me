import { ArrowRight, Copy, Sparkles } from 'lucide-react';
import type { AlphaAwakeningResult } from '@/types';

interface AlphaResultPanelProps {
  result?: AlphaAwakeningResult;
  aiNotice?: string;
  onOpenBirthCard: () => void;
  onViewGrowth: () => void;
}

export function AlphaResultPanel({ result, aiNotice, onOpenBirthCard, onViewGrowth }: AlphaResultPanelProps) {
  if (!result && !aiNotice) return null;

  return (
    <article className="alpha-result-card">
      <div className="flex items-start gap-3">
        <div className="alpha-result-icon">
          <Sparkles size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="section-kicker">刚刚发生了什么</p>
          <h3>{result?.title ?? '正在生成回应'}</h3>
          {result ? (
            <div className="mt-3 grid gap-2 text-sm leading-6 text-[#5f513f]">
              <p>它获得了气质：<strong>{result.trait}</strong></p>
              <p>房间长出了：<strong>{result.objectLabel}</strong></p>
              <p>{result.privacyNote}</p>
            </div>
          ) : null}
          {aiNotice ? <p className="mt-3 text-xs leading-5 text-[#8a7358]">{aiNotice}</p> : null}
        </div>
      </div>

      {result ? (
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="primary-button" onClick={onOpenBirthCard} type="button">
            生成诞生卡 <Copy size={16} />
          </button>
          <button className="secondary-button" onClick={onViewGrowth} type="button">
            看成长图谱 <ArrowRight size={16} />
          </button>
        </div>
      ) : null}
    </article>
  );
}
