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
