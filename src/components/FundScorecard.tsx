import { useFundStats } from '../hooks/useFundStats';
import { Skeleton } from './Skeleton';
import { cn } from '../lib/cn';

function fmt(n: number, prefix = ''): string {
  return `${n >= 0 ? prefix : ''}${n}%`;
}

function StatCell({
  value,
  sublabel,
  variant = 'default',
  loading,
}: {
  value: string;
  sublabel: string;
  variant?: 'teal' | 'pink' | 'grey' | 'default';
  loading: boolean;
}) {
  const valueColor = {
    teal: 'text-primary-container',
    pink: 'text-secondary',
    grey: 'text-outline',
    default: 'text-on-surface',
  }[variant];

  return (
    <div className="bg-surface-low p-4 text-center">
      {loading ? (
        <Skeleton className="h-7 w-16 mx-auto mb-1" />
      ) : (
        <p className={cn('font-headline text-xl font-bold leading-none', valueColor)}>{value}</p>
      )}
      <p className="font-headline text-[8px] font-bold tracking-widest uppercase text-outline mt-1">
        {sublabel}
      </p>
    </div>
  );
}

function MetricCell({ name, description }: { name: string; description: string }) {
  return (
    <div className="bg-surface-container p-4">
      <p className="font-headline text-[9px] font-bold tracking-[.12em] uppercase text-on-surface-variant">
        {name}
      </p>
      <p className="font-headline text-[8px] text-outline mt-0.5">{description}</p>
    </div>
  );
}

export function FundScorecard() {
  const { stats, loading, error } = useFundStats();

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-primary-container" />
          <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-on-surface">
            Fund Scorecard
          </h3>
        </div>
        <span className="font-headline text-[9px] text-outline tracking-widest">
          {error ? '[DATA_UNAVAILABLE]' : '[LIVE_METRICS]'}
        </span>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <div className="bg-surface-container px-4 py-2">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-outline">
            Metric
          </span>
        </div>
        <div className="bg-surface-container px-4 py-2 border-b-2 border-primary-container text-center">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-primary-container">
            Verve Capital
          </span>
        </div>
        <div className="bg-surface-container px-4 py-2 border-b-2 border-outline text-center">
          <span className="font-headline text-[8px] font-bold tracking-[.15em] uppercase text-outline">
            S&amp;P 500
          </span>
        </div>
      </div>

      {/* CAGR row */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="CAGR" description="Annualised return" />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : fmt(stats.verveCAGR, '+')}
          sublabel="per year"
          variant="teal"
        />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : fmt(stats.sp500CAGR, '+')}
          sublabel="per year"
          variant="grey"
        />
      </div>

      {/* Alpha row — spans both value columns */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="Alpha" description="Outperformance vs benchmark" />
        <div className="col-span-2 bg-primary-container/5 border border-primary-container/15 flex flex-col items-center justify-center py-4">
          {loading ? (
            <Skeleton className="h-8 w-24 mx-auto" />
          ) : (
            <>
              <p className="font-headline text-3xl font-bold text-primary-container leading-none">
                {!stats || error ? '—' : fmt(stats.alpha, '+')}
              </p>
              <span className="font-headline text-[8px] font-bold tracking-[.12em] uppercase bg-primary-container text-[#004535] px-3 py-0.5 mt-2">
                per year above S&amp;P
              </span>
            </>
          )}
        </div>
      </div>

      {/* Max Drawdown row */}
      <div className="grid grid-cols-3 gap-px mb-px">
        <MetricCell name="Max Drawdown" description="Worst peak-to-trough" />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : `${stats.maxDrawdown}%`}
          sublabel="controlled risk"
          variant="pink"
        />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : `${stats.sp500MaxDrawdown}%`}
          sublabel="benchmark"
          variant="grey"
        />
      </div>

      {/* Sharpe row */}
      <div className="grid grid-cols-3 gap-px">
        <MetricCell name="Sharpe Ratio" description="Risk-adjusted return" />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : String(stats.sharpe)}
          sublabel="annualised"
          variant="teal"
        />
        <StatCell
          loading={loading}
          value={!stats || error ? '—' : String(stats.sp500Sharpe)}
          sublabel="annualised"
          variant="grey"
        />
      </div>
    </section>
  );
}
