import { resolveBrandDomain, resolveCompanyDomain } from "@/lib/company-domain";
import type { Job } from "@/types/job";
import type { ScraperCompany } from "@/types/scraper-company";

export function resolveScraperCompanyDomain(entry: ScraperCompany): string | null {
  return resolveBrandDomain(entry.name) ?? resolveCompanyDomain(jobStubForScraperCompany(entry));
}

/** Minimal job row so `CompanyLogo` can resolve favicons for scraper-only companies. */
export function jobStubForScraperCompany(entry: ScraperCompany): Job {
  const branded = resolveBrandDomain(entry.name);
  let link = branded ? `https://${branded}/` : "";

  if (!link && entry.url) {
    link = entry.url;
  } else if (!link && entry.host) {
    link = `https://${entry.host}/`;
  }

  return {
    company: entry.name,
    title: "",
    location: "",
    link,
    first_seen: "",
    location_listed: true,
  };
}