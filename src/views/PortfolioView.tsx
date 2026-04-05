import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { User } from '../types';
import { MOCK_HOLDINGS, CHART_DATA } from '../data';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { Skeleton } from '../components/Skeleton';

export const PortfolioView = ({ user }: { user: User }) => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('1Y');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Portfolio</h2>
        <p className="text-text-muted">Track your performance and holdings in real-time.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Account Value</p>
          <p className="text-2xl font-bold text-text-emphasis">$142,850</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Inception Return</p>
          <p className="text-2xl font-bold text-green-500">+142.8%</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">This Month</p>
          <p className="text-2xl font-bold text-green-500">+12.4%</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Best Holding</p>
          {user.role === 'Free' ? (
            <p className="text-2xl font-bold text-text-muted">🔒 ???</p>
          ) : (
            <p className="text-2xl font-bold text-primary-cyan">TSLA</p>
          )}
        </div>
      </div>

      <section className="bg-card-bg p-8 rounded-2xl border border-border-divider/30">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-bold text-text-emphasis">Performance Curve</h3>
          <div className="flex bg-page-bg p-1 rounded-lg">
            {['1W', '1M', '3M', 'YTD', 'MAX'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  "px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                  timeRange === range ? "bg-primary-cyan text-page-bg" : "text-text-muted hover:text-text-emphasis"
                )}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 w-full">
          {loading ? <Skeleton className="h-full w-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#243060" vertical={false} />
                <XAxis dataKey="name" stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #243060', borderRadius: '8px' }}
                  itemStyle={{ color: '#00b8d9' }}
                />
                <Line type="monotone" dataKey="value" stroke="#00b8d9" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-text-emphasis">Portfolio Holdings</h3>
        <div className="bg-card-bg rounded-2xl border border-border-divider/30 overflow-hidden relative">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums">
              <thead>
                <tr className="text-[10px] font-bold tracking-widest uppercase text-text-muted border-b border-border-divider/30">
                  <th className="px-8 py-6">Asset Name</th>
                  <th className="px-6 py-6">Allocation</th>
                  <th className="px-6 py-6 text-right">Value</th>
                  <th className="px-6 py-6 text-right">Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-divider/10">
                {MOCK_HOLDINGS.map((holding) => {
                  const isLocked = user.role === 'Free';
                  return (
                    <tr
                      key={holding.symbol}
                      className={cn(
                        'hover:bg-page-bg/50 transition-colors',
                        isLocked && 'pointer-events-none select-none'
                      )}
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div
                            className={cn(
                              'w-10 h-10 rounded-xl bg-sidebar-bg flex items-center justify-center font-black text-primary-cyan text-xs italic',
                              isLocked && 'blur-sm'
                            )}
                          >
                            {isLocked ? '??' : holding.symbol}
                          </div>
                          <div className={cn(isLocked && 'space-y-1')}>
                            {isLocked ? (
                              <>
                                <div className="w-24 h-3 bg-sidebar-bg rounded animate-pulse" />
                                <div className="w-16 h-2 bg-sidebar-bg/60 rounded animate-pulse" />
                              </>
                            ) : (
                              <>
                                <p className="text-sm font-bold text-text-emphasis">{holding.name}</p>
                                <p className="text-xs text-text-muted">{holding.sector}</p>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-sidebar-bg rounded-full overflow-hidden">
                            {!isLocked && (
                              <div className="bg-primary-cyan h-full" style={{ width: `${holding.allocation}%` }} />
                            )}
                          </div>
                          <span className={cn('text-xs font-bold', isLocked ? 'text-sidebar-bg' : 'text-text-primary')}>
                            {isLocked ? '??%' : `${holding.allocation}%`}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right text-sm font-medium">
                        {isLocked ? (
                          <div className="w-16 h-3 bg-sidebar-bg rounded animate-pulse ml-auto" />
                        ) : (
                          <span className="text-text-emphasis">${holding.value.toLocaleString()}</span>
                        )}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <span className={cn('text-xs font-bold', holding.return >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]')}>
                          {holding.return >= 0 ? '+' : ''}{holding.return}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-[10px] text-text-muted text-center uppercase tracking-widest font-bold">
          Data via Trading 212 API — last updated {new Date().toLocaleTimeString()}
        </p>
      </section>
    </div>
  );
};
