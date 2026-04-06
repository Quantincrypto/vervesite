import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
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
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);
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

      {/* ── 3. RECENT WINS ── */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-primary-container" />
            <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
              RECENT WINS
            </h3>
          </div>
          <span className="font-headline text-[9px] text-outline tracking-widest">[VERIFIED]</span>
        </div>
        <div className="bg-surface-low border border-outline/10 p-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-outline">[CLOSED_POS]</span>
          {[
            { sym: 'TSLA', ret: '+112.8%' },
            { sym: 'NVDA', ret: '+82.4%'  },
            { sym: 'AAPL', ret: '+24.5%'  },
            { sym: 'MSFT', ret: '+35.2%'  },
            { sym: 'AMZN', ret: '+12.6%'  },
          ].map(({ sym, ret }, i, arr) => (
            <React.Fragment key={sym}>
              <span className="font-headline text-xs font-bold">
                <span className="text-on-surface">{sym}</span>
                <span className="text-primary-container ml-1">{ret}</span>
              </span>
              {i < arr.length - 1 && <span className="text-outline/40">·</span>}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ── 4. LIVE CALL COUNTDOWN ── */}
      {(() => {
        const nextCall = MOCK_CALLS.find((c) => !c.isPast);
        if (!nextCall) return null;
        const diff = new Date(nextCall.date).getTime() - Date.now();
        const days = Math.max(0, Math.floor(diff / 86400000));
        const hrs  = Math.max(0, Math.floor((diff % 86400000) / 3600000));
        const mins = Math.max(0, Math.floor((diff % 3600000) / 60000));
        return (
          <div className="bg-surface-low border border-outline/10 border-l-2 border-l-secondary/30 p-4 relative corner-bracket flex flex-wrap items-center gap-4">
            <span className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-red-500 bg-red-500/10 border border-red-500/20 px-2 py-0.5 flex-shrink-0">
              ● LIVE_SOON
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-headline text-xs font-bold uppercase tracking-wide text-on-surface truncate">{nextCall.title}</p>
              <p className="text-[10px] text-on-surface-variant mt-0.5">Members only · 14,292 joining</p>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              {[{ n: days, l: 'DAYS' }, { n: hrs, l: 'HRS' }, { n: mins, l: 'MIN' }].map(({ n, l }) => (
                <div key={l} className="bg-surface-high px-3 py-1.5 text-center min-w-[40px]">
                  <p className="font-headline text-sm font-bold text-secondary leading-none">
                    {String(n).padStart(2, '0')}
                  </p>
                  <p className="font-headline text-[7px] font-bold tracking-widest uppercase text-outline mt-0.5">{l}</p>
                </div>
              ))}
            </div>
            <button type="button" className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-4 py-2 btn-glow flex-shrink-0">
              RESERVE_SPOT
            </button>
          </div>
        );
      })()}

      {/* ── 5. MARKET BRIEF ── */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-secondary" />
            <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
              MARKET BRIEF
            </h3>
          </div>
          <span className="font-headline text-[9px] text-outline tracking-widest">[ANALYST_FEED]</span>
        </div>
        <div className="space-y-2">
          {[
            {
              headline: 'SEMICONDUCTOR RALLY',
              badge: '[LONG]',
              badgeColor: 'text-primary-container bg-primary-container/10 border-primary-container/20',
              borderColor: 'border-l-primary/20 hover:border-l-primary-container',
              body: 'NVDA leads on Blackwell demand. Supply chain checks confirm sustained momentum into Q4.',
              source: 'V-Net Terminal',
              time: '08:42 UTC',
            },
            {
              headline: 'FED PIVOT INCOMING',
              badge: '[BULLISH]',
              badgeColor: 'text-secondary bg-secondary/10 border-secondary/20',
              borderColor: 'border-l-secondary/20 hover:border-l-secondary',
              body: '2 cuts expected this year. Tech multiples re-rate as rates compress — growth plays favoured.',
              source: 'Macro Analysis',
              time: '07:15 UTC',
            },
            {
              headline: 'ENERGY HEADWINDS',
              badge: '[REDUCE]',
              badgeColor: 'text-outline bg-outline/10 border-outline/20',
              borderColor: 'border-l-outline/20 hover:border-l-outline',
              body: 'OPEC+ uncertainty + DXY strength. Rotated out of XLE last week. Timing proved correct.',
              source: 'Sector Intel',
              time: '04:30 UTC',
            },
          ].map(({ headline, badge, badgeColor, borderColor, body, source, time }) => (
            <div
              key={headline}
              className={cn(
                'bg-surface-container border-l-2 p-4 relative corner-bracket transition-colors',
                borderColor
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-headline text-xs font-bold tracking-tight text-on-surface uppercase">{headline}</h4>
                <span className={cn('font-headline text-[9px] font-bold tracking-[.08em] uppercase border px-2 py-0.5 ml-3 flex-shrink-0', badgeColor)}>
                  {badge}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">{body}</p>
              <div className="mt-3 flex justify-between font-headline text-[8px] uppercase tracking-widest text-outline/60">
                <span>{source}</span>
                <span>{time}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. RESEARCH & COMMENTARY ── */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-primary-container" />
            <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
              RESEARCH & COMMENTARY
            </h3>
          </div>
          <span className="font-headline text-[9px] text-outline tracking-widest">[SEC_BRIEF: B-02]</span>
        </div>
        <div className="space-y-2">
          {/* Commentary post 1 — always visible */}
          {commentary.slice(0, 1).map((post) => (
            <div key={post.id} className="bg-surface-container border-l-2 border-l-primary/20 hover:border-l-primary-container p-4 relative corner-bracket transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-surface-high border border-primary/20 flex items-center justify-center font-headline font-bold text-xs text-primary-container flex-shrink-0">
                  {post.author[0]}
                </div>
                <div>
                  <p className="font-headline text-xs font-bold text-on-surface">{post.author}</p>
                  <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline">Lead Analyst</p>
                </div>
                <span className="ml-auto font-headline text-[9px] text-outline">{post.date}</span>
                <span className="font-headline text-[9px] font-bold uppercase tracking-widest text-primary-container bg-primary-container/10 border border-primary-container/15 px-2 py-0.5">Macro</span>
              </div>
              <h4 className="font-headline text-sm font-bold uppercase tracking-tight text-on-surface mb-2">{post.title}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">{post.content}</p>
            </div>
          ))}

          {/* First report — always visible */}
          {MOCK_REPORTS.slice(0, 1).map((report) => (
            <div key={report.id} className="bg-surface-container border-l-2 border-l-primary/20 hover:border-l-primary-container p-4 relative corner-bracket transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className="font-headline text-[9px] font-bold uppercase tracking-widest text-tertiary bg-tertiary/10 border border-tertiary/15 px-2 py-0.5">{report.sector}</span>
                <span className="font-headline text-[9px] text-outline">{report.date}</span>
              </div>
              <h4 className="font-headline text-sm font-bold uppercase tracking-tight text-on-surface mb-2">{report.company}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">{report.description}</p>
            </div>
          ))}

          {/* Remaining posts — paid/admin only */}
          {user.role !== 'Free' && commentary.slice(1).map((post) => (
            <div key={post.id} className="bg-surface-container border-l-2 border-l-primary/20 hover:border-l-primary-container p-4 relative corner-bracket transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-surface-high border border-primary/20 flex items-center justify-center font-headline font-bold text-xs text-primary-container flex-shrink-0">
                  {post.author[0]}
                </div>
                <div>
                  <p className="font-headline text-xs font-bold text-on-surface">{post.author}</p>
                  <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline">Analyst</p>
                </div>
                <span className="ml-auto font-headline text-[9px] text-outline">{post.date}</span>
              </div>
              <h4 className="font-headline text-sm font-bold uppercase tracking-tight text-on-surface mb-2">{post.title}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">{post.content}</p>
            </div>
          ))}
          {user.role !== 'Free' && MOCK_REPORTS.slice(1).map((report) => (
            <div key={report.id} className="bg-surface-container border-l-2 border-l-primary/20 hover:border-l-primary-container p-4 relative corner-bracket transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className="font-headline text-[9px] font-bold uppercase tracking-widest text-tertiary bg-tertiary/10 border border-tertiary/15 px-2 py-0.5">{report.sector}</span>
                <span className="font-headline text-[9px] text-outline">{report.date}</span>
              </div>
              <h4 className="font-headline text-sm font-bold uppercase tracking-tight text-on-surface mb-2">{report.company}</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">{report.description}</p>
            </div>
          ))}

          {/* Locked: remaining commentary + reports — free users only */}
          {user.role === 'Free' && (commentary.length > 1 || MOCK_REPORTS.length > 1) && (
            <div className="relative">
              <div className="bg-surface-container border-l-2 border-l-primary/10 p-4 relative corner-bracket opacity-30 blur-sm pointer-events-none select-none">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-surface-high border border-outline/20 flex-shrink-0" />
                  <div>
                    <div className="w-24 h-2.5 bg-surface-high" />
                    <div className="w-16 h-2 bg-surface-high/60 mt-1" />
                  </div>
                </div>
                <div className="w-3/4 h-3 bg-surface-high mb-2" />
                <div className="space-y-1.5">
                  <div className="w-full h-2 bg-surface-high/60" />
                  <div className="w-5/6 h-2 bg-surface-high/60" />
                  <div className="w-4/6 h-2 bg-surface-high/60" />
                </div>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <p className="font-headline text-[9px] font-bold tracking-[.15em] uppercase text-outline">[ACCESS_DENIED]</p>
                <p className="font-headline text-sm font-bold uppercase text-on-surface">MEMBERS ONLY</p>
                <p className="text-xs text-on-surface-variant">Upgrade to read all research & commentary</p>
                <button type="button" className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-4 py-2 btn-glow mt-1">
                  UNLOCK_RESEARCH
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 7. PORTFOLIO ALLOCATION ── */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-secondary" />
            <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
              PORTFOLIO ALLOCATION
            </h3>
          </div>
          <span className="font-headline text-[9px] text-outline tracking-widest">[SEC_PORT: C-01]</span>
        </div>

        {user.role === 'Free' ? (
          /* Free wall */
          <div className="relative">
            <div className="pointer-events-none select-none opacity-25 blur-sm space-y-1">
              {/* Ghost stat strip */}
              <div className="grid grid-cols-4 gap-px">
                {['TOTAL RETURN', 'THIS MONTH', 'PORT VALUE', 'BEST HOLD'].map((l) => (
                  <div key={l} className="bg-surface-high p-4">
                    <p className="font-headline text-[8px] uppercase tracking-widest text-outline mb-1">{l}</p>
                    <div className="w-16 h-4 bg-surface-highest" />
                  </div>
                ))}
              </div>
              {/* Ghost table rows */}
              <div className="bg-surface-container p-4 space-y-3">
                {[42, 30, 20].map((w) => (
                  <div key={w} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-surface-high flex-shrink-0" />
                    <div className="flex-1 space-y-1">
                      <div className={`h-3 bg-surface-high`} style={{ width: `${w}%` }} />
                      <div className="h-2 bg-surface-highest w-20" />
                    </div>
                    <div className="w-12 h-3 bg-surface-high" />
                    <div className="w-12 h-3 bg-surface-high" />
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <p className="font-headline text-[9px] font-bold tracking-[.15em] uppercase text-outline">[ACCESS_DENIED]</p>
              <p className="font-headline text-sm font-bold uppercase text-on-surface">MEMBERS ONLY</p>
              <p className="text-xs text-on-surface-variant text-center max-w-xs">
                See our exact positions, weightings & entry prices
              </p>
              <button type="button" className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-5 py-2.5 btn-glow mt-1">
                UNLOCK_PORTFOLIO
              </button>
            </div>
          </div>
        ) : (
          /* Paid content */
          <div className="space-y-2">
            {/* Stats strip */}
            <div className="grid grid-cols-4 gap-px">
              {[
                { label: 'TOTAL RETURN', value: '+142.8%', color: 'text-primary-container' },
                { label: 'THIS MONTH',   value: '+12.4%',  color: 'text-secondary' },
                { label: 'PORT VALUE',   value: '$142,850', color: 'text-on-surface' },
                { label: 'BEST HOLD',    value: 'TSLA',    color: 'text-primary-container' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-surface-high p-4">
                  <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">{label}</p>
                  <p className={cn('font-headline text-sm font-bold', color)}>{value}</p>
                </div>
              ))}
            </div>

            {/* Donut chart + legend */}
            <div className="bg-surface-container border border-outline/10 p-5 clip-corner corner-bracket relative">
              <p className="font-headline text-[9px] font-bold tracking-[.1em] uppercase text-outline mb-4">[RECOMMENDED_ALLOCATION]</p>
              <div className="flex items-center gap-6 flex-wrap">
                <PieChart width={140} height={140}>
                  <Pie
                    data={MOCK_HOLDINGS}
                    cx={65}
                    cy={65}
                    innerRadius={42}
                    outerRadius={62}
                    dataKey="allocation"
                    strokeWidth={0}
                  >
                    {MOCK_HOLDINGS.map((_, i) => (
                      <Cell
                        key={i}
                        fill={['#00fcca','#fc64ca','#e69dff','#5F8A8B','#a8abb3','#44484f'][i % 6]}
                      />
                    ))}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-2 min-w-[160px]">
                  {MOCK_HOLDINGS.map((h, i) => (
                    <div key={h.symbol} className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 flex-shrink-0"
                        style={{ background: ['#00fcca','#fc64ca','#e69dff','#5F8A8B','#a8abb3','#44484f'][i % 6] }}
                      />
                      <span className="font-headline text-[10px] font-bold text-on-surface w-10">{h.symbol}</span>
                      <div className="flex-1 bg-surface-high h-1 overflow-hidden">
                        <div className="h-full" style={{ width: `${h.allocation}%`, background: ['#00fcca','#fc64ca','#e69dff','#5F8A8B','#a8abb3','#44484f'][i % 6] }} />
                      </div>
                      <span className="font-headline text-[9px] text-outline w-8 text-right">{h.allocation}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Holdings table */}
            <div className="bg-surface-container border border-outline/10 overflow-hidden">
              <p className="font-headline text-[9px] font-bold tracking-[.1em] uppercase text-outline p-4 border-b border-outline/10">[LIVE_POSITIONS]</p>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-outline/10">
                    {['ASSET', 'ALLOC', 'ENTRY', 'RETURN'].map((h) => (
                      <th key={h} className="font-headline text-[8px] font-bold tracking-[.1em] uppercase text-outline px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_HOLDINGS.map((h) => (
                    <tr key={h.symbol} className="border-b border-outline/5 hover:bg-surface-low transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-headline text-xs font-bold text-on-surface">{h.symbol}</p>
                        <p className="font-headline text-[9px] text-outline">{h.sector}</p>
                      </td>
                      <td className="px-4 py-3 font-headline text-xs text-on-surface">{h.allocation}%</td>
                      <td className="px-4 py-3 font-headline text-xs text-on-surface">${h.entryPrice}</td>
                      <td className={cn('px-4 py-3 font-headline text-xs font-bold', h.return >= 0 ? 'text-primary-container' : 'text-red-500')}>
                        {h.return >= 0 ? '+' : ''}{h.return}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

    </div>
  );
};
