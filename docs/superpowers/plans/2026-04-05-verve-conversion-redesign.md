# Verve Conversion Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Verve's Free → Paid conversion layer using the Aspirational Locked Room strategy — contextual upgrade overlays, teased crown jewels, onboarding investment, and four new engagement features (AI brief, algorithms, notifications, search).

**Architecture:** Single React SPA. `App.tsx` (1440 lines) is split into focused view files first. New features are isolated components and hooks. All persistent state uses a shared `useLocalStorage` hook. Gemini API access is wrapped in a dedicated lib file.

**Tech Stack:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Framer Motion, Recharts, @google/genai, Vitest

---

## File Map

**New files:**
- `src/lib/cn.ts` — `cn()` utility (extracted from App.tsx)
- `src/lib/gemini.ts` — Gemini API wrapper
- `src/hooks/useLocalStorage.ts` — generic localStorage hook
- `src/hooks/useAIBrief.ts` — fetches + caches daily market brief
- `src/views/LoginView.tsx` — extracted from App.tsx lines 105–206
- `src/views/DashboardView.tsx` — extracted + modified
- `src/views/PortfolioView.tsx` — extracted + modified (aspirational tease)
- `src/views/ReportsView.tsx` — extracted + modified (title tease)
- `src/views/EducationView.tsx` — extracted + modified (streaks)
- `src/views/AlgorithmsView.tsx` — new paid section
- `src/views/ChatView.tsx` — extracted from App.tsx
- `src/views/LiveCallsView.tsx` — extracted from App.tsx
- `src/views/AdminPanelView.tsx` — extracted + add Algorithms tab
- `src/components/SidebarUpgradeWidget.tsx` — progress bar widget (Free users only)
- `src/components/OnboardingModal.tsx` — 3-step onboarding flow
- `src/components/WatchlistWidget.tsx` — ticker watchlist (free feature)
- `src/components/AIMarketBrief.tsx` — Gemini-powered daily brief
- `src/components/NotificationsPanel.tsx` — slide-in bell panel
- `src/components/SearchOverlay.tsx` — Cmd+K search

**Modified files:**
- `src/types.ts` — add Algorithm, Notification, WatchlistItem, OnboardingProfile
- `src/data.ts` — add MOCK_ALGORITHMS, MOCK_NOTIFICATIONS
- `src/components/UpgradeOverlay.tsx` — add contextual props
- `src/App.tsx` — slim orchestrator, add Algorithms nav, wire new components

**Test files:**
- `src/hooks/useLocalStorage.test.ts`
- `src/lib/gemini.test.ts`
- `src/hooks/useAIBrief.test.ts`

---

## Task 1: Vitest setup

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Install Vitest and testing library**

```bash
cd /c/Users/User/Documents/projectfund
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 2: Add test config to vite.config.ts**

Replace the entire file with:

```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/test/setup.ts'],
    },
  };
});
```

- [ ] **Step 3: Create test setup file**

```ts
// src/test/setup.ts
import '@testing-library/jest-dom';
```

- [ ] **Step 4: Add test script to package.json**

In `package.json`, add to the `scripts` section:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Verify setup runs**

```bash
npx vitest run
```

Expected: "No test files found" (exits 0 or with a warning, not a crash)

- [ ] **Step 6: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add vite.config.ts package.json package-lock.json src/test/setup.ts
git -C /c/Users/User/Documents/projectfund commit -m "chore: add Vitest testing infrastructure"
```

---

## Task 2: New types

**Files:**
- Modify: `src/types.ts`

- [ ] **Step 1: Add new types to types.ts**

Append to the end of `src/types.ts`:

```ts
export interface WatchlistItem {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number; // daily % change
}

export interface OnboardingProfile {
  experience: 'beginner' | 'intermediate' | 'experienced';
  sectors: string[];
  goal: 'grow' | 'beat-index' | 'learn';
}

export interface AlgorithmSignal {
  status: 'BUY' | 'SELL' | 'WATCH' | 'HOLD';
  ticker: string;
  direction: string;
  entry: string;
  target: string;
  stop: string;
  note: string;
}

export interface Algorithm {
  id: string;
  name: string;
  description: string;
  universe: string;
  updatedAt: string;
  hitRate: number;
  return30d: number;
  signalCount: number;
  signal: AlgorithmSignal;
}

export interface Notification {
  id: string;
  icon: string;
  title: string;
  body: string;
  isPaid: boolean;
  timestamp: string;
}

export interface AIStory {
  emoji: string;
  headline: string;
  detail: string;
}

export interface AISector {
  name: string;
  change: number;
}

export interface AIBriefData {
  stories: AIStory[];
  sectors: AISector[];
}
```

- [ ] **Step 2: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/types.ts
git -C /c/Users/User/Documents/projectfund commit -m "feat: add Algorithm, Notification, WatchlistItem, AIBrief types"
```

---

## Task 3: New mock data

**Files:**
- Modify: `src/data.ts`

- [ ] **Step 1: Add imports and mock data to data.ts**

Add this import at the top of `src/data.ts` (after existing imports):

```ts
import { Algorithm, Notification } from './types';
```

Then append to the end of `src/data.ts`:

```ts
export const MOCK_ALGORITHMS: Algorithm[] = [
  {
    id: '1',
    name: 'Momentum Screener v2',
    description: 'Identifies large-cap tech breakouts using volume-weighted momentum across 20/50 day crossovers.',
    universe: 'Large-cap tech',
    updatedAt: '2h ago',
    hitRate: 74,
    return30d: 31.2,
    signalCount: 47,
    signal: {
      status: 'BUY',
      ticker: 'NVDA',
      direction: 'Strong Buy',
      entry: '$840–$860',
      target: '$940',
      stop: '$810',
      note: 'Blackwell supply chain checks confirm sustained demand. Volume breakout confirmed on daily.'
    }
  },
  {
    id: '2',
    name: 'RSI Divergence Alert',
    description: 'Detects bearish and bullish RSI divergence across all sectors before price reversal.',
    universe: 'All sectors',
    updatedAt: '4h ago',
    hitRate: 68,
    return30d: 18.4,
    signalCount: 31,
    signal: {
      status: 'WATCH',
      ticker: 'TSLA',
      direction: 'Caution',
      entry: 'Wait for $185 confirmation',
      target: '$210',
      stop: '$172',
      note: 'Bearish divergence forming on 4H. Do not enter until daily close above $185.'
    }
  },
  {
    id: '3',
    name: 'Macro Rotation Model',
    description: 'Tracks sector rotation signals using yield curve, DXY, and commodities correlation.',
    universe: 'Sector ETFs',
    updatedAt: '1d ago',
    hitRate: 81,
    return30d: 9.6,
    signalCount: 12,
    signal: {
      status: 'SELL',
      ticker: 'XLE',
      direction: 'Reduce Exposure',
      entry: 'Already positioned — reduce here',
      target: 'Exit $85',
      stop: '$91',
      note: 'OPEC+ uncertainty + DXY strength = headwind for energy. Rotate into semis.'
    }
  }
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    icon: '📊',
    title: 'New report published',
    body: 'The Neural Sovereign — AI Infrastructure deep dive is now live.',
    isPaid: true,
    timestamp: '2h ago'
  },
  {
    id: '2',
    icon: '📅',
    title: 'Live call in 2 days',
    body: 'Global Strategy Session — join 14,292 members live on Zoom.',
    isPaid: false,
    timestamp: '5h ago'
  },
  {
    id: '3',
    icon: '✦',
    title: "Today's AI brief is ready",
    body: 'Semiconductor momentum + Fed minutes preview — top 3 stories.',
    isPaid: false,
    timestamp: '8h ago'
  }
];
```

- [ ] **Step 2: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/data.ts
git -C /c/Users/User/Documents/projectfund commit -m "feat: add mock algorithms and notifications data"
```

---

## Task 4: useLocalStorage hook

**Files:**
- Create: `src/hooks/useLocalStorage.ts`
- Create: `src/hooks/useLocalStorage.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/hooks/useLocalStorage.test.ts
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => localStorage.clear());

test('returns initial value when key not in storage', () => {
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  expect(result.current[0]).toBe('default');
});

test('persists value to localStorage', () => {
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  act(() => result.current[1]('new_value'));
  expect(localStorage.getItem('test_key')).toBe(JSON.stringify('new_value'));
});

test('reads existing value from localStorage on mount', () => {
  localStorage.setItem('test_key', JSON.stringify('stored'));
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  expect(result.current[0]).toBe('stored');
});

test('setter accepts updater function', () => {
  const { result } = renderHook(() => useLocalStorage<number>('test_key', 0));
  act(() => result.current[1]((prev) => prev + 1));
  expect(result.current[0]).toBe(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/hooks/useLocalStorage.test.ts
```

