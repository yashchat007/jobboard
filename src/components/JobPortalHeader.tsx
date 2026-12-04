import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import { formatLastUpdatedKolkata } from "@/lib/format-datetime";
import type { RoleDefinition } from "@/lib/portal-filters";
import { sortPresetToLabel, type SortPreset } from "@/lib/portal-filters";

interface JobPortalHeaderProps {
  title: string;
  lastUpdated: string | null;
  loading: boolean;
  totalJobs: number;
  filteredCount: number;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  roles: RoleDefinition[];
  selectedRoles: string[];
  onToggleRole: (roleId: string) => void;
  locationChips: string[];
  selectedLocations: string[];
  onToggleLocation: (location: string) => void;
  sortPreset: SortPreset;
  onSortPresetChange: (preset: SortPreset) => void;
}

export function JobPortalHeader({
  title,
  lastUpdated,
  loading,
  totalJobs,
  filteredCount,
  searchInput,
  onSearchInputChange,
  roles,
  selectedRoles,
  onToggleRole,
  locationChips,
  selectedLocations,
  onToggleLocation,
  sortPreset,
  onSortPresetChange,
}: JobPortalHeaderProps) {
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
    <Reveal>
      <section
        className="rounded-2xl bg-control p-4 sm:p-6"
        aria-label="Job search"
        data-testid="portal-header"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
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
            <span className="text-muted"> roles</span>
          </p>
          <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-muted">
            Sort
            <select
              value={sortPreset}
              onChange={(e) => onSortPresetChange(e.target.value as SortPreset)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-xs normal-case tracking-normal text-foreground hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              data-testid="sort-control"
            >
              <option value="newest">{sortPresetToLabel("newest")}</option>
              <option value="oldest">{sortPresetToLabel("oldest")}</option>
              <option value="company-az">{sortPresetToLabel("company-az")}</option>
            </select>
          </label>
        </div>

        <div className="relative mt-4">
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
              "h-11 border-border bg-surface pl-10 pr-10 text-base shadow-none transition-colors",
              focused && "border-accent bg-accent-tint ring-2 ring-accent",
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

        {roles.length > 0 ? (
          <div className="mt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-muted">
              Role
            </p>
            <div
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
              data-testid="role-chips"
            >
              {roles.map((role) => {
                const active = selectedRoles.includes(role.id);
                return (
                  <Button
                    key={role.id}
                    type="button"
                    size="sm"
                    variant={active ? "chipActive" : "chip"}
                    onClick={() => onToggleRole(role.id)}
                  >
                    {role.label}
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}

        {locationChips.length > 0 ? (
          <div className="mt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-muted">
              Location
            </p>
            <div
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
              data-testid="location-chips"
            >
              {locationChips.map((loc) => {
                const active = selectedLocations.includes(loc);
                return (
                  <Button
                    key={loc}
                    type="button"
                    size="sm"
                    variant={active ? "chipActive" : "chip"}
                    onClick={() => onToggleLocation(loc)}
                    className="shrink-0"
                  >
                    {loc}
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>
    </Reveal>
  );
}