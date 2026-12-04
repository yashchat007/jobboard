import type { Job } from "@/types/job";

/** Canonical corporate domains for favicons (not careers/ATS hosts). */
export const COMPANY_BRAND_DOMAINS: Record<string, string> = {
  Google: "google.com",
  BlackRock: "blackrock.com",
  "JPMorgan Chase": "jpmorganchase.com",
  "Bank of America": "bankofamerica.com",
  Amazon: "amazon.com",
  Atlassian: "atlassian.com",
  "Goldman Sachs": "goldmansachs.com",
  Rubrik: "rubrik.com",
  Cisco: "cisco.com",
  "Bain & Company": "bain.com",
  Meta: "meta.com",
  Microsoft: "microsoft.com",
  Apple: "apple.com",
  Netflix: "netflix.com",
  Uber: "uber.com",
};

export function resolveBrandDomain(company: string): string | null {
  const trimmed = company.trim();
  return COMPANY_BRAND_DOMAINS[trimmed] ?? null;
}

export function resolveCompanyDomain(job: Job, companyName?: string): string | null {
  const name = (companyName ?? job.company).trim();
  const branded = resolveBrandDomain(name);
  if (branded) return branded;

  if (!job.link) return null;
  try {
    const host = new URL(job.link).hostname.replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

const LOGO_SIZE = 128;

export function companyLogoUrlGoogle(domain: string): string {
  const site = `https://${domain}/`;
  return `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(site)}&size=${LOGO_SIZE}`;
}

export function companyLogoUrlDuckDuckGo(domain: string): string {
  return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;
}

/** @deprecated Use companyLogoUrlGoogle */
export function companyLogoUrl(domain: string): string {
  return companyLogoUrlGoogle(domain);
}

export function companyInitial(company: string): string {
  const trimmed = company.trim();
  if (!trimmed) return "?";
  return trimmed.charAt(0).toUpperCase();
}