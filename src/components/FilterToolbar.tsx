import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DatePickerField } from "@/components/DatePickerField";
import { DateRangeSegment } from "@/components/DateRangeSegment";
import { LiquidGlass } from "@/components/liquid/LiquidGlass";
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

function SearchField({
  searchRef,
  searchInput,
  onSearchInputChange,
  focused,
  setFocused,
  className,
  liquidGlass = false,
}: {
  searchRef?: React.RefObject<HTMLInputElement | null>;
  searchInput: string;
  onSearchInputChange: (v: string) => void;
  focused: boolean;
  setFocused: (v: boolean) => void;
  className?: string;
  liquidGlass?: boolean;
}) {
  const field = (
    <div className={cn("relative min-w-0", className)}>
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
          liquidGlass
            ? "h-9 w-full rounded-full border-0 bg-transparent pl-9 pr-16 shadow-none"
            : "frosted-glass pill-control h-9 w-full rounded-full border-0 pl-9 pr-16 shadow-none",
          focused && "ring-2 ring-accent/35",
        )}
        data-testid="portal-search"
        aria-label="Search roles"
      />
      {searchInput ? (
        <button
          type="button"
          className="pressable absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-hover"
          onClick={() => onSearchInputChange("")}
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-hover px-1.5 py-0.5 font-mono text-[10px] text-muted lg:inline">
          /
        </kbd>
      )}
    </div>
  );

  if (!liquidGlass) return field;

  return (
    <LiquidGlass
      className="min-w-0 flex-1 rounded-full"
      radius={999}
      strength={11}
      contentClassName="p-0"
    >
      {field}
    </LiquidGlass>
  );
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
  const hasDateRange = Boolean(range.from || range.to);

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

  const searchProps = {
    searchRef,
    searchInput,
    onSearchInputChange,
    focused,
    setFocused,
  };

  const desktopSearch = (
    <SearchField {...searchProps} liquidGlass className="min-w-0 flex-1" />
  );

  return (
    <section aria-label="Filters" data-testid="filter-toolbar">
      <LiquidGlass
        className="hidden lg:block"
        radius={14}
        strength={12}
        contentClassName="flex items-center gap-2 p-2"
      >
        <div
          className="flex w-full items-center gap-2"
          data-testid="filter-toolbar-desktop"
        >
          {desktopSearch}
          <select
            value={sortPreset}
            onChange={(e) => onSortPresetChange(e.target.value as SortPreset)}
            className="pill-control pressable w-[9.5rem] shrink-0"
            data-testid="sort-control"
            aria-label="Sort roles"
          >
            {SORT_DROPDOWN_PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                {sortPresetToLabel(preset)}
              </option>
            ))}
          </select>
          <DateRangeSegment range={range} onRangeChange={onRangeChange} />
          {hasDateRange ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="pressable h-9 shrink-0 rounded-full px-3 text-xs"
              onClick={onClearRange}
            >
              Clear
            </Button>
          ) : null}
        </div>
      </LiquidGlass>

      <div className="frosted-glass space-y-2 p-2 lg:hidden">
        <div className="flex max-w-full flex-col gap-2">
          <select
            value={sortPreset}
            onChange={(e) => onSortPresetChange(e.target.value as SortPreset)}
            className="pill-control pressable w-full shrink-0"
            aria-label="Sort roles"
          >
            {SORT_DROPDOWN_PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                {sortPresetToLabel(preset)}
              </option>
            ))}
          </select>
          <div className="grid max-w-full grid-cols-2 gap-2">
            <DatePickerField
              label="From"
              value={range.from}
              onChange={(from) => onRangeChange({ ...range, from })}
              testId="date-from"
              compact
              className="min-w-0 w-full"
            />
            <DatePickerField
              label="To"
              value={range.to}
              onChange={(to) => onRangeChange({ ...range, to })}
              testId="date-to"
              compact
              className="min-w-0 w-full"
            />
          </div>
          {hasDateRange ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="pressable h-9 rounded-full"
              onClick={onClearRange}
            >
              Clear dates <X className="h-3 w-3" />
            </Button>
          ) : null}
        </div>
        <SearchField
          searchInput={searchInput}
          onSearchInputChange={onSearchInputChange}
          focused={focused}
          setFocused={setFocused}
        />
      </div>
    </section>
  );
}