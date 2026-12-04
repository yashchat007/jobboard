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

  const Wrapper = reduce ? "article" : motion.article;

  return (
    <Wrapper
      layout={reduce ? undefined : layoutId ? true : false}
      layoutId={layoutId}
      initial={reduce ? undefined : { opacity: 0, y: 8 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel group border-glass p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/14 hover:shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
      data-testid="role-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tabular-nums text-muted">
            {job.first_seen || "—"}
            <span className="text-muted/60"> · </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-block max-w-[12rem] truncate align-bottom sm:max-w-md">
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
          <h3 className="mt-2 text-base font-semibold leading-snug text-foreground">
            {job.title}
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <CompanyLogo job={job} size={22} className="rounded-md" />
            {careersUrl ? (
              <CompanyCareersLink
                href={careersUrl}
                company={job.company}
                className="text-sm font-medium"
              >
                {job.company}
              </CompanyCareersLink>
            ) : (
              <span className="text-sm font-medium">{job.company}</span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {showNew ? (
              <Badge variant="accent" className="rounded-full">
                New this week
              </Badge>
            ) : null}
            {job.location_listed === false ? (
              <Badge className="rounded-full">No location listed</Badge>
            ) : null}
            {job.company ? (
              <Badge variant="outline" className="rounded-full font-normal">
                {job.company}
              </Badge>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleSaved}
          className={cn(
            "pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:bg-white/5",
            saved && "border-accent/40 bg-accent-tint text-accent-link",
          )}
          aria-pressed={saved}
          aria-label={saved ? "Unsave role" : "Save role"}
        >
          <Star className={cn("h-4 w-4", saved && "fill-current")} />
        </button>
      </div>
      {job.link ? (
        <div className="mt-4 flex justify-end">
          <Button
            asChild
            size="sm"
            className="pressable h-8 rounded-full px-4"
          >
            <a href={job.link} target="_blank" rel="noopener noreferrer">
              Apply
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      ) : null}
    </Wrapper>
  );
}