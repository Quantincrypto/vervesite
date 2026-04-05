/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare,
  Bitcoin,
  Cpu,
  Crown,
  Send,
  Lock,
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  GraduationCap, 
  Radio, 
  Settings, 
  LogOut, 
  Bell, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X, 
  TrendingUp, 
  Users, 
  Calendar,
  ExternalLink,
  Plus,
  Check,
  Search
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Logo } from './components/Logo';
import { UpgradeOverlay } from './components/UpgradeOverlay';
import { 
  User, 
  UserRole, 
  CommentaryPost, 
  Report, 
  EducationPost, 
  LiveCall, 
  Member, 
  Holding,
  ForumChannel,
  ChatMessage
} from './types';
import { 
  MOCK_COMMENTARY, 
  MOCK_REPORTS, 
  MOCK_EDUCATION, 
  MOCK_CALLS, 
  MOCK_MEMBERS, 
  MOCK_HOLDINGS,
  CHART_DATA,
  MOCK_CHANNELS,
  MOCK_MESSAGES
} from './data';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const KPICard = ({ title, value, label, icon: Icon, delay = 0 }: { title: string, value: string, label: string, icon: any, delay?: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-card-bg p-6 rounded-xl border border-border-divider/30 hover:border-primary-cyan/30 transition-all group"
  >
    <div className="flex justify-between items-start mb-4">
      <span className="text-text-muted text-[13px] font-bold tracking-widest uppercase">{title}</span>
      <Icon className="w-5 h-5 text-primary-cyan" />
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-bold text-text-emphasis">{value}</span>
      <span className="text-text-muted text-sm font-medium">{label}</span>
    </div>
  </motion.div>
);

const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("skeleton-shimmer rounded-lg", className)} />
);

// --- Views ---

