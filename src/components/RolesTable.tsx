import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { CompanyCareersLink } from "@/components/CompanyCareersLink";
import { CompanyLogo } from "@/components/CompanyLogo";
import { LiquidGlassApplyLink } from "@/components/liquid/LiquidGlassApplyLink";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SortDir, SortKey } from "@/lib/job-stats";
import type { Job } from "@/types/job";

interface RolesTableProps {
  jobs: Job[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  careersUrlFor: (company: string) => string | null;
  isSaved: (job: Job) => boolean;
  onToggleSaved: (job: Job) => void;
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

export function RolesTable({
  jobs,
  sortKey,
  sortDir,
  onSort,
  careersUrlFor,
  isSaved,
  onToggleSaved,
}: RolesTableProps) {
  return (
    <div
      className="frosted-glass max-h-[min(28rem,60vh)] overflow-auto rounded-[14px]"
      data-testid="roles-table"
    >
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-base/90 backdrop-blur-md">
          <tr className="border-b border-border text-left">
            {columns.map((col) => (
              <th key={col.key} className="px-3 py-2">
                <button
                  type="button"
                  onClick={() => onSort(col.key)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-muted hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
                >
                  {col.label}
                  <SortIcon active={sortKey === col.key} dir={sortDir} />
                </button>
              </th>
            ))}
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-muted">
              Save
            </th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-muted">
              Apply
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job, i) => {
            const saved = isSaved(job);
            const careersUrl = careersUrlFor(job.company);
            return (
              <tr
                key={`${job.company}-${job.title}-${i}`}
                className="border-b border-border/80 transition-colors hover:bg-hover"
              >
                <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-muted">
                  {job.first_seen || "—"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <CompanyLogo job={job} size={22} className="rounded-md" />
                    {careersUrl ? (
                      <CompanyCareersLink
                        href={careersUrl}
                        company={job.company}
                        className="truncate text-sm"
                      />
                    ) : (
                      <span className="truncate text-sm font-medium">
                        {job.company}
                      </span>
                    )}
                  </div>
                </td>
                <td className="max-w-[14rem] px-3 py-2.5 font-medium text-foreground">
                  <span className="line-clamp-2">{job.title}</span>
                </td>
                <td className="max-w-[10rem] px-3 py-2.5 text-xs text-muted">
                  <span className="line-clamp-2">{job.location || "—"}</span>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleSaved(job)}
                    className={cn(
                      "pressable flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-hover",
                      saved && "text-foreground",
                    )}
                    aria-pressed={saved}
                    aria-label={saved ? "Unsave role" : "Save role"}
                  >
                    <Star className={cn("h-3.5 w-3.5", saved && "fill-current")} />
                  </button>
                </td>
                <td className="px-3 py-2.5">
                  {job.link ? (
                    <LiquidGlassApplyLink href={job.link} compact />
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}