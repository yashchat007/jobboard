import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Star } from "lucide-react";
import { CompanyCareersLink } from "@/components/CompanyCareersLink";
import { CompanyLogo } from "@/components/CompanyLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { isNewThisWeek } from "@/lib/job-new";
import type { Job } from "@/types/job";

interface RoleCardProps {
  job: Job;
  careersUrl: string | null;
  saved: boolean;
  onToggleSaved: () => void;
  layoutId?: string;
}

export function RoleCard({
  job,
  careersUrl,
  saved,
  onToggleSaved,
  layoutId,
}: RoleCardProps) {
  const reduce = useReducedMotion();
  const location = job.location?.trim() || "—";
  const showNew = isNewThisWeek(job);

  const content = (
    <>
      <p className="font-mono text-[11px] tabular-nums text-muted">
        {job.first_seen || "—"}
        <span className="text-muted/70"> · </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-block max-w-full truncate align-bottom">
              {location}
            </span>
          </TooltipTrigger>
          {location !== "—" ? (
            <TooltipContent side="top" className="max-w-xs text-xs">
              {location}
            </TooltipContent>
          ) : null}
        </Tooltip>
      </p>
      <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug text-foreground">
        {job.title}
      </h3>
      {(showNew || job.location_listed === false) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {showNew ? (
            <Badge variant="default" className="rounded-full py-0">
              New this week
            </Badge>
          ) : null}
          {job.location_listed === false ? (
            <Badge className="rounded-full py-0">No location listed</Badge>
          ) : null}
        </div>
      )}
      <div className="mt-auto flex items-center gap-2 pt-3">
        <CompanyLogo job={job} size={20} className="rounded-md" />
        {careersUrl ? (
          <CompanyCareersLink
            href={careersUrl}
            company={job.company}
            className="min-w-0 flex-1 truncate text-sm font-medium"
          >
            {job.company}
          </CompanyCareersLink>
        ) : (
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
            {job.company}
          </span>
        )}
        <button
          type="button"
          onClick={onToggleSaved}
          className={cn(
            "pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:bg-hover",
            saved && "border-border bg-hover text-foreground",
          )}
          aria-pressed={saved}
          aria-label={saved ? "Unsave role" : "Save role"}
        >
          <Star className={cn("h-3.5 w-3.5", saved && "fill-current")} />
        </button>
        {job.link ? (
          <Button
            asChild
            size="sm"
            className="pressable h-8 shrink-0 rounded-full px-3 text-xs"
          >
            <a href={job.link} target="_blank" rel="noopener noreferrer">
              Apply
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        ) : null}
      </div>
    </>
  );

  if (reduce) {
    return (
      <article
        className="frosted-glass flex h-full min-h-[8.5rem] flex-col p-4"
        data-testid="role-card"
      >
        {content}
      </article>
    );
  }

  return (
    <motion.article
      layout
      layoutId={layoutId}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="frosted-glass flex h-full min-h-[8.5rem] flex-col p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5"
      data-testid="role-card"
    >
      {content}
    </motion.article>
  );
}