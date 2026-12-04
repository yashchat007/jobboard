export function StatsWidget({ savedCount }: { savedCount: number }) {
  return (
    <div
      className="mt-auto rounded-lg border border-border bg-white/[0.03] px-2.5 py-2"
      data-testid="stats-widget"
    >
      <p className="font-mono text-[10px] text-muted">
        Saved roles{" "}
        <span className="tabular-nums text-foreground">{savedCount}</span>
      </p>
    </div>
  );
}