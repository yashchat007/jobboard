import { useMemo, useState } from "react";
import { DateRangeBar } from "@/components/DateRangeBar";
import { JobPortalHeader } from "@/components/JobPortalHeader";
import { JobsTable } from "@/components/JobsTable";
import { KpiSection } from "@/components/KpiSection";
import { LoadingState } from "@/components/LoadingState";
import { SiteTopBar } from "@/components/SiteTopBar";
import { TrendChart } from "@/components/TrendChart";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useJobs } from "@/hooks/useJobs";
import { useTheme } from "@/hooks/useTheme";
import {
  countMissingLocation,
  countNewThisWeek,
  listingsTrend,
  sortJobs,
  topCompanies,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";
import {
  deriveAvailableRoles,
  deriveLocationChips,
  filterJobsPortal,
  sortPresetToParams,
  type SortPreset,
} from "@/lib/portal-filters";
import { parseDay } from "@/lib/utils";

export default function App() {
  const { theme, toggle } = useTheme();
  const { jobs, lastUpdated, loading, error } = useJobs();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 250);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [sortPreset, setSortPreset] = useState<SortPreset>("newest");
  const [sortKey, setSortKey] = useState<SortKey>("first_seen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const availableRoles = useMemo(() => deriveAvailableRoles(jobs), [jobs]);
  const locationChips = useMemo(() => deriveLocationChips(jobs), [jobs]);

  const filtered = useMemo(() => {
    const list = filterJobsPortal(
      jobs,
      {
        search: debouncedSearch,
        roles: selectedRoles,
        locations: selectedLocations,
        companies: selectedCompanies,
        range,
      },
      availableRoles,
    );
    return sortJobs(list, sortKey, sortDir);
  }, [
    jobs,
    debouncedSearch,
    selectedRoles,
    selectedLocations,
    selectedCompanies,
    range,
    availableRoles,
    sortKey,
    sortDir,
  ]);

  const activeCompany =
    selectedCompanies.length === 1 ? selectedCompanies[0] : null;

  const drillCompany = (company: string) => {
    setSelectedCompanies([company]);
    setSearchInput("");
  };

  const handleSortPresetChange = (preset: SortPreset) => {
    setSortPreset(preset);
    const { key, dir } = sortPresetToParams(preset);
    setSortKey(key);
    setSortDir(dir);
  };

  const handleColumnSort = (key: SortKey) => {
    if (key === sortKey) {
      const nextDir = sortDir === "asc" ? "desc" : "asc";
      setSortDir(nextDir);
      if (key === "first_seen") {
        setSortPreset(nextDir === "desc" ? "newest" : "oldest");
      } else if (key === "company" && nextDir === "asc") {
        setSortPreset("company-az");
      }
    } else {
      setSortKey(key);
      const dir: SortDir =
        key === "first_seen" ? "desc" : key === "company" ? "asc" : "asc";
      setSortDir(dir);
      if (key === "first_seen" && dir === "desc") setSortPreset("newest");
      else if (key === "first_seen" && dir === "asc") setSortPreset("oldest");
      else if (key === "company") setSortPreset("company-az");
    }
  };

  const handleBarClick = (date: string) => {
    const d = parseDay(date);
    if (!d) return;
    setRange({ from: d, to: d });
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-dvh bg-base">
        <SiteTopBar theme={theme} onToggleTheme={toggle} />
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {loading ? (
            <div className="mt-2">
              <LoadingState />
            </div>
          ) : error ? (
            <div
              className="mt-8 rounded-xl bg-control p-6 text-sm"
              data-testid="error-state"
            >
              <p className="font-medium">Could not load openings</p>
              <p className="mt-2 font-mono text-xs text-muted">{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div
              className="mt-8 rounded-xl bg-control p-12 text-center text-sm text-muted"
              data-testid="empty-state"
            >
              No internships in jobs.json yet. Run the Update jobs workflow or check
              back after the next cron fetch.
            </div>
          ) : (
            <div className="space-y-6">
              <JobPortalHeader
                title="SWE intern openings"
                lastUpdated={lastUpdated}
                loading={loading}
                totalJobs={jobs.length}
                filteredCount={filtered.length}
                searchInput={searchInput}
                onSearchInputChange={setSearchInput}
                roles={availableRoles}
                selectedRoles={selectedRoles}
                onToggleRole={(id) =>
                  setSelectedRoles((prev) =>
                    prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
                  )
                }
                locationChips={locationChips}
                selectedLocations={selectedLocations}
                onToggleLocation={(loc) =>
                  setSelectedLocations((prev) =>
                    prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc],
                  )
                }
                sortPreset={sortPreset}
                onSortPresetChange={handleSortPresetChange}
              />

              <KpiSection
                jobs={jobs}
                total={filtered.length}
                newThisWeek={countNewThisWeek(filtered)}
                missingLocation={countMissingLocation(filtered)}
                topCompanies={topCompanies(filtered, 5)}
                activeCompany={activeCompany}
                onCompanyClick={drillCompany}
              />

              <TrendChart
                data={listingsTrend(filtered)}
                onBarClick={handleBarClick}
              />

              <DateRangeBar
                range={range}
                onRangeChange={setRange}
                onClearRange={() => setRange({ from: null, to: null })}
              />

              <JobsTable
                jobs={filtered}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={handleColumnSort}
                onCompanyClick={drillCompany}
                activeCompany={activeCompany}
              />
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}