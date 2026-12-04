import type { Job } from "@/types/job";

/** Fallback when the apply URL hostname is not useful. */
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

export function resolveCompanyDomain(job: Job): string | null {
  const mapped = COMPANY_DOMAINS[job.company];
  if (mapped) return mapped;

  if (!job.link) return null;
  try {
    const host = new URL(job.link).hostname.replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

export function companyLogoUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

export function companyInitial(company: string): string {
  const trimmed = company.trim();
  if (!trimmed) return "?";
  return trimmed.charAt(0).toUpperCase();
}