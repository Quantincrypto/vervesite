import { cn } from '../lib/cn';

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("skeleton-shimmer rounded-lg", className)} />
);
