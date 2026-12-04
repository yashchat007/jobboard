import type { Job } from "@/types/job";
import {
  jobInDateRange,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";

export interface PortalFilterState {
  search: string;
  companies: string[];
  range: DateRange;
}

function matchesSearch(job: Job, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [job.title, job.company, job.location]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export function filterJobsPortal(jobs: Job[], filters: PortalFilterState): Job[] {
  return jobs.filter((job) => {
    if (filters.companies.length > 0 && !filters.companies.includes(job.company)) {
      return false;
    }
    if (!matchesSearch(job, filters.search)) return false;
    if (!jobInDateRange(job, filters.range)) return false;
    return true;
  });
}

export type SortPreset = "newest" | "oldest" | "company-az";

export function sortPresetToParams(
  preset: SortPreset,
): { key: SortKey; dir: SortDir } {
  switch (preset) {
    case "newest":
      return { key: "first_seen", dir: "desc" };
    case "oldest":
      return { key: "first_seen", dir: "asc" };
    case "company-az":
      return { key: "company", dir: "asc" };
  }
}

export function sortPresetToLabel(preset: SortPreset): string {
  switch (preset) {
    case "newest":
      return "Newest";
    case "oldest":
      return "Oldest";
    case "company-az":
      return "Company A–Z";
  }
}