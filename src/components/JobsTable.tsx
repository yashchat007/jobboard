import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { CompanyCareersLink } from "@/components/CompanyCareersLink";
import { CompanyFilterButton } from "@/components/CompanyFilterButton";
import { CompanyLogo } from "@/components/CompanyLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/motion/Reveal";
import { cn, pluralize } from "@/lib/utils";
import type { SortDir, SortKey } from "@/lib/job-stats";
import type { Job } from "@/types/job";

interface JobsTableProps {
  jobs: Job[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  careersUrlFor: (company: string) => string | null;
  onCompanyFilter: (company: string) => void;
  activeCompany: string | null;
}

const columns: { key: SortKey; label: string }[] = [
  { key: "first_seen", label: "First seen" },
  { key: "company", label: "Company" },
  { key: "title", label: "Title" },
  { key: "location", label: "Location" },
];

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return null;
  return dir === "asc" ? (
    <ChevronUp className="h-3 w-3" />
  ) : (
    <ChevronDown className="h-3 w-3" />
  );
}

export function JobsTable({
  jobs,
  sortKey,
  sortDir,
  onSort,
  careersUrlFor,
  onCompanyFilter,
  activeCompany,
}: JobsTableProps) {
  const rowId = (j: Job, i: number) => `${j.company}-${j.title}-${i}`;

  return (
    <Reveal delay={0.25}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Currently open</CardTitle>
            <p className="text-xs text-muted tabular-nums" data-testid="jobs-row-count">
              {pluralize(jobs.length, "row")}
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-4 sm:pt-0">
          {jobs.length === 0 ? (
            <p
              className="px-4 py-12 text-center text-sm text-muted sm:px-0"
              data-testid="filter-empty-state"
            >
              No matching openings. Adjust filters or date range.
            </p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-sm" data-testid="jobs-table">
                  <thead>
                    <tr className="border-b border-border text-left">
                      {columns.map((col) => (
                        <th key={col.key} className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => onSort(col.key)}
                            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-muted hover:text-accent-link focus-visible:text-accent-link focus-visible:outline-none"
                          >
                            {col.label}
                            <SortIcon active={sortKey === col.key} dir={sortDir} />
                          </button>
                        </th>
                      ))}
                      <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-muted">
                        Apply
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job, i) => (
                      <tr
                        key={rowId(job, i)}
                        className="border-b border-border/80 transition-colors hover:bg-accent-tint"
                        {...(i === 0 ? { "data-testid": "jobs-row-first" } : {})}
                      >
                        <td className="px-3 py-3 font-mono text-xs tabular-nums text-muted">
                          {job.first_seen || "—"}
                        </td>
                        <td className="px-3 py-3">
                          <div className="inline-flex items-center gap-1">
                            <CompanyLogo job={job} size={28} />
                            {careersUrlFor(job.company) ? (
                              <CompanyCareersLink
                                href={careersUrlFor(job.company)!}
                                company={job.company}
                                className={cn(
                                  activeCompany === job.company && "font-medium",
                                )}
                              >
                                {job.company}
                              </CompanyCareersLink>
                            ) : (
                              <span
                                className={cn(
                                  activeCompany === job.company && "font-medium",
                                )}
                              >
                                {job.company}
                              </span>
                            )}
                            <CompanyFilterButton
                              company={job.company}
                              active={activeCompany === job.company}
                              onToggle={onCompanyFilter}
                              size="sm"
                            />
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="link-accent font-medium">{job.title}</span>
                        </td>
                        <td className="max-w-xs px-3 py-3 text-muted">
                          {job.location || "—"}
                          {job.location_listed === false ? (
                            <Badge className="ml-2">location not listed</Badge>
                          ) : null}
                        </td>
                        <td className="px-3 py-3">
                          {job.link ? (
                            <Button
                              asChild
                              variant="default"
                              size="sm"
                              className="h-8"
                            >
                              <a
                                href={job.link}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Apply
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </Button>
                          ) : (
                            <span className="font-mono text-xs text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2 p-4 md:hidden" data-testid="jobs-cards">
                {jobs.map((job, i) => (
                  <article
                    key={rowId(job, i)}
                    className="rounded-lg bg-surface p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase text-muted tabular-nums">
                          {job.first_seen || "—"}
                        </p>
                        <div className="mt-1 flex items-center gap-1">
                          <CompanyLogo job={job} size={28} />
                          {careersUrlFor(job.company) ? (
                            <CompanyCareersLink
                              href={careersUrlFor(job.company)!}
                              company={job.company}
                              className={cn(
                                "text-sm font-medium",
                                activeCompany === job.company && "font-semibold",
                              )}
                            >
                              {job.company}
                            </CompanyCareersLink>
                          ) : (
                            <span className="text-sm font-medium">{job.company}</span>
                          )}
                          <CompanyFilterButton
                            company={job.company}
                            active={activeCompany === job.company}
                            onToggle={onCompanyFilter}
                            size="sm"
                          />
                        </div>
                        <p className="link-accent mt-1 text-sm font-medium">
                          {job.title}
                        </p>
                      </div>
                      {job.link ? (
                        <Button asChild size="sm" className="h-8 shrink-0">
                          <a href={job.link} target="_blank" rel="noopener noreferrer">
                            Apply
                          </a>
                        </Button>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {job.location || "—"}
                      {job.location_listed === false ? (
                        <Badge className="ml-2">location not listed</Badge>
                      ) : null}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </Reveal>
  );
}