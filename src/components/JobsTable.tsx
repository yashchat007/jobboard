import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Fragment, useState } from "react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import type { SortDir, SortKey } from "@/lib/job-stats";
import { daysSinceFirstSeen } from "@/lib/job-stats";
import type { Job } from "@/types/job";

interface JobsTableProps {
  jobs: Job[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  onCompanyClick: (company: string) => void;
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
  onCompanyClick,
  activeCompany,
}: JobsTableProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const rowId = (j: Job, i: number) => `${j.company}-${j.title}-${i}`;

  return (
    <Reveal delay={0.25}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>All listings</CardTitle>
            <p className="text-xs text-muted tabular-nums">{jobs.length} rows</p>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-4 sm:pt-0">
          {jobs.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-muted sm:px-0">
              No matching openings. Adjust filters or date range.
            </p>
          ) : (
            <>
              {/* Desktop table */}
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
                    {jobs.map((job, i) => {
                      const id = rowId(job, i);
                      const open = expanded === id;
                      const days = daysSinceFirstSeen(job);
                      return (
                        <Fragment key={id}>
                          <tr
                            className={cn(
                              "border-b border-border/80 transition-colors hover:bg-accent-tint",
                              open && "bg-accent-tint-strong",
                            )}
                          >
                            <td className="px-3 py-3 font-mono text-xs tabular-nums text-muted">
                              {job.first_seen || "—"}
                            </td>
                            <td className="px-3 py-3">
                              <button
                                type="button"
                                onClick={() => onCompanyClick(job.company)}
                                className={cn(
                                  "inline-flex items-center gap-2 text-left hover:underline",
                                  activeCompany === job.company && "font-medium",
                                )}
                              >
                                <CompanyLogo job={job} size={28} />
                                {job.company}
                              </button>
                            </td>
                            <td className="px-3 py-3">
                              <button
                                type="button"
                                className="link-accent text-left font-medium"
                                onClick={() => setExpanded(open ? null : id)}
                              >
                                {job.title}
                              </button>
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
                          {open ? (
                            <tr key={`${id}-detail`} className="border-b border-border/80 bg-accent-tint">
                              <td colSpan={5} className="px-3 py-3">
                                <div className="grid gap-2 font-mono text-xs text-muted sm:grid-cols-2">
                                  <div>
                                    <span className="text-foreground">Link:</span>{" "}
                                    {job.link ? (
                                      <a
                                        href={job.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link-accent break-all"
                                      >
                                        {job.link}
                                      </a>
                                    ) : (
                                      "not provided"
                                    )}
                                  </div>
                                  <div className="tabular-nums">
                                    <span className="text-foreground">Days tracked:</span>{" "}
                                    {days === null ? "unknown" : days}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : null}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-2 p-4 md:hidden" data-testid="jobs-cards">
                {jobs.map((job, i) => {
                  const id = rowId(job, i);
                  const open = expanded === id;
                  return (
                    <article
                      key={id}
                      className="rounded-lg bg-surface p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase text-muted tabular-nums">
                            {job.first_seen || "—"}
                          </p>
                          <button
                            type="button"
                            onClick={() => onCompanyClick(job.company)}
                            className="mt-1 flex items-center gap-2 text-sm font-medium"
                          >
                            <CompanyLogo job={job} size={28} />
                            {job.company}
                          </button>
                          <button
                            type="button"
                            className="mt-1 block text-left text-sm text-muted"
                            onClick={() => setExpanded(open ? null : id)}
                          >
                            {job.title}
                          </button>
                        </div>
                        {job.link ? (
                          <Button asChild size="sm" className="shrink-0 h-8">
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
                      {open ? (
                        <p className="mt-2 font-mono text-[10px] text-muted break-all">
                          {job.link}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </Reveal>
  );
}