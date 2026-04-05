// src/components/WatchlistWidget.tsx
import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from './UpgradeOverlay';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { WatchlistItem, User } from '../types';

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
                <p className={cn('text-xs font-bold', item.change >= 0 ? 'text-green-500' : 'text-red-500')}>
                  {item.change >= 0 ? '+' : ''}{item.change}%
                </p>
              </div>
              <div className="relative">
                <button
                  onClick={() => user.role === 'Free' ? setLockedItem(item) : undefined}
                  className="bg-primary-cyan/10 hover:bg-primary-cyan/20 border border-primary-cyan/20 text-primary-cyan rounded-lg px-2 py-1 text-[10px] font-bold transition-all"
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
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full min-h-56">
                <UpgradeOverlay
                  title={`Unlock ${lockedItem.symbol} analysis`}
                  description="Full breakdown: price targets, entry points, and our position."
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
