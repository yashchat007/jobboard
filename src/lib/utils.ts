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