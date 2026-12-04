import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import type { DateRange } from "@/lib/job-stats";
import { formatDay, parseDay } from "@/lib/utils";

interface DateRangeBarProps {
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
  onClearRange: () => void;
}

export function DateRangeBar({
  range,
  onRangeChange,
  onClearRange,
}: DateRangeBarProps) {
  const fromStr = range.from ? formatDay(range.from) : "";
  const toStr = range.to ? formatDay(range.to) : "";

  return (
    <Reveal delay={0.15}>
      <section className="flex flex-col gap-3 rounded-xl bg-control p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wide text-muted">
            First seen range
          </p>
          <p className="mt-1 text-xs text-muted">
            Narrows KPIs, chart, and listings together
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-wide text-muted">
            From
            <input
              type="date"
              value={fromStr}
              onChange={(e) => {
                const d = parseDay(e.target.value);
                onRangeChange({ ...range, from: d });
              }}
              className="date-input"
              data-testid="date-from"
            />
          </label>
          <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-wide text-muted">
            To
            <input
              type="date"
              value={toStr}
              onChange={(e) => {
                const d = parseDay(e.target.value);
                onRangeChange({ ...range, to: d });
              }}
              className="date-input"
              data-testid="date-to"
            />
          </label>
          {(range.from || range.to) && (
            <Button type="button" variant="ghost" size="sm" onClick={onClearRange}>
              Clear <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </section>
    </Reveal>
  );
}