/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  LayoutDashboard,
  Briefcase,
  FileText,
  GraduationCap,
  Radio,
  Settings,
  LogOut,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Cpu
} from 'lucide-react';

import { Logo } from './components/Logo';
import { OnboardingModal } from './components/OnboardingModal';
import { NotificationsPanel } from './components/NotificationsPanel';
import { SearchOverlay } from './components/SearchOverlay';
import { useLocalStorage } from './hooks/useLocalStorage';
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
  ChatMessage,
  OnboardingProfile,
  Algorithm,
  Notification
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
  MOCK_MESSAGES,
  MOCK_ALGORITHMS,
  MOCK_NOTIFICATIONS
} from './data';
import { cn } from './lib/cn';

import { SidebarUpgradeWidget } from './components/SidebarUpgradeWidget';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { PortfolioView } from './views/PortfolioView';
import { ReportsView } from './views/ReportsView';
import { EducationView } from './views/EducationView';
import { ChatView } from './views/ChatView';
import { LiveCallsView } from './views/LiveCallsView';
import { AdminPanelView } from './views/AdminPanelView';
import { AlgorithmsView } from './views/AlgorithmsView';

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
  const [algorithms, setAlgorithms] = useState<Algorithm[]>(MOCK_ALGORITHMS);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [searchOpen, setSearchOpen] = useState(false);

  const [onboarded, setOnboarded] = useLocalStorage<boolean>('verve_onboarded', false);
  const [profile, setProfile] = useLocalStorage<OnboardingProfile | null>('verve_profile', null);

  const handleOnboardingComplete = (p: OnboardingProfile) => {
    setProfile(p);
    setOnboarded(true);
  };

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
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
    { id: 'Algorithms', icon: Cpu },
    { id: 'Education', icon: GraduationCap },
    { id: 'Chat', icon: MessageSquare },
    { id: 'Live Calls', icon: Radio },
  ];

  if (user.role === 'Admin') {
    navItems.push({ id: 'Admin Panel', icon: Settings });
  }

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <DashboardView user={user} commentary={commentary} profile={profile} />;
      case 'Portfolio': return <PortfolioView user={user} />;
      case 'Reports': return <ReportsView user={user} reports={reports} />;
      case 'Algorithms': return <AlgorithmsView user={user} algorithms={algorithms} />;
      case 'Education': return <EducationView user={user} posts={education} />;
      case 'Chat': return <ChatView user={user} channels={channels} messages={messages} onSendMessage={handleSendMessage} />;
      case 'Live Calls': return <LiveCallsView user={user} calls={calls} />;
      case 'Admin Panel': return (
        <AdminPanelView
          commentary={commentary} setCommentary={setCommentary}
          members={members} setMembers={setMembers}
          nextCall={calls.find(c => !c.isPast) ?? calls[0]}
          setNextCall={(updated: LiveCall) => setCalls(calls.map(c => c.id === updated.id ? updated : c))}
        />
      );
      default: return <DashboardView user={user} commentary={commentary} profile={profile} />;
    }
  };

  return (
    <div className="min-h-screen bg-page-bg flex flex-col md:flex-row">
      {user && user.role !== 'Admin' && !onboarded && (
        <OnboardingModal onComplete={handleOnboardingComplete} />
      )}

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

            {user.role === 'Free' && !sidebarCollapsed && <SidebarUpgradeWidget />}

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
            <button
              onClick={() => setSearchOpen(true)}
              className="text-text-muted hover:text-text-emphasis transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative text-text-muted hover:text-text-emphasis transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary-cyan rounded-full border-2 border-page-bg" />
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <NotificationsPanel
                    user={user}
                    notifications={notifications}
                    onClose={() => setNotifOpen(false)}
                  />
                )}
              </AnimatePresence>
            </div>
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

      <AnimatePresence>
        {searchOpen && (
          <SearchOverlay
            user={user}
            reports={reports}
            education={education}
            commentary={commentary}
            onClose={() => setSearchOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
