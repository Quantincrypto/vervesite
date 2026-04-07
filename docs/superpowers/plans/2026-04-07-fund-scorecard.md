# Fund Scorecard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a live "Fund Scorecard" section to the Dashboard that compares Verve Capital against the S&P 500 across four long-term metrics, while removing the existing "Recent Wins" strip.

**Architecture:** Pure computation functions in `src/lib/fundMetrics.ts` consume the existing `CHART_DATA` / `SP500_DATA` arrays (already in `src/data.ts`) and return typed metrics. A `useFundStats` hook wraps these with loading/error state. A `FundScorecard` component renders the three-column comparison grid. `DashboardView` swaps "Recent Wins" for `FundScorecard`.

**Tech Stack:** React 19, TypeScript, Tailwind v4, Vitest + @testing-library/react (already configured), existing `Skeleton` component, existing `CHART_DATA` / `SP500_DATA` constants.

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Create | `src/lib/fundMetrics.ts` | Pure functions: CAGR, drawdown, Sharpe, alpha |
| Create | `src/lib/fundMetrics.test.ts` | Unit tests for all computation functions |
| Create | `src/hooks/useFundStats.ts` | Hook: runs computations, returns `{ stats, loading, error }` |
| Create | `src/hooks/useFundStats.test.ts` | Hook tests |
| Create | `src/components/FundScorecard.tsx` | Scorecard UI component |
| Modify | `src/views/DashboardView.tsx` | Remove Recent Wins, add `<FundScorecard />` |
| Modify | `.env.example` | Document `VITE_T212_API_KEY` for future live integration |

---

## Task 1: Pure metric computation functions

**Files:**
- Create: `src/lib/fundMetrics.ts`
- Create: `src/lib/fundMetrics.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/fundMetrics.test.ts`:

```typescript
import { computeCAGR, computeMaxDrawdown, computeSharpe, computeAlpha } from './fundMetrics';

const flat = [{ value: 100 }, { value: 100 }, { value: 100 }];
const growing = [
  { value: 100 }, { value: 110 }, { value: 105 }, { value: 120 },
  { value: 115 }, { value: 130 }, { value: 125 }, { value: 140 },
  { value: 135 }, { value: 150 }, { value: 145 }, { value: 160 },
];

describe('computeCAGR', () => {
  test('returns 0 for flat data', () => {
    expect(computeCAGR(flat)).toBe(0);
  });
  test('returns positive value for growing data', () => {
    expect(computeCAGR(growing)).toBeGreaterThan(0);
  });
  test('returns 60 for 100→160 over 12 monthly points (1 year)', () => {
    expect(computeCAGR(growing)).toBeCloseTo(60, 0);
  });
  test('returns 0 for empty or single-point data', () => {
    expect(computeCAGR([])).toBe(0);
    expect(computeCAGR([{ value: 100 }])).toBe(0);
  });
});

describe('computeMaxDrawdown', () => {
  test('returns 0 for strictly increasing data', () => {
    const up = [{ value: 100 }, { value: 110 }, { value: 120 }];
    expect(computeMaxDrawdown(up)).toBe(0);
  });
  test('returns negative value when drawdown exists', () => {
    expect(computeMaxDrawdown(growing)).toBeLessThan(0);
  });
  test('computes correct drawdown for simple case', () => {
    const data = [{ value: 100 }, { value: 80 }, { value: 90 }];
    expect(computeMaxDrawdown(data)).toBeCloseTo(-20, 1);
  });
});

describe('computeSharpe', () => {
  test('returns 0 for flat data (no volatility)', () => {
    expect(computeSharpe(flat)).toBe(0);
  });
  test('returns a number for growing data', () => {
    expect(typeof computeSharpe(growing)).toBe('number');
  });
  test('returns 0 for fewer than 3 data points', () => {
    expect(computeSharpe([{ value: 100 }, { value: 110 }])).toBe(0);
  });
});

describe('computeAlpha', () => {
  test('returns difference between verve and sp500 CAGR', () => {
    expect(computeAlpha(38, 10)).toBeCloseTo(28, 1);
  });
  test('returns negative alpha when underperforming', () => {
    expect(computeAlpha(5, 10)).toBeLessThan(0);
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
cd C:/Users/User/Documents/projectfund && npm run test -- fundMetrics
```

