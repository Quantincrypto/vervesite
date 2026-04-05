# Verve — Conversion & UX Redesign Spec

**Date:** 2026-04-05  
**Status:** Approved for implementation

---

## Overview

Verve is a stock/investment community platform with Free and Paid (£30/month via Whop) tiers. The user's acquisition pipeline is TikTok → Free signup → in-app conversion to Paid. This spec covers all changes needed to maximise Free → Paid conversion using the Aspirational Locked Room strategy.

---

## Conversion Strategy: Aspirational Locked Room

**Core principle:** Free users see the *shape* of the value — performance numbers, sector data, story titles, algo hit rates — but never the substance. No free trial. Crown jewels are permanently locked.

**Crown jewels (never visible to Free users):**
- Portfolio holdings: ticker symbols, allocation %, position values
- Report content (full text)
- Algorithm live signals (ticker, entry, target, stop)

**Upgrade prompt rules:**
- Every prompt must be contextual to the content it blocks
- Tone: value-forward (show the ROI) + social proof (community numbers)
- Never use "Paid members only" as standalone copy
- Pattern: `[specific value claim] · [social proof number] · [CTA]`

---

## Changes by Area

### 1. Upgrade Overlay Component (`UpgradeOverlay.tsx`)

**Current:** Single generic component, same copy everywhere.

**New:** Component accepts props so each instance is contextual.

```ts
interface UpgradeOverlayProps {
  title: string        // e.g. "Unlock this report"
  description: string  // e.g. "The Neural Sovereign — AI Infrastructure deep dive"
  stat: string         // e.g. "Our portfolio is up +142.8% since inception"
  socialProof: string  // e.g. "47 members read this today"
}
```

- Icon changes per context (📈 for reports, 🤖 for algos, 📊 for portfolio)
- Stacked avatar row (3 coloured initials) + social proof text
- CTA always: "Unlock Full Access — £30/mo" → opens Whop link

### 2. Sidebar — Free User Upgrade Widget

Replace the current bottom banner with a persistent widget in the sidebar footer (Free users only):

- Label: "Your access" (small uppercase)
- Progress bar: fills proportionally to features unlocked (e.g. 2/7 = 30%)
- Text: "2 of 7 features unlocked"
- CTA button: "Unlock Everything — £30/mo"

Feature count (7 total):
1. Dashboard
2. AI Market Brief
3. Watchlist
4. Education (partial)
5. Portfolio full access
6. Reports
7. Algorithms

### 3. Portfolio View

**Free user changes:**
- Account value, inception return %, monthly return % — remain fully visible
- "Best Holding" stat → shows "🔒 ???" instead of ticker
- Holdings table: all rows rendered but blurred (filter: blur 5px, opacity 0.4)
- Return % column remains legible through the blur (intentional — shows +112.8% etc.)
- Ticker symbols and names replaced with placeholder skeleton bars
- Overlay on the table: contextual `UpgradeOverlay` with:
  - Title: "X positions generating +Y–Z% returns"
  - Description: dynamically generated from holdings data
  - Social proof: "N members bought in this week"

### 4. Reports View

**Free user changes:**
- Remove full-card blur entirely
- Cards fully readable: title, sector badge, description, date all visible
- Cards show "🔒 Paid only" label in the footer instead of "Read Analysis"
- Clicking any card triggers contextual `UpgradeOverlay` (modal, not inline)
- Overlay title: "Unlock this report" + report name as description

### 5. Onboarding Flow (new)

Triggered once for new Free users — shown as a full-screen modal on first post-login render. State stored in `localStorage` key `verve_onboarded`.

**3 steps:**

**Step 1 — Experience level**
- "Just getting started"
- "A few years in"  
- "Experienced investor"

**Step 2 — Sectors of interest** (multi-select)
- Technology / Crypto & Web3 / Energy / Consumer / Financials / Healthcare

**Step 3 — Investment goal**
- "Grow my wealth long-term"
- "Beat the index"
- "Learn how to invest"

After step 3: dismiss modal, store answers in `localStorage` key `verve_profile`. Dashboard header shows personalised greeting: e.g. "Welcome back. Here's what's moving in Tech & Crypto today."

### 6. Watchlist Widget (new — free feature)

New widget on the Dashboard, below the KPI cards.

**Data model:**
```ts
interface WatchlistItem {
  symbol: string
  name: string
  sector: string
  price: number
  change: number // daily % change
}
```

- State stored in `localStorage` key `verve_watchlist`
- "Add ticker" button opens a small input → user types symbol → added to list (mock data for now)
- Each row: ticker icon, name, price, daily % change (green/red), "🔒 Analysis" button
- Clicking "Analysis" triggers contextual `UpgradeOverlay`

### 7. Education — Lesson Streaks

**Changes:**
- Track completed lesson IDs in `localStorage` key `verve_completed_lessons`
- Completed lessons show green tick (✓) and green border
- Streak banner at top: shows fire emoji + streak count + "X of 10 lessons completed"
- Streak = consecutive days a lesson was completed (simplified: count of days with any completion in `localStorage`)
- Locked lessons (Free, index ≥ 2): show title + one-line content teaser (first sentence of content), then `UpgradeOverlay` on click

