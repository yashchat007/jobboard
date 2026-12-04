import { subDays } from "date-fns";
import type { Job } from "@/types/job";
import { parseDay } from "@/lib/utils";

export function isNewThisWeek(job: Job, today = new Date()): boolean {
  const cutoff = subDays(today, 7);
  const d = parseDay(job.first_seen);
  return d !== null && d >= cutoff;
}