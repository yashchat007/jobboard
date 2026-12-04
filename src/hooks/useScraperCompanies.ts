import { useEffect, useState } from "react";
import { companiesJsonUrl } from "@/lib/companies-url";
import type { ScraperCompany } from "@/types/scraper-company";

interface ScraperCompaniesState {
  companies: ScraperCompany[];
  loading: boolean;
  error: string | null;
}

export function useScraperCompanies(): ScraperCompaniesState {
  const [state, setState] = useState<ScraperCompaniesState>({
    companies: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    const url = companiesJsonUrl();

    fetch(url, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) {
          throw new Error(`Could not load companies.json (${r.status})`);
        }
        return r.json() as Promise<ScraperCompany[]>;
      })
      .then((data) => {
        if (cancelled) return;
        const companies = (Array.isArray(data) ? data : [])
          .filter((c) => c?.name)
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name));
        setState({ companies, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Failed to load companies";
        setState({ companies: [], loading: false, error: message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}