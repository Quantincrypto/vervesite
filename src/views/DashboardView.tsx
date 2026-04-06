import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { User, CommentaryPost } from '../types';
import { CHART_DATA, SP500_DATA, MOCK_COMMENTARY, MOCK_REPORTS, MOCK_CALLS, MOCK_HOLDINGS } from '../data';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { Skeleton } from '../components/Skeleton';

type TimeRange = '1M' | '3M' | 'YTD' | 'MAX';

const SLICE: Record<TimeRange, number> = { '1M': 2, '3M': 3, 'YTD': 12, 'MAX': 12 };

function buildChartData(range: TimeRange) {
  const count = SLICE[range];
  const verve = CHART_DATA.slice(-count);
  const spx   = SP500_DATA.slice(-count);
  const v0    = verve[0].value;
  const s0    = spx[0].value;
  return verve.map((d, i) => ({
    name:  d.name,
    verve: parseFloat(((d.value / v0 - 1) * 100).toFixed(1)),
    spx:   parseFloat(((spx[i].value / s0 - 1) * 100).toFixed(1)),
  }));
}

export const DashboardView = ({ user, commentary }: { user: User; commentary: CommentaryPost[] }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('MAX');
  const chartData = buildChartData(timeRange);

  // Compute summary stats for the full period
  const verveTotal  = parseFloat(((CHART_DATA[CHART_DATA.length - 1].value / CHART_DATA[0].value - 1) * 100).toFixed(1));
  const spxTotal    = parseFloat(((SP500_DATA[SP500_DATA.length - 1].value / SP500_DATA[0].value - 1) * 100).toFixed(1));
  const outperf     = parseFloat((verveTotal - spxTotal).toFixed(1));

  return (
    <div className="max-w-3xl mx-auto space-y-14">

      {/* ── 1. HERO ── */}
      <section className="relative">
        {/* Ghost background text */}
        <div className="absolute -top-4 -left-2 font-headline font-black text-[80px] text-primary/5 select-none pointer-events-none leading-none tracking-tighter uppercase">
          VERVE
        </div>

        <div className="relative z-10">
          <p className="font-headline text-[9px] font-bold tracking-[.2em] uppercase text-primary-container mb-2">
            [SYSTEM_OPERATIONAL]
          </p>
          <h2 className="font-headline text-4xl font-bold uppercase tracking-tight text-on-surface leading-none mb-6">
            VERVE CAPITAL
          </h2>

          <div className="border-l-2 border-primary/30 pl-4 py-2 flex justify-between items-end">
            <div>
              <p className="font-headline text-[9px] font-bold tracking-[.18em] uppercase text-outline mb-1">
                RETURN SINCE INCEPTION
              </p>
              <p className="font-headline text-5xl font-bold text-primary-container glow-primary leading-none">
                +142.8%
              </p>
            </div>
            <span className="font-headline text-[9px] font-bold tracking-[.1em] uppercase text-secondary bg-secondary/10 border border-secondary/20 px-2 py-0.5">
              [CORE_ALPHA]
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <button type="button" className="font-headline text-[10px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-5 py-2.5 btn-glow">
              SEE_FULL_PORTFOLIO
            </button>
            <p className="font-headline text-[9px] text-outline self-center tracking-widest">
              🔒 14,292 MEMBERS TRUST OUR PICKS
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. PERFORMANCE VS S&P 500 ── */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-primary-container" />
            <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
              PERFORMANCE VS S&P 500
            </h3>
          </div>
          <span className="font-headline text-[9px] text-outline tracking-widest">[SEC_PERF: A-01]</span>
        </div>

        {/* Chart card */}
        <div className="bg-surface-low border border-outline/10 p-5 relative overflow-hidden clip-corner dot-grid corner-bracket">
          <div className="h-52 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(68,72,79,.2)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#44484f"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="Space Grotesk"
                />
                <YAxis
                  stroke="#44484f"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="Space Grotesk"
                  tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151a21',
                    border: '1px solid rgba(68,72,79,.3)',
                    borderRadius: 0,
                    fontFamily: 'Space Grotesk',
                    fontSize: 11,
                  }}
                  formatter={(value: number, name: string) => [
                    `${value > 0 ? '+' : ''}${value}%`,
                    name === 'verve' ? 'VERVE' : 'S&P 500',
                  ]}
                  labelStyle={{ color: '#a8abb3' }}
                  itemStyle={{ color: '#f1f3fc' }}
                />
                <Line
                  type="monotone"
                  dataKey="verve"
                  stroke="#00fcca"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#00fcca' }}
                  className="glow-chart"
                />
                <Line
                  type="monotone"
                  dataKey="spx"
                  stroke="#44484f"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  dot={false}
                  activeDot={{ r: 3, fill: '#44484f' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-3 gap-px mt-px">
          <div className="bg-surface-high p-4">
            <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">OUR RETURN</p>
            <p className="font-headline text-sm font-bold text-primary-container">{verveTotal >= 0 ? '+' : ''}{verveTotal}%</p>
          </div>
          <div className="bg-surface-high p-4">
            <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">S&P 500</p>
            <p className="font-headline text-sm font-bold text-on-surface-variant">{spxTotal >= 0 ? '+' : ''}{spxTotal}%</p>
          </div>
          <div className="bg-surface-high p-4">
            <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">OUTPERFORMANCE</p>
            <p className="font-headline text-sm font-bold text-secondary">{outperf >= 0 ? '+' : ''}{outperf}%</p>
          </div>
        </div>

        {/* Time range toggles */}
        <div className="flex gap-px mt-px">
          {(['1M', '3M', 'YTD', 'MAX'] as TimeRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={cn(
                'flex-1 font-headline text-[9px] font-bold tracking-widest uppercase py-2 transition-colors',
                timeRange === r
                  ? 'bg-primary-container text-[#004535]'
                  : 'bg-surface-high text-outline hover:text-on-surface'
              )}
            >
              [{r}]
            </button>
          ))}
        </div>
      </section>

    </div>
  );
};
