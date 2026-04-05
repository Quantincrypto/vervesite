// src/components/NotificationsPanel.tsx
import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';
import { UpgradeOverlay } from './UpgradeOverlay';
import { User, Notification } from '../types';

interface NotificationsPanelProps {
  user: User;
  notifications: Notification[];
  onClose: () => void;
}

export const NotificationsPanel = ({ user, notifications, onClose }: NotificationsPanelProps) => {
  const [lockedNotif, setLockedNotif] = React.useState<Notification | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const newCount = notifications.length;

  return (
    <>
      <motion.div
        ref={panelRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 h-full w-full sm:w-[300px] bg-sidebar-bg border-l border-border-divider/30 z-[50] flex flex-col shadow-2xl"
      >
        <div className="p-4 border-b border-border-divider/30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-text-emphasis text-sm">Notifications</h3>
            {newCount > 0 && (
              <span className="bg-primary-cyan text-page-bg text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {newCount}
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-emphasis transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border-divider/10">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => notif.isPaid && user.role === 'Free' ? setLockedNotif(notif) : undefined}
              className={cn(
                'flex gap-3 p-4 transition-colors',
                notif.isPaid && user.role === 'Free' ? 'cursor-pointer hover:bg-page-bg/50' : 'hover:bg-page-bg/30'
              )}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{notif.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-xs font-bold text-text-emphasis">{notif.title}</p>
                  {notif.isPaid && user.role === 'Free' && (
                    <span className="bg-primary-cyan/10 text-primary-cyan text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0">
                      PAID
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed">{notif.body}</p>
                <p className="text-[10px] text-text-muted/60 mt-1">{notif.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Upgrade modal for locked notifications */}
      <AnimatePresence>
        {lockedNotif && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLockedNotif(null)}
              className="fixed inset-0 bg-page-bg/60 backdrop-blur-sm z-[60]"
            />
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" onClick={() => setLockedNotif(null)}>
              <div onClick={(e) => e.stopPropagation()} className="relative max-w-sm w-full min-h-56">
                <UpgradeOverlay
                  title={lockedNotif.title}
                  description={lockedNotif.body}
                  stat="Our portfolio is up +142.8% since inception."
                  socialProof="14,292 paid members get full access"
                  icon={lockedNotif.icon}
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
