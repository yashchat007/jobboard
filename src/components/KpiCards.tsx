import { LiquidGlass } from "@/components/liquid/LiquidGlass";
import { cn } from "@/lib/utils";

interface KpiCardsProps {
  currentlyOpen: number;
  inViewCount: number;
  newThisWeek: number;
  companiesTracked: number;
  savedCount: number;
}

function KpiCard({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <LiquidGlass
      className={highlight ? "kpi-card-accent h-[4.25rem]" : "h-[4.25rem]"}
      contentClassName="flex h-full items-center justify-between gap-3 px-4 py-2"
      radius={14}
      strength={12}
    >
      <div className="min-w-0" data-testid="kpi-card">
        <p className="font-mono text-[10px] uppercase leading-tight tracking-wide text-muted">
          {label}
        </p>
        {sub ? (
          <p className="mt-0.5 truncate text-[11px] leading-tight text-muted">
            {sub}
          </p>
        ) : null}
      </div>
      <p
        className={cn(
          "font-numeric shrink-0 text-xl font-semibold",
          highlight ? "text-accent-num" : "text-foreground",
        )}
      >
        {value}
      </p>
    </LiquidGlass>
  );
}

export function KpiCards({
  currentlyOpen,
  inViewCount,
  newThisWeek,
  companiesTracked,
  savedCount,
}: KpiCardsProps) {
  const inViewSub =
    inViewCount !== currentlyOpen
      ? `${inViewCount} in current view`
      : `Across ${companiesTracked} companies`;

  return (
    <section
      className="grid grid-cols-2 gap-2 lg:grid-cols-4"
      aria-label="Key metrics"
      data-testid="kpi-section"
    >
      <KpiCard
        label="Currently open"
        value={currentlyOpen}
        sub={inViewSub}
        highlight
      />
      <KpiCard
        label="New this week"
        value={newThisWeek}
        sub={`Of ${currentlyOpen} open`}
      />
      <KpiCard
        label="Companies tracked"
        value={companiesTracked}
        sub="Checked every 6h"
      />
      <KpiCard
        label="Saved"
        value={savedCount}
        sub={savedCount === 0 ? "Star roles to save" : "Stored on this device"}
      />
    </section>
  );
}