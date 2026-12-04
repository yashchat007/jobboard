import type { Job } from "@/types/job";
import {
  jobInDateRange,
  type DateRange,
  type SortDir,
  type SortKey,
} from "@/lib/job-stats";

const REGION_TOKENS = new Set([
  "India",
  "Karnataka",
  "Telangana",
  "Maharashtra",
  "Tamil Nadu",
  "Delhi",
  "Haryana",
  "Gujarat",
  "West Bengal",
]);

export interface RoleDefinition {
  id: string;
  label: string;
  test: (title: string) => boolean;
}

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  { id: "swe", label: "SWE", test: (t) => /software engineer/i.test(t) },
  { id: "frontend", label: "Frontend", test: (t) => /frontend|\(ui\)/i.test(t) },
  { id: "backend", label: "Backend", test: (t) => /backend/i.test(t) },
  { id: "ml", label: "ML", test: (t) => /\b(ml|machine learning)\b/i.test(t) },
  { id: "phd", label: "PhD", test: (t) => /\bphd\b/i.test(t) },
];

export const LOCATION_NOT_LISTED = "location not listed";

export interface PortalFilterState {
  search: string;
  roles: string[];
  locations: string[];
  companies: string[];
  range: DateRange;
}

export function deriveAvailableRoles(jobs: Job[]): RoleDefinition[] {
  return ROLE_DEFINITIONS.filter((role) =>
    jobs.some((j) => role.test(j.title ?? "")),
  );
}

export function deriveLocationChips(jobs: Job[]): string[] {
  const tags = new Set<string>();
  for (const job of jobs) {
    if (job.location_listed === false) {
      tags.add(LOCATION_NOT_LISTED);
      continue;
    }
    for (const part of (job.location ?? "").split(",").map((s) => s.trim())) {
      if (!part || REGION_TOKENS.has(part)) continue;
      tags.add(part);
    }
  }
  return [...tags].sort((a, b) => {
    if (a === LOCATION_NOT_LISTED) return 1;
    if (b === LOCATION_NOT_LISTED) return -1;
    return a.localeCompare(b);
  });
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

function matchesRoles(job: Job, roleIds: string[], available: RoleDefinition[]): boolean {
  if (roleIds.length === 0) return true;
  const defs = available.filter((r) => roleIds.includes(r.id));
  return defs.some((r) => r.test(job.title ?? ""));
}

function matchesLocationChip(job: Job, locations: string[]): boolean {
  if (locations.length === 0) return true;
  return locations.some((loc) => {
    if (loc === LOCATION_NOT_LISTED) return job.location_listed === false;
    return (job.location ?? "").includes(loc);
  });
}

export function filterJobsPortal(
  jobs: Job[],
  filters: PortalFilterState,
  availableRoles: RoleDefinition[],
): Job[] {
  return jobs.filter((job) => {
    if (filters.companies.length > 0 && !filters.companies.includes(job.company)) {
      return false;
    }
    if (!matchesSearch(job, filters.search)) return false;
    if (!matchesRoles(job, filters.roles, availableRoles)) return false;
    if (!matchesLocationChip(job, filters.locations)) return false;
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