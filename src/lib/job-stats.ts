import { subDays } from "date-fns";
import type { Job } from "@/types/job";
import { parseDay } from "@/lib/utils";

export type SortKey = "first_seen" | "company" | "title" | "location";
export type SortDir = "asc" | "desc";

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export function jobInDateRange(job: Job, range: DateRange): boolean {
  const day = parseDay(job.first_seen);
  if (!day) return range.from === null && range.to === null;
  if (range.from && day < range.from) return false;
  if (range.to && day > range.to) return false;
  return true;
}

export function filterJobs(
  jobs: Job[],
  opts: {
    companies: string[];
    titleQuery: string;
    range: DateRange;
  },
): Job[] {
  const q = opts.titleQuery.trim().toLowerCase();
  const companySet =
    opts.companies.length > 0 ? new Set(opts.companies) : null;

  return jobs.filter((j) => {
    if (companySet && !companySet.has(j.company)) return false;
    if (q && !j.title.toLowerCase().includes(q)) return false;
    if (!jobInDateRange(j, opts.range)) return false;
    return true;
  });
}

export function sortJobs(jobs: Job[], key: SortKey, dir: SortDir): Job[] {
  const sorted = [...jobs].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "first_seen":
        cmp = (a.first_seen || "").localeCompare(b.first_seen || "");
        break;
      case "company":
        cmp = (a.company || "").localeCompare(b.company || "");
        break;
      case "title":
        cmp = (a.title || "").localeCompare(b.title || "");
        break;
      case "location":
        cmp = (a.location || "").localeCompare(b.location || "");
        break;
    }
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}

export function countNewThisWeek(jobs: Job[], today = new Date()): number {
  const cutoff = subDays(today, 7);
  return jobs.filter((j) => {
    const d = parseDay(j.first_seen);
    return d !== null && d >= cutoff;
  }).length;
}

export function countMissingLocation(jobs: Job[]): number {
  return jobs.filter((j) => j.location_listed === false).length;
}

export function topCompanies(
  jobs: Job[],
  limit = 5,
): { company: string; count: number }[] {
  const map = new Map<string, number>();
  for (const j of jobs) {
    if (!j.company) continue;
    map.set(j.company, (map.get(j.company) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count || a.company.localeCompare(b.company))
    .slice(0, limit);
}
