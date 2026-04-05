// src/views/AlgorithmsView.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, Algorithm } from '../types';

const STATUS_STYLES = {
  BUY: 'bg-green-500/15 text-green-400',
  SELL: 'bg-red-500/15 text-red-400',
  WATCH: 'bg-amber-500/15 text-amber-400',
  HOLD: 'bg-slate-500/15 text-slate-400',
};

interface AlgorithmsViewProps {
  user: User;
  algorithms: Algorithm[];
}

export const AlgorithmsView = ({ user, algorithms }: AlgorithmsViewProps) => {
  const [lockedAlgo, setLockedAlgo] = useState<Algorithm | null>(null);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Algorithms</h2>
        <p className="text-text-muted">Proprietary trading signals updated in real-time.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {algorithms.map((algo) => {
          const isLocked = user.role === 'Free';

          return (
            <motion.div
              key={algo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card-bg rounded-2xl border border-border-divider/30 hover:border-primary-cyan/30 transition-all overflow-hidden"
            >
              {/* Card header */}
              <div className="p-6 pb-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-text-emphasis">{algo.name}</h3>
                    <p className="text-xs text-text-muted mt-0.5">{algo.universe} · Updated {algo.updatedAt}</p>
                  </div>
                  {!isLocked && (
                    <span className={cn('text-xs font-bold px-2.5 py-1 rounded-full', STATUS_STYLES[algo.signal.status])}>
                      {algo.signal.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed mt-2">{algo.description}</p>
              </div>

              {/* Signal area */}
              <div className="relative mx-6 mb-4">
                {isLocked ? (
                  <div
                    className="cursor-pointer"
                    onClick={() => setLockedAlgo(algo)}
                  >
                    <div className="bg-page-bg rounded-xl p-4 blur-[8px] select-none pointer-events-none">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1">Current Signal</p>
                      <p className="text-text-emphasis font-bold text-lg">XXXX ↑ Strong Buy</p>
                      <p className="text-text-muted text-xs">Entry: $XXX · Target: $XXX · Stop: $XXX</p>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-card-bg border border-primary-cyan/25 rounded-xl px-4 py-3 text-center">
                        <p className="text-text-emphasis text-xs font-bold mb-1">🔒 Live signal locked</p>
                        <p className="text-text-muted text-[11px]">{algo.hitRate}% hit rate · +{algo.return30d}% last 30d</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-page-bg rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">Current Signal</p>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-text-emphasis font-bold text-lg">{algo.signal.ticker}</span>
                      <span className={cn('text-sm font-bold', STATUS_STYLES[algo.signal.status].split(' ')[1])}>
                        {algo.signal.direction}
                      </span>
                    </div>
                    <p className="text-text-muted text-xs mb-1">Entry: {algo.signal.entry}</p>
                    <p className="text-text-muted text-xs mb-1">Target: {algo.signal.target} · Stop: {algo.signal.stop}</p>
                    <p className="text-text-muted text-xs mt-2 leading-relaxed italic">{algo.signal.note}</p>
                  </div>
                )}
              </div>

              {/* Stats footer */}
              <div className="border-t border-border-divider/10 px-6 py-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-primary-cyan font-bold text-sm">{algo.hitRate}%</p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Hit rate</p>
                </div>
                <div>
                  <p className={cn('font-bold text-sm', algo.return30d >= 0 ? 'text-green-400' : 'text-red-400')}>
                    {algo.return30d >= 0 ? '+' : ''}{algo.return30d}%
                  </p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Last 30d</p>
                </div>
                <div>
                  <p className="text-text-emphasis font-bold text-sm">{algo.signalCount}</p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Signals</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Upgrade modal */}
      <AnimatePresence>
        {lockedAlgo && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedAlgo(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" onClick={() => setLockedAlgo(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full min-h-60">
                <UpgradeOverlay
                  title={`Unlock ${lockedAlgo.name}`}
                  description={`${lockedAlgo.hitRate}% hit rate · +${lockedAlgo.return30d}% last 30 days`}
                  stat="See the exact ticker, entry, target, and stop."
                  socialProof="14,292 members receive live signals"
                  icon="🤖"
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
