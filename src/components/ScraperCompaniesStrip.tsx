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
    <div className="mt-5 border-t border-border/60 pt-4" data-testid="scraper-companies">
      <p className="font-serif text-sm italic text-muted">
        Live updates of intern openings from these companies
      </p>
      {loading ? (
        <p className="mt-3 font-mono text-xs text-muted">Loading companies…</p>
      ) : (
        <div className="scroll-fade-x scrollbar-hide -mx-1 mt-3 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:overflow-visible sm:px-0 sm:[mask-image:none] sm:[-webkit-mask-image:none]">
          <ul
            className="flex w-max flex-nowrap gap-2 py-0.5 sm:w-auto sm:flex-wrap"
            role="list"
          >
            {companies.map((entry) => {
              const active = activeCompany === entry.name;
              const careersUrl = careersUrlFor(entry.name);
              return (
                <li key={entry.name} className="shrink-0 sm:shrink">
                  <div
                    className={cn(
                      "inline-flex max-w-full items-center gap-0.5 rounded-full border border-border bg-surface py-1 pl-2.5 pr-1 text-left text-xs text-foreground transition-colors",
                      active &&
                        "border-accent bg-accent-tint-strong ring-1 ring-accent/40",
                    )}
                    data-testid={`scraper-company-${entry.name}`}
                  >
                    {careersUrl ? (
                      <a
                        href={careersUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-accent inline-flex min-w-0 items-center gap-1.5 rounded-full pr-1 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        data-testid={`careers-link-${entry.name}`}
                      >
                        <CompanyLogo
                          job={jobStubForScraperCompany(entry)}
                          company={entry.name}
                          size={18}
                          className="rounded-md"
                        />
                        <span className="whitespace-nowrap sm:truncate sm:whitespace-normal">
                          {entry.name}
                        </span>
                      </a>
                    ) : (
                      <span className="inline-flex min-w-0 items-center gap-1.5 pr-1">
                        <CompanyLogo
                          job={jobStubForScraperCompany(entry)}
                          company={entry.name}
                          size={18}
                          className="rounded-md"
                        />
                        <span className="whitespace-nowrap sm:truncate sm:whitespace-normal">
                          {entry.name}
                        </span>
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