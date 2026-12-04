/** Currently open roles on GitHub Pages: read from `main` after each cron run (no redeploy). */
const LIVE_JOBS_URL =
  "https://raw.githubusercontent.com/yashchat007/jobboard/main/jobs.json";

export function jobsJsonUrl(): string {
  if (import.meta.env.DEV) {
    return `${import.meta.env.BASE_URL}jobs.json`;
  }
  return LIVE_JOBS_URL;
}