import type { Job } from "@/types/job";

export function jobKey(job: Job): string {
  return `${job.company}::${job.title}::${job.link}`;
}