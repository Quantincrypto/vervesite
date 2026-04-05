# Verve — Conversion & UX Redesign

## End Goal
Transform the Verve app from a feature-gated demo into a top-tier converting membership platform using psychological conversion tactics — without dark patterns.

**Target outcome:** Maximum Free → Paid conversion rate (£30/month via Whop), using:
1. Frictionless conversion (remove upgrade friction)
2. Endowment Effect (free trial → ownership feeling)
3. Foot-in-the-Door (small commitments before the big ask)
4. Micro-conversions (staged "Yes" moments before payment)

---

## Current State (as of 2026-04-05)

### App overview
- Stack: React + TypeScript + Vite + Tailwind CSS v4 + Framer Motion
- Auth: Hardcoded credentials (free@verve.com, paid@verve.com, admin@verve.com / verve123)
- Monetisation: £30/month via Whop (external link in UpgradeOverlay)
- Roles: Free | Paid | Admin

### Screens
| Screen | Free access | Paid access |
|---|---|---|
| Dashboard | 1 commentary post visible, rest blurred | Full |
| Portfolio | Account value visible, 1 holding visible, rest blurred | Full |
| Reports | All blurred | Full |
| Education | 2 lessons visible, rest blurred | Full |
| Chat | General + Crypto + Tech channels | + Inner Circle |
| Live Calls | Countdown visible, Zoom link + replays blurred | Full |
| Admin Panel | Hidden | Admin only |

### Current conversion touchpoints
- `UpgradeOverlay` component: generic "Paid members only" card + Whop link
- Banner at bottom of Dashboard: "Free members see the scoreboard. Paid members see the game plan."
- Reports page: all cards blurred immediately (no teaser)

### Current weaknesses
- Single generic upgrade overlay on every locked item — no context, no personalisation
- No free trial mechanism (Endowment Effect opportunity missed)
- No micro-conversions — jump from "Free" straight to "£30/month"
- No onboarding flow to build early commitment
- Notification bell has no functionality
- Search icon imported but never used
- AI SDK (`@google/genai`) installed but unused — major missed opportunity
- Mobile nav missing Education tab
- Admin Report/Education/Call forms don't actually save (UI only)

---

## Proposed Improvements

### Conversion layer (high priority)
- [ ] Replace generic overlay with context-aware upgrade prompts (e.g. "Unlock this report on NVIDIA")
- [ ] Add 14-day free trial CTA as primary offer (Endowment Effect)
- [ ] Add upgrade progress sidebar widget for Free users ("You've unlocked 2 of 8 features")
- [ ] Add micro-conversion moments: save to watchlist, email alerts, lesson completion
- [ ] Add social proof to upgrade prompts ("Joined by 14,292 members")

### Functionality (medium priority)
- [ ] Notifications panel (bell icon is non-functional)
- [ ] Search overlay (icon imported but unused)
- [ ] AI market brief — Gemini-powered daily top financial stories (news-grounded, not generic commentary). Free feature, drives daily re-engagement.
- [ ] Investment Algorithms — paid-only feature. Admin publishes pre-built algos. Paid members view the live signals/results they're currently generating (view-only, no backtesting). Free users see algo names/descriptions only — signals locked.
- [ ] Watchlist feature (free, foot-in-door)
- [ ] Lesson completion tracking (free, builds investment)

### Design polish (lower priority)
- [ ] KPI cards with trend arrows
- [ ] Teaser pie chart for Free portfolio view (instead of full blur)
- [ ] Onboarding checklist for new Free users
- [ ] Fix mobile nav to include Education

---

## Brainstorming session log

### Questions answered
- **Conversion bottleneck?** → B: Free → Paid inside the app. Pipeline is TikTok → Free signup → in-app upgrade.
- **Free trial?** → No full trial. Crown jewels (portfolio picks + report content) never visible to free users.
- **Crown jewels?** → Portfolio holdings (tickers + allocations) AND full report content. Both always locked.
- **Chosen approach?** → **A: Aspirational Locked Room** — no trial, maximum desire through teasing. Show performance numbers + chart but hide picks. Show report titles/sector but hide content. Contextual upgrade prompts, not generic overlays. Foot-in-door via onboarding + micro-commitments.

### Decisions made
- **Conversion strategy: Aspirational Locked Room**
  - No free trial of any kind
  - Portfolio: show performance chart + % returns, hide all tickers and allocations (blurred + lock)
  - Reports: show title + sector badge, hide description and content
  - Upgrade overlays: contextual ("Unlock the NVDA deep-dive") not generic ("Paid members only")
  - Upgrade prompt tone: mix of Value-Forward (B) + Social Proof (C) — show ROI then validate with community numbers
  - Foot-in-door: investor profile onboarding + watchlist + lesson completion streaks

### Design spec
*(link to final spec once written)*