Expected: FAIL — "Cannot find module './useLocalStorage'"

- [ ] **Step 3: Implement useLocalStorage**

```ts
// src/hooks/useLocalStorage.ts
import { useState, useCallback } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // storage full or unavailable — update state only
        }
        return next;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/hooks/useLocalStorage.test.ts
```

Expected: 4 tests pass

- [ ] **Step 5: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/hooks/useLocalStorage.ts src/hooks/useLocalStorage.test.ts
git -C /c/Users/User/Documents/projectfund commit -m "feat: add useLocalStorage hook with tests"
```

---

## Task 5: cn utility + Gemini lib

**Files:**
- Create: `src/lib/cn.ts`
- Create: `src/lib/gemini.ts`
- Create: `src/lib/gemini.test.ts`

- [ ] **Step 1: Create cn utility**

```ts
// src/lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 2: Write failing test for gemini lib**

```ts
// src/lib/gemini.test.ts
import { vi, beforeEach, test, expect } from 'vitest';
import { fetchMarketBrief } from './gemini';

const mockGenerate = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: mockGenerate,
    }),
  })),
}));

beforeEach(() => {
  vi.clearAllMocks();
  process.env.GEMINI_API_KEY = 'test-key';
});

test('returns parsed brief data on success', async () => {
  const mockData = {
    stories: [{ emoji: '📈', headline: 'Test headline', detail: 'Test detail' }],
    sectors: [{ name: 'Technology', change: 2.1 }],
  };
  mockGenerate.mockResolvedValueOnce({
    response: { text: () => JSON.stringify(mockData) },
  });

  const result = await fetchMarketBrief();
  expect(result.stories).toHaveLength(1);
  expect(result.stories[0].headline).toBe('Test headline');
  expect(result.sectors[0].name).toBe('Technology');
});

test('throws when API key is missing', async () => {
  delete process.env.GEMINI_API_KEY;
  await expect(fetchMarketBrief()).rejects.toThrow('GEMINI_API_KEY not set');
});

test('extracts JSON from markdown code block', async () => {
  const mockData = {
    stories: [{ emoji: '🏦', headline: 'Fed holds', detail: 'No change' }],
    sectors: [{ name: 'Financials', change: -0.5 }],
  };
  mockGenerate.mockResolvedValueOnce({
    response: { text: () => '```json\n' + JSON.stringify(mockData) + '\n```' },
  });

  const result = await fetchMarketBrief();
  expect(result.stories[0].headline).toBe('Fed holds');
});
```

- [ ] **Step 3: Run to verify it fails**

```bash
npx vitest run src/lib/gemini.test.ts
```

Expected: FAIL — "Cannot find module './gemini'"

- [ ] **Step 4: Implement gemini lib**

```ts
// src/lib/gemini.ts
import { GoogleGenerativeAI } from '@google/genai';
import type { AIBriefData } from '../types';

const PROMPT = `You are a financial news analyst. Return a JSON object (no markdown) with today's top 3 financial market stories and sector performance data.

Format:
{
  "stories": [
    { "emoji": "📈", "headline": "Short headline under 12 words", "detail": "2-sentence context and market impact" }
  ],
  "sectors": [
    { "name": "Technology", "change": 2.1 }
  ]
}

Include these sectors: Technology, Semiconductors, Consumer Discretionary, Healthcare, Financials, Real Estate, Energy, Crypto.
Sector "change" is today's approximate % change (positive or negative float).
Sort sectors from highest to lowest change.
Base everything on actual current market conditions and today's major financial news.`;

export async function fetchMarketBrief(): Promise<AIBriefData> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const genai = new GoogleGenerativeAI(apiKey);
  const model = genai.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent(PROMPT);
  const raw = result.response.text();

  // Strip markdown code fences if present
  const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();

  const parsed = JSON.parse(cleaned) as AIBriefData;
  return parsed;
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npx vitest run src/lib/gemini.test.ts
```

Expected: 3 tests pass

- [ ] **Step 6: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/lib/cn.ts src/lib/gemini.ts src/lib/gemini.test.ts
git -C /c/Users/User/Documents/projectfund commit -m "feat: add cn utility and Gemini API lib with tests"
```

---

## Task 6: useAIBrief hook

**Files:**
- Create: `src/hooks/useAIBrief.ts`
- Create: `src/hooks/useAIBrief.test.ts`

- [ ] **Step 1: Write failing test**

```ts
// src/hooks/useAIBrief.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { vi, beforeEach, test, expect } from 'vitest';
import { useAIBrief } from './useAIBrief';

const mockFetch = vi.fn();
vi.mock('../lib/gemini', () => ({ fetchMarketBrief: mockFetch }));

const TODAY = new Date().toISOString().split('T')[0];
const MOCK_DATA = {
  stories: [{ emoji: '📈', headline: 'Test', detail: 'Detail' }],
  sectors: [{ name: 'Tech', change: 2.0 }],
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

test('fetches brief when no cache exists', async () => {
  mockFetch.mockResolvedValueOnce(MOCK_DATA);
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toEqual(MOCK_DATA);
  expect(mockFetch).toHaveBeenCalledOnce();
});

test('uses cached data when same-day cache exists', async () => {
  localStorage.setItem('verve_ai_brief_cache', JSON.stringify({ date: TODAY, data: MOCK_DATA }));
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toEqual(MOCK_DATA);
  expect(mockFetch).not.toHaveBeenCalled();
});

test('sets error state when fetch fails', async () => {
  mockFetch.mockRejectedValueOnce(new Error('API down'));
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBe('API down');
  expect(result.current.data).toBeNull();
});
```

- [ ] **Step 2: Run to verify it fails**

```bash
npx vitest run src/hooks/useAIBrief.test.ts
```

Expected: FAIL — "Cannot find module './useAIBrief'"

- [ ] **Step 3: Implement useAIBrief**

```ts
// src/hooks/useAIBrief.ts
import { useState, useEffect } from 'react';
import { fetchMarketBrief } from '../lib/gemini';
import type { AIBriefData } from '../types';

interface CacheEntry {
  date: string;
  data: AIBriefData;
}

const CACHE_KEY = 'verve_ai_brief_cache';

export function useAIBrief() {
  const [data, setData] = useState<AIBriefData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];

    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cache = JSON.parse(raw) as CacheEntry;
        if (cache.date === today) {
          setData(cache.data);
          setLoading(false);
          return;
        }
      }
    } catch {
      // stale or corrupt cache — refetch
    }

    fetchMarketBrief()
      .then((brief) => {
        const entry: CacheEntry = { date: today, data: brief };
        localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
        setData(brief);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/hooks/useAIBrief.test.ts
```

Expected: 3 tests pass

- [ ] **Step 5: Run all tests**

```bash
npx vitest run
```

Expected: all tests pass

