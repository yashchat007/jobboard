import type { Job } from "@/types/job";
import type { ScraperCompany } from "@/types/scraper-company";

/** Fallback when the scraper entry has no usable URL/host. */
const COMPANY_DOMAINS: Record<string, string> = {
  Google: "google.com",
  Rubrik: "rubrik.com",
  Meta: "meta.com",
  Microsoft: "microsoft.com",
  Amazon: "amazon.com",
  Apple: "apple.com",
  Netflix: "netflix.com",
  Uber: "uber.com",
};

export function resolveScraperCompanyDomain(entry: ScraperCompany): string | null {
  const mapped = COMPANY_DOMAINS[entry.name];
  if (mapped) return mapped;

  if (entry.host) {
    return entry.host.replace(/^www\./, "");
  }

  if (entry.url) {
    try {
      const host = new URL(entry.url).hostname.replace(/^www\./, "");
      return host || null;
    } catch {
      return null;
    }
  }

  if (entry.type === "greenhouse" && entry.slug) {
    return `${entry.slug}.com`;
  }

  return null;
}

/** Minimal job row so `CompanyLogo` can resolve favicons for scraper-only companies. */
export function jobStubForScraperCompany(entry: ScraperCompany): Job {
  const domain = resolveScraperCompanyDomain(entry);
  const link = domain ? `https://${domain}/` : entry.url ?? "";
  return {
    company: entry.name,
    title: "",
    location: "",
    link,
    first_seen: "",
    location_listed: true,
  };
}