import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DatePickerField } from "@/components/DatePickerField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DateRange } from "@/lib/job-stats";
import {
  SORT_DROPDOWN_PRESETS,
  sortPresetToLabel,
  type SortPreset,
} from "@/lib/portal-filters";

interface FilterToolbarProps {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  sortPreset: SortPreset;
  onSortPresetChange: (preset: SortPreset) => void;
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
  onClearRange: () => void;
}

export function FilterToolbar({
  searchInput,
  onSearchInputChange,
  sortPreset,
  onSortPresetChange,
  range,
  onRangeChange,
  onClearRange,
}: FilterToolbarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        onSearchInputChange("");
        searchRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSearchInputChange]);

  return (
    <section
      className="space-y-3 px-4 sm:px-6"
      aria-label="Filters"
      data-testid="filter-toolbar"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[120px]">
          <select
            value={sortPreset}
            onChange={(e) => onSortPresetChange(e.target.value as SortPreset)}
            className="pressable h-9 w-full appearance-none rounded-full border border-border bg-surface/80 px-3 pr-8 text-xs text-foreground backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            data-testid="sort-control"
            aria-label="Sort roles"
          >
            {SORT_DROPDOWN_PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                {sortPresetToLabel(preset)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[9px] uppercase text-muted">From</span>
            <DatePickerField
              label="From"
              value={range.from}
              onChange={(from) => onRangeChange({ ...range, from })}
              testId="date-from"
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[9px] uppercase text-muted">To</span>
            <DatePickerField
              label="To"
              value={range.to}
              onChange={(to) => onRangeChange({ ...range, to })}
              testId="date-to"
            />
          </div>
          {(range.from || range.to) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 rounded-full"
              onClick={onClearRange}
            >
              Clear dates <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <Input
          ref={searchRef}
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search title, company, or location"
          className={cn(
            "h-10 rounded-[14px] border-border bg-surface/60 pl-10 pr-10 backdrop-blur-sm",
            focused && "border-accent/50 ring-2 ring-accent/30",
          )}
          data-testid="portal-search"
          aria-label="Search roles"
        />
        {searchInput ? (
          <button
            type="button"
            className="pressable absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-white/5"
            onClick={() => onSearchInputChange("")}
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] text-muted sm:inline">
            /
          </span>
        )}
      </div>
    </section>
  );
}