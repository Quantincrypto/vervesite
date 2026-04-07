# Fund Scorecard Section — Design Spec

**Date:** 2026-04-07
**Branch:** feat/conversion-redesign

---

## Overview

Add a "Fund Scorecard" section to the Dashboard, replacing the existing "Recent Wins" strip. The section shows live performance metrics pulled from the Trading 212 API, comparing Verve Capital against the S&P 500. The goal is to prove long-term outperformance — not trading frequency — to prospective members and future LPs.

---

## Context & Goals

Verve is a long-term buy-and-hold fund, not a short-term trading desk. The credibility story is **"we compound better than the S&P 500 year after year"**. Stats like win rate are not relevant; what matters is CAGR, alpha, risk-adjusted return, and drawdown discipline.

The scorecard is visible to **all users** (free and paid). It's a conversion tool — numbers do the selling.

---

## Dashboard Changes

### Remove
- The entire "Recent Wins" section (the ticker strip with TSLA +112.8%, NVDA +82.4%, etc.)

### Add — "Fund Scorecard" section
Inserted between the Performance vs S&P 500 chart and the Live Call Countdown.

---

## Data Source

**Trading 212 API** — client-side fetch using a personal API key stored in a `.env` variable (`VITE_T212_API_KEY`). The key is read-only. This is acceptable for the current stage; a server-side proxy should be added before public launch.

Endpoints used:
- `GET /api/v0/history/orders` — closed positions for CAGR, alpha, drawdown
- `GET /api/v0/portfolio` — current open positions (for live context)

All computed metrics are derived from order history. S&P 500 benchmark data uses the existing `SP500_DATA` constant already in `src/data.ts` — no external call needed for V1.

---

## Metrics Displayed

| Metric | Description | Source |
|---|---|---|
| CAGR | Annualised return since inception | Computed from T212 order history |
| Alpha | CAGR minus S&P 500 CAGR | Computed vs benchmark |
| Max Drawdown | Worst peak-to-trough decline | Computed from T212 order history |
| Sharpe Ratio | Risk-adjusted return (annualised) | Computed from T212 order history |

---

## Layout

Three-column grid: **Metric label** | **Verve Capital** | **S&P 500**

- Column headers: Verve in teal with teal underline; S&P in muted grey
- Each metric is one row
- **Alpha row** spans both value columns — displayed as one large number with a badge ("per year above S&P"). This is the headline number and gets the most visual weight
- Max Drawdown shows both values so users can see Verve held up better than S&P in downturns
- Section tagged `[T212_LIVE]` in top-right to signal live data

---

## Design Tokens

Follows existing Neo-Terminal design system:
- `bg-surface-low` / `bg-surface-container` for cells
- `text-primary-container` (`#00fcca`) for Verve values and teal glow
- `text-secondary` (`#fc64ca`) for drawdown (risk, not a bad number — just contextual)
- `text-outline` for S&P values and labels
- Section header uses the same `w-1 h-4 bg-primary-container` bar pattern as other dashboard sections
- `clip-corner` and `corner-bracket` on the outer container

---

## Loading State

While the T212 API call is in-flight, each value cell shows a `<Skeleton />` component (already exists in the codebase at `src/components/Skeleton.tsx`). The section header and metric labels render immediately.

---

## Error State

If the API call fails (network error, invalid key, rate limit), the section renders with placeholder dashes (`—`) and a small `[DATA_UNAVAILABLE]` tag. No hard crash. The section remains visible so the layout doesn't shift.

---

## Component Structure

```
DashboardView.tsx
  └── FundScorecard.tsx          (new component)
        ├── useFundStats.ts      (new hook — fetches T212, computes metrics)
        └── Skeleton (existing)
```

`FundScorecard` is a standalone component so it can be reused or moved to a dedicated Stats page later.

`useFundStats` handles:
- Fetching T212 order history
- Computing CAGR, alpha, max drawdown, Sharpe ratio
- Fetching S&P 500 benchmark (hardcoded initially, live later)
- Returning `{ stats, loading, error }`

---

## Out of Scope

- Server-side API proxy (future work before public launch)
- Historical S&P 500 live feed (hardcoded benchmark values for now)
- Dedicated "Stats" sidebar page (possible future feature)
- The other 4 selected features: Watchlist, Trade Thesis Cards, Upgrade Funnel, Alerts (separate specs)
