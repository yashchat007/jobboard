import type { DateRange } from "@/lib/job-stats";
import { DatePickerField } from "@/components/DatePickerField";

interface DateRangeSegmentProps {
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
}

export function DateRangeSegment({ range, onRangeChange }: DateRangeSegmentProps) {
  return (
    <div
      className="flex h-9 shrink-0 items-stretch overflow-hidden rounded-full border border-border bg-surface shadow-sm"
      data-testid="date-range-segment"
    >
      <DatePickerField
        label="From"
        value={range.from}
        onChange={(from) => onRangeChange({ ...range, from })}
        testId="date-from"
        compact
        segment
        className="w-[5.75rem] shrink-0"
      />
      <span
        className="flex w-6 shrink-0 items-center justify-center border-x border-border text-[10px] text-muted"
        aria-hidden
      >
        –
      </span>
      <DatePickerField
        label="To"
        value={range.to}
        onChange={(to) => onRangeChange({ ...range, to })}
        testId="date-to"
        compact
        segment
        className="w-[5.75rem] shrink-0"
      />
    </div>
  );
}
