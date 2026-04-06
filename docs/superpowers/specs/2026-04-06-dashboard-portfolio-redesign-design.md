# Dashboard Redesign — Design Spec

**Date:** 2026-04-06
**Branch:** feat/conversion-redesign

---

## Vision

Verve is a pre-fund investment showcase — not a data platform. One page tells the whole story: we beat the market, here's the proof, here's how to see exactly what we hold.

The conversion funnel is built into the scroll:
1. Free users see the fund outperforming the S&P 500 → compelling proof
2. They see the wins, the commentary, the calls → trust builds
3. They hit the portfolio section → locked → they upgrade

---

## Page Structure

**One page replaces both Dashboard and Portfolio views.** The Portfolio view in the sidebar nav is removed or redirects here. The single page is named **Dashboard**.

---

## Design System — "Neo-Terminal"

Based on stitch.zip reference. Sharp, technical, high-contrast. No rounded corners, no soft shadows.

### Fonts

| Role | Font |
|------|------|
| Headlines, labels, badges | Space Grotesk |
| Body text | Inter |

Add to `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
```

### Colour Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#a8ffe1` | Primary text glow, icon tints |
| `primary-container` | `#00fcca` | The big inception return number, CTA buttons, Verve chart line |
| `secondary` | `#fc64ca` | Monthly gain, countdown numbers, secondary card accents |
| `tertiary` | `#e69dff` | Third-level card accents |
| `surface` | `#0a0e14` | Page background |
| `surface-low` | `#0f141a` | Chart cards, strip cards |
| `surface-container` | `#151a21` | Brief/commentary cards |
| `surface-high` | `#1b2028` | Stat cells, countdown units |
| `outline` | `#44484f` | Muted labels, ghost borders, S&P line on chart |
| `on-surface` | `#f1f3fc` | Primary body text |
| `on-surface-variant` | `#a8abb3` | Secondary body text |

### Shape & Geometry

- **0px border radius everywhere**
- **Clipped corner:** `clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`
- **Corner bracket:** `::after` pseudo with 1px top + right border in `outline/30`
- **Left-border accent:** cards use `border-l` in `primary/20` or `secondary/20`, brightens on hover

### Background

Tech grid on page body:
```css
background-image:
  linear-gradient(rgba(68,72,79,.08) 1px, transparent 1px),
  linear-gradient(90deg, rgba(68,72,79,.08) 1px, transparent 1px);
background-size: 24px 24px;
```

Dot grid inside chart cards:
```css
background-image: radial-gradient(circle at 2px 2px, rgba(68,72,79,.15) 1px, transparent 0);
background-size: 16px 16px;
```

### Elevation — Neon Glows Only

- Big number glow: `text-shadow: 0 0 20px rgba(0,252,202,.4)`
- CTA button: `box-shadow: inset 0 0 8px rgba(0,255,204,.3)`
- Chart SVG: `filter: drop-shadow(0 0 8px rgba(0,252,202,.25))`
- Bottom nav: `box-shadow: 0 -4px 20px rgba(0,255,204,.08)`

### Labels & Badges

Space Grotesk, 9px, uppercase, `outline` colour. Every section gets a code top-right:
- Hero → `[SYSTEM_OPERATIONAL]`
- Performance chart → `[SEC_PERF: A-01]`
- Recent wins → `[VERIFIED]`
- Market Brief → `[ANALYST_FEED]`
- Commentary → `[SEC_BRIEF: B-02]`
- Portfolio (locked) → `[SEC_PORT: C-01]`

Status tags use bracket notation: `[LONG]`, `[BULLISH]`, `[REDUCE]`, `[ACCESS_DENIED]`.

No kanji or Japanese characters. English only.

### Navigation

Bottom nav bar (fixed):
- Active: top 2px `primary-container` border, `primary-container/8` bg, inner glow
- Inactive: `outline` colour, hover to `secondary`

### Buttons

- **Primary:** `primary-container` bg, `#004535` text, 0px radius, inner glow
- **Ghost:** `outline` border, no fill

---

## Sections (top to bottom)

### 1. Hero

- Tag: `[SYSTEM_OPERATIONAL]` — Space Grotesk 9px, `primary`
- Title: `VERVE CAPITAL` — Space Grotesk bold, uppercase, large
- Background ghost text: `VERVE` in huge `primary/6` opacity
- Return block (left-border accent):
  - Label: `RETURN SINCE INCEPTION` — 9px uppercase `outline`
  - Number: `+142.8%` — Space Grotesk 52px bold, `primary-container`, neon glow
- Badge: `[CORE_ALPHA]` — `secondary` colour top-right

---

### 2. Performance vs S&P 500 [FREE]

Section title: `PERFORMANCE VS S&P 500` + `[SEC_PERF: A-01]`

**This is the centrepiece of the free experience.** A dual-line chart:
- **Verve line:** `primary-container` (`#00fcca`), stroke-width 2, glow, pulsing endpoint dot
- **S&P 500 line:** `outline` (`#44484f`), stroke-width 1.5, dashed, no glow — clearly secondary

