import { useEffect, useState } from "react";
import { jobsJsonUrl } from "@/lib/jobs-url";
import type { Job, JobsPayload } from "@/types/job";

interface JobsState {
  jobs: Job[];
  lastUpdated: string | null;
  loading: boolean;
  error: string | null;
}

export function useJobs(): JobsState {
  const [state, setState] = useState<JobsState>({
    jobs: [],
    lastUpdated: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    const url = jobsJsonUrl();

    fetch(url, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`Could not load jobs.json (${r.status})`);
        return r.json() as Promise<JobsPayload>;
      })
      .then((data) => {
        if (cancelled) return;
        const jobs = (data.jobs ?? []).slice().sort((a, b) =>
          (b.first_seen || "").localeCompare(a.first_seen || ""),
        );
        const slowMs =
          typeof window !== "undefined"
            ? Number(
                new URLSearchParams(window.location.search).get("slowFetch") ||
                  0,
              )
            : 0;
        const apply = () => {
          if (cancelled) return;
          setState({
            jobs,
            lastUpdated: data.last_updated ?? null,
            loading: false,
            error: null,
          });
        };
        if (slowMs > 0) {
          window.setTimeout(apply, slowMs);
        } else {
          apply();
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Failed to load jobs";
        setState({
          jobs: [],
          lastUpdated: null,
          loading: false,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}