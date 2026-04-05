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
