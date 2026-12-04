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

/** UI-only canonical names; never written to jobs.json. */
const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
};

export const LOCATION_NOT_LISTED = "location not listed";

export function canonicalCityLabel(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return trimmed;
  const alias = CITY_ALIASES[trimmed.toLowerCase()];
  return alias ?? trimmed;
}

export function locationMatchesChip(jobLocation: string, chipLabel: string): boolean {
  if (chipLabel === LOCATION_NOT_LISTED) return false;
  if (chipLabel === "Bengaluru") {
    return /bangalore|bengaluru/i.test(jobLocation);
  }
  return jobLocation.includes(chipLabel);
}

export function extractLocationChipLabels(location: string | undefined): string[] {
  if (!location) return [];
  const labels = new Set<string>();
  for (const part of location.split(",").map((s) => s.trim())) {
    if (!part || REGION_TOKENS.has(part)) continue;
    labels.add(canonicalCityLabel(part));
  }
  return [...labels];
}