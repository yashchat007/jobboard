import { CompanyFilterButton } from "@/components/CompanyFilterButton";
import { CompanyLogo } from "@/components/CompanyLogo";
import { jobStubForScraperCompany } from "@/lib/scraper-company";
import { cn } from "@/lib/utils";
import type { ScraperCompany } from "@/types/scraper-company";

interface ScraperCompaniesStripProps {
  companies: ScraperCompany[];
  loading: boolean;
  activeCompany: string | null;
  careersUrlFor: (company: string) => string | null;
  onCompanyFilter: (company: string) => void;
}

export function ScraperCompaniesStrip({
  companies,
  loading,
  activeCompany,
  careersUrlFor,
  onCompanyFilter,
}: ScraperCompaniesStripProps) {
  if (!loading && companies.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-border pt-4" data-testid="scraper-companies">
      <p className="mb-2 font-serif text-sm italic text-muted">
        Live updates of intern openings from these companies
      </p>
      {loading ? (
        <p className="font-mono text-xs text-muted">Loading companies…</p>
      ) : (
        <div className="scroll-fade-x scrollbar-hide -mx-1 overflow-x-auto px-1">
          <ul className="flex w-max min-w-full flex-nowrap gap-2 py-0.5 lg:w-max" role="list">
            {companies.map((entry) => {
              const active = activeCompany === entry.name;
              const careersUrl = careersUrlFor(entry.name);
              return (
                <li key={entry.name} className="shrink-0">
                  <div
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full border border-border bg-surface py-0.5 pl-2 pr-0.5 shadow-sm",
                      active &&
                        "border-accent/40 bg-accent-tint-strong ring-1 ring-accent/25",
                    )}
                    data-testid={`scraper-company-${entry.name}`}
                  >
                    {careersUrl ? (
                      <a
                        href={careersUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-accent inline-flex max-w-[10rem] items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1 text-xs hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        data-testid={`careers-link-${entry.name}`}
                      >
                        <CompanyLogo
                          job={jobStubForScraperCompany(entry)}
                          company={entry.name}
                          size={16}
                          className="rounded-md"
                        />
                        <span className="truncate">{entry.name}</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-1 text-xs">
                        <CompanyLogo
                          job={jobStubForScraperCompany(entry)}
                          company={entry.name}
                          size={16}
                          className="rounded-md"
                        />
                        <span className="truncate">{entry.name}</span>
                      </span>
                    )}
                    <CompanyFilterButton
                      company={entry.name}
                      active={active}
                      onToggle={onCompanyFilter}
                      size="sm"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}