const LoginView = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== 'verve123') {
      setError('Invalid password');
      return;
    }

    let role: UserRole = 'Free';
    let name = 'Free Member';

    if (email === 'admin@verve.com') {
      role = 'Admin';
      name = 'Admin User';
    } else if (email === 'paid@verve.com') {
      role = 'Paid';
      name = 'Paid Member';
    } else if (email === 'free@verve.com') {
      role = 'Free';
      name = 'Free Member';
    } else {
      setError('Invalid email address');
      return;
    }

    onLogin({ email, role, name });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-page-bg">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card-bg p-10 rounded-2xl border border-border-divider shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <Logo className="w-16 h-16 mb-4" />
          <h1 className="text-2xl font-bold text-text-emphasis">Welcome to Verve</h1>
          <p className="text-text-muted">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              className={cn(
                "w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan transition-all outline-none",
                error && !email.includes('@') && "ring-2 ring-red-500"
              )}
              placeholder="name@company.com"
              required
            />
            {email && !email.includes('@') && (
              <p className="text-red-500/80 text-[10px] font-bold uppercase tracking-widest mt-1 ml-1">Please enter a valid email</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              className={cn(
                "w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan transition-all outline-none",
                error && "ring-2 ring-red-500"
              )}
              placeholder="••••••••"
              required
            />
            {password && password.length < 6 && (
              <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mt-1 ml-1">Minimum 6 characters</p>
            )}
            {error && <p className="text-red-500 text-sm mt-1 ml-1">{error}</p>}
          </div>

          <button 
            type="submit"
            disabled={!email.includes('@') || password.length < 6}
            className="w-full py-4 bg-primary-cyan hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-page-bg font-bold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary-cyan/20"
          >
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const DashboardView = ({ user, commentary }: { user: User, commentary: CommentaryPost[] }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Dashboard</h2>
        <p className="text-text-muted">Welcome back, {user.name}. Here's what's happening today.</p>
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
                  {isBlurred && <UpgradeOverlay />}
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

const PortfolioView = ({ user }: { user: User }) => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('1Y');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Portfolio</h2>
        <p className="text-text-muted">Track your performance and holdings in real-time.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Account Value</p>
          <p className="text-2xl font-bold text-text-emphasis">$142,850</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Inception Return</p>
          <p className="text-2xl font-bold text-green-500">+142.8%</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">This Month</p>
          <p className="text-2xl font-bold text-green-500">+12.4%</p>
        </div>
        <div className="bg-card-bg p-5 rounded-xl border border-border-divider/30">
          <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-1">Best Holding</p>
          <p className="text-2xl font-bold text-primary-cyan">TSLA</p>
        </div>
      </div>

      <section className="bg-card-bg p-8 rounded-2xl border border-border-divider/30">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-bold text-text-emphasis">Performance Curve</h3>
          <div className="flex bg-page-bg p-1 rounded-lg">
            {['1W', '1M', '3M', 'YTD', 'MAX'].map((range) => (
              <button 
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  "px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
                  timeRange === range ? "bg-primary-cyan text-page-bg" : "text-text-muted hover:text-text-emphasis"
                )}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 w-full">
          {loading ? <Skeleton className="h-full w-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#243060" vertical={false} />
                <XAxis dataKey="name" stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#7a8ab0" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #243060', borderRadius: '8px' }}
                  itemStyle={{ color: '#00b8d9' }}
                />
                <Line type="monotone" dataKey="value" stroke="#00b8d9" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-text-emphasis">Portfolio Holdings</h3>
        <div className="bg-card-bg rounded-2xl border border-border-divider/30 overflow-hidden relative">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums">
              <thead>
                <tr className="text-[10px] font-bold tracking-widest uppercase text-text-muted border-b border-border-divider/30">
                  <th className="px-8 py-6">Asset Name</th>
                  <th className="px-6 py-6">Allocation</th>
                  <th className="px-6 py-6 text-right">Value</th>
                  <th className="px-6 py-6 text-right">Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-divider/10">
                {MOCK_HOLDINGS.map((holding, index) => {
                  const isBlurred = user.role === 'Free' && index >= 1;
                  return (
                    <tr key={holding.symbol} className={cn(
                      "hover:bg-page-bg/50 transition-colors group",
                      isBlurred && "blur-[4px] pointer-events-none select-none opacity-50"
                    )}>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-sidebar-bg flex items-center justify-center font-black text-primary-cyan text-xs italic">
                            {holding.symbol}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-text-emphasis">{holding.name}</p>
                            <p className="text-xs text-text-muted">{holding.sector}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-sidebar-bg rounded-full overflow-hidden">
                            <div className="bg-primary-cyan h-full" style={{ width: `${holding.allocation}%` }} />
                          </div>
                          <span className="text-xs font-bold text-text-primary">{holding.allocation}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right text-sm font-medium text-text-emphasis">
                        ${holding.value.toLocaleString()}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <span className={cn(
                          "text-xs font-bold",
                          holding.return >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
                        )}>
                          {holding.return >= 0 ? '+' : ''}{holding.return}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {user.role === 'Free' && <UpgradeOverlay />}
        </div>
        <p className="text-[10px] text-text-muted text-center uppercase tracking-widest font-bold">
          Data via Trading 212 API — last updated {new Date().toLocaleTimeString()}
        </p>
      </section>
    </div>
  );
};

const ReportsView = ({ user, reports }: { user: User, reports: Report[] }) => {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleReportClick = (report: Report) => {
    if (user.role === 'Free') return;
    setSelectedReport(report);
  };

  return (
    <div className="space-y-10 relative overflow-hidden min-h-full">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Market Intelligence</h2>
        <p className="text-text-muted">Proprietary analysis and deep-dive reports on emerging tech sectors.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="relative">
            <motion.div 
              whileHover={{ y: -4 }}
              onClick={() => handleReportClick(report)}
              className={cn(
                "bg-card-bg p-6 rounded-2xl border border-border-divider/30 hover:border-primary-cyan/50 transition-all cursor-pointer group shadow-lg h-full flex flex-col",
                user.role === 'Free' && "blur-[2px]"
              )}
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
                <span className="text-xs text-text-muted font-bold uppercase tracking-widest">Read Analysis</span>
                <ChevronRight className="w-4 h-4 text-primary-cyan group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
            {user.role === 'Free' && <UpgradeOverlay />}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedReport && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full md:w-[600px] bg-sidebar-bg z-[70] shadow-2xl flex flex-col"
            >
              <div className="p-6 flex justify-between items-center border-b border-border-divider">
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-page-bg/50 rounded-full transition-colors text-text-muted hover:text-text-emphasis"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex gap-4">
                  <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-md">
                    {selectedReport.sector}
                  </span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                <div className="max-w-[680px] mx-auto space-y-8">
                  <header className="sticky top-0 bg-sidebar-bg/80 backdrop-blur-md py-4 z-10">
                    <h2 className="text-4xl font-black text-text-emphasis leading-tight">{selectedReport.company}</h2>
                    <div className="flex items-center gap-4 text-text-muted mt-4 font-bold text-xs uppercase tracking-widest">
                      <span>By Verve Intelligence Team</span>
                      <span>•</span>
                      <span>{selectedReport.date}</span>
                    </div>
                  </header>
                  
                  <div className="prose prose-invert max-w-none">
                    {selectedReport.content.split('\n\n').map((para, i) => (
                      <p key={i} className="text-text-muted text-lg leading-relaxed mb-6">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const EducationView = ({ user, posts }: { user: User, posts: EducationPost[] }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Education</h2>
        <p className="text-text-muted">Master the markets with precision-engineered insights.</p>
      </header>

      <div className="space-y-6">
        {posts.map((post, index) => {
          const isBlurred = user.role === 'Free' && index >= 2;
          const isExpanded = expandedId === post.id;

          return (
            <div key={post.id} className="relative">
              <motion.article 
                layout
                className={cn(
                  "bg-card-bg rounded-2xl border border-border-divider/30 overflow-hidden transition-all",
                  !isBlurred && "hover:border-primary-cyan/30 cursor-pointer",
                  isBlurred && "blur-[4px] pointer-events-none select-none opacity-50"
                )}
                onClick={() => !isBlurred && setExpandedId(isExpanded ? null : post.id)}
              >
                <div className="p-6 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded">
                      {post.tag}
                    </span>
                    <h3 className="text-xl font-bold text-text-emphasis">{post.title}</h3>
                  </div>
                  <motion.div 
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    className="text-text-muted"
                  >
                    <ChevronLeft className="-rotate-90 w-5 h-5" />
                  </motion.div>
                </div>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 pt-2 border-t border-border-divider/10">
                        <p className="text-text-muted leading-relaxed">{post.content}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
              {isBlurred && <UpgradeOverlay />}
            </div>
          );
        })}
        
        <div className="text-center py-10">
          <p className="text-text-muted font-bold uppercase tracking-widest text-xs">New lessons added every week</p>
        </div>
      </div>
    </div>
  );
};

const LiveCallsView = ({ user, calls }: { user: User, calls: LiveCall[] }) => {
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
              {user.role === 'Free' && <UpgradeOverlay />}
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
                {isBlurred && <UpgradeOverlay />}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const AdminPanelView = ({ 
  commentary, 
  setCommentary, 
  reports, 
  setReports, 
  education, 
  setEducation, 
  members, 
  setMembers,
  nextCall,
  setNextCall
}: { 
  commentary: CommentaryPost[], 
  setCommentary: any,
  reports: Report[],
  setReports: any,
  education: EducationPost[],
  setEducation: any,
  members: Member[],
  setMembers: any,
  nextCall: LiveCall,
  setNextCall: any
}) => {
  const [activeTab, setActiveTab] = useState('Tracker');
  const [paidCount, setPaidCount] = useState(52);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');

  const mrr = paidCount * 30;
  const nextMilestone = paidCount < 33 ? 33 : paidCount < 50 ? 50 : 70;
  const membersAway = nextMilestone - paidCount;

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle || !postBody) return;
    
    const newPost: CommentaryPost = {
      id: Date.now().toString(),
      title: postTitle,
      content: postBody,
      author: "Admin",
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    
    setCommentary([newPost, ...commentary]);
    setPostTitle('');
    setPostBody('');
    showSuccess('Published ✓');
  };

  const toggleMemberTier = (id: string) => {
    setMembers(members.map(m => 
      m.id === id ? { ...m, role: m.role === 'Free' ? 'Paid' : 'Free' } : m
    ));
  };

  return (
    <div className="space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-text-emphasis">Admin Panel</h2>
          <p className="text-text-muted">Manage community growth and content.</p>
        </div>
        <AnimatePresence>
          {successMsg && (
            <motion.span 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="bg-green-500/20 text-green-500 px-4 py-2 rounded-lg font-bold text-sm"
            >
              {successMsg}
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="flex gap-4 border-b border-border-divider/30 pb-px">
        {['Tracker', 'Members', 'Content', 'Calls'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all relative",
              activeTab === tab ? "text-primary-cyan" : "text-text-muted hover:text-text-emphasis"
            )}
          >
            {tab}
            {activeTab === tab && (
              <motion.div layoutId="adminTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-cyan" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'Tracker' && (
          <motion.div 
            key="tracker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
                <h3 className="text-xl font-bold text-text-emphasis">Conversion Tracker</h3>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Current Paid Members</label>
                  <input 
                    type="number" 
                    value={paidCount}
                    onChange={(e) => setPaidCount(Number(e.target.value))}
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-text-muted">Progress to {nextMilestone} Members</span>
                    <span className="text-primary-cyan">{Math.round((paidCount / 70) * 100)}%</span>
                  </div>
                  <div className="h-3 bg-page-bg rounded-full overflow-hidden flex">
                    <div className="bg-primary-cyan h-full transition-all duration-500" style={{ width: `${(paidCount / 70) * 100}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-widest">
                    <span>0</span>
                    <span>33 (Tier 1)</span>
                    <span>50 (Midway)</span>
                    <span>70 (Target)</span>
                  </div>
                </div>
              </div>

              <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 flex flex-col justify-center items-center text-center space-y-4">
                <p className="text-text-muted font-bold uppercase tracking-widest text-xs">Monthly Recurring Revenue</p>
                <h3 className="text-5xl font-black text-text-emphasis italic tracking-tighter">£{mrr.toLocaleString()}</h3>
                <p className="text-primary-cyan font-bold">
                  {membersAway > 0 ? `${membersAway} members away from £${(nextMilestone * 30).toLocaleString()} MRR` : 'Target achieved!'}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'Members' && (
          <motion.div 
            key="members"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-card-bg rounded-2xl border border-border-divider/30 overflow-hidden"
          >
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] font-bold tracking-widest uppercase text-text-muted border-b border-border-divider/30">
                  <th className="px-8 py-6">Member</th>
                  <th className="px-6 py-6">Tier</th>
                  <th className="px-6 py-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-divider/10">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-page-bg/50 transition-colors">
                    <td className="px-8 py-5">
                      <div>
                        <p className="text-sm font-bold text-text-emphasis">{member.name}</p>
                        <p className="text-xs text-text-muted">{member.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all duration-300",
                        member.role === 'Paid' ? "bg-primary-cyan/20 text-primary-cyan" : "bg-sidebar-bg text-text-muted"
                      )}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button 
                        onClick={() => toggleMemberTier(member.id)}
                        className="text-xs font-bold text-primary-cyan hover:text-accent-hover transition-colors"
                      >
                        Toggle Tier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {activeTab === 'Content' && (
          <motion.div 
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-12 max-w-2xl"
          >
            {/* Post Commentary */}
            <form onSubmit={handlePublishPost} className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Post Commentary</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Title</label>
                <input 
                  type="text" 
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  placeholder="The Fed's Pivot..."
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Body Text</label>
                <textarea 
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none min-h-[150px]"
                  placeholder="Market volatility is expected to..."
                  required
                />
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
              >
                Publish Update
              </button>
            </form>

            {/* Add Report */}
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Add Intelligence Report</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Company</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="NVIDIA" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Sector</label>
                  <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="AI Infrastructure" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Short Description</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Deep dive into the Blackwell architecture..." />
              </div>
              <button 
                onClick={() => showSuccess('Report Added ✓')}
                className="w-full py-4 border border-primary-cyan text-primary-cyan hover:bg-primary-cyan/10 font-bold rounded-xl transition-all"
              >
                Add Report
              </button>
            </div>

            {/* Add Education Post */}
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Add Education Lesson</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Lesson Title</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Understanding DCF Models" />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Category Tag</label>
                <input type="text" className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none" placeholder="Valuation" />
              </div>
              <button 
                onClick={() => showSuccess('Lesson Added ✓')}
                className="w-full py-4 border border-primary-cyan text-primary-cyan hover:bg-primary-cyan/10 font-bold rounded-xl transition-all"
              >
                Add Lesson
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'Calls' && (
          <motion.div 
            key="calls"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl"
          >
            <div className="bg-card-bg p-8 rounded-2xl border border-border-divider/30 space-y-6">
              <h3 className="text-xl font-bold text-text-emphasis">Schedule Next Call</h3>
              <div className="space-y-2">
                <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Call Title</label>
                <input 
                  type="text" 
                  value={nextCall.title}
                  onChange={(e) => setNextCall({ ...nextCall, title: e.target.value })}
                  className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Date</label>
                  <input 
                    type="datetime-local" 
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold uppercase tracking-widest text-text-muted ml-1">Zoom Link</label>
                  <input 
                    type="text" 
                    value={nextCall.zoomLink}
                    onChange={(e) => setNextCall({ ...nextCall, zoomLink: e.target.value })}
                    className="w-full bg-page-bg border-none rounded-xl p-4 text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
                  />
                </div>
              </div>
              <button 
                onClick={() => showSuccess('Saved ✓')}
                className="w-full py-4 bg-primary-cyan hover:bg-accent-hover text-page-bg font-bold rounded-xl transition-all shadow-lg shadow-primary-cyan/20"
              >
                Save Schedule
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ChatView = ({ user, channels, messages, onSendMessage }: { 
  user: User, 
  channels: ForumChannel[], 
  messages: ChatMessage[],
  onSendMessage: (channelId: string, content: string) => void
}) => {
  const [activeChannelId, setActiveChannelId] = useState(channels[0].id);
  const [messageText, setMessageText] = useState('');

  const activeChannel = channels.find(c => c.id === activeChannelId)!;
  const channelMessages = messages.filter(m => m.channelId === activeChannelId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    onSendMessage(activeChannelId, messageText);
    setMessageText('');
  };

  const isLocked = activeChannel.isPrivate && user.role === 'Free';

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col md:flex-row gap-6">
      {/* Channels Sidebar */}
      <div className="w-full md:w-64 flex flex-col gap-4">
        <h3 className="text-xl font-bold text-text-emphasis px-2">Forums</h3>
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {channels.map((channel) => {
            const Icon = channel.icon === 'MessageSquare' ? MessageSquare : 
                         channel.icon === 'Bitcoin' ? Bitcoin : 
                         channel.icon === 'Cpu' ? Cpu : Crown;
            const isActive = activeChannelId === channel.id;
            const isChannelLocked = channel.isPrivate && user.role === 'Free';

            return (
              <button
                key={channel.id}
                onClick={() => setActiveChannelId(channel.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all group text-left",
                  isActive ? "bg-card-bg text-primary-cyan" : "text-text-muted hover:bg-card-bg/50 hover:text-text-emphasis"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg",
                  isActive ? "bg-primary-cyan/10" : "bg-sidebar-bg group-hover:bg-primary-cyan/10"
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{channel.name}</p>
                  {isChannelLocked && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary-cyan flex items-center gap-1">
                      <Lock className="w-2 h-2" /> Locked
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-card-bg rounded-2xl border border-border-divider/30 flex flex-col overflow-hidden relative">
        {isLocked ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-page-bg/40 backdrop-blur-md">
            <UpgradeOverlay />
          </div>
        ) : null}

        <div className="p-4 border-b border-border-divider/30 flex justify-between items-center bg-sidebar-bg/30">
          <div>
            <h4 className="font-bold text-text-emphasis">#{activeChannel.name}</h4>
            <p className="text-xs text-text-muted">{activeChannel.description}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {channelMessages.map((msg) => (
            <div key={msg.id} className={cn("flex flex-col", msg.isMe ? "items-end" : "items-start")}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-text-emphasis">{msg.author}</span>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded",
                  msg.role === 'Admin' ? "bg-primary-cyan/20 text-primary-cyan" : "bg-sidebar-bg text-text-muted"
                )}>
                  {msg.role}
                </span>
                <span className="text-[10px] text-text-muted">{msg.timestamp}</span>
              </div>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                msg.isMe ? "bg-primary-cyan text-page-bg rounded-tr-none" : "bg-sidebar-bg text-text-primary rounded-tl-none"
              )}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-border-divider/30 bg-sidebar-bg/30 flex gap-3">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={`Message #${activeChannel.name}`}
            className="flex-1 bg-page-bg border-none rounded-xl px-4 py-3 text-sm text-text-primary focus:ring-2 focus:ring-primary-cyan outline-none"
            disabled={isLocked}
          />
          <button
            type="submit"
            disabled={isLocked || !messageText.trim()}
            className="p-3 bg-primary-cyan hover:bg-accent-hover text-page-bg rounded-xl transition-all disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('Dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Global State
  const [commentary, setCommentary] = useState<CommentaryPost[]>(MOCK_COMMENTARY);
  const [reports, setReports] = useState<Report[]>(MOCK_REPORTS);
  const [education, setEducation] = useState<EducationPost[]>(MOCK_EDUCATION);
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [calls, setCalls] = useState<LiveCall[]>(MOCK_CALLS);
  const [channels] = useState<ForumChannel[]>(MOCK_CHANNELS);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('Dashboard');
  };

  const handleSendMessage = (channelId: string, content: string) => {
    if (!user) return;
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      channelId,
      author: user.name,
      role: user.role,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };
    setMessages([...messages, newMessage]);
  };

  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  const navItems = [
    { id: 'Dashboard', icon: LayoutDashboard },
    { id: 'Portfolio', icon: Briefcase },
    { id: 'Reports', icon: FileText },
    { id: 'Education', icon: GraduationCap },
    { id: 'Chat', icon: MessageSquare },
    { id: 'Live Calls', icon: Radio },
  ];

  if (user.role === 'Admin') {
    navItems.push({ id: 'Admin Panel', icon: Settings });
  }

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <DashboardView user={user} commentary={commentary} />;
      case 'Portfolio': return <PortfolioView user={user} />;
      case 'Reports': return <ReportsView user={user} reports={reports} />;
      case 'Education': return <EducationView user={user} posts={education} />;
      case 'Chat': return <ChatView user={user} channels={channels} messages={messages} onSendMessage={handleSendMessage} />;
      case 'Live Calls': return <LiveCallsView user={user} calls={calls} />;
      case 'Admin Panel': return (
        <AdminPanelView 
          commentary={commentary} setCommentary={setCommentary}
          reports={reports} setReports={setReports}
          education={education} setEducation={setEducation}
          members={members} setMembers={setMembers}
          nextCall={calls.find(c => !c.isPast)!}
          setNextCall={(updated: LiveCall) => setCalls(calls.map(c => c.id === updated.id ? updated : c))}
        />
      );
      default: return <DashboardView user={user} commentary={commentary} />;
    }
  };

  return (
    <div className="min-h-screen bg-page-bg flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      {!isMobile && (
        <motion.aside 
          animate={{ width: sidebarCollapsed ? 72 : 240 }}
          className="fixed left-0 top-0 h-full bg-sidebar-bg border-r border-border-divider/30 z-50 flex flex-col"
        >
          <div className="p-6 flex items-center gap-3">
            <Logo className="w-8 h-8 shrink-0" />
            {!sidebarCollapsed && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold text-text-emphasis tracking-tighter"
              >
                Verve
              </motion.span>
            )}
          </div>

          <nav className="flex-1 px-3 space-y-2 mt-4">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button 
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative",
                    isActive ? "bg-card-bg text-primary-cyan" : "text-text-muted hover:bg-card-bg/50 hover:text-text-emphasis"
                  )}
                >
                  {isActive && (
                    <motion.div layoutId="navActive" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-cyan rounded-r-full" />
                  )}
                  <item.icon className={cn("w-5 h-5 shrink-0 transition-colors", isActive ? "text-primary-cyan" : "group-hover:text-primary-cyan")} />
                  {!sidebarCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-bold text-sm"
                    >
                      {item.id}
                    </motion.span>
                  )}
                  {sidebarCollapsed && (
                    <div className="absolute left-full ml-4 px-2 py-1 bg-card-bg border border-border-divider rounded text-xs opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      {item.id}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border-divider/30 space-y-4">
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-center p-2 text-text-muted hover:text-text-emphasis transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
            
            <div className="flex items-center gap-3 p-2">
              <div className="w-8 h-8 rounded-full bg-primary-cyan/20 flex items-center justify-center text-primary-cyan font-bold text-xs">
                {user.name[0]}
              </div>
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-text-emphasis truncate">{user.name}</p>
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold">{user.role}</p>
                </div>
              )}
              {!sidebarCollapsed && (
                <button onClick={handleLogout} className="text-text-muted hover:text-red-500 transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      )}

      {/* Main Content Area */}
      <main className={cn(
        "flex-1 flex flex-col min-h-screen transition-all duration-300",
        !isMobile && (sidebarCollapsed ? "ml-[72px]" : "ml-[240px]"),
        isMobile && "pb-20"
      )}>
        {/* Header */}
        <header className="h-20 border-b border-border-divider/30 px-8 flex items-center justify-between sticky top-0 bg-page-bg/80 backdrop-blur-md z-40">
          <div className="flex items-center gap-4">
            {isMobile && <Logo className="w-8 h-8" />}
            <h1 className="text-xl font-bold text-text-emphasis">{currentView}</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative text-text-muted hover:text-text-emphasis transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary-cyan rounded-full border-2 border-page-bg" />
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-text-emphasis">{user.name}</p>
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary-cyan">{user.role}</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-sidebar-bg border border-border-divider/50 flex items-center justify-center text-primary-cyan font-bold">
                {user.name[0]}
              </div>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="p-8 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="h-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-sidebar-bg border-t border-border-divider/30 flex items-center justify-around px-4 z-50">
          {[navItems[0], navItems[1], navItems[4], navItems[2], navItems[5]].map((item) => (
            <button 
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                currentView === item.id ? "text-primary-cyan" : "text-text-muted"
              )}
            >
              <item.icon className="w-6 h-6" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{item.id === 'Live Calls' ? 'Calls' : item.id.split(' ')[0]}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
