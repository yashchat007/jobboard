interface KpiCardsProps {
  currentlyOpen: number;
  newThisWeek: number;
  companiesTracked: number;
  savedCount: number;
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div
      className="glass-panel border-glass border-t-2 border-t-accent/50 p-3 sm:p-4"
      data-testid="kpi-card"
    >
      <p className="font-mono text-[10px] uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

export function KpiCards({
  currentlyOpen,
  newThisWeek,
  companiesTracked,
  savedCount,
}: KpiCardsProps) {
  return (
    <section
      className="grid grid-cols-2 gap-2 px-4 sm:px-6 lg:grid-cols-4"
      aria-label="Key metrics"
      data-testid="kpi-section"
    >
      <KpiCard label="Currently open" value={currentlyOpen} />
      <KpiCard label="New this week" value={newThisWeek} />
      <KpiCard label="Companies tracked" value={companiesTracked} />
      <KpiCard label="Saved" value={savedCount} />
    </section>
  );
}
