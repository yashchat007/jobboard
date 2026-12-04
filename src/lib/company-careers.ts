import type { ScraperCompany } from "@/types/scraper-company";

/**
 * Human-facing careers pages. Used when `companies.json` only has scraper/API URLs.
 * HTTP-checked (no 404); some boards return 403/429 to bots but work in a browser.
 */
export const COMPANY_CAREERS_PAGE_URLS: Record<string, string> = {
  "Bank of America": "https://careers.bankofamerica.com/",
  "BlackRock": "https://blackrock.wd1.myworkdayjobs.com/BlackRock_Professional",
  Cisco: "https://careers.cisco.com/global/en/home",
  "Goldman Sachs":
    "https://hdpc.fa.us2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CampusHiring",
  "JPMorgan Chase":
    "https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001",
  Amazon:
    "https://www.amazon.jobs/en/search?base_query=intern&loc_query=India&country=IND",
  Rubrik: "https://boards.greenhouse.io/rubrik",
  "Bain & Company": "https://www.bain.com/careers/find-a-role/",
  Microsoft: "https://apply.careers.microsoft.com/careers",
};

const SCRAPER_API_MARKERS = [
  "hcmRestApi",
  "search.json",
  "/widgets",
  "/feed",
  "recruitingCEJobRequisitions",
];

function isBrowsableCareersUrl(url: string): boolean {
  const lower = url.toLowerCase();
  if (SCRAPER_API_MARKERS.some((m) => lower.includes(m.toLowerCase()))) {
    return false;
  }
  try {
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export function resolveCompanyCareersUrl(entry: ScraperCompany): string {
  const named = COMPANY_CAREERS_PAGE_URLS[entry.name];
  if (named) return named;

  if (entry.url && isBrowsableCareersUrl(entry.url)) {
    return entry.url;
  }

  if (entry.type === "workday" && entry.host && entry.site) {
    return `https://${entry.host}/${entry.site}`;
  }

  if (entry.type === "greenhouse" && entry.slug) {
    return `https://boards.greenhouse.io/${entry.slug}`;
  }

  return COMPANY_CAREERS_PAGE_URLS[entry.name] ?? "#";
}

export function buildCompanyCareersMap(
  entries: ScraperCompany[],
): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of entries) {
    map.set(entry.name, resolveCompanyCareersUrl(entry));
  }
  for (const [name, url] of Object.entries(COMPANY_CAREERS_PAGE_URLS)) {
    if (!map.has(name)) map.set(name, url);
  }
  return map;
}

export function getCompanyCareersUrl(
  company: string,
  map: Map<string, string>,
): string | null {
  const url = map.get(company.trim());
  if (!url || url === "#") return null;
  return url;
}

/** Final careers URLs used in the UI (for docs / reports). */
export function careersUrlsForCompanies(
  entries: ScraperCompany[],
): Record<string, string> {
  const map = buildCompanyCareersMap(entries);
  const out: Record<string, string> = {};
  for (const [name, url] of map.entries()) {
    out[name] = url;
  }
  return out;
}