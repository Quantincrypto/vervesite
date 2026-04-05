import React from 'react';
import { motion } from 'motion/react';
import { Lock } from 'lucide-react';

export const UpgradeOverlay = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-10 flex items-center justify-center p-6 text-center blur-overlay rounded-xl"
    >
      <div className="bg-card-bg/80 p-8 rounded-2xl border border-border-divider/50 space-y-4 max-w-sm shadow-2xl">
        <div className="flex justify-center">
          <div className="bg-primary-cyan/10 p-3 rounded-full">
            <Lock className="w-8 h-8 text-primary-cyan" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-text-emphasis">🔒 Paid members only</h3>
        <p className="text-sm text-text-muted">
          Free members see the scoreboard. Paid members see the game plan.
        </p>
        <a 
          href="https://whop.com/verve-technologies/verve-stock-education/"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-3 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Upgrade — £30/month
        </a>
      </div>
    </motion.div>
  );
};