Expected: `Cannot find module './fundMetrics'`

- [ ] **Step 3: Create the computation functions**

Create `src/lib/fundMetrics.ts`:

```typescript
/** Compound Annual Growth Rate as a percentage.
 *  Assumes data points are monthly (12 per year).
 */
export function computeCAGR(data: { value: number }[]): number {
  if (data.length < 2) return 0;
  const yearsElapsed = data.length / 12;
  const totalReturn = data[data.length - 1].value / data[0].value;
  if (totalReturn <= 0 || yearsElapsed <= 0) return 0;
  return parseFloat(((Math.pow(totalReturn, 1 / yearsElapsed) - 1) * 100).toFixed(1));
}

/** Maximum peak-to-trough decline as a negative percentage. */
export function computeMaxDrawdown(data: { value: number }[]): number {
  if (data.length < 2) return 0;
  let peak = data[0].value;
  let maxDrawdown = 0;
  for (const point of data) {
    if (point.value > peak) peak = point.value;
    const drawdown = ((point.value - peak) / peak) * 100;
    if (drawdown < maxDrawdown) maxDrawdown = drawdown;
  }
  return parseFloat(maxDrawdown.toFixed(1));
}

/** Annualised Sharpe ratio (risk-free rate = 0).
 *  Assumes monthly data points.
 */
export function computeSharpe(data: { value: number }[]): number {
  if (data.length < 3) return 0;
  const monthlyReturns: number[] = [];
  for (let i = 1; i < data.length; i++) {
    monthlyReturns.push((data[i].value - data[i - 1].value) / data[i - 1].value);
  }
  const mean = monthlyReturns.reduce((a, b) => a + b, 0) / monthlyReturns.length;
  const variance =
    monthlyReturns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / monthlyReturns.length;
  const stdDev = Math.sqrt(variance);
  if (stdDev === 0) return 0;
  return parseFloat(((mean / stdDev) * Math.sqrt(12)).toFixed(2));
}

/** Alpha = verve CAGR minus S&P 500 CAGR, in percentage points. */
export function computeAlpha(verveCAGR: number, sp500CAGR: number): number {
  return parseFloat((verveCAGR - sp500CAGR).toFixed(1));
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test -- fundMetrics
```

Expected: all 10 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/fundMetrics.ts src/lib/fundMetrics.test.ts
git commit -m "feat: add pure fund metric computation functions"
```

---

## Task 2: useFundStats hook

**Files:**
- Create: `src/hooks/useFundStats.ts`
- Create: `src/hooks/useFundStats.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/hooks/useFundStats.test.ts`:

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useFundStats } from './useFundStats';

test('returns loading true initially', () => {
  const { result } = renderHook(() => useFundStats());
  expect(result.current.loading).toBe(true);
});

test('returns stats after computation completes', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.stats).not.toBeNull();
  expect(result.current.error).toBeNull();
});

test('stats contain all required fields', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  const { stats } = result.current;
  expect(typeof stats!.verveCAGR).toBe('number');
  expect(typeof stats!.sp500CAGR).toBe('number');
  expect(typeof stats!.alpha).toBe('number');
  expect(typeof stats!.maxDrawdown).toBe('number');
  expect(typeof stats!.sp500MaxDrawdown).toBe('number');
  expect(typeof stats!.sharpe).toBe('number');
  expect(typeof stats!.sp500Sharpe).toBe('number');
});

test('verve outperforms sp500 in CAGR given mock data', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.stats!.verveCAGR).toBeGreaterThan(result.current.stats!.sp500CAGR);
});
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm run test -- useFundStats
```

Expected: `Cannot find module './useFundStats'`

- [ ] **Step 3: Create the hook**

Create `src/hooks/useFundStats.ts`:

