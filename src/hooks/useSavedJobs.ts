import { useCallback, useEffect, useState } from "react";
import { jobKey } from "@/lib/job-key";
import type { Job } from "@/types/job";

const STORAGE_KEY = "jobboard-saved-v1";

function readSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((x) => typeof x === "string"));
  } catch {
    return new Set();
  }
}

function writeSaved(set: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

export function useSavedJobs() {
  const [saved, setSaved] = useState<Set<string>>(() => readSaved());

  useEffect(() => {
    writeSaved(saved);
  }, [saved]);

  const isSaved = useCallback((job: Job) => saved.has(jobKey(job)), [saved]);

  const toggleSaved = useCallback((job: Job) => {
    const key = jobKey(job);
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  return { saved, isSaved, toggleSaved };
}