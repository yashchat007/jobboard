import { HandGlass } from "@/components/handglass/HandGlass";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import { formatLastUpdatedKolkata } from "@/lib/format-datetime";
import { ScraperCompaniesStrip } from "@/components/ScraperCompaniesStrip";
import {
  SORT_DROPDOWN_PRESETS,
  sortPresetToLabel,
  type SortPreset,
} from "@/lib/portal-filters";
import type { ScraperCompany } from "@/types/scraper-company";

interface JobPortalHeaderProps {
  title: string;
  lastUpdated: string | null;
  loading: boolean;
  totalJobs: number;
  filteredCount: number;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  sortPreset: SortPreset;
  onSortPresetChange: (preset: SortPreset) => void;
  scraperCompanies: ScraperCompany[];
  scraperCompaniesLoading: boolean;
  activeCompany: string | null;
  careersUrlFor: (company: string) => string | null;
  onCompanyFilterClick: (company: string) => void;
}

export function JobPortalHeader({
  title,
  lastUpdated,
  loading,
  totalJobs,
  filteredCount,
  searchInput,
  onSearchInputChange,
  sortPreset,
  onSortPresetChange,
  scraperCompanies,
  scraperCompaniesLoading,
  activeCompany,
  careersUrlFor,
  onCompanyFilterClick,
}: JobPortalHeaderProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [narrowViewport, setNarrowViewport] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 639px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setNarrowViewport(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const sortOptions = SORT_DROPDOWN_PRESETS.includes(sortPreset)
    ? SORT_DROPDOWN_PRESETS
    : [...SORT_DROPDOWN_PRESETS, sortPreset];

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
    <Reveal>
      <section
        className="portal-header-backdrop rounded-2xl bg-control p-4 sm:p-6"
        aria-label="Job search"
        data-testid="portal-header"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h1
            className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
            data-testid="portal-title"
          >
            {title}
          </h1>
          <p className="font-mono text-xs text-muted tabular-nums">
            {loading ? "Loading…" : formatLastUpdatedKolkata(lastUpdated)}
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-sm tabular-nums text-foreground" data-testid="results-count">
            <span className="font-semibold text-accent-num">{filteredCount}</span>
            <span className="text-muted"> of </span>
            <span className="font-semibold text-accent-num">{totalJobs}</span>
            <span className="text-muted">
              {" "}
              {filteredCount === 1 ? "role" : "roles"}
            </span>
          </p>
          <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-muted">
            Sort
            <select
              value={sortPreset}
              onChange={(e) => onSortPresetChange(e.target.value as SortPreset)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-xs normal-case tracking-normal text-foreground hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              data-testid="sort-control"
            >
              {sortOptions.map((preset) => (
                <option key={preset} value={preset}>
                  {sortPresetToLabel(preset)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <HandGlass className="hand-glass--search mt-4 rounded-xl">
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
            placeholder={
              narrowViewport
                ? "Search roles, companies…"
                : "Search title, company, or location"
            }
            className={cn(
              "h-11 border-0 bg-transparent pl-10 pr-10 text-base shadow-none transition-colors",
              focused && "bg-accent-tint ring-2 ring-accent",
            )}
            data-testid="portal-search"
            aria-label="Search jobs"
          />
          {searchInput ? (
            <button
              type="button"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-foreground/5 hover:text-foreground"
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
        </HandGlass>
        <ScraperCompaniesStrip
          companies={scraperCompanies}
          loading={scraperCompaniesLoading}
          activeCompany={activeCompany}
          careersUrlFor={careersUrlFor}
          onCompanyFilter={onCompanyFilterClick}
        />
      </section>
    </Reveal>
  );
}