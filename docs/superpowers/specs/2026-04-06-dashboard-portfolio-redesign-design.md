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

## Design System — "Neo-Terminal"

Based on the stitch.zip reference design. Sharp, technical, high-contrast. No rounded corners, no soft shadows. Neon accents on a void-black canvas.

### Fonts

| Role | Font | Usage |
|------|------|-------|
| Headlines, labels, badges | Space Grotesk | Section titles, KPIs, tags, nav items, buttons |
| Body | Inter | Commentary excerpts, descriptions, muted text |

Add to `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
```

### Colour Tokens

Update `tailwind.config.js` (or equivalent) with:

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#a8ffe1` | Primary text glow, icon tints |
| `primary-container` | `#00fcca` | The one big number (inception return), CTA buttons, chart line endpoint |
| `secondary` | `#fc64ca` | Monthly gain stat, countdown numbers, secondary card left-border, alert badges |
| `tertiary` | `#e69dff` | Tertiary card accents (third brief card) |
| `surface` | `#0a0e14` | Page background |
| `surface-low` | `#0f141a` | Chart cards, wins strip |
| `surface-container` | `#151a21` | Brief cards, commentary cards |
| `surface-high` | `#1b2028` | Stat strip cells, countdown units |
| `surface-highest` | `#20262f` | Deepest nested elements |
| `outline` | `#44484f` | Muted labels, section codes, ghost borders |
| `on-surface` | `#f1f3fc` | Primary body text |
| `on-surface-variant` | `#a8abb3` | Secondary body text |

### Shape & Geometry

- **Border radius: 0px everywhere.** No `rounded-*` classes.
- **Clipped corner:** Cards use `clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)` on the top-right corner.
- **Corner bracket detail:** Cards get a 2px top + right border in `outline/30` at the top-right corner using an `::after` pseudo-element.
- **Left-border accent:** Commentary/brief cards use `border-l-1` coloured with `primary/20` (or `secondary/20`), brightening to full colour on hover.

### Background

Tech grid pattern on the page body:
```css
background-image:
  linear-gradient(rgba(68,72,79,.08) 1px, transparent 1px),
  linear-gradient(90deg, rgba(68,72,79,.08) 1px, transparent 1px);
background-size: 24px 24px;
```

Dot grid pattern inside chart cards (inner overlay):
```css
background-image: radial-gradient(circle at 2px 2px, rgba(68,72,79,.15) 1px, transparent 0);
background-size: 16px 16px;
```

### Elevation

No drop shadows. Use **neon ambient glow** instead:
- Active primary text: `text-shadow: 0 0 20px rgba(0,252,202,.4)`
- CTA button: `box-shadow: inset 0 0 8px rgba(0,255,204,.3)`
- Chart SVG: `filter: drop-shadow(0 0 8px rgba(0,252,202,.25))`
- Bottom nav: `box-shadow: 0 -4px 20px rgba(0,255,204,.08)`

### Labels & Badges

Every section gets a `[FUNCTIONAL_LABEL]` code in the top-right (Space Grotesk, 9px, `outline` colour):
- Portfolio Performance → `[SEC_PORT: A-01]`
- Recent Wins → `[VERIFIED]`
- Market Brief → `[ANALYST_FEED]`
- Commentary → `[SEC_BRIEF: B-02]`
- etc.

Status tags on brief/commentary cards use bracket notation: `[LONG]`, `[BULLISH]`, `[REDUCE]`, `[ACCESS_DENIED]`.

**No kanji or Japanese characters anywhere.** English only.

### Navigation

Bottom nav bar (fixed, full-width) replaces or complements the sidebar:
- Background: `surface/90` with `backdrop-blur-xl`
- Active item: top `2px` border in `primary-container`, background `primary-container/8`, inner glow
- Inactive items: `outline` colour, hover to `secondary`
- Labels: Space Grotesk, 9px, uppercase, letter-spacing wide

### Buttons

- **Primary CTA:** Background `primary-container` (`#00fcca`), text `#004535` (dark green), 0px radius, inner glow
- **Ghost/secondary:** `outline` border, no fill, hover fills `primary/10`
- No hover bracket `[ ]` animation needed (keep it simple)

---

## Dashboard

### Purpose
A logged-in landing page that functions as a fund pitch. The single question it answers: *"Why should I trust this fund and upgrade?"*

### Sections (top to bottom)

#### 1. Hero
- System tag: `[SYSTEM_OPERATIONAL]` in `primary`, Space Grotesk 9px
- Fund name: `VERVE CAPITAL` — Space Grotesk, bold, uppercase, large
- Large left-border block: `+142.8%` in `primary-container` with neon glow
- Label: `RETURN SINCE INCEPTION` — Space Grotesk, 9px uppercase, `outline`
- Badge top-right: `[CORE_ALPHA]` in `secondary`
- Background ghost text: `VERVE` in huge `primary/6` opacity behind the hero

