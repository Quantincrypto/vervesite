import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { User, LiveCall } from '../types';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';

export const LiveCallsView = ({ user, calls }: { user: User, calls: LiveCall[] }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const nextCall = useMemo(() => calls.find(c => !c.isPast), [calls]);

  useEffect(() => {
    if (!nextCall) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(nextCall.date).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, secs: 0 });
        clearInterval(interval);
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        secs: Math.floor((diff % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [nextCall]);

  const isLive = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.mins === 0 && timeLeft.secs === 0;

  return (
    <div className="space-y-12">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Live Calls</h2>
        <p className="text-text-muted">Join our weekly strategy sessions and market deep-dives.</p>
      </header>

      {nextCall && (
        <section className="bg-card-bg p-10 rounded-3xl border border-border-divider/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <div className={cn(
              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2",
              isLive ? "bg-primary-cyan text-page-bg" : "bg-sidebar-bg text-text-muted"
            )}>
              {isLive ? <><span className="w-2 h-2 rounded-full bg-page-bg animate-pulse" /> Live Now</> : 'Upcoming'}
            </div>
          </div>

          <div className="max-w-2xl space-y-6">
            <span className="text-primary-cyan font-bold text-xs tracking-widest uppercase">Next Session</span>
            <h3 className="text-4xl font-black text-text-emphasis tracking-tight">{nextCall.title}</h3>

            <div className="grid grid-cols-4 gap-6 max-w-sm">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Mins', value: timeLeft.mins },
                { label: 'Secs', value: timeLeft.secs }
              ].map((unit) => (
                <div key={unit.label} className="flex flex-col items-center">
                  <motion.span
                    key={unit.value}
                    initial={{ y: 5, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-4xl font-black text-primary-cyan tabular-nums"
                  >
                    {String(unit.value).padStart(2, '0')}
                  </motion.span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mt-1">{unit.label}</span>
                </div>
              ))}
            </div>

            <div className="relative pt-4">
              <button className={cn(
                "w-full md:w-auto px-10 py-4 rounded-xl font-black text-lg tracking-tight transition-all",
                user.role === 'Free' ? "bg-sidebar-bg text-text-muted blur-[2px] pointer-events-none" : "bg-primary-cyan hover:bg-accent-hover text-page-bg shadow-lg shadow-primary-cyan/20"
              )}>
                Join Live Zoom Meeting
              </button>
              {user.role === 'Free' && <UpgradeOverlay
                title="Join the live call"
                description={nextCall.title}
                stat="Weekly strategy sessions with the Verve team."
                socialProof="14,292 members join live each week"
                icon="📅"
              />}
            </div>
          </div>
        </section>
      )}

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-text-emphasis">Past Replays</h3>
        <div className="space-y-4">
          {calls.filter(c => c.isPast).map((call) => {
            const isBlurred = user.role === 'Free';
            return (
              <div key={call.id} className="relative">
                <div className={cn(
                  "bg-card-bg p-6 rounded-2xl border border-border-divider/30 flex justify-between items-center group",
                  isBlurred && "blur-[4px] pointer-events-none select-none opacity-50"
                )}>
                  <div>
                    <h4 className="font-bold text-text-emphasis group-hover:text-primary-cyan transition-colors">{call.title}</h4>
                    <p className="text-sm text-text-muted">{call.date}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-primary-cyan transition-all" />
                </div>
                {isBlurred && <UpgradeOverlay
                  title="Watch the replay"
                  description={call.title}
                  stat="Full session recordings available to paid members."
                  socialProof="320 members watched this replay"
                  icon="▶️"
                />}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
