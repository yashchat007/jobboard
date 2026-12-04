export function StatsWidget({
  totalOpen,
  newThisWeek,
  savedCount,
}: {
  totalOpen: number;
  newThisWeek: number;
  savedCount: number;
}) {
  const rows = [
    { label: "Currently open", value: totalOpen },
    { label: "New this week", value: newThisWeek },
    { label: "Saved", value: savedCount },
  ];

  return (
    <div
      className="glass-panel mt-auto space-y-3 border-glass p-3"
      data-testid="stats-widget"
    >
      <p className="font-mono text-[10px] uppercase tracking-wide text-muted">
        Snapshot
      </p>
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-muted">{row.label}</span>
          <span className="text-lg font-semibold tabular-nums text-foreground">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}