- [ ] **Step 6: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/hooks/useAIBrief.ts src/hooks/useAIBrief.test.ts
git -C /c/Users/User/Documents/projectfund commit -m "feat: add useAIBrief hook with caching and tests"
```

---

## Task 7: Split App.tsx into view files

**Files:**
- Create: `src/views/LoginView.tsx`
- Create: `src/views/DashboardView.tsx`
- Create: `src/views/PortfolioView.tsx`
- Create: `src/views/ReportsView.tsx`
- Create: `src/views/EducationView.tsx`
- Create: `src/views/ChatView.tsx`
- Create: `src/views/LiveCallsView.tsx`
- Create: `src/views/AdminPanelView.tsx`
- Modify: `src/App.tsx`

Each view file needs these imports at minimum:

```ts
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { /* relevant icons */ } from 'lucide-react';
import { User, UserRole, /* relevant types */ } from '../types';
import { /* relevant mock data */ } from '../data';
```

- [ ] **Step 1: Create src/views/LoginView.tsx**

Extract `LoginView` component from `src/App.tsx` lines 105–206. Add necessary imports at the top:

```ts
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/cn';
import { Logo } from '../components/Logo';
import { User, UserRole } from '../types';
```

The component signature is:
```ts
export const LoginView = ({ onLogin }: { onLogin: (user: User) => void }) => {
```

Copy the full component body from App.tsx lines 106–206, then delete it from App.tsx.

- [ ] **Step 2: Create src/views/DashboardView.tsx**

Extract `DashboardView` component from `src/App.tsx` lines 208–316. Add imports:

```ts
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Calendar, Users, FileText } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, CommentaryPost } from '../types';
import { CHART_DATA } from '../data';
```

Export as `export const DashboardView`.

- [ ] **Step 3: Create src/views/PortfolioView.tsx**

Extract `PortfolioView` from App.tsx lines 318–453. Imports:

```ts
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, Holding } from '../types';
import { MOCK_HOLDINGS, CHART_DATA } from '../data';
```

- [ ] **Step 4: Create src/views/ReportsView.tsx**

Extract `ReportsView` from App.tsx lines 456–558. Imports:

```ts
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, Report } from '../types';
```

- [ ] **Step 5: Create src/views/EducationView.tsx**

Extract `EducationView` from App.tsx lines 560–627. Imports:

```ts
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, EducationPost } from '../types';
```

- [ ] **Step 6: Create src/views/ChatView.tsx**

Extract `ChatView` from App.tsx lines 1080–1201. Imports:

```ts
import React, { useState } from 'react';
import { MessageSquare, Bitcoin, Cpu, Crown, Send, Lock } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, ForumChannel, ChatMessage } from '../types';
```

- [ ] **Step 7: Create src/views/LiveCallsView.tsx**

Extract `LiveCallsView` from App.tsx lines 629–741. Imports:

```ts
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, LiveCall } from '../types';
```

- [ ] **Step 8: Create src/views/AdminPanelView.tsx**

Extract `AdminPanelView` from App.tsx lines 743–1078. Imports:

```ts
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { User, CommentaryPost, Report, EducationPost, Member, LiveCall } from '../types';
```

- [ ] **Step 9: Update App.tsx to import from view files**

Replace the inline view component definitions in `App.tsx` with imports. The `cn` function definition (lines 75–77) can also be removed since it now lives in `src/lib/cn.ts`. App.tsx top-level imports should become:

```ts
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { PortfolioView } from './views/PortfolioView';
import { ReportsView } from './views/ReportsView';
import { EducationView } from './views/EducationView';
import { ChatView } from './views/ChatView';
import { LiveCallsView } from './views/LiveCallsView';
import { AdminPanelView } from './views/AdminPanelView';
import { cn } from './lib/cn';
```

Also import `KPICard` and `Skeleton` from their own locations — or keep them in App.tsx temporarily (they'll be consumed by views).

- [ ] **Step 10: Verify app builds**

```bash
cd /c/Users/User/Documents/projectfund && npm run lint
```

Expected: no TypeScript errors

- [ ] **Step 11: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/
git -C /c/Users/User/Documents/projectfund commit -m "refactor: split App.tsx into focused view files"
```

---

## Task 8: UpgradeOverlay — contextual props

**Files:**
- Modify: `src/components/UpgradeOverlay.tsx`

- [ ] **Step 1: Rewrite UpgradeOverlay to accept props**

```tsx
// src/components/UpgradeOverlay.tsx
import React from 'react';
import { motion } from 'motion/react';

const AVATAR_COLOURS = ['#00b8d9', '#8b5cf6', '#f59e0b'];
const AVATAR_INITIALS = ['S', 'M', 'J'];

const WHOP_URL = 'https://whop.com/verve-technologies/verve-stock-education/';

interface UpgradeOverlayProps {
  title: string;
  description: string;
  stat: string;
  socialProof: string;
  icon?: string;
}

export const UpgradeOverlay = ({
  title,
  description,
  stat,
  socialProof,
  icon = '📈',
}: UpgradeOverlayProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-10 flex items-center justify-center p-6 text-center blur-overlay rounded-xl"
    >
      <div className="bg-card-bg/90 p-8 rounded-2xl border border-primary-cyan/25 space-y-4 max-w-sm shadow-2xl text-left">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <h3 className="text-base font-bold text-text-emphasis">{title}</h3>
        </div>

        <div className="space-y-1">
          <p className="text-sm text-primary-cyan font-semibold">{description}</p>
          <p className="text-xs text-text-muted">{stat}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex">
            {AVATAR_COLOURS.map((colour, i) => (
              <div
                key={i}
                style={{
                  background: colour,
                  marginLeft: i > 0 ? '-6px' : 0,
                  border: '2px solid var(--color-card-bg)',
                }}
                className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-page-bg"
              >
                {AVATAR_INITIALS[i]}
              </div>
            ))}
          </div>
          <span className="text-xs text-text-muted">{socialProof}</span>
        </div>

        <a
          href={WHOP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-3 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all duration-300 text-center text-sm"
        >
          Unlock Full Access — £30/mo
        </a>
      </div>
    </motion.div>
  );
};
```

- [ ] **Step 2: Fix all existing UpgradeOverlay usages**

Every `<UpgradeOverlay />` call now requires props. Search for all usages:

```bash
grep -rn "UpgradeOverlay" /c/Users/User/Documents/projectfund/src/
```

Update each callsite with contextual props. Use these values:

**Dashboard (commentary):**
```tsx
<UpgradeOverlay
  title="Unlock this analysis"
  description={post.title}
  stat="Our portfolio is up +142.8% since inception."
  socialProof="14,292 members get the full breakdown"
  icon="📝"
/>
```

**Portfolio (holdings table):**
```tsx
<UpgradeOverlay
  title="See our exact positions"
  description="3 holdings currently generating +82–112% returns"
  stat="Portfolio up +142.8% since inception."
  socialProof="38 members bought in this week"
  icon="📊"
/>
```

**Reports:**
```tsx
<UpgradeOverlay
  title="Unlock this report"
  description={report.company}
  stat={`${report.sector} deep-dive — full analysis inside.`}
  socialProof="47 members read this today"
  icon="📑"
/>
```

**Education:**
```tsx
<UpgradeOverlay
  title="Unlock this lesson"
  description={post.title}
  stat="Part of our 10-lesson investment curriculum."
  socialProof="2,100+ lessons completed by members"
  icon="🎓"
/>
```

**Live Calls (zoom button):**
```tsx
<UpgradeOverlay
  title="Join the live call"
  description={nextCall.title}
  stat="Weekly strategy sessions with the Verve team."
  socialProof="14,292 members join live each week"
  icon="📅"
/>
```

**Live Calls (replays):**
```tsx
<UpgradeOverlay
  title="Watch the replay"
  description={call.title}
  stat="Full session recordings available to paid members."
  socialProof="320 members watched this replay"
  icon="▶️"
/>
```

**Chat (Inner Circle):**
```tsx
<UpgradeOverlay
  title="Join the Inner Circle"
  description="High-level strategy and private alpha"
  stat="Our highest-conviction discussions happen here."
  socialProof="847 paid members in this channel"
  icon="👑"
/>
```

- [ ] **Step 3: Verify build**

```bash
cd /c/Users/User/Documents/projectfund && npm run lint
```

Expected: no errors

- [ ] **Step 4: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/UpgradeOverlay.tsx src/views/
git -C /c/Users/User/Documents/projectfund commit -m "feat: make UpgradeOverlay contextual with value+social-proof props"
```

---

## Task 9: Portfolio — aspirational tease

**Files:**
- Modify: `src/views/PortfolioView.tsx`

- [ ] **Step 1: Update PortfolioView Free user holdings section**

In `src/views/PortfolioView.tsx`, find the holdings table `<tbody>` and replace the Free user row rendering. The new approach renders all rows blurred (no conditional skip), with skeleton bars replacing ticker content, but returns still visible:

```tsx
// Replace the tbody map in PortfolioView.tsx
<tbody className="divide-y divide-border-divider/10">
  {MOCK_HOLDINGS.map((holding) => {
    const isLocked = user.role === 'Free';
    return (
      <tr
        key={holding.symbol}
        className={cn(
          'hover:bg-page-bg/50 transition-colors',
          isLocked && 'pointer-events-none select-none'
        )}
      >
        <td className="px-8 py-5">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'w-10 h-10 rounded-xl bg-sidebar-bg flex items-center justify-center font-black text-primary-cyan text-xs italic',
                isLocked && 'blur-sm'
              )}
            >
              {isLocked ? '??' : holding.symbol}
            </div>
            <div className={cn(isLocked && 'space-y-1')}>
              {isLocked ? (
                <>
                  <div className="w-24 h-3 bg-sidebar-bg rounded animate-pulse" />
                  <div className="w-16 h-2 bg-sidebar-bg/60 rounded animate-pulse" />
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-text-emphasis">{holding.name}</p>
                  <p className="text-xs text-text-muted">{holding.sector}</p>
                </>
              )}
            </div>
          </div>
        </td>
        <td className="px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-24 h-1.5 bg-sidebar-bg rounded-full overflow-hidden">
              {!isLocked && (
                <div className="bg-primary-cyan h-full" style={{ width: `${holding.allocation}%` }} />
              )}
            </div>
            <span className={cn('text-xs font-bold', isLocked ? 'text-sidebar-bg' : 'text-text-primary')}>
              {isLocked ? '??%' : `${holding.allocation}%`}
            </span>
          </div>
        </td>
        <td className="px-6 py-5 text-right text-sm font-medium">
          {isLocked ? (
            <div className="w-16 h-3 bg-sidebar-bg rounded animate-pulse ml-auto" />
          ) : (
            <span className="text-text-emphasis">${holding.value.toLocaleString()}</span>
          )}
        </td>
        <td className="px-6 py-5 text-right">
          <span className={cn('text-xs font-bold', holding.return >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]')}>
            {holding.return >= 0 ? '+' : ''}{holding.return}%
          </span>
        </td>
      </tr>
    );
  })}
