import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import type { DateRange } from "@/lib/job-stats";
import { formatDay, parseDay } from "@/lib/utils";

interface FiltersBarProps {
  companies: string[];
  selectedCompanies: string[];
  titleQuery: string;
  range: DateRange;
  onTitleChange: (q: string) => void;
  onToggleCompany: (company: string) => void;
  onClearCompanies: () => void;
  onRangeChange: (range: DateRange) => void;
  onClearRange: () => void;
}

export function FiltersBar({
  companies,
  selectedCompanies,
  titleQuery,
  range,
  onTitleChange,
  onToggleCompany,
  onClearCompanies,
  onRangeChange,
  onClearRange,
}: FiltersBarProps) {
  const fromStr = range.from ? formatDay(range.from) : "";
  const toStr = range.to ? formatDay(range.to) : "";

  return (
    <Reveal delay={0.1}>
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_minmax(0,200px)_minmax(0,200px)]">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-mono text-[11px] uppercase tracking-wide text-muted">
              Title search
            </span>
            <Input
              value={titleQuery}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Filter by title"
              data-testid="title-filter"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-mono text-[11px] uppercase tracking-wide text-muted">
              From (first seen)
            </span>
            <Input
              type="date"
              value={fromStr}
              onChange={(e) => {
                const d = parseDay(e.target.value);
                onRangeChange({ ...range, from: d });
              }}
              data-testid="date-from"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-mono text-[11px] uppercase tracking-wide text-muted">
              To (first seen)
            </span>
            <Input
              type="date"
              value={toStr}
              onChange={(e) => {
                const d = parseDay(e.target.value);
                onRangeChange({ ...range, to: d });
              }}
              data-testid="date-to"
            />
          </label>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wide text-muted">
              Companies
            </span>
            {selectedCompanies.length > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={onClearCompanies}>
                Clear
              </Button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2" data-testid="company-filters">
            {companies.map((company) => {
              const active = selectedCompanies.includes(company);
              return (
                <Button
                  key={company}
                  type="button"
                  variant={active ? "chipActive" : "chip"}
                  size="sm"
                  onClick={() => onToggleCompany(company)}
                  className={cn(active && "ring-1 ring-accent/40")}
                >
                  {company}
                </Button>
              );
            })}
          </div>
        </div>

        {(range.from || range.to) && (
          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            <span>Date range active</span>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-foreground hover:underline"
              onClick={onClearRange}
            >
              Clear <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </Reveal>
  );
}