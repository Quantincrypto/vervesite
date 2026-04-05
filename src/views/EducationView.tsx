import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { User, EducationPost } from '../types';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from '../components/UpgradeOverlay';

export const EducationView = ({ user, posts }: { user: User, posts: EducationPost[] }) => {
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
              {isBlurred && <UpgradeOverlay
                title="Unlock this lesson"
                description={post.title}
                stat="Part of our 10-lesson investment curriculum."
                socialProof="2,100+ lessons completed by members"
                icon="🎓"
              />}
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