#### 2. Performance Chart
- Section title: `PORTFOLIO PERFORMANCE` + section code `[SEC_PORT: A-01]`
- Chart card: `surface-low` bg, dot-grid overlay, clipped corner
- SVG area chart, `primary-container` stroke, gradient fill, pulsing endpoint dot
- Live ticker overlay top-right: `LIVE_TICKER` label + portfolio value
- Stat strip below chart (3 cells, `surface-high`): Total Return (`primary`), This Month (`secondary`), Members (white)

#### 3. Recent Wins Strip
- Section title: `RECENT WINS` + `[VERIFIED]`
- Strip card: `surface-low`, tag `[CLOSED_POS]`, symbols + returns in `primary`

#### 4. Live Call Countdown
- Left border: `secondary/30`
- Red `[● LIVE_SOON]` badge, call title, countdown in `secondary`, CTA button

#### 5. Market Brief
- Section accent bar: `secondary` colour (pink — distinguishes from chart section)
- Section title: `MARKET BRIEF` + `[ANALYST_FEED]`
- 3 stacked cards with left-border: cyan / pink / muted
- Each card: headline (uppercase), `[STATUS]` badge, body text, `Source · timestamp` footer
- Corner bracket detail on each card

#### 6. Analyst Commentary
- Section title: `ANALYST COMMENTARY` + `[SEC_BRIEF: B-02]`
- Post 1: visible. Avatar (initial in box), name, role, date, category tag, uppercase title, excerpt.
- Post 2+: blurred `opacity-35` + lock overlay: `[ACCESS_DENIED]` label, `MEMBERS ONLY` title, `Unlock_Commentary` button

### Free vs Paid
| Element | Free | Paid |
|---------|------|------|
| Hero, chart, wins | Visible | Visible |
| Live call | Visible (CTA inactive) | Visible + active link |
| Market Brief | Visible | Visible |
| Commentary post 1 | Visible | Visible |
| Commentary post 2+ | Blurred + `[ACCESS_DENIED]` overlay | Visible |

---

## Portfolio

### Purpose
Show the fund's recommended allocation and track record. Lock the specific picks behind the paywall.

### Sections (top to bottom)

#### 1. Stats Row
- 4 stat cells in `surface-high` strip (no gap, 1px between)
- Total Return (`primary-container` + glow), This Month (`secondary`), Portfolio Value (white), Best Holding (locked for free → `[LOCKED]`, paid → symbol in `primary`)

#### 2. Recommended Allocation (Donut Chart)
- Section title: `RECOMMENDED ALLOCATION` + `[SEC_ALLOC: C-01]`
- Recharts `PieChart` with `innerRadius`, 0px corner card, clipped corner, dot-grid overlay
- Legend: colour-coded rows, symbol + allocation bar + percentage
- Colours: `primary-container` → `secondary` → `tertiary` → `outline` progression
- **Free users:** entire section blurred + `[ACCESS_DENIED]` overlay + `Unlock_Allocation` button
- **Paid users:** full chart

#### 3. Performance Curve
- Section title: `PERFORMANCE SINCE INCEPTION` + `[SEC_PERF: C-02]`
- Same chart style as Dashboard — `primary-container` stroke, glow, endpoint dot
- Time toggles: `[MAX]` `[YTD]` `[3M]` `[1M]` `[1W]` — active in `primary-container` bg, inactive in `outline`
- Visible to all users

#### 4. Live Positions Table
- Section title: `LIVE POSITIONS` + `[SEC_POS: C-03]`
- Columns: Asset, Allocation %, Return % (paid adds Entry Price)
- `surface-container` rows, left-border on each row fades in on hover
- **Free:** rows replaced with skeleton pulse + single `[ACCESS_DENIED]` overlay + `See_Positions` button
- **Paid:** full table with entry price column
- Requires `entryPrice: number` added to `Holding` type and `MOCK_HOLDINGS`

### Free vs Paid
| Element | Free | Paid |
|---------|------|------|
| Stats row (return, month) | Visible | Visible |
| Best Holding | `[LOCKED]` | Real symbol |
| Donut chart | Blurred + overlay | Visible |
| Performance curve | Visible | Visible |
| Holdings table | Skeleton + overlay | Full + entry price |

---

## Data & Chart Fix

The existing `CHART_DATA` uses indexed values (100–160). Both charts display raw numbers incorrectly.

**Fix:** Y-axis formatter → `(value - 100) + '%'` so `100 → 0%`, `160 → +60%`. No `$` prefix on either chart.

Portfolio time-range toggles slice `CHART_DATA`: `MAX` = all 12, `YTD` = last 12, `3M` = last 3, `1M` = last 1, `1W` = last 1. Short ranges showing few points is acceptable with mock data.

---

## Conversion Flow

Every locked element follows the same pattern:
1. `[ACCESS_DENIED]` label — system-language signal
2. Benefit statement in plain English — what they unlock
3. `primary-container` CTA button with inner glow

CTA copy per location:
- Commentary: `Unlock_Commentary`
- Portfolio allocation: `Unlock_Allocation`
- Holdings table: `See_Positions`

---

## Out of Scope

Explicitly excluded — these belong on a data platform, not a fund showcase:
- Live market indices bar
- Sector heat map
- Top movers widget
- Fear & Greed gauge
- Market breadth indicators
- Any kanji / Japanese characters
