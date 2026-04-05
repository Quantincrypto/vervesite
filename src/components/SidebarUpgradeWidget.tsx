// src/components/SidebarUpgradeWidget.tsx
import React from 'react';

const WHOP_URL = 'https://whop.com/verve-technologies/verve-stock-education/';
const TOTAL_FEATURES = 7;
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
