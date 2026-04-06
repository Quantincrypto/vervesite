# Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild DashboardView as a single Neo-Terminal fund showcase page with performance vs S&P 500, research feed, and a paid-gated portfolio section. Remove PortfolioView.

**Architecture:** Single `DashboardView` component with 7 inline sections. Design tokens live in `index.css` (`@theme`). New `SP500_DATA` in `data.ts` powers the dual-line comparison chart. All other views remain untouched.

**Tech Stack:** React, TypeScript, Tailwind v4 (`@theme` in `index.css`), Recharts (`LineChart`, `PieChart`), Space Grotesk + Inter (Google Fonts), motion/react (existing)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `index.html` | Modify | Add Google Fonts link tag |
| `src/index.css` | Modify | Replace design tokens, add font vars, add utility classes |
| `src/types.ts` | Modify | Add `entryPrice: number` to `Holding` interface |
| `src/data.ts` | Modify | Add `SP500_DATA`, add `entryPrice` to `MOCK_HOLDINGS` |
| `src/App.tsx` | Modify | Remove Portfolio nav item + import + render case; update shell styling |
| `src/views/DashboardView.tsx` | Rewrite | All 7 sections of the new single-page fund showcase |
| `src/views/PortfolioView.tsx` | Delete | Content merged into DashboardView |

---

## Task 1: Fonts & Design Tokens

**Files:**
- Modify: `index.html`
- Modify: `src/index.css`

- [ ] **Step 1: Add Google Fonts to index.html**

Replace the `<title>` line and add fonts. Full `<head>` block becomes:

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verve Capital</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
</head>
```

- [ ] **Step 2: Replace design tokens and add utilities in src/index.css**

Full replacement of `src/index.css`:

```css
@import "tailwindcss";
@source "./**/*.{ts,tsx}";
@source "../index.html";

@theme {
  /* Fonts */
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-headline: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;

  /* Neo-Terminal palette — primary tokens */
  --color-surface:            #0a0e14;
  --color-surface-low:        #0f141a;
  --color-surface-container:  #151a21;
  --color-surface-high:       #1b2028;
  --color-surface-highest:    #20262f;
  --color-outline:            #44484f;
  --color-on-surface:         #f1f3fc;
  --color-on-surface-variant: #a8abb3;
  --color-primary:            #a8ffe1;
  --color-primary-container:  #00fcca;
  --color-secondary:          #fc64ca;
  --color-tertiary:           #e69dff;

  /* Legacy aliases — keep these so Reports/Education/Chat views don't break */
  --color-page-bg:         #0a0e14;
  --color-card-bg:         #151a21;
  --color-sidebar-bg:      #0f141a;
  --color-primary-cyan:    #00fcca;
  --color-accent-hover:    #00eabb;
  --color-border-divider:  #44484f;
  --color-text-primary:    #f1f3fc;
  --color-text-muted:      #a8abb3;
  --color-text-emphasis:   #f1f3fc;
}

@layer base {
  body {
    @apply bg-surface text-on-surface font-sans antialiased;
    background-image:
      linear-gradient(rgba(68,72,79,.08) 1px, transparent 1px),
      linear-gradient(90deg, rgba(68,72,79,.08) 1px, transparent 1px);
    background-size: 24px 24px;
  }
}

@layer utilities {
  /* Neo-Terminal utilities */
  .clip-corner {
    clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
  }
  .glow-primary {
    text-shadow: 0 0 20px rgba(0, 252, 202, 0.4);
  }
  .glow-chart {
    filter: drop-shadow(0 0 8px rgba(0, 252, 202, 0.25));
  }
  .btn-glow {
    box-shadow: inset 0 0 8px rgba(0, 255, 204, 0.3);
  }
  .dot-grid {
    background-image: radial-gradient(circle at 2px 2px, rgba(68,72,79,.15) 1px, transparent 0);
    background-size: 16px 16px;
  }
  .corner-bracket::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 8px;
    height: 8px;
    border-top: 1px solid rgba(68,72,79,.3);
    border-right: 1px solid rgba(68,72,79,.3);
  }

  /* Keep old utilities that other views still use */
  .blur-overlay {
    @apply backdrop-blur-md bg-page-bg/70;
  }
  .skeleton-shimmer {
    @apply relative overflow-hidden bg-card-bg;
  }
  .skeleton-shimmer::after {
    @apply absolute inset-0 -translate-x-full;
    content: "";
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.05), transparent);
    animation: shimmer 2s infinite;
  }
}

