import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/cn';
import { motion } from 'motion/react';

export const KPICard = ({ title, value, label, icon: Icon, delay = 0 }: { title: string, value: string, label: string, icon: LucideIcon, delay?: number }) => (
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
