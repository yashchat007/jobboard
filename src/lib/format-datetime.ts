export function formatLastUpdatedKolkata(iso: string | null | undefined): string {
  if (!iso) return "Last updated unknown";

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Last updated unknown";

  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(date);

  return `Updated ${formatted}`;
}