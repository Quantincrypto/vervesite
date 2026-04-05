// src/components/AIMarketBrief.tsx
import React from 'react';
import { cn } from '../lib/cn';
import { useAIBrief } from '../hooks/useAIBrief';
import { AISector } from '../types';

const WHOP_URL = 'https://whop.com/verve-technologies/verve-stock-education/';

const SectorBar = ({ sector, max }: { sector: AISector; max: number }) => {
  const absChange = Math.abs(sector.change);
  const barWidth = max > 0 ? (absChange / max) * 100 : 0;
  const isPositive = sector.change >= 0;

  return (
    <div className="flex items-center gap-3">
      <span className="text-text-secondary text-xs font-semibold w-36 flex-shrink-0 truncate">{sector.name}</span>
      <div className="flex-1 bg-page-bg rounded h-2 overflow-hidden">
        <div
          className={cn('h-full rounded transition-all', isPositive ? 'bg-green-500' : 'bg-red-500')}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <span className={cn('text-xs font-bold w-12 text-right flex-shrink-0', isPositive ? 'text-green-400' : 'text-red-400')}>
        {isPositive ? '+' : ''}{sector.change.toFixed(1)}%
      </span>
    </div>
  );
};

const SkeletonLine = ({ className }: { className?: string }) => (
  <div className={cn('bg-sidebar-bg rounded animate-pulse', className)} />
);

export const AIMarketBrief = () => {
  const { data, loading, error } = useAIBrief();

  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const maxChange = data ? Math.max(...data.sectors.map((s) => Math.abs(s.change))) : 0;

  return (
    <div className="bg-card-bg p-6 rounded-2xl border border-primary-cyan/20">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'linear-gradient(135deg, #00b8d9, #8b5cf6)' }}>
            ✦
          </div>
          <div>
            <p className="text-sm font-bold text-text-emphasis">Today's Market Stories</p>
            <p className="text-xs text-text-muted">AI-curated · {today}</p>
          </div>
        </div>
        <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md">
          FREE
        </span>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 p-3 bg-page-bg rounded-xl">
              <SkeletonLine className="w-8 h-8 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonLine className="h-3 w-3/4" />
                <SkeletonLine className="h-2.5 w-full" />
                <SkeletonLine className="h-2.5 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-6">
          <p className="text-text-muted text-sm">Market brief unavailable right now.</p>
        </div>
      )}

      {data && !loading && (
        <>
          {/* Stories */}
          <div className="flex flex-col gap-3 mb-6">
            {data.stories.map((story, i) => (
              <div key={i} className="flex gap-3 p-3 bg-page-bg rounded-xl">
                <span className="text-xl flex-shrink-0 mt-0.5">{story.emoji}</span>
                <div>
                  <p className="text-sm font-bold text-text-emphasis mb-1">{story.headline}</p>
                  <p className="text-xs text-text-muted leading-relaxed">{story.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Sector performance */}
          <div className="border-t border-border-divider/20 pt-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-3">
              Sector Performance Today
            </p>
            <div className="flex flex-col gap-2">
              {data.sectors.map((sector) => (
                <SectorBar key={sector.name} sector={sector} max={maxChange} />
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="border-t border-border-divider/20 mt-5 pt-4">
            <p className="text-xs text-text-muted">
              See how these affect our portfolio and what our algos are signalling.{' '}
              <a href={WHOP_URL} target="_blank" rel="noopener noreferrer" className="text-primary-cyan font-bold hover:underline">
                Unlock paid access →
              </a>
            </p>
          </div>
        </>
      )}
    </div>
  );
};
