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
            <div className="max-h-80 overflow-y-auto">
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
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full min-h-56">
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