@keyframes shimmer {
  100% { transform: translateX(100%); }
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #0a0e14; }
::-webkit-scrollbar-thumb { background: #44484f; }
::-webkit-scrollbar-thumb:hover { background: #a8abb3; }
```

- [ ] **Step 3: Run dev server and verify fonts load**

```bash
npm run dev
```

Open browser → check that body text uses Inter, and that the background has the subtle grid pattern. No console errors expected.

- [ ] **Step 4: Commit**

```bash
git add index.html src/index.css
git commit -m "feat: apply Neo-Terminal design tokens and Space Grotesk/Inter fonts"
```

---

## Task 2: Data Model Updates

**Files:**
- Modify: `src/types.ts` lines 49–56
- Modify: `src/data.ts` lines 121–143

- [ ] **Step 1: Add entryPrice to Holding interface in src/types.ts**

Find the `Holding` interface and replace it:

```typescript
export interface Holding {
  symbol: string;
  name: string;
  sector: string;
  allocation: number;
  value: number;
  return: number;
  entryPrice: number;
}
```

- [ ] **Step 2: Add SP500_DATA and update MOCK_HOLDINGS in src/data.ts**

Add `SP500_DATA` after the `CHART_DATA` export (after line 143):

```typescript
// S&P 500 approximate indexed values over the same period (baseline 100)
export const SP500_DATA = [
  { name: 'Jan', value: 100 },
  { name: 'Feb', value: 102 },
  { name: 'Mar', value: 99  },
  { name: 'Apr', value: 104 },
  { name: 'May', value: 107 },
  { name: 'Jun', value: 109 },
  { name: 'Jul', value: 108 },
  { name: 'Aug', value: 113 },
  { name: 'Sep', value: 111 },
  { name: 'Oct', value: 116 },
  { name: 'Nov', value: 119 },
  { name: 'Dec', value: 122 },
];
```

- [ ] **Step 3: Update MOCK_HOLDINGS with entryPrice values**

Replace the `MOCK_HOLDINGS` export:

```typescript
export const MOCK_HOLDINGS: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.',       sector: 'Technology',             allocation: 42, value: 59997, return: 24.5,  entryPrice: 150 },
  { symbol: 'TSLA', name: 'Tesla, Inc.',       sector: 'Automotive',             allocation: 18, value: 25713, return: 112.8, entryPrice: 90  },
  { symbol: 'NVDA', name: 'NVIDIA Corp.',      sector: 'Semiconductors',         allocation: 15, value: 21427, return: 82.4,  entryPrice: 469 },
  { symbol: 'MSFT', name: 'Microsoft Corp.',   sector: 'Technology',             allocation: 10, value: 14285, return: 35.2,  entryPrice: 311 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.',   sector: 'Consumer Discretionary', allocation: 8,  value: 11428, return: 12.6,  entryPrice: 171 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.',    sector: 'Communication Services', allocation: 7,  value: 10000, return: -5.4,  entryPrice: 156 },
];
```

- [ ] **Step 4: Export SP500_DATA from data.ts — verify it's accessible**

`SP500_DATA` is already exported by the `export const` syntax above. Verify no TypeScript errors:

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/types.ts src/data.ts
git commit -m "feat: add SP500_DATA and entryPrice to Holding type + mock data"
```

---

## Task 3: App.tsx — Remove Portfolio, Update Shell

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Remove PortfolioView import and Portfolio nav item**

Remove line 64: `import { PortfolioView } from './views/PortfolioView';`

Remove from `navItems` array (lines 147–155) the Portfolio entry:
```typescript
// DELETE this line:
{ id: 'Portfolio', icon: Briefcase },
```

Also remove `Briefcase` from the lucide-react import at the top (line 10).

- [ ] **Step 2: Remove Portfolio case from renderView**

Remove from `renderView()`:
```typescript
// DELETE this case:
case 'Portfolio': return <PortfolioView user={user} />;
```

- [ ] **Step 3: Remove profile prop from DashboardView render call**

In `renderView()`, change:
```typescript
// FROM:
case 'Dashboard': return <DashboardView user={user} commentary={commentary} profile={profile} />;
// TO:
case 'Dashboard': return <DashboardView user={user} commentary={commentary} />;
```

- [ ] **Step 4: Update sidebar nav button styling to Neo-Terminal**

In the desktop sidebar nav buttons, replace `rounded-xl` with no rounding and update active indicator. Find the `<button>` inside `navItems.map()` and replace its className:

```typescript
className={cn(
  "w-full flex items-center gap-3 p-3 transition-all group relative font-headline text-xs tracking-widest uppercase",
  isActive
    ? "bg-surface-container text-primary-container border-l-2 border-primary-container"
    : "text-on-surface-variant hover:bg-surface-container/50 hover:text-on-surface border-l-2 border-transparent"
)}
```

Remove the `<motion.div layoutId="navActive" .../>` indicator (now handled by border-l-2).

- [ ] **Step 5: Update header and sidebar background classes**

In the `<motion.aside>` element, change `bg-sidebar-bg` to `bg-surface-low`.
In the `<header>` element, change `bg-page-bg/80` to `bg-surface/80`.
In the `<main>` element, change `bg-page-bg` to `bg-surface`.

The outer `<div>` wrapping the app:
```typescript
// FROM:
<div className="min-h-screen bg-page-bg flex flex-col md:flex-row">
// TO:
<div className="min-h-screen bg-surface flex flex-col md:flex-row">
```

- [ ] **Step 6: Update mobile bottom nav styling**

Find the mobile `<nav>` element. Replace its className:
```typescript
className="fixed bottom-0 left-0 right-0 h-20 bg-surface-low border-t border-outline/20 flex items-center justify-around px-4 z-50 shadow-[0_-4px_20px_rgba(0,255,204,.08)]"
```

Update the mobile nav button classes:
```typescript
className={cn(
  "flex flex-col items-center gap-1 transition-all font-headline text-[9px] tracking-widest uppercase",
  currentView === item.id
    ? "text-primary-container border-t-2 border-primary-container pt-0"
    : "text-outline hover:text-secondary"
)}
```

- [ ] **Step 7: Verify app still renders all remaining views**

```bash
npm run dev
```

Navigate to Reports, Education, Chat, Live Calls — all should render without errors. Dashboard nav item should work. Portfolio should no longer appear in nav.

- [ ] **Step 8: Commit**

```bash
git add src/App.tsx
git commit -m "feat: remove Portfolio view from nav, apply Neo-Terminal shell styling"
```

---

## Task 4: DashboardView — Hero + Performance vs S&P Chart

**Files:**
- Rewrite: `src/views/DashboardView.tsx`

This task writes the first two sections only. Subsequent tasks add the remaining sections.

- [ ] **Step 1: Write the new DashboardView scaffold with Hero section**

Replace the entire contents of `src/views/DashboardView.tsx`:

```typescript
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

const SLICE: Record<TimeRange, number> = { '1M': 1, '3M': 3, 'YTD': 12, 'MAX': 12 };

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
            <button className="font-headline text-[10px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-5 py-2.5 btn-glow">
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
            <p className="font-headline text-sm font-bold text-primary-container">+{verveTotal}%</p>
          </div>
          <div className="bg-surface-high p-4">
            <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">S&P 500</p>
            <p className="font-headline text-sm font-bold text-on-surface-variant">+{spxTotal}%</p>
          </div>
          <div className="bg-surface-high p-4">
            <p className="font-headline text-[8px] font-bold tracking-[.12em] uppercase text-outline mb-1">OUTPERFORMANCE</p>
            <p className="font-headline text-sm font-bold text-secondary">+{outperf}%</p>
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
```

- [ ] **Step 2: Verify Hero and chart render correctly**

```bash
npm run dev
```

- Dashboard should show the VERVE CAPITAL hero with `+142.8%` in neon green
- Dual-line chart should show Verve (solid cyan) vs S&P (dashed grey)
- Time range buttons should switch between views
- No TypeScript errors: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/views/DashboardView.tsx
git commit -m "feat: add dashboard hero and Verve vs S&P performance chart"
```

---

## Task 5: DashboardView — Recent Wins, Live Call, Market Brief

**Files:**
- Modify: `src/views/DashboardView.tsx`

Add sections 3–5 inside the `<div className="max-w-3xl mx-auto space-y-14">` in DashboardView, after the closing `</section>` of the performance chart.

- [ ] **Step 1: Add Recent Wins section**

Add after the performance chart `</section>`:

```typescript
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
```

- [ ] **Step 2: Add Live Call Countdown section**

The existing `MOCK_CALLS` data has a future call. Add this section:

```typescript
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
            <button className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-4 py-2 btn-glow flex-shrink-0">
              RESERVE_SPOT
            </button>
          </div>
        );
      })()}
