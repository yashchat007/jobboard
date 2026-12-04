import { CompanyLogo } from "@/components/CompanyLogo";
import { jobStubForScraperCompany } from "@/lib/scraper-company";
import { cn } from "@/lib/utils";
import type { ScraperCompany } from "@/types/scraper-company";

interface ScraperCompaniesStripProps {
  companies: ScraperCompany[];
  loading: boolean;
  activeCompany: string | null;
  onCompanyClick: (company: string) => void;
}

export function ScraperCompaniesStrip({
  companies,
  loading,
  activeCompany,
  onCompanyClick,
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
        <ul className="mt-3 flex flex-wrap gap-2" role="list">
          {companies.map((entry) => {
            const active = activeCompany === entry.name;
            return (
              <li key={entry.name}>
                <button
                  type="button"
                  onClick={() => onCompanyClick(entry.name)}
                  className={cn(
                    "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-left text-xs text-foreground transition-colors",
                    "hover:border-accent/50 hover:bg-accent-tint",
                    active && "border-accent bg-accent-tint-strong ring-1 ring-accent/40",
                  )}
                  aria-pressed={active}
                  data-testid={`scraper-company-${entry.name}`}
                >
                  <CompanyLogo
                    job={jobStubForScraperCompany(entry)}
                    company={entry.name}
                    size={18}
                    className="rounded-md"
                  />
                  <span className="truncate">{entry.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}