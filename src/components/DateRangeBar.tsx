import { X } from "lucide-react";
import { DatePickerField } from "@/components/DatePickerField";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import type { DateRange } from "@/lib/job-stats";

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
  return (
    <Reveal delay={0.15}>
      <section
        className="flex flex-col gap-3 rounded-xl bg-control p-4 sm:flex-row sm:items-end sm:justify-between"
        data-testid="date-range-bar"
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wide text-muted">
            First seen range
          </p>
          <p className="mt-1 text-xs text-muted">
            Narrows KPIs and currently open roles together
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">
              From
            </span>
            <DatePickerField
              label="From"
              value={range.from}
              onChange={(from) => onRangeChange({ ...range, from })}
              testId="date-from"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">
              To
            </span>
            <DatePickerField
              label="To"
              value={range.to}
              onChange={(to) => onRangeChange({ ...range, to })}
              testId="date-to"
            />
          </div>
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