### 8. AI Market Brief Widget (new — free feature)

New widget on Dashboard, placed above the Performance chart.

**Behaviour:**
- On mount, calls Gemini API (`@google/genai` already installed)
- Prompt instructs Gemini to return JSON: `{ stories: [{emoji, headline, detail}], sectors: [{name, change}] }`
- Stories sorted by significance (Gemini determines order)
- Sectors sorted by `change` descending (best → worst)
- Cached in `localStorage` with date key — only refetches once per day
- Shows loading skeleton while fetching

**UI sections:**
1. Header: gradient icon, "Today's Market Stories", date, FREE badge
2. Top stories: 3 cards with emoji + headline + 2-line detail
3. Sector performance: horizontal bar chart, 7–8 sectors, green/red bars, % labels
4. Footer CTA: "See how these affect our portfolio and algo signals → Unlock paid access"

**API key:** Reads from `import.meta.env.VITE_GEMINI_API_KEY`

### 9. Algorithms Section (new — paid feature)

**New nav item:** "Algorithms" with a `Cpu` or `Bot` icon — visible to all users, content locked for Free.

**Data model:**
```ts
interface Algorithm {
  id: string
  name: string
  description: string
  universe: string        // e.g. "Large-cap tech"
  updatedAt: string
  hitRate: number         // e.g. 74 (percent)
  return30d: number       // e.g. 31.2 (percent)
  signalCount: number
  signal: {
    status: 'BUY' | 'SELL' | 'WATCH' | 'HOLD'
    ticker: string
    direction: string     // e.g. "Strong Buy"
    entry: string         // e.g. "$840–$860"
    target: string        // e.g. "$940"
    stop: string          // e.g. "$810"
    note: string
  }
}
```

Add `MOCK_ALGORITHMS: Algorithm[]` to `data.ts` with 2–3 entries.

**Free user view:**
- Algo card shows: name, description, universe, hit rate, 30d return
- Signal area blurred (blur 8px)
- `UpgradeOverlay` on top of blurred signal: "🔒 Live signal locked · [hitRate]% hit rate · +[return30d]% last 30 days"

**Paid user view:**
- Full signal card: status badge (BUY=green, SELL=red, WATCH=amber, HOLD=grey)
- Ticker + direction, entry/target/stop, note
- Hit rate, 30d return, signal count stats

**Admin panel — new "Algorithms" tab:**
- Form fields: Name, Description, Universe, Signal Status (dropdown), Ticker, Direction, Entry, Target, Stop, Note
- "Publish Algorithm" button adds to state
- List of existing algos with delete option

### 10. Notifications Panel (new)

Bell icon in header opens a slide-in panel from the right (width 300px, fixed, z-50).

**Notification types:**
```ts
interface Notification {
  id: string
  icon: string          // emoji
  title: string
  body: string
  isPaid: boolean       // shows PAID badge if true and user is Free
  timestamp: string
}
```

Initial mock notifications:
- New report published (isPaid: true)
- Live call reminder (isPaid: false)
- AI brief ready (isPaid: false)

Clicking outside the panel closes it. Clicking a paid notification while Free triggers `UpgradeOverlay`.

### 11. Search Overlay (new)

Triggered by: clicking the existing Search icon in header, or Cmd+K / Ctrl+K keyboard shortcut.

**Behaviour:**
- Full-screen overlay with backdrop blur
- Input field auto-focused
- Searches: reports (title + sector), education posts (title + tag), commentary (title)
- Results grouped by type (Reports / Education / Commentary)
- Locked results (Free user, paid content) show "PAID" badge — clicking triggers `UpgradeOverlay`
- ESC closes

**Search is client-side only** — filters existing state arrays.

---

## Data & State Changes

| Key | Type | Purpose |
|---|---|---|
| `verve_onboarded` | boolean | Has user completed onboarding |
| `verve_profile` | object | Onboarding answers (experience, sectors, goal) |
| `verve_watchlist` | WatchlistItem[] | User's saved tickers |
| `verve_completed_lessons` | string[] | IDs of completed education posts |
| `verve_ai_brief_cache` | object | `{ date, data }` — cached daily brief |

New mock data in `data.ts`:
- `MOCK_ALGORITHMS: Algorithm[]`
- `MOCK_NOTIFICATIONS: Notification[]`

New type definitions in `types.ts`:
- `Algorithm`, `AlgorithmSignal`
- `Notification`
- `WatchlistItem`
- `OnboardingProfile`

---

## New Nav Item

Add "Algorithms" to `navItems` array (visible to all roles). Position: after "Reports", before "Education".

---

## Environment Variables

Add to `.env.local` (and document in README):
```
VITE_GEMINI_API_KEY=your_key_here
```

---

## Out of Scope

- Real authentication (remains hardcoded)
- Real stock price API (watchlist uses mock prices)
- Payment processing (Whop link remains external)
- Push notifications
- Real-time algo signal updates
