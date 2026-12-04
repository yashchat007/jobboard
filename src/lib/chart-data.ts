import type { Job } from "@/types/job";

export type TrendsChartMode = "by-day" | "by-company";

export interface TrendsByDayRow {
  day: string;
  count: number;
}

export interface TrendsByCompanyRow {
  company: string;
  count: number;
}

export type TrendsChartRow = TrendsByDayRow | TrendsByCompanyRow;

export interface TrendsChartModel {
  mode: TrendsChartMode;
  rows: TrendsChartRow[];
  /** Distinct non-empty first_seen days in the input set. */
  distinctDays: number;
}

export function buildTrendsChartData(jobs: Job[]): TrendsChartModel {
  const byDay = new Map<string, number>();
  const byCompany = new Map<string, number>();

  for (const job of jobs) {
    if (job.company) {
      byCompany.set(job.company, (byCompany.get(job.company) ?? 0) + 1);
    }
    const day = job.first_seen?.trim();
    if (day) {
      byDay.set(day, (byDay.get(day) ?? 0) + 1);
    }
  }

  const distinctDays = byDay.size;

  if (distinctDays <= 1) {
    const rows: TrendsByCompanyRow[] = [...byCompany.entries()]
      .map(([company, count]) => ({ company, count }))
      .sort((a, b) => b.count - a.count || a.company.localeCompare(b.company));
    return { mode: "by-company", rows, distinctDays };
  }

  const rows: TrendsByDayRow[] = [...byDay.entries()]
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => a.day.localeCompare(b.day));

  return { mode: "by-day", rows, distinctDays };
}

export function trendsRowLabel(row: TrendsChartRow, mode: TrendsChartMode): string {
  return mode === "by-company"
    ? (row as TrendsByCompanyRow).company
    : (row as TrendsByDayRow).day;
}