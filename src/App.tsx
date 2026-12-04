import { useMemo, useState } from "react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { FiltersBar } from "@/components/FiltersBar";
import { JobsTable } from "@/components/JobsTable";
import { KpiSection } from "@/components/KpiSection";
import { LoadingState } from "@/components/LoadingState";
import { TrendChart } from "@/components/TrendChart";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useJobs } from "@/hooks/useJobs";
import { useTheme } from "@/hooks/useTheme";
import {
  countMissingLocation,
  countNewThisWeek,
  filterJobs,
  listingsTrend,
  sortJobs,
  topCompanies,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";
import { parseDay } from "@/lib/utils";

export default function App() {
  const { theme, toggle } = useTheme();
  const { jobs, lastUpdated, loading, error } = useJobs();

  const [titleQuery, setTitleQuery] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [sortKey, setSortKey] = useState<SortKey>("first_seen");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const allCompanies = useMemo(
    () => [...new Set(jobs.map((j) => j.company).filter(Boolean))].sort(),
    [jobs],
  );

  const filtered = useMemo(
    () =>
      sortJobs(
        filterJobs(jobs, {
          companies: selectedCompanies,
          titleQuery,
          range,
        }),
        sortKey,
        sortDir,
      ),
    [jobs, selectedCompanies, titleQuery, range, sortKey, sortDir],
  );

  const activeCompany =
    selectedCompanies.length === 1 ? selectedCompanies[0] : null;

  const toggleCompany = (company: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(company)
        ? prev.filter((c) => c !== company)
        : [...prev, company],
    );
  };

  const drillCompany = (company: string) => {
    setSelectedCompanies([company]);
  };

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "first_seen" ? "desc" : "asc");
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
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <DashboardHeader
            theme={theme}
            onToggleTheme={toggle}
            lastUpdated={lastUpdated}
            loading={loading}
          />

          {loading ? (
            <div className="mt-8">
              <LoadingState />
            </div>
          ) : error ? (
            <div
              className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm"
              data-testid="error-state"
            >
              <p className="font-medium">Could not load openings</p>
              <p className="mt-2 font-mono text-xs text-muted">{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div
              className="mt-8 rounded-xl border border-border bg-surface p-12 text-center text-sm text-muted"
              data-testid="empty-state"
            >
              No internships in jobs.json yet. Run the Update jobs workflow or check
              back after the next cron fetch.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              <FiltersBar
                companies={allCompanies}
                selectedCompanies={selectedCompanies}
                titleQuery={titleQuery}
                range={range}
                onTitleChange={setTitleQuery}
                onToggleCompany={toggleCompany}
                onClearCompanies={() => setSelectedCompanies([])}
                onRangeChange={setRange}
                onClearRange={() => setRange({ from: null, to: null })}
              />

              <KpiSection
                total={filtered.length}
                newThisWeek={countNewThisWeek(filtered)}
                missingLocation={countMissingLocation(filtered)}
                topCompanies={topCompanies(filtered, 5)}
                activeCompany={activeCompany}
                onCompanyClick={drillCompany}
              />

              <TrendChart data={listingsTrend(filtered)} onBarClick={handleBarClick} />

              <JobsTable
                jobs={filtered}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={handleSort}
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