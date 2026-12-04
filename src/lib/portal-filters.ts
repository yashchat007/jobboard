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

export type SortPreset =
  | "newest"
  | "oldest"
  | "company-az"
  | "company-za"
  | "title-az"
  | "title-za"
  | "location-az"
  | "location-za";

export const SORT_DROPDOWN_PRESETS: SortPreset[] = [
  "newest",
  "oldest",
  "company-az",
  "company-za",
];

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
    case "company-za":
      return { key: "company", dir: "desc" };
    case "title-az":
      return { key: "title", dir: "asc" };
    case "title-za":
      return { key: "title", dir: "desc" };
    case "location-az":
      return { key: "location", dir: "asc" };
    case "location-za":
      return { key: "location", dir: "desc" };
  }
}

export function sortParamsToPreset(key: SortKey, dir: SortDir): SortPreset {
  switch (key) {
    case "first_seen":
      return dir === "desc" ? "newest" : "oldest";
    case "company":
      return dir === "asc" ? "company-az" : "company-za";
    case "title":
      return dir === "asc" ? "title-az" : "title-za";
    case "location":
      return dir === "asc" ? "location-az" : "location-za";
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
    case "company-za":
      return "Company Z–A";
    case "title-az":
      return "Title A–Z";
    case "title-za":
      return "Title Z–A";
    case "location-az":
      return "Location A–Z";
    case "location-za":
      return "Location Z–A";
  }
}