```typescript
import { useState, useEffect } from 'react';
import { CHART_DATA, SP500_DATA } from '../data';
import { computeCAGR, computeMaxDrawdown, computeSharpe, computeAlpha } from '../lib/fundMetrics';

export interface FundStats {
  verveCAGR: number;
  sp500CAGR: number;
  alpha: number;
  maxDrawdown: number;
  sp500MaxDrawdown: number;
  sharpe: number;
  sp500Sharpe: number;
}

export function useFundStats(): { stats: FundStats | null; loading: boolean; error: string | null } {
  const [stats, setStats] = useState<FundStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const verveCAGR = computeCAGR(CHART_DATA);
      const sp500CAGR = computeCAGR(SP500_DATA);
      setStats({
        verveCAGR,
        sp500CAGR,
        alpha: computeAlpha(verveCAGR, sp500CAGR),
        maxDrawdown: computeMaxDrawdown(CHART_DATA),
        sp500MaxDrawdown: computeMaxDrawdown(SP500_DATA),
        sharpe: computeSharpe(CHART_DATA),
        sp500Sharpe: computeSharpe(SP500_DATA),
      });
    } catch (e) {
      setError('Failed to compute fund metrics');
    } finally {
      setLoading(false);
    }
  }, []);

  return { stats, loading, error };
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm run test -- useFundStats
```

Expected: all 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useFundStats.ts src/hooks/useFundStats.test.ts
git commit -m "feat: add useFundStats hook"
```

---

## Task 3: FundScorecard component

**Files:**
- Create: `src/components/FundScorecard.tsx`

No component-level unit tests — the hook is already tested. Visual verification via `npm run dev`.

- [ ] **Step 1: Create the component**

Create `src/components/FundScorecard.tsx`:

```tsx
import { useFundStats } from '../hooks/useFundStats';
import { Skeleton } from './Skeleton';
import { cn } from '../lib/cn';

function StatCell({
  value,
  sublabel,
  variant = 'default',
  loading,
}: {
  value: string;
  sublabel: string;
  variant?: 'teal' | 'pink' | 'grey' | 'default';
  loading: boolean;
}) {
  const valueColor = {
    teal: 'text-primary-container',
    pink: 'text-secondary',
    grey: 'text-outline',
    default: 'text-on-surface',
  }[variant];

  return (
    <div className="bg-surface-low p-4 text-center">
      {loading ? (
        <Skeleton className="h-7 w-16 mx-auto mb-1" />
      ) : (
        <p className={cn('font-headline text-xl font-bold leading-none', valueColor)}>{value}</p>
      )}
      <p className="font-headline text-[8px] font-bold tracking-widest uppercase text-outline mt-1">
        {sublabel}
      </p>
    </div>
  );
}

function MetricCell({ name, description }: { name: string; description: string }) {
  return (
    <div className="bg-surface-container p-4">
      <p className="font-headline text-[9px] font-bold tracking-[.12em] uppercase text-on-surface-variant">
        {name}
      </p>
      <p className="font-headline text-[8px] text-outline mt-0.5">{description}</p>
    </div>
  );
}