Stat strip below chart (3 cells in `surface-high`):
- `OUR RETURN` → value in `primary-container` (e.g. `+142.8%`)
- `S&P 500` → value in `outline` (e.g. `+42.1%`)
- `OUTPERFORMANCE` → value in `secondary` (e.g. `+100.7%`)

Time range toggles: `[1M]` `[3M]` `[YTD]` `[MAX]` — active in `primary-container` bg, inactive in `outline`

**Data note:** Add `SP500_DATA` array to `data.ts` with approximate S&P 500 index values for the same time period as `CHART_DATA`. Y-axis: `(value - 100) + '%'` formatter showing % growth from a common baseline of 0%.

---

### 3. Recent Wins Strip [FREE]

Section title: `RECENT WINS` + `[VERIFIED]`

Strip card (`surface-low`), tag `[CLOSED_POS]`, all symbols with returns in `primary`:
`TSLA +112.8% · NVDA +82.4% · AAPL +24.5% · MSFT +35.2% · AMZN +12.6%`

---

### 4. Live Call Countdown [FREE]

Left-border: `secondary/30`. Red `[● LIVE_SOON]` badge, call title, subtitle "Members only · 14,292 joining", countdown numbers in `secondary`, `Reserve_Spot` CTA button.

---

### 5. Market Brief [FREE]

Section accent bar: `secondary` (pink — distinguishes from chart section).
Section title: `MARKET BRIEF` + `[ANALYST_FEED]`

3 stacked cards with left-border + corner bracket:
- Card 1: cyan border → `[LONG]` badge
- Card 2: pink border → `[BULLISH]` badge
- Card 3: muted border → `[REDUCE]` badge

Each: uppercase headline, status badge, body text, `Source · timestamp` footer.

---

### 6. Research & Commentary [FREE post 1, PAID rest]

Section title: `RESEARCH & COMMENTARY` + `[SEC_BRIEF: B-02]`

Commentary posts and long-form research reports are unified into one feed — both are analyst-written content, the distinction is internal only.

- Post 1 (commentary): fully visible — avatar box (initial), analyst name, role, date, category tag, uppercase title, excerpt
- Report card (after commentary): shows company name, sector tag, date, description excerpt — same lock treatment as commentary post 2+
- Post 2+ / remaining reports: blurred (`opacity-35`) + `[ACCESS_DENIED]` overlay → `Unlock_Research` button

Each card: left-border accent (`primary/20`), corner bracket detail, uppercase title, body excerpt.

---

### 7. Full Portfolio [PAID WALL]

Section title: `PORTFOLIO ALLOCATION` + `[SEC_PORT: C-01]`

This entire section is locked for free users — a single blurred preview with one upgrade overlay.

**Free users see:**
- Section header (visible)
- Blurred/greyed content below — ghost of the donut chart and table rows
- Centered overlay: `[ACCESS_DENIED]` label, `MEMBERS ONLY` title, description *"See our exact positions, weightings & entry prices"*, `Unlock_Portfolio` button

**Paid users see:**

**7a. Stats row** (4 cells, `surface-high`):
Total Return (`primary-container`), This Month (`secondary`), Portfolio Value (white), Best Holding (`primary`)

**7b. Donut allocation chart:**
- Recharts `PieChart` with `innerRadius`, clipped corner card, dot-grid overlay
- Colours: `primary-container` → `secondary` → `tertiary` → `outline` per slice
- Legend: symbol + allocation bar + percentage per holding

**7c. Live positions table:**
- Columns: Asset (symbol + name + sector), Allocation %, Return %, Entry Price
- `surface-container` rows, left-border fades in on hover
- Requires `entryPrice: number` added to `Holding` type and `MOCK_HOLDINGS`

---

## Free vs Paid Summary

| Section | Free | Paid |
|---------|------|------|
| Hero | Visible | Visible |
| Performance vs S&P chart | Visible | Visible |
| Recent Wins | Visible | Visible |
| Live Call | Visible (CTA inactive) | Active link |
| Market Brief | Visible | Visible |
| Research & Commentary post 1 | Visible | Visible |
| Research & Commentary post 2+ | Blurred + overlay | Visible |
| Full Portfolio section | Blurred ghost + overlay | Full |

---

## Data Changes Required

1. **Add `SP500_DATA`** to `data.ts` — 12 monthly data points indexed from 100 (same baseline as `CHART_DATA`) representing approximate S&P 500 growth over the same period
2. **Add `entryPrice: number`** to `Holding` interface in `types.ts` and populate in `MOCK_HOLDINGS`
3. **Remove `PortfolioView`** — content merged into `DashboardView`. Delete `src/views/PortfolioView.tsx` and remove from nav/router

---

## Out of Scope

- Live market indices bar, sector heat map, movers, Fear & Greed — data platform features, not a fund showcase
- Kanji / Japanese characters
- Separate Portfolio page
