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
          <p className="section-kicker">{result ? '沉淀结果' : '房间回声'}</p>
          <h3>{result?.title ?? '房间有一点动静'}</h3>
          {result ? (
            <div className="mt-3 grid gap-2 text-sm leading-6 text-[#5f513f]">
              <p>{result.visibleChange}</p>
              <p>新气质：<strong>{result.trait}</strong></p>
              <p>新物件：<strong>{result.objectLabel}</strong></p>
              <p>成长记录：{result.growthRecord}</p>
              <p>{result.privacyNote}</p>
            </div>
          ) : null}
          {aiNotice ? <p className="mt-3 text-xs leading-5 text-[#8a7358]">{aiNotice}</p> : null}
        </div>
      </div>

      {result ? (
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="primary-button" onClick={onOpenBirthCard} type="button">
            {result.nextAction} <Copy size={16} />
          </button>
          <button className="secondary-button" onClick={onViewGrowth} type="button">
            看档案星图 <ArrowRight size={16} />
          </button>
        </div>
      ) : null}
    </article>
  );
}