</tbody>
```

- [ ] **Step 2: Update "Best Holding" stat card for Free users**

In the stats grid, replace the "Best Holding" card:

```tsx
<div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
  <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Best Holding</p>
  {user.role === 'Free' ? (
    <p className="text-2xl font-bold text-text-muted">🔒 ???</p>
  ) : (
    <p className="text-2xl font-bold text-primary-cyan">TSLA</p>
  )}
</div>
```

- [ ] **Step 3: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/views/PortfolioView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: portfolio aspirational tease — returns visible, tickers locked"
```

---

## Task 10: Reports — title tease

**Files:**
- Modify: `src/views/ReportsView.tsx`

- [ ] **Step 1: Remove full-card blur from reports, add modal overlay on click**

In `src/views/ReportsView.tsx`:

1. Add state for the upgrade modal: `const [lockedReport, setLockedReport] = useState<Report | null>(null);`

2. Replace the `handleReportClick` function:

```ts
const handleReportClick = (report: Report) => {
  if (user.role === 'Free') {
    setLockedReport(report);
    return;
  }
  setSelectedReport(report);
};
```

3. Replace the report card JSX — remove `user.role === 'Free' && "blur-[2px]"` from the card className, and replace the inline `{user.role === 'Free' && <UpgradeOverlay />}` with nothing (overlay is now modal):

```tsx
{reports.map((report) => (
  <div key={report.id} className="relative">
    <motion.div
      whileHover={{ y: -4 }}
      onClick={() => handleReportClick(report)}
      className="bg-card-bg p-6 rounded-2xl border border-border-divider/30 hover:border-primary-cyan/50 transition-all cursor-pointer group shadow-lg h-full flex flex-col"
    >
      <div className="flex justify-between items-start mb-6">
        <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-md">
          {report.sector}
        </span>
        <span className="text-text-muted text-sm font-medium">{report.date}</span>
      </div>
      <h3 className="text-xl font-bold mb-3 text-text-emphasis group-hover:text-primary-cyan transition-colors">
        {report.company}
      </h3>
      <p className="text-text-muted text-sm mb-6 flex-grow">{report.description}</p>
      <div className="flex items-center justify-between pt-4 border-t border-border-divider/10">
        {user.role === 'Free' ? (
          <span className="text-xs text-text-muted font-bold uppercase tracking-widest">🔒 Paid only</span>
        ) : (
          <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Read Analysis</span>
        )}
        <ChevronRight className="w-4 h-4 text-primary-cyan group-hover:translate-x-1 transition-transform" />
      </div>
    </motion.div>
  </div>
))}
```

4. Add modal upgrade overlay (after the reports grid, before the `selectedReport` slide panel):

```tsx
<AnimatePresence>
  {lockedReport && (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setLockedReport(null)}
        className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 z-[70] flex items-center justify-center p-6"
        onClick={() => setLockedReport(null)}
      >
        <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full">
          <UpgradeOverlay
            title="Unlock this report"
            description={lockedReport.company}
            stat={`${lockedReport.sector} deep-dive — full analysis inside.`}
            socialProof="47 members read this today"
            icon="📑"
          />
        </div>
      </motion.div>
    </>
  )}
</AnimatePresence>
```

Note: `UpgradeOverlay` uses `absolute` positioning — wrap it in a `relative` container with fixed dimensions for the modal context:

```tsx
<div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full h-64">
  <UpgradeOverlay ... />
</div>
```

- [ ] **Step 2: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/views/ReportsView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: reports title tease — no full blur, contextual modal on click"
```

---

## Task 11: Education — lesson streaks

**Files:**
- Modify: `src/views/EducationView.tsx`

- [ ] **Step 1: Add streak logic and completion tracking to EducationView**

```tsx
// src/views/EducationView.tsx — add these imports
import { useLocalStorage } from '../hooks/useLocalStorage';
```

Inside `EducationView`, before the return statement:

```tsx
const [completedIds, setCompletedIds] = useLocalStorage<string[]>('verve_completed_lessons', []);

const today = new Date().toISOString().split('T')[0];
const streak = completedIds.length > 0 ? Math.min(completedIds.length, 7) : 0; // simplified streak

const markComplete = (id: string) => {
  if (!completedIds.includes(id)) {
    setCompletedIds([...completedIds, id]);
  }
};
```

- [ ] **Step 2: Add streak banner above lesson list**

Inside the return, add this above the `<div className="space-y-6">` lessons container:

```tsx
{completedIds.length > 0 && (
  <div className="flex items-center gap-3 p-4 bg-primary-cyan/5 border border-primary-cyan/15 rounded-xl">
    <span className="text-2xl">🔥</span>
    <div className="flex-1">
      <p className="text-sm font-bold text-text-emphasis">{streak}-day learning streak</p>
      <p className="text-xs text-text-muted">
        {completedIds.length} of {posts.length} lessons completed. Keep going.
      </p>
    </div>
    <div className="bg-sidebar-bg rounded-full px-3 py-1">
      <p className="text-primary-cyan text-xs font-bold">{completedIds.length} / {posts.length}</p>
    </div>
  </div>
)}
```

- [ ] **Step 3: Update lesson cards with completion state and content teasers**

Replace the lesson map with:

```tsx
{posts.map((post, index) => {
  const isLocked = user.role === 'Free' && index >= 2;
  const isCompleted = completedIds.includes(post.id);
  const isExpanded = expandedId === post.id;

  return (
    <div key={post.id} className="relative">
      <motion.article
        layout
        className={cn(
          'bg-card-bg rounded-2xl border overflow-hidden transition-all',
          isCompleted ? 'border-green-500/30' : 'border-border-divider/30',
          !isLocked && 'hover:border-primary-cyan/30 cursor-pointer',
          isLocked && 'blur-[4px] pointer-events-none select-none opacity-50'
        )}
        onClick={() => !isLocked && setExpandedId(isExpanded ? null : post.id)}
      >
        <div className="p-6 flex justify-between items-center">
          <div className="space-y-1">
            <span className={cn(
              'text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded',
              isCompleted ? 'bg-green-500/10 text-green-400' : 'bg-primary-cyan/10 text-primary-cyan'
            )}>
              {post.tag}{isCompleted ? ' ✓' : ''}
            </span>
            <h3 className="text-xl font-bold text-text-emphasis">{post.title}</h3>
            {isLocked && (
              <p className="text-xs text-text-muted mt-1 line-clamp-1">
                {post.content.split('.')[0]}.
              </p>
            )}
          </div>
          {isCompleted ? (
            <span className="text-green-500 text-xl flex-shrink-0">✓</span>
          ) : (
            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} className="text-text-muted flex-shrink-0">
              <ChevronLeft className="-rotate-90 w-5 h-5" />
            </motion.div>
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <div className="px-6 pb-6 pt-2 border-t border-border-divider/10 space-y-4">
                <p className="text-text-muted leading-relaxed">{post.content}</p>
                {!isCompleted && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markComplete(post.id); }}
                    className="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 font-bold text-xs rounded-lg transition-all uppercase tracking-widest"
                  >
                    Mark as complete ✓
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
      {isLocked && (
        <UpgradeOverlay
          title="Unlock this lesson"
          description={post.title}
          stat="Part of our 10-lesson investment curriculum."
          socialProof="2,100+ lessons completed by members"
          icon="🎓"
        />
      )}
    </div>
  );
})}
```

- [ ] **Step 4: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/views/EducationView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: education lesson streaks and completion tracking"
```

