import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { User, EducationPost } from '../types';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const EducationView = ({ user, posts }: { user: User, posts: EducationPost[] }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [completedIds, setCompletedIds] = useLocalStorage<string[]>('verve_completed_lessons', []);

  const streak = completedIds.length > 0 ? Math.min(completedIds.length, 7) : 0;

  const markComplete = (id: string) => {
    if (!completedIds.includes(id)) {
      setCompletedIds([...completedIds, id]);
    }
  };

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold text-text-emphasis">Education</h2>
        <p className="text-text-muted">Master the markets with precision-engineered insights.</p>
      </header>

      <div className="space-y-6">
        {completedIds.length > 0 && (
          <div className="flex items-center gap-3 p-4 bg-primary-cyan/5 border border-primary-cyan/15 rounded-xl">
            <span className="text-2xl">🔥</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-text-emphasis">{streak}-day learning streak</p>
              <p className="text-xs text-text-muted">
                {completedIds.length} of {posts.length} lessons completed. Keep going.
              </p>
            </div>
            <div className="bg-sidebar-bg rounded-full px-3 py-1">
              <p className="text-primary-cyan text-xs font-bold">{completedIds.length} / {posts.length}</p>
            </div>
          </div>
        )}

        {posts.map((post, index) => {
          const isLocked = user.role === 'Free' && index >= 2;
          const isCompleted = completedIds.includes(post.id);
          const isExpanded = expandedId === post.id;

          return (
            <div key={post.id} className="relative">
              <motion.article
                layout
                className={cn(
                  'bg-card-bg rounded-2xl border overflow-hidden transition-all',
                  isCompleted ? 'border-green-500/30' : 'border-border-divider/30',
                  !isLocked && 'hover:border-primary-cyan/30 cursor-pointer',
                  isLocked && 'blur-[4px] pointer-events-none select-none opacity-50'
                )}
                onClick={() => !isLocked && setExpandedId(isExpanded ? null : post.id)}
              >
                <div className="p-6 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className={cn(
                      'text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded',
                      isCompleted ? 'bg-green-500/10 text-green-400' : 'bg-primary-cyan/10 text-primary-cyan'
                    )}>
                      {post.tag}{isCompleted ? ' ✓' : ''}
                    </span>
                    <h3 className="text-xl font-bold text-text-emphasis">{post.title}</h3>
                    {isLocked && (
                      <p className="text-xs text-text-muted mt-1 line-clamp-1">
                        {post.content.split('.')[0]}.
                      </p>
                    )}
                  </div>
                  {isCompleted ? (
                    <span className="text-green-500 text-xl flex-shrink-0">✓</span>
                  ) : (
                    <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} className="text-text-muted flex-shrink-0">
                      <ChevronLeft className="-rotate-90 w-5 h-5" />
                    </motion.div>
                  )}
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 pt-2 border-t border-border-divider/10 space-y-4">
                        <p className="text-text-muted leading-relaxed">{post.content}</p>
                        {!isCompleted && (
                          <button
                            onClick={(e) => { e.stopPropagation(); markComplete(post.id); }}
                            className="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 font-bold text-xs rounded-lg transition-all uppercase tracking-widest"
                          >
                            Mark as complete ✓
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
              {isLocked && (
                <UpgradeOverlay
                  title="Unlock this lesson"
                  description={post.title}
                  stat="Part of our 10-lesson investment curriculum."
                  socialProof="2,100+ lessons completed by members"
                  icon="🎓"
                />
              )}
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
