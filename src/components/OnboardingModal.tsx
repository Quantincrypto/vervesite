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
    if (!experience || !goal || sectors.length === 0) return;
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