---

## Task 12: Onboarding modal

**Files:**
- Create: `src/components/OnboardingModal.tsx`

- [ ] **Step 1: Create OnboardingModal**

```tsx
// src/components/OnboardingModal.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { OnboardingProfile } from '../types';

interface OnboardingModalProps {
  onComplete: (profile: OnboardingProfile) => void;
}

const SECTORS = ['Technology', 'Crypto & Web3', 'Energy', 'Consumer', 'Financials', 'Healthcare'];

export const OnboardingModal = ({ onComplete }: OnboardingModalProps) => {
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState<OnboardingProfile['experience'] | null>(null);
  const [sectors, setSectors] = useState<string[]>([]);
  const [goal, setGoal] = useState<OnboardingProfile['goal'] | null>(null);

  const toggleSector = (s: string) =>
    setSectors((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const handleFinish = () => {
    if (!experience || !goal) return;
    onComplete({ experience, sectors, goal });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-page-bg/80 backdrop-blur-md p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card-bg border border-primary-cyan/20 rounded-2xl p-8 max-w-md w-full shadow-2xl"
      >
        {/* Progress bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  'h-1 w-8 rounded-full transition-all duration-300',
                  i <= step ? 'bg-primary-cyan' : 'bg-sidebar-bg'
                )}
              />
            ))}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
            Step {step} of 3
          </span>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h3 className="text-xl font-bold text-text-emphasis mb-2">What's your investment experience?</h3>
              <p className="text-sm text-text-muted mb-6">We'll personalise your feed to what matters most to you.</p>
              <div className="flex flex-col gap-3">
                {[
                  { value: 'beginner' as const, label: '🌱 Just getting started' },
                  { value: 'intermediate' as const, label: '📈 A few years in' },
                  { value: 'experienced' as const, label: '💼 Experienced investor' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => { setExperience(value); setStep(2); }}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-xl border font-semibold text-sm transition-all',
                      experience === value
                        ? 'bg-primary-cyan/10 border-primary-cyan/40 text-primary-cyan'
                        : 'bg-page-bg border-border-divider/30 text-text-primary hover:border-primary-cyan/30'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h3 className="text-xl font-bold text-text-emphasis mb-2">Which sectors interest you?</h3>
              <p className="text-sm text-text-muted mb-6">Select all that apply.</p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {SECTORS.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggleSector(s)}
                    className={cn(
                      'px-3 py-2.5 rounded-xl border text-sm font-semibold transition-all text-left',
                      sectors.includes(s)
                        ? 'bg-primary-cyan/10 border-primary-cyan/40 text-primary-cyan'
                        : 'bg-page-bg border-border-divider/30 text-text-primary hover:border-primary-cyan/30'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(3)}
                disabled={sectors.length === 0}
                className="w-full py-3 bg-primary-cyan hover:bg-accent-hover disabled:opacity-40 text-page-bg font-bold rounded-xl transition-all text-sm"
              >
                Continue →
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h3 className="text-xl font-bold text-text-emphasis mb-2">What's your main goal?</h3>
              <p className="text-sm text-text-muted mb-6">This helps us surface the right insights for you.</p>
              <div className="flex flex-col gap-3 mb-6">
                {[
                  { value: 'grow' as const, label: '📊 Grow my wealth long-term' },
                  { value: 'beat-index' as const, label: '🏆 Beat the index' },
                  { value: 'learn' as const, label: '🎓 Learn how to invest' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setGoal(value)}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-xl border font-semibold text-sm transition-all',
                      goal === value
                        ? 'bg-primary-cyan/10 border-primary-cyan/40 text-primary-cyan'
                        : 'bg-page-bg border-border-divider/30 text-text-primary hover:border-primary-cyan/30'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                onClick={handleFinish}
                disabled={!goal}
                className="w-full py-3 bg-primary-cyan hover:bg-accent-hover disabled:opacity-40 text-page-bg font-bold rounded-xl transition-all text-sm"
              >
                Build my personalised feed →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};
```

- [ ] **Step 2: Wire OnboardingModal into App.tsx**

In `src/App.tsx`, add:

```ts
import { OnboardingModal } from './components/OnboardingModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { OnboardingProfile } from './types';
```

Inside the `App` component, add state:

```ts
const [onboarded, setOnboarded] = useLocalStorage<boolean>('verve_onboarded', false);
const [profile, setProfile] = useLocalStorage<OnboardingProfile | null>('verve_profile', null);

const handleOnboardingComplete = (p: OnboardingProfile) => {
  setProfile(p);
  setOnboarded(true);
};
```

In the render, after the `!user` check and before the main layout, add:

```tsx
{user && user.role !== 'Admin' && !onboarded && (
  <OnboardingModal onComplete={handleOnboardingComplete} />
)}
```

Pass `profile` to `DashboardView`:

```tsx
case 'Dashboard': return <DashboardView user={user} commentary={commentary} profile={profile} />;
```

- [ ] **Step 3: Use profile in DashboardView greeting**

In `src/views/DashboardView.tsx`, update the props interface:

```ts
interface DashboardViewProps {
  user: User;
  commentary: CommentaryPost[];
  profile: OnboardingProfile | null;
}
```

Update the header subline:

```tsx
<p className="text-text-muted">
  {profile?.sectors.length
    ? `Welcome back. Here's what's moving in ${profile.sectors.slice(0, 2).join(' & ')} today.`
    : `Welcome back, ${user.name}. Here's what's happening today.`}
</p>
```

- [ ] **Step 4: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/OnboardingModal.tsx src/App.tsx src/views/DashboardView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add 3-step onboarding modal with profile personalisation"
```

---

## Task 13: Watchlist widget

**Files:**
- Create: `src/components/WatchlistWidget.tsx`

- [ ] **Step 1: Create WatchlistWidget**

```tsx
// src/components/WatchlistWidget.tsx
import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from './UpgradeOverlay';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { WatchlistItem } from '../types';
import { User } from '../types';

// Mock price data for common tickers
const MOCK_PRICES: Record<string, Omit<WatchlistItem, 'symbol'>> = {
  'NVDA': { name: 'NVIDIA Corp.', sector: 'Semiconductors', price: 875.40, change: 3.2 },
  'AAPL': { name: 'Apple Inc.', sector: 'Technology', price: 189.20, change: -0.8 },
  'TSLA': { name: 'Tesla, Inc.', sector: 'Automotive', price: 184.50, change: -1.4 },
  'MSFT': { name: 'Microsoft Corp.', sector: 'Technology', price: 415.30, change: 0.6 },
  'AMZN': { name: 'Amazon.com Inc.', sector: 'Consumer', price: 185.60, change: 1.1 },
  'GOOGL': { name: 'Alphabet Inc.', sector: 'Technology', price: 175.80, change: -0.3 },
  'META': { name: 'Meta Platforms', sector: 'Technology', price: 512.40, change: 2.1 },
  'BTC': { name: 'Bitcoin', sector: 'Crypto', price: 67240, change: 4.3 },
};

interface WatchlistWidgetProps {
  user: User;
}

