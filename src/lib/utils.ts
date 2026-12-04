import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseDay(isoDay: string | undefined): Date | null {
  if (!isoDay) return null;
  const d = new Date(`${isoDay}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** `1 row` vs `N rows` (and similar count labels). */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}