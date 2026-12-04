/** Scraper company list on GitHub: always read from `main` in production. */
const LIVE_COMPANIES_URL =
  "https://raw.githubusercontent.com/yashchat007/jobboard/main/companies.json";

export function companiesJsonUrl(): string {
  if (import.meta.env.DEV) {
    return `${import.meta.env.BASE_URL}companies.json`;
  }
  return LIVE_COMPANIES_URL;
}