import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Calendar, Users, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { User, CommentaryPost, OnboardingProfile } from '../types';
import { CHART_DATA } from '../data';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { KPICard } from '../components/KPICard';
import { Skeleton } from '../components/Skeleton';

export const DashboardView = ({ user, commentary, profile }: { user: User, commentary: CommentaryPost[], profile: OnboardingProfile | null }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Dashboard</h2>
        <p className="text-text-muted">
          {profile?.sectors.length
            ? `Welcome back. Here's what's moving in ${profile.sectors.slice(0, 2).join(' & ')} today.`
            : `Welcome back, ${user.name}. Here's what's happening today.`}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard title="Portfolio Return" value="+24.8%" label="Inception" icon={TrendingUp} delay={0.1} />
        <KPICard title="This Month" value="+$12,400" label="Profit" icon={Calendar} delay={0.2} />
        <KPICard title="Community Members" value="14,292" label="Active" icon={Users} delay={0.3} />
      </div>

      <section className="bg-card-bg p-8 rounded-2xl border border-border-divider/30">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold text-text-emphasis">Performance Since Inception</h3>
            <p className="text-text-muted text-sm">Equity growth over time</p>
          </div>
        </div>

        <div className="h-64 w-full">
          {loading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00b8d9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00b8d9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#243060" vertical={false} />
                <XAxis dataKey="name" stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #243060', borderRadius: '8px' }}
                  itemStyle={{ color: '#00b8d9' }}
                />
                <Area type="monotone" dataKey="value" stroke="#00b8d9" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-text-emphasis">Market Commentary</h3>
        <div className="grid grid-cols-1 gap-6">
          {commentary.length === 0 ? (
            <div className="bg-card-bg p-12 rounded-2xl border border-border-divider/30 flex flex-col items-center justify-center text-center">
              <FileText className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-text-muted">No updates yet — check back soon</p>
            </div>
          ) : (
            commentary.map((post, index) => {
              const isBlurred = user.role === 'Free' && index >= 1;
              return (
                <div key={post.id} className="relative">
                  <motion.article
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={cn(
                      "bg-card-bg p-8 rounded-2xl border border-border-divider/30 hover:border-primary-cyan/30 transition-all hover:-translate-y-1 shadow-lg",
                      isBlurred && "blur-[4px] pointer-events-none select-none opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-sidebar-bg flex items-center justify-center text-primary-cyan font-bold">
                        {post.author[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-text-emphasis">{post.author}</h4>
                        <p className="text-xs text-text-muted uppercase tracking-widest font-bold">Analyst</p>
                      </div>
                      <span className="ml-auto text-text-muted text-sm">{post.date}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-text-emphasis">{post.title}</h3>
                    <p className="text-text-muted leading-relaxed">{post.content}</p>
                  </motion.article>
                  {isBlurred && <UpgradeOverlay
                    title="Unlock this analysis"
                    description={post.title}
                    stat="Our portfolio is up +142.8% since inception."
                    socialProof="14,292 members get the full breakdown"
                    icon="📝"
                  />}
                </div>
              );
            })
          )}
        </div>
      </section>

      {user.role === 'Free' && (
        <div className="bg-primary-cyan/10 border border-primary-cyan/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-emphasis font-medium">Free members see the scoreboard. Paid members see the game plan.</p>
          <button className="px-6 py-3 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all">
            Upgrade Now
          </button>
        </div>
      )}
    </div>
  );
};
