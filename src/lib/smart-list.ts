import { subDays } from "date-fns";
import type { Job } from "@/types/job";
import { jobKey } from "@/lib/job-key";
import { parseDay } from "@/lib/utils";

export type SmartListId = "all" | "new-this-week" | "saved" | "by-company";

export const SMART_LISTS: { id: SmartListId; label: string }[] = [
  { id: "all", label: "All currently open" },
  { id: "new-this-week", label: "New this week" },
  { id: "saved", label: "Saved" },
  { id: "by-company", label: "By company" },
];

export function applySmartListFilter(
  jobs: Job[],
  listId: SmartListId,
  saved: Set<string>,
  today = new Date(),
): Job[] {
  switch (listId) {
    case "new-this-week": {
      const cutoff = subDays(today, 7);
      return jobs.filter((j) => {
        const d = parseDay(j.first_seen);
        return d !== null && d >= cutoff;
      });
    }
    case "saved":
      return jobs.filter((j) => saved.has(jobKey(j)));
    case "by-company":
    case "all":
    default:
      return jobs;
  }
}