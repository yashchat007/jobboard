import { useCallback, useMemo, useState } from "react";
import { ActiveCompanyChip } from "@/components/ActiveCompanyChip";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { FilterToolbar } from "@/components/FilterToolbar";
import { HeroSection } from "@/components/HeroSection";
import { KpiCards } from "@/components/KpiCards";
import { LoadingState } from "@/components/LoadingState";
import { MobileSmartListNav } from "@/components/MobileSmartListNav";
import { RoleCardsList } from "@/components/RoleCardsList";
import { ScraperCompaniesStrip } from "@/components/ScraperCompaniesStrip";
import { AppShell } from "@/components/layout/AppShell";
import { Sidebar } from "@/components/layout/Sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useJobs } from "@/hooks/useJobs";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { useScraperCompanies } from "@/hooks/useScraperCompanies";
import {
  buildCompanyCareersMap,
  getCompanyCareersUrl,
} from "@/lib/company-careers";
import {
  countNewThisWeek,
  sortJobs,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";
import {
  applySmartListFilter,
  type SmartListId,
} from "@/lib/smart-list";
import {
  filterJobsPortal,
  sortPresetToParams,
  type SortPreset,
} from "@/lib/portal-filters";
import type { Job } from "@/types/job";

function jobStub(company: string, jobs: Job[]): Job {
  return (
    jobs.find((j) => j.company === company) ?? {
      company,
      title: "",
      location: "",
      link: "",
      first_seen: "",
      location_listed: true,
    }
  );
}

export default function App() {
  const { jobs, lastUpdated, loading, error } = useJobs();
  const {
    companies: scraperCompanies,
    loading: scraperCompaniesLoading,
  } = useScraperCompanies();
  const { saved, isSaved, toggleSaved } = useSavedJobs();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 250);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [sortPreset, setSortPreset] = useState<SortPreset>("newest");
  const [sortKey, setSortKey] = useState<SortKey>("first_seen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [smartList, setSmartList] = useState<SmartListId>("all");

  const careersByCompany = useMemo(
    () => buildCompanyCareersMap(scraperCompanies),
    [scraperCompanies],
  );

  const careersUrlFor = (company: string) =>
    getCompanyCareersUrl(company, careersByCompany);

  const companyNames = useMemo(
    () => scraperCompanies.map((c) => c.name).sort((a, b) => a.localeCompare(b)),
    [scraperCompanies],
  );

  const portalFiltered = useMemo(() => {
    const list = filterJobsPortal(jobs, {
      search: debouncedSearch,
      companies: selectedCompanies,
      range,
    });
    return sortJobs(list, sortKey, sortDir);
  }, [jobs, debouncedSearch, selectedCompanies, range, sortKey, sortDir]);

  const filtered = useMemo(
    () => applySmartListFilter(portalFiltered, smartList, saved),
    [portalFiltered, smartList, saved],
  );

  const activeCompany =
    selectedCompanies.length === 1 ? selectedCompanies[0] : null;

  const toggleCompanyFilter = (company: string) => {
    setSelectedCompanies((prev) =>
      prev.length === 1 && prev[0] === company ? [] : [company],
    );
    setSearchInput("");
  };

  const selectCompanyFromSidebar = (company: string) => {
    setSelectedCompanies([company]);
    setSearchInput("");
    setSmartList("by-company");
  };

  const clearAllFilters = useCallback(() => {
    setSearchInput("");
    setSelectedCompanies([]);
    setRange({ from: null, to: null });
    setSmartList("all");
  }, []);

  const handleSortPresetChange = (preset: SortPreset) => {
    setSortPreset(preset);
    const { key, dir } = sortPresetToParams(preset);
    setSortKey(key);
    setSortDir(dir);
  };

  const hasActiveFilters =
    debouncedSearch.trim().length > 0 ||
    selectedCompanies.length > 0 ||
    range.from !== null ||
    range.to !== null ||
    smartList !== "all";

  const sidebar = (
    <Sidebar
      activeList={smartList}
      onListChange={setSmartList}
      savedCount={saved.size}
      companies={companyNames}
      activeCompany={activeCompany}
      onCompanySelect={selectCompanyFromSidebar}
    />
  );

  return (
    <TooltipProvider delayDuration={200}>
      <AppShell
        sidebar={sidebar}
        mobileNav={
          <MobileSmartListNav activeList={smartList} onListChange={setSmartList} />
        }
      >
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No internships yet"
            description="jobs.json is empty. Run the Update jobs workflow or check back after the next cron fetch."
          />
        ) : (
          <>
            <HeroSection
              lastUpdated={lastUpdated}
              resultCount={filtered.length}
              totalCount={jobs.length}
            />

            <div className="mt-4 mb-2">
              <KpiCards
                currentlyOpen={jobs.length}
                newThisWeek={countNewThisWeek(jobs)}
                companiesTracked={scraperCompanies.length}
                savedCount={saved.size}
              />
            </div>

            <div className="px-4 sm:px-6">
              <ScraperCompaniesStrip
                companies={scraperCompanies}
                loading={scraperCompaniesLoading}
                activeCompany={activeCompany}
                careersUrlFor={careersUrlFor}
                onCompanyFilter={toggleCompanyFilter}
              />
            </div>

            <div className="mt-4 space-y-4 pb-8">
              <FilterToolbar
                searchInput={searchInput}
                onSearchInputChange={setSearchInput}
                sortPreset={sortPreset}
                onSortPresetChange={handleSortPresetChange}
                range={range}
                onRangeChange={setRange}
                onClearRange={() => setRange({ from: null, to: null })}
              />

              {activeCompany ? (
                <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6">
                  <span className="text-xs text-muted">Filtered by</span>
                  <ActiveCompanyChip
                    company={activeCompany}
                    jobStub={jobStub(activeCompany, jobs)}
                    onRemove={() => setSelectedCompanies([])}
                  />
                </div>
              ) : null}

              <section className="px-4 sm:px-6" aria-labelledby="roles-heading">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h2
                    id="roles-heading"
                    className="text-sm font-semibold text-foreground"
                  >
                    Currently open
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {filtered.length} roles
                  </span>
                </div>

                {filtered.length === 0 ? (
                  <EmptyState
                    title="No matching roles"
                    description="Try adjusting search, filters, or the smart list."
                    showClearFilters={hasActiveFilters}
                    onClearFilters={clearAllFilters}
                    testId="filter-empty-state"
                  />
                ) : (
                  <RoleCardsList
                    jobs={filtered}
                    careersUrlFor={careersUrlFor}
                    isSaved={isSaved}
                    onToggleSaved={toggleSaved}
                  />
                )}
              </section>
            </div>
          </>
        )}
      </AppShell>
    </TooltipProvider>
  );
}