```

- [ ] **Step 3: Add Market Brief section**

```typescript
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
```

- [ ] **Step 4: Verify sections 3–5 render**

```bash
npm run dev
```

- Recent Wins strip shows all symbols with green returns
- Live Call countdown shows Days/Hrs/Min with pink numbers
- Market Brief shows 3 cards with correct border colours and badges

- [ ] **Step 5: Commit**

```bash
git add src/views/DashboardView.tsx
git commit -m "feat: add recent wins, live call countdown, and market brief sections"
```

---

## Task 6: DashboardView — Research & Commentary + Portfolio Section

**Files:**
- Modify: `src/views/DashboardView.tsx`

Add the final two sections (6 and 7) inside the main `<div>`.

- [ ] **Step 1: Add Research & Commentary section**

Add after the Market Brief closing `</section>`:

```typescript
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

          {/* Locked: remaining commentary + reports */}
          {(commentary.length > 1 || MOCK_REPORTS.length > 1) && (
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
                <button className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-4 py-2 btn-glow mt-1">
                  UNLOCK_RESEARCH
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
```

- [ ] **Step 2: Add Portfolio section imports at the top of the file**

Add to the existing recharts import:
```typescript
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
```

- [ ] **Step 3: Add Portfolio section — free wall + paid content**

Add after the Research & Commentary closing `</section>`:

```typescript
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
              <button className="font-headline text-[9px] font-bold tracking-[.1em] uppercase bg-primary-container text-[#004535] px-5 py-2.5 btn-glow mt-1">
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
```

- [ ] **Step 4: Verify full page as Free user**

Log in as Free user (free@verve.com). Verify:
- Commentary: 1 post visible, rest locked with `[ACCESS_DENIED]` overlay
- Portfolio: blurred ghost + `UNLOCK_PORTFOLIO` button
- No console errors

- [ ] **Step 5: Verify full page as Paid user**

Log in as Paid user (paid@verve.com). Verify:
- Commentary: all posts visible
- Portfolio: donut chart renders, holdings table shows entry prices

- [ ] **Step 6: Commit**

```bash
git add src/views/DashboardView.tsx
git commit -m "feat: add research/commentary and paid-gated portfolio section to dashboard"
```

---

## Task 7: Delete PortfolioView

**Files:**
- Delete: `src/views/PortfolioView.tsx`

- [ ] **Step 1: Delete the file**

```bash
rm src/views/PortfolioView.tsx
```

- [ ] **Step 2: Verify no build errors**

```bash
npx tsc --noEmit
npm run dev
```

Expected: no TypeScript errors. App builds and all nav items work.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: remove PortfolioView — content merged into DashboardView"
```

---

## Self-Review

### Spec Coverage Check

| Spec requirement | Task |
|-----------------|------|
| Neo-Terminal design tokens + fonts | Task 1 |
| SP500_DATA | Task 2 |
| entryPrice on Holding | Task 2 |
| Remove PortfolioView | Task 3 + Task 7 |
| App shell styling | Task 3 |
| Hero section | Task 4 |
| Verve vs S&P dual chart | Task 4 |
| Time range toggles on chart | Task 4 |
| Recent wins strip | Task 5 |
| Live call countdown | Task 5 |
| Market brief 3 cards | Task 5 |
| Research & Commentary — post 1 free | Task 6 |
| Research & Commentary — rest locked | Task 6 |
| Portfolio free wall | Task 6 |
| Portfolio paid: donut + table + entry price | Task 6 |
| clip-corner + corner-bracket utilities | Task 1 |
| Space Grotesk `font-headline` class | Task 1 |
| [FUNCTIONAL_LABEL] badges | Tasks 4–6 |
| No kanji | All tasks ✓ |

### Type Consistency Check

- `Holding.entryPrice` defined in Task 2 Step 1, used in Task 6 Step 3 ✓
- `SP500_DATA` exported in Task 2 Step 2, imported in Task 4 Step 1 ✓
- `buildChartData` defined and used in same file ✓
- `TimeRange` type defined and used consistently ✓
- `MOCK_REPORTS` imported in Task 6 (needs to be in the import line in Task 4) ✓

### Placeholder Check

No TBDs or TODOs present. All code blocks are complete. ✓
