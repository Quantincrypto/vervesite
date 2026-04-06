# Dashboard & Portfolio Redesign — Design Spec

**Date:** 2026-04-06
**Branch:** feat/conversion-redesign

---

## Vision

Verve is a pre-fund investment showcase — not a data platform. The product exists to demonstrate the team's track record, build trust with prospective members, and convert free users to paid. Every design decision flows from that goal.

The two core pages have distinct identities:
- **Dashboard** — fund showcase. Proves the track record, builds trust, converts.
- **Portfolio** — fund positions. Shows the allocation and results; locks the "how" behind a paywall.

---

## Colour System

| Role | Colour | Hex | Usage |
|------|--------|-----|-------|
| Primary accent | Bright Teal | `#01F9C6` | Inception return stat, CTA buttons, chart endpoint dot only |
| Secondary accent | Light Blue | `#60a5fa` | Section bars, tags, countdown, links, chart line |
| Tertiary | Pale Blue | `#93c5fd` | Avatar initials, muted value stats |
| Gains | Green | `#22c55e` | Monthly gains, positive returns |
| Losses | Red | `#ef4444` | Negative returns |
| Body text | White/Slate | `#e2e8f0` / `#7a8ab0` | Content / muted labels |
| Card background | Navy | `#111827` / `#0d1425` | Widgets, page bg |

Teal appears in **at most 3 places per page** — it is a signature, not a brand flood.

---

## Dashboard

### Purpose
A logged-in landing page that functions as a fund pitch. The single question it answers: *"Why should I trust this fund and upgrade?"*

### Sections (top to bottom)

#### 1. Hero
- Fund name + tagline: *"We find the trades. You capture the gains."*
- Four stat blocks: **+142.8% since inception** (teal), **+12.4% this month** (green), **14,292 members** (pale blue), **3+ years track record** (pale blue)
- Primary CTA: `"See Our Full Portfolio"` — benefit-led, not generic
- Secondary link: `"Already a member? Sign in →"`
- Social proof badge: `"🔒 14,292 members trust our picks"`

#### 2. Verified Strip
- Single line: *"Track record verified since Jan 2023 · Performance calculated on real positions · Updated weekly"*
- Blue dot + pale blue text — subtle but credibility-building

#### 3. Recent Wins Ticker
- Inline strip: `TSLA +112.8% · NVDA +82.4% · AAPL +24.5% · MSFT +35.2% · AMZN +12.6%`
- Returns in green. Scannable proof at a glance.

#### 4. Performance Chart
- Area/line chart using `CHART_DATA`, Y-axis formatted as `%` growth (0% → +60%)
- KPIs above chart: Total Return (teal), This Month (green), Portfolio Value (pale blue)
- Light blue chart line with a single teal dot at the latest value
- No time range toggles (this is a showcase, not a tracker — MAX view only)

#### 5. Live Call Countdown
- Card with red "● Live Soon" badge, call title, date
- Countdown: Days / Hours / Minutes (light blue numbers)
- CTA: `"Reserve Your Spot"` (teal button)
- Border: subtle light blue glow

#### 6. AI Market Brief
- 3-card grid: headline + detail + analyst stance (e.g. `"→ We're positioned long"`)
- Framed as *"Our analysts' take"* — not raw market data

#### 7. Analyst Commentary
- Post 1 — fully visible. Includes analyst avatar (initial), name, role badge, date, category tag, title, excerpt.
- Post 2+ — blurred with lock overlay: `"🔒 Members only / Upgrade to read the full analysis"` + teal `"Unlock All Commentary"` button
- Hover: light blue border glow on post cards

### Free vs Paid
| Element | Free | Paid |
|---------|------|------|
| Hero, Verified strip, Wins ticker | Visible | Visible |
| Performance chart | Visible | Visible |
| Live call countdown | Visible | Visible + join link active |
| AI Market Brief | Visible | Visible |
| Commentary post 1 | Visible | Visible |
| Commentary post 2+ | Blurred + upgrade overlay | Visible |

---

## Portfolio

### Purpose
Show the fund's recommended allocation and track record. Prove results are real. Lock the specific picks behind the paywall so free users are incentivised to upgrade.

### Sections (top to bottom)

#### 1. Stats Row
Four KPI cards: **Total Return** (teal), **This Month** (green), **Portfolio Value** (slate), **Best Holding** (locked for free — shows `🔒 ???`, visible for paid)

#### 2. Recommended Allocation (Donut Chart)
- Recharts `PieChart` with `innerRadius` for donut effect (consistent with existing chart library)
- Legend with colour-coded bars per holding: symbol, allocation bar, percentage
- **Free users:** entire section blurred with upgrade overlay: *"Unlock our allocation"*
- **Paid users:** full donut + legend visible
- Colours follow teal → light blue → steel teal → navy progression (not random)

#### 3. Performance Since Inception
- Line chart with time range toggles: `1W · 1M · 3M · YTD · MAX`
- Active toggle styled with teal background
- **Visible to all users** — this is the social proof that hooks free users

#### 4. Live Positions Table
- Columns: Asset (symbol + name), Allocation %, Return %
- **Free users:** rows replaced with skeleton pulse animation + single upgrade overlay at bottom of table: *"See our full portfolio — entry prices, weightings & rationale"*
- **Paid users:** full table including entry price column
- Requires adding `entryPrice: number` to the `Holding` type and `MOCK_HOLDINGS` data

### Free vs Paid
| Element | Free | Paid |
|---------|------|------|
| Stats row (return, month) | Visible | Visible |
| Best Holding stat | `🔒 ???` | TSLA (real value) |
| Donut allocation chart | Blurred + overlay | Visible |
| Performance curve | Visible | Visible |
| Holdings table | Skeleton + overlay | Full table |

---

## Data & Chart Fix

The existing `CHART_DATA` uses indexed values (100–160). Both charts currently display these as raw numbers or incorrectly as `$` values.

**Fix:** Y-axis formatter should render as percentage growth: `(value - 100) + '%'` so `100 → 0%`, `160 → +60%`.

The Dashboard chart shows the **fund's track record** — no dollar amounts.
The Portfolio chart uses the same `CHART_DATA`. Time-range toggles slice the array: `MAX` = all 12 points, `YTD` = last 12, `3M` = last 3, `1M` = last 1, `1W` = last 1. With mock data all short ranges will show minimal points — this is acceptable for now and will improve when real data is connected.

---

## Conversion Flow

Every locked element uses the same CTA pattern:
1. **Lock icon** — visual signal
2. **Benefit statement** — what they get, not "Upgrade"
3. **Teal button** — consistent action colour across all upgrade prompts

Upgrade button copy by location:
- Commentary: `"Unlock All Commentary"`
- Portfolio chart: `"See Our Full Portfolio"`
- Holdings table: `"See Positions & Entry Prices"`

---

## Out of Scope

The following were considered and explicitly excluded:
- Live market indices bar (S&P, NASDAQ, DOW, VIX)
- Sector heat map
- Top movers widget
- Fear & Greed gauge
- Market breadth indicators

These belong on a data platform. Verve is a fund showcase.