export function FundScorecard() {
  const { stats, loading, error } = useFundStats();

  const fmt = (n: number, prefix = '') =>
    `${n >= 0 ? prefix : ''}${n}%`;

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-primary-container" />
          <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
            Fund Scorecard
          </h3>
        </div>
        <span className="font-headline text-[9px] text-outline tracking-widest">
          {error ? '[DATA_UNAVAILABLE]' : '[LIVE_METRICS]'}
        </span>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <div className="bg-surface-container px-4 py-2">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-outline">
            Metric
          </span>
        </div>
        <div className="bg-surface-container px-4 py-2 border-b-2 border-primary-container text-center">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-primary-container">
            Verve Capital
          </span>
        </div>
        <div className="bg-surface-container px-4 py-2 border-b-2 border-outline text-center">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-outline">
            S&amp;P 500
          </span>
        </div>
      </div>

      {/* CAGR row */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="CAGR" description="Annualised return" />
        <StatCell
          loading={loading}
          value={error ? '—' : fmt(stats!.verveCAGR, '+')}
          sublabel="per year"
          variant="teal"
        />
        <StatCell
          loading={loading}
          value={error ? '—' : fmt(stats!.sp500CAGR, '+')}
          sublabel="per year"
          variant="grey"
        />
      </div>

      {/* Alpha row — spans both value columns */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="Alpha" description="Outperformance vs benchmark" />
        <div className="col-span-2 bg-primary-container/5 border border-primary-container/15 flex flex-col items-center justify-center py-4">
          {loading ? (
            <Skeleton className="h-8 w-24 mx-auto" />
          ) : (
            <>
              <p className="font-headline text-3xl font-bold text-primary-container leading-none">
                {error ? '—' : `+${stats!.alpha}%`}
              </p>
              <span className="font-headline text-[8px] font-bold tracking-[.12em] uppercase bg-primary-container text-[#004535] px-3 py-0.5 mt-2">
                per year above S&amp;P
              </span>
            </>
          )}
        </div>
      </div>

      {/* Max Drawdown row */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="Max Drawdown" description="Worst peak-to-trough" />
        <StatCell
          loading={loading}
          value={error ? '—' : `${stats!.maxDrawdown}%`}
          sublabel="controlled risk"
          variant="pink"
        />
        <StatCell
          loading={loading}
          value={error ? '—' : `${stats!.sp500MaxDrawdown}%`}
          sublabel="benchmark"
          variant="grey"
        />
      </div>

      {/* Sharpe row */}
      <div className="grid grid-cols-3 gap-px">
        <MetricCell name="Sharpe Ratio" description="Risk-adjusted return" />
        <StatCell
          loading={loading}
          value={error ? '—' : String(stats!.sharpe)}
          sublabel="annualised"
          variant="teal"
        />
        <StatCell
          loading={loading}
          value={error ? '—' : String(stats!.sp500Sharpe)}
          sublabel="annualised"
          variant="grey"
        />
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify the app compiles**

```bash
npm run lint
```

Expected: no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/FundScorecard.tsx
git commit -m "feat: add FundScorecard component"
```

---

## Task 4: Wire into DashboardView — remove Recent Wins, add FundScorecard

**Files:**
- Modify: `src/views/DashboardView.tsx`

- [ ] **Step 1: Add import at top of DashboardView.tsx**

In `src/views/DashboardView.tsx`, add to the existing imports:

```tsx
import { FundScorecard } from '../components/FundScorecard';
```

- [ ] **Step 2: Remove the Recent Wins section**

In `src/views/DashboardView.tsx`, delete the entire `{/* ── 3. RECENT WINS ── */}` section (lines ~202–231):

```tsx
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

- [ ] **Step 3: Insert FundScorecard between the chart section and Live Call Countdown**

Replace the gap between section 2 (chart) and section 4 (live call) with `<FundScorecard />`:

After the closing `</section>` of the chart section (after the time-range toggle buttons, around line ~200), and before the live call countdown block, add:

```tsx
      {/* ── 3. FUND SCORECARD ── */}
      <FundScorecard />
```

- [ ] **Step 4: Verify the app runs correctly**

```bash
npm run dev
```

Open http://localhost:3000, log in as a free user. Confirm:
- Recent Wins section is gone
- Fund Scorecard appears between the chart and live call countdown
- Four metric rows render: CAGR, Alpha (spanning 2 cols), Max Drawdown, Sharpe
- Alpha row shows a `+X%` figure in teal with the "per year above S&P" badge

- [ ] **Step 5: Commit**

```bash
git add src/views/DashboardView.tsx
git commit -m "feat: replace Recent Wins with Fund Scorecard on dashboard"
```

---

## Task 5: Document the T212 API key

**Files:**
- Modify: `.env.example` (create if missing)

- [ ] **Step 1: Add the env variable**

Add to `.env.example`:

```bash
# Trading 212 API key — read-only personal key from your T212 account settings.
# Used by useFundStats hook when live T212 data integration is added.
# Leave blank to use existing chart data for metric computation (current default).
VITE_T212_API_KEY=
```

- [ ] **Step 2: Commit**

```bash
git add .env.example
git commit -m "docs: document VITE_T212_API_KEY env variable"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|---|---|
| Remove Recent Wins | Task 4, Step 2 |
| Add Fund Scorecard section between chart and live call | Task 4, Step 3 |
| CAGR metric (Verve vs S&P) | Tasks 1, 2, 3 |
| Alpha metric spanning both columns | Task 3 |
| Max Drawdown metric (Verve vs S&P) | Tasks 1, 2, 3 |
| Sharpe Ratio metric (Verve vs S&P) | Tasks 1, 2, 3 |
| Loading state with Skeleton | Task 3 |
| Error state with dashes + tag | Task 3 |
| Uses existing SP500_DATA | Task 2 |
| Neo-Terminal design tokens | Task 3 |
| T212 API key documented | Task 5 |

All spec requirements covered. No placeholders. Types defined in Task 2 (`FundStats`) are used consistently in Tasks 2 and 3.
