import { AnimatePresence } from "framer-motion";
import { RoleCard } from "@/components/RoleCard";
import { jobKey } from "@/lib/job-key";
import type { Job } from "@/types/job";

interface RoleCardsListProps {
  jobs: Job[];
  careersUrlFor: (company: string) => string | null;
  isSaved: (job: Job) => boolean;
  onToggleSaved: (job: Job) => void;
}

export function RoleCardsList({
  jobs,
  careersUrlFor,
  isSaved,
  onToggleSaved,
}: RoleCardsListProps) {
  return (
    <div className="space-y-2" data-testid="role-cards">
      <AnimatePresence mode="popLayout" initial={false}>
        {jobs.map((job) => (
          <RoleCard
            key={jobKey(job)}
            job={job}
            layoutId={jobKey(job)}
            careersUrl={careersUrlFor(job.company)}
            saved={isSaved(job)}
            onToggleSaved={() => onToggleSaved(job)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}