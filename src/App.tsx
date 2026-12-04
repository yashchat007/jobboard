import { useMemo, useState } from "react";
import { DateRangeBar } from "@/components/DateRangeBar";
import { JobPortalHeader } from "@/components/JobPortalHeader";
import { JobsTable } from "@/components/JobsTable";
import { KpiSection } from "@/components/KpiSection";
import { LoadingState } from "@/components/LoadingState";
import { SiteTopBar } from "@/components/SiteTopBar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useJobs } from "@/hooks/useJobs";
import { useScraperCompanies } from "@/hooks/useScraperCompanies";
import {
  countMissingLocation,
  countNewThisWeek,
  sortJobs,
  topCompanies,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";
import {
  buildCompanyCareersMap,
  getCompanyCareersUrl,
} from "@/lib/company-careers";
import {
  filterJobsPortal,
  sortParamsToPreset,
  sortPresetToParams,
  type SortPreset,
} from "@/lib/portal-filters";

export default function App() {
  const { jobs, lastUpdated, loading, error } = useJobs();
  const {
    companies: scraperCompanies,
    loading: scraperCompaniesLoading,
  } = useScraperCompanies();

  const [searchInput, setSearchInput] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [sortKey, setSortKey] = useState<SortKey>("first_seen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sortPreset = sortParamsToPreset(sortKey, sortDir);

  const filtered = useMemo(() => {
    const list = filterJobsPortal(jobs, {
      search: searchInput,
      companies: selectedCompanies,
      range,
    });
    return sortJobs(list, sortKey, sortDir);
  }, [jobs, searchInput, selectedCompanies, range, sortKey, sortDir]);

  const careersByCompany = useMemo(
    () => buildCompanyCareersMap(scraperCompanies),
    [scraperCompanies],
  );

  const careersUrlFor = (company: string) =>
    getCompanyCareersUrl(company, careersByCompany);

  const activeCompany =
    selectedCompanies.length === 1 ? selectedCompanies[0] : null;

  const toggleCompanyFilter = (company: string) => {
    setSelectedCompanies((prev) =>
      prev.length === 1 && prev[0] === company ? [] : [company],
    );
    setSearchInput("");
  };

  const handleSortPresetChange = (preset: SortPreset) => {
    const { key, dir } = sortPresetToParams(preset);
    setSortKey(key);
    setSortDir(dir);
  };

  const handleColumnSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir(key === "first_seen" ? "desc" : "asc");
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative min-h-dvh bg-base">
        <div className="canvas-blobs" data-glass-backdrop aria-hidden>
          <div className="canvas-blob canvas-blob-a" />
          <div className="canvas-blob canvas-blob-b" />
        </div>
        <SiteTopBar />
        <div className="relative z-[1] mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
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
                sortPreset={sortPreset}
                onSortPresetChange={handleSortPresetChange}
                scraperCompanies={scraperCompanies}
                scraperCompaniesLoading={scraperCompaniesLoading}
                activeCompany={activeCompany}
                careersUrlFor={careersUrlFor}
                onCompanyFilterClick={toggleCompanyFilter}
              />

              <KpiSection
                jobs={jobs}
                total={filtered.length}
                newThisWeek={countNewThisWeek(filtered)}
                missingLocation={countMissingLocation(filtered)}
                topCompanies={topCompanies(filtered, 5)}
                activeCompany={activeCompany}
                careersUrlFor={careersUrlFor}
                onCompanyFilter={toggleCompanyFilter}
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
                careersUrlFor={careersUrlFor}
                onCompanyFilter={toggleCompanyFilter}
                activeCompany={activeCompany}
              />
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}