export const WatchlistWidget = ({ user }: WatchlistWidgetProps) => {
  const [items, setItems] = useLocalStorage<WatchlistItem[]>('verve_watchlist', []);
  const [inputOpen, setInputOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [lockedItem, setLockedItem] = useState<WatchlistItem | null>(null);

  const addTicker = () => {
    const symbol = inputValue.toUpperCase().trim();
    if (!symbol || items.find((i) => i.symbol === symbol)) {
      setInputValue('');
      setInputOpen(false);
      return;
    }
    const mock = MOCK_PRICES[symbol] ?? {
      name: symbol,
      sector: 'Unknown',
      price: +(Math.random() * 200 + 50).toFixed(2),
      change: +(Math.random() * 6 - 3).toFixed(1),
    };
    setItems([...items, { symbol, ...mock }]);
    setInputValue('');
    setInputOpen(false);
  };

  const removeItem = (symbol: string) =>
    setItems(items.filter((i) => i.symbol !== symbol));

  return (
    <div className="bg-card-bg p-6 rounded-2xl border border-border-divider/30">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-bold text-text-emphasis">My Watchlist</h3>
        <button
          onClick={() => setInputOpen(true)}
          className="flex items-center gap-1.5 bg-primary-cyan/10 hover:bg-primary-cyan/20 text-primary-cyan px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
        >
          <Plus className="w-3 h-3" /> Add ticker
        </button>
      </div>

      <AnimatePresence>
        {inputOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="flex gap-2">
              <input
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') addTicker(); if (e.key === 'Escape') setInputOpen(false); }}
                placeholder="e.g. NVDA"
                className="flex-1 bg-page-bg border-none rounded-lg px-3 py-2 text-sm text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none uppercase"
              />
              <button onClick={addTicker} className="px-3 py-2 bg-primary-cyan text-page-bg font-bold rounded-lg text-xs">Add</button>
              <button onClick={() => setInputOpen(false)} className="px-2 py-2 text-text-muted hover:text-text-emphasis"><X className="w-4 h-4" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {items.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-4">Add tickers to track them here.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <div key={item.symbol} className="flex items-center gap-3 p-3 bg-page-bg rounded-xl">
              <div className="w-9 h-9 rounded-xl bg-sidebar-bg flex items-center justify-center font-black text-primary-cyan text-[10px] italic flex-shrink-0">
                {item.symbol.slice(0, 4)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-text-emphasis truncate">{item.name}</p>
                <p className="text-xs text-text-muted">{item.sector}</p>
              </div>
              <div className="text-right mr-2">
                <p className="text-sm font-bold text-text-emphasis">${item.price.toLocaleString()}</p>
                <p className={cn('text-xs font-bold', item.change >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]')}>
                  {item.change >= 0 ? '+' : ''}{item.change}%
                </p>
              </div>
              <div className="relative">
                <button
                  onClick={() => user.role === 'Free' ? setLockedItem(item) : undefined}
                  className="bg-primary-cyan/8 hover:bg-primary-cyan/15 border border-primary-cyan/20 text-primary-cyan rounded-lg px-2 py-1 text-[10px] font-bold transition-all"
                >
                  🔒 Analysis
                </button>
              </div>
              <button onClick={() => removeItem(item.symbol)} className="text-text-muted hover:text-red-400 transition-colors ml-1">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upgrade modal for analysis */}
      <AnimatePresence>
        {lockedItem && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedItem(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" onClick={() => setLockedItem(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full h-56">
                <UpgradeOverlay
                  title={`Unlock ${lockedItem.symbol} analysis`}
                  description={`Full breakdown: price targets, entry points, and our position.`}
                  stat="Our portfolio is up +142.8% since inception."
                  socialProof="14,292 members get full analysis"
                  icon="📈"
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
```

- [ ] **Step 2: Add WatchlistWidget to DashboardView**

In `src/views/DashboardView.tsx`:

```ts
import { WatchlistWidget } from '../components/WatchlistWidget';
```

Add it to the return JSX, after the KPI cards grid and before the Performance chart section:

```tsx
<WatchlistWidget user={user} />
```

- [ ] **Step 3: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/WatchlistWidget.tsx src/views/DashboardView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add watchlist widget as free foot-in-door feature"
```

---

## Task 14: Sidebar upgrade widget

**Files:**
- Create: `src/components/SidebarUpgradeWidget.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create SidebarUpgradeWidget**

```tsx
// src/components/SidebarUpgradeWidget.tsx
import React from 'react';

const WHOP_URL = 'https://whop.com/verve-technologies/verve-stock-education/';
const TOTAL_FEATURES = 7;

// Free users unlock: Dashboard + AI Brief + Watchlist + partial Education = 4
const FREE_UNLOCKED = 4;

export const SidebarUpgradeWidget = () => {
  const pct = Math.round((FREE_UNLOCKED / TOTAL_FEATURES) * 100);

  return (
    <div className="mx-3 mb-2 p-3.5 bg-page-bg rounded-xl border border-primary-cyan/15">
      <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Your access</p>
      <div className="w-full h-1.5 bg-sidebar-bg rounded-full overflow-hidden mb-2">
        <div
          className="h-full bg-gradient-to-r from-primary-cyan to-accent-hover rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs font-semibold text-text-emphasis mb-3">
        {FREE_UNLOCKED} of {TOTAL_FEATURES} features unlocked
      </p>
      <a
        href={WHOP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full py-2 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-lg text-xs text-center transition-all"
      >
        Unlock Everything — £30/mo
      </a>
    </div>
  );
};
```

- [ ] **Step 2: Add widget to sidebar in App.tsx**

In `src/App.tsx`:

```ts
import { SidebarUpgradeWidget } from './components/SidebarUpgradeWidget';
```

In the desktop sidebar, inside the bottom `<div className="p-4 border-t...">`, add the widget above the user row, only for Free users:

```tsx
{user.role === 'Free' && <SidebarUpgradeWidget />}
```

Also remove the existing upgrade banner from `DashboardView.tsx` (the `user.role === 'Free'` banner at the bottom of the dashboard) — the sidebar widget replaces it.

- [ ] **Step 3: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/SidebarUpgradeWidget.tsx src/App.tsx src/views/DashboardView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add sidebar upgrade progress widget for free users"
```

---

## Task 15: AI Market Brief widget

**Files:**
- Create: `src/components/AIMarketBrief.tsx`

- [ ] **Step 1: Create AIMarketBrief component**

```tsx
// src/components/AIMarketBrief.tsx
import React from 'react';
import { cn } from '../lib/cn';
import { useAIBrief } from '../hooks/useAIBrief';
import { AISector } from '../types';

const WHOP_URL = 'https://whop.com/verve-technologies/verve-stock-education/';

const SectorBar = ({ sector, max }: { sector: AISector; max: number }) => {
  const absChange = Math.abs(sector.change);
  const barWidth = max > 0 ? (absChange / max) * 100 : 0;
  const isPositive = sector.change >= 0;

  return (
    <div className="flex items-center gap-3">
      <span className="text-text-secondary text-xs font-semibold w-36 flex-shrink-0 truncate">{sector.name}</span>
      <div className="flex-1 bg-page-bg rounded h-2 overflow-hidden">
        <div
          className={cn('h-full rounded transition-all', isPositive ? 'bg-green-500' : 'bg-red-500')}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <span className={cn('text-xs font-bold w-12 text-right flex-shrink-0', isPositive ? 'text-green-400' : 'text-red-400')}>
        {isPositive ? '+' : ''}{sector.change.toFixed(1)}%
      </span>
    </div>
  );
};

const SkeletonLine = ({ className }: { className?: string }) => (
  <div className={cn('bg-sidebar-bg rounded animate-pulse', className)} />
);

export const AIMarketBrief = () => {
  const { data, loading, error } = useAIBrief();

  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const maxChange = data ? Math.max(...data.sectors.map((s) => Math.abs(s.change))) : 0;

  return (
    <div className="bg-card-bg p-6 rounded-2xl border border-primary-cyan/20">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'linear-gradient(135deg, #00b8d9, #8b5cf6)' }}>
            ✦
          </div>
          <div>
            <p className="text-sm font-bold text-text-emphasis">Today's Market Stories</p>
            <p className="text-xs text-text-muted">AI-curated · {today}</p>
          </div>
        </div>
        <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md">
          FREE
        </span>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 p-3 bg-page-bg rounded-xl">
              <SkeletonLine className="w-8 h-8 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonLine className="h-3 w-3/4" />
                <SkeletonLine className="h-2.5 w-full" />
                <SkeletonLine className="h-2.5 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-6">
          <p className="text-text-muted text-sm">Market brief unavailable right now.</p>
        </div>
      )}

      {data && !loading && (
        <>
          {/* Stories */}
          <div className="flex flex-col gap-3 mb-6">
            {data.stories.map((story, i) => (
              <div key={i} className="flex gap-3 p-3 bg-page-bg rounded-xl">
                <span className="text-xl flex-shrink-0 mt-0.5">{story.emoji}</span>
                <div>
                  <p className="text-sm font-bold text-text-emphasis mb-1">{story.headline}</p>
                  <p className="text-xs text-text-muted leading-relaxed">{story.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Sector performance */}
          <div className="border-t border-border-divider/20 pt-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-3">
              Sector Performance Today
            </p>
            <div className="flex flex-col gap-2">
              {data.sectors.map((sector) => (
                <SectorBar key={sector.name} sector={sector} max={maxChange} />
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="border-t border-border-divider/20 mt-5 pt-4">
            <p className="text-xs text-text-muted">
              See how these affect our portfolio and what our algos are signalling.{' '}
              <a href={WHOP_URL} target="_blank" rel="noopener noreferrer" className="text-primary-cyan font-bold hover:underline">
                Unlock paid access →
              </a>
            </p>
          </div>
        </>
      )}
    </div>
  );
};
```

- [ ] **Step 2: Add AIMarketBrief to DashboardView**

In `src/views/DashboardView.tsx`:

```ts
import { AIMarketBrief } from '../components/AIMarketBrief';
```

Add it to the return JSX, after the WatchlistWidget and before the Performance chart section:

```tsx
<AIMarketBrief />
```

- [ ] **Step 3: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/AIMarketBrief.tsx src/views/DashboardView.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add AI market brief widget with sector performance"
```

---

## Task 16: Algorithms view

**Files:**
- Create: `src/views/AlgorithmsView.tsx`
- Modify: `src/views/AdminPanelView.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create AlgorithmsView**

```tsx
// src/views/AlgorithmsView.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { User, Algorithm } from '../types';

const STATUS_STYLES = {
  BUY: 'bg-green-500/15 text-green-400',
  SELL: 'bg-red-500/15 text-red-400',
  WATCH: 'bg-amber-500/15 text-amber-400',
  HOLD: 'bg-slate-500/15 text-slate-400',
};

interface AlgorithmsViewProps {
  user: User;
  algorithms: Algorithm[];
}

export const AlgorithmsView = ({ user, algorithms }: AlgorithmsViewProps) => {
  const [lockedAlgo, setLockedAlgo] = useState<Algorithm | null>(null);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Algorithms</h2>
        <p className="text-text-muted">Proprietary trading signals updated in real-time.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {algorithms.map((algo) => {
          const isLocked = user.role === 'Free';

          return (
            <motion.div
              key={algo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card-bg rounded-2xl border border-border-divider/30 hover:border-primary-cyan/30 transition-all overflow-hidden"
            >
              {/* Card header */}
              <div className="p-6 pb-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-text-emphasis">{algo.name}</h3>
                    <p className="text-xs text-text-muted mt-0.5">{algo.universe} · Updated {algo.updatedAt}</p>
                  </div>
                  {!isLocked && (
                    <span className={cn('text-xs font-bold px-2.5 py-1 rounded-full', STATUS_STYLES[algo.signal.status])}>
                      {algo.signal.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed mt-2">{algo.description}</p>
              </div>

              {/* Signal area */}
              <div className="relative mx-6 mb-4">
                {isLocked ? (
                  <div
                    className="cursor-pointer"
                    onClick={() => setLockedAlgo(algo)}
                  >
                    <div className="bg-page-bg rounded-xl p-4 blur-[8px] select-none pointer-events-none">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1">Current Signal</p>
                      <p className="text-text-emphasis font-bold text-lg">XXXX ↑ Strong Buy</p>
                      <p className="text-text-muted text-xs">Entry: $XXX · Target: $XXX · Stop: $XXX</p>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-card-bg border border-primary-cyan/25 rounded-xl px-4 py-3 text-center">
                        <p className="text-text-emphasis text-xs font-bold mb-1">🔒 Live signal locked</p>
                        <p className="text-text-muted text-[11px]">{algo.hitRate}% hit rate · +{algo.return30d}% last 30d</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-page-bg rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">Current Signal</p>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-text-emphasis font-bold text-lg">{algo.signal.ticker}</span>
                      <span className={cn('text-sm font-bold', STATUS_STYLES[algo.signal.status].split(' ')[1])}>
                        {algo.signal.direction}
                      </span>
                    </div>
                    <p className="text-text-muted text-xs mb-1">Entry: {algo.signal.entry}</p>
                    <p className="text-text-muted text-xs mb-1">Target: {algo.signal.target} · Stop: {algo.signal.stop}</p>
                    <p className="text-text-muted text-xs mt-2 leading-relaxed italic">{algo.signal.note}</p>
                  </div>
                )}
              </div>

              {/* Stats footer */}
              <div className="border-t border-border-divider/10 px-6 py-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-primary-cyan font-bold text-sm">{algo.hitRate}%</p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Hit rate</p>
                </div>
                <div>
                  <p className={cn('font-bold text-sm', algo.return30d >= 0 ? 'text-green-400' : 'text-red-400')}>
                    {algo.return30d >= 0 ? '+' : ''}{algo.return30d}%
                  </p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Last 30d</p>
                </div>
                <div>
                  <p className="text-text-emphasis font-bold text-sm">{algo.signalCount}</p>
                  <p className="text-text-muted text-[10px] uppercase tracking-widest">Signals</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Upgrade modal */}
      <AnimatePresence>
        {lockedAlgo && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedAlgo(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" onClick={() => setLockedAlgo(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full h-60">
                <UpgradeOverlay
                  title={`Unlock ${lockedAlgo.name}`}
                  description={`${lockedAlgo.hitRate}% hit rate · +${lockedAlgo.return30d}% last 30 days`}
                  stat="See the exact ticker, entry, target, and stop."
                  socialProof="14,292 members receive live signals"
                  icon="🤖"
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
```

- [ ] **Step 2: Add Algorithms tab to AdminPanelView**

In `src/views/AdminPanelView.tsx`, add `'Algorithms'` to the tab list:

```tsx
{['Tracker', 'Members', 'Content', 'Calls', 'Algorithms'].map((tab) => (
```

Add the Algorithms tab content after the Calls tab block:

```tsx
{activeTab === 'Algorithms' && (
  <motion.div
    key="algorithms"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="max-w-2xl"
  >
    <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
      <h3 className="text-xl font-bold text-text-emphasis">Publish Algorithm Signal</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Name</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Momentum Screener v2" />
        </div>
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Universe</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Large-cap tech" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Description</label>
        <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Identifies breakouts using volume-weighted momentum..." />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Signal Status</label>
          <select className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none">
            <option>BUY</option>
            <option>SELL</option>
            <option>WATCH</option>
            <option>HOLD</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Ticker</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="NVDA" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Entry</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$840–$860" />
        </div>
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Target</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$940" />
        </div>
        <div className="space-y-2">
          <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Stop</label>
          <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="$810" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Note</label>
        <textarea className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none min-h-[80px]" placeholder="Analyst note for this signal..." />
      </div>
      <button
        onClick={() => showSuccess('Algorithm Published ✓')}
        className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
      >
        Publish Algorithm Signal
      </button>
    </div>
  </motion.div>
)}
```

- [ ] **Step 3: Wire AlgorithmsView into App.tsx**

In `src/App.tsx`:

```ts
import { AlgorithmsView } from './views/AlgorithmsView';
import { Algorithm } from './types';
import { MOCK_ALGORITHMS } from './data';
```

Add state:
```ts
const [algorithms, setAlgorithms] = useState<Algorithm[]>(MOCK_ALGORITHMS);
```

Add nav item (after Reports, before Education):
```ts
{ id: 'Algorithms', icon: Cpu },
```

Add to renderView:
```tsx
case 'Algorithms': return <AlgorithmsView user={user} algorithms={algorithms} />;
```

- [ ] **Step 4: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/views/AlgorithmsView.tsx src/views/AdminPanelView.tsx src/App.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add Algorithms view with paid signal locking and admin tab"
```

---

## Task 17: Notifications panel

**Files:**
- Create: `src/components/NotificationsPanel.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create NotificationsPanel**

```tsx
// src/components/NotificationsPanel.tsx
import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from './UpgradeOverlay';
import { User, Notification } from '../types';

interface NotificationsPanelProps {
  user: User;
  notifications: Notification[];
  onClose: () => void;
}

export const NotificationsPanel = ({ user, notifications, onClose }: NotificationsPanelProps) => {
  const [lockedNotif, setLockedNotif] = React.useState<Notification | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const newCount = notifications.length;

  return (
    <>
      <motion.div
        ref={panelRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 h-full w-full sm:w-[300px] bg-sidebar-bg border-l border-border-divider/30 z-[50] flex flex-col shadow-2xl"
      >
        <div className="p-4 border-b border-border-divider/30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-text-emphasis text-sm">Notifications</h3>
            {newCount > 0 && (
              <span className="bg-primary-cyan text-page-bg text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {newCount}
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-emphasis transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border-divider/10 custom-scrollbar">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => notif.isPaid && user.role === 'Free' ? setLockedNotif(notif) : undefined}
              className={cn(
                'flex gap-3 p-4 transition-colors',
                notif.isPaid && user.role === 'Free' ? 'cursor-pointer hover:bg-page-bg/50' : 'hover:bg-page-bg/30'
              )}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{notif.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-xs font-bold text-text-emphasis">{notif.title}</p>
                  {notif.isPaid && user.role === 'Free' && (
                    <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0">
                      PAID
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed">{notif.body}</p>
                <p className="text-[10px] text-text-muted/60 mt-1">{notif.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Upgrade modal for locked notifications */}
      <AnimatePresence>
        {lockedNotif && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedNotif(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" onClick={() => setLockedNotif(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full h-56">
                <UpgradeOverlay
                  title={lockedNotif.title}
                  description={lockedNotif.body}
                  stat="Our portfolio is up +142.8% since inception."
                  socialProof="14,292 paid members get full access"
                  icon={lockedNotif.icon}
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
```

- [ ] **Step 2: Wire NotificationsPanel into App.tsx**

In `src/App.tsx`:

```ts
import { NotificationsPanel } from './components/NotificationsPanel';
import { Notification } from './types';
import { MOCK_NOTIFICATIONS } from './data';
```

Add state:
```ts
const [notifOpen, setNotifOpen] = useState(false);
const [notifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
```

Replace the existing bell button in the header:

```tsx
<div className="relative">
  <button
    onClick={() => setNotifOpen((o) => !o)}
    className="relative text-text-muted hover:text-text-emphasis transition-colors"
  >
    <Bell className="w-5 h-5" />
    {notifications.length > 0 && (
      <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary-cyan rounded-full border-2 border-page-bg" />
    )}
  </button>
  <AnimatePresence>
    {notifOpen && (
      <NotificationsPanel
        user={user}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
      />
    )}
  </AnimatePresence>
</div>
```

- [ ] **Step 3: Commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/NotificationsPanel.tsx src/App.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add notifications panel with paid content locking"
```

---

## Task 18: Search overlay

**Files:**
- Create: `src/components/SearchOverlay.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create SearchOverlay**

```tsx
// src/components/SearchOverlay.tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from './UpgradeOverlay';
import { User, Report, EducationPost, CommentaryPost } from '../types';

interface SearchResult {
  id: string;
  type: 'Report' | 'Education' | 'Commentary';
  title: string;
  subtitle: string;
  isPaid: boolean;
  icon: string;
}

interface SearchOverlayProps {
  user: User;
  reports: Report[];
  education: EducationPost[];
  commentary: CommentaryPost[];
  onClose: () => void;
}

export const SearchOverlay = ({ user, reports, education, commentary, onClose }: SearchOverlayProps) => {
  const [query, setQuery] = useState('');
  const [lockedResult, setLockedResult] = useState<SearchResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const results = useMemo((): SearchResult[] => {
    if (query.trim().length < 2) return [];
    const q = query.toLowerCase();

    const reportResults: SearchResult[] = reports
      .filter((r) => r.company.toLowerCase().includes(q) || r.sector.toLowerCase().includes(q))
      .map((r) => ({ id: r.id, type: 'Report', title: r.company, subtitle: r.sector, isPaid: true, icon: '📊' }));

    const eduResults: SearchResult[] = education
      .filter((e) => e.title.toLowerCase().includes(q) || e.tag.toLowerCase().includes(q))
      .map((e) => ({ id: e.id, type: 'Education', title: e.title, subtitle: e.tag, isPaid: false, icon: '🎓' }));

    const commResults: SearchResult[] = commentary
      .filter((c) => c.title.toLowerCase().includes(q))
      .map((c) => ({ id: c.id, type: 'Commentary', title: c.title, subtitle: c.author, isPaid: false, icon: '📝' }));

    return [...reportResults, ...eduResults, ...commResults];
  }, [query, reports, education, commentary]);

  const grouped = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    for (const r of results) {
      if (!groups[r.type]) groups[r.type] = [];
      groups[r.type].push(r);
    }
    return groups;
  }, [results]);

  const handleResultClick = (result: SearchResult) => {
    if (result.isPaid && user.role === 'Free') {
      setLockedResult(result);
    } else {
      onClose();
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-page-bg/70 backdrop-blur-md z-[80]"
      />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] w-full max-w-xl px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-card-bg border border-primary-cyan/30 rounded-2xl shadow-2xl overflow-hidden">
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border-divider/20">
            <Search className="w-4 h-4 text-text-muted flex-shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reports, lessons, tickers..."
              className="flex-1 bg-transparent text-text-primary text-sm outline-none placeholder:text-text-muted"
            />
            <button onClick={onClose} className="text-text-muted hover:text-text-emphasis">
              <span className="text-[10px] font-bold bg-sidebar-bg px-1.5 py-0.5 rounded">ESC</span>
            </button>
          </div>

          {/* Results */}
          {query.length >= 2 && (
            <div className="max-h-80 overflow-y-auto custom-scrollbar">
              {results.length === 0 ? (
                <p className="text-text-muted text-sm text-center py-8">No results for "{query}"</p>
              ) : (
                Object.entries(grouped).map(([type, items]) => (
                  <div key={type}>
                    <p className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-text-muted bg-page-bg/30">
                      {type}
                    </p>
                    {items.map((result) => (
                      <div
                        key={result.id}
                        onClick={() => handleResultClick(result)}
                        className="flex items-center justify-between px-4 py-3 hover:bg-page-bg/50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-base">{result.icon}</span>
                          <div>
                            <p className="text-sm font-semibold text-text-emphasis">{result.title}</p>
                            <p className="text-xs text-text-muted">{result.subtitle}</p>
                          </div>
                        </div>
                        {result.isPaid && user.role === 'Free' && (
                          <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold px-2 py-0.5 rounded">
                            PAID
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}

          {query.length < 2 && (
            <p className="text-text-muted text-xs text-center py-6">Type at least 2 characters to search</p>
          )}
        </div>
      </motion.div>

      {/* Upgrade modal */}
      <AnimatePresence>
        {lockedResult && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedResult(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[95]"
            />
            <div className="fixed inset-0 z-[96] flex items-center justify-center p-6" onClick={() => setLockedResult(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full h-56">
                <UpgradeOverlay
                  title={`Unlock this ${lockedResult.type.toLowerCase()}`}
                  description={lockedResult.title}
                  stat="Our portfolio is up +142.8% since inception."
                  socialProof="14,292 paid members get full access"
                  icon={lockedResult.icon}
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
```

- [ ] **Step 2: Wire SearchOverlay into App.tsx**

In `src/App.tsx`:

```ts
import { SearchOverlay } from './components/SearchOverlay';
import { Search } from 'lucide-react'; // already imported
```

Add state:
```ts
const [searchOpen, setSearchOpen] = useState(false);
```

Add keyboard shortcut (inside the existing `useEffect` or add a new one):
```ts
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen((o) => !o);
    }
  };
  document.addEventListener('keydown', handler);
  return () => document.removeEventListener('keydown', handler);
}, []);
```

Add Search button to header (next to the bell):
```tsx
<button
  onClick={() => setSearchOpen(true)}
  className="text-text-muted hover:text-text-emphasis transition-colors"
>
  <Search className="w-5 h-5" />
</button>
```

Add SearchOverlay to the render (inside `AnimatePresence` at the bottom of the main return, after the mobile nav):
```tsx
<AnimatePresence>
  {searchOpen && (
    <SearchOverlay
      user={user}
      reports={reports}
      education={education}
      commentary={commentary}
      onClose={() => setSearchOpen(false)}
    />
  )}
</AnimatePresence>
```

- [ ] **Step 3: Run all tests**

```bash
cd /c/Users/User/Documents/projectfund && npx vitest run
```

Expected: all tests pass

- [ ] **Step 4: Run lint check**

```bash
npm run lint
```

Expected: no TypeScript errors

- [ ] **Step 5: Final commit**

```bash
git -C /c/Users/User/Documents/projectfund add src/components/SearchOverlay.tsx src/App.tsx
git -C /c/Users/User/Documents/projectfund commit -m "feat: add Cmd+K search overlay with paid content gating"
```

---

## Done

All 18 tasks complete. The app now implements the full Aspirational Locked Room conversion strategy:

- Contextual upgrade overlays across all locked content
- Portfolio returns visible, picks locked
- Reports fully readable, content gated on click  
- 3-step onboarding for identity investment
- Watchlist free feature (foot-in-the-door)
- Lesson streaks + completion tracking
- AI market brief with sector performance
- Algorithms section with live signal locking
- Notifications panel wired to bell icon
- Cmd+K search with PAID badges on locked results
- Sidebar upgrade progress widget (Free users only)
