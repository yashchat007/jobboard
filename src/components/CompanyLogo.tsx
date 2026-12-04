import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  companyInitial,
  companyLogoUrl,
  resolveCompanyDomain,
} from "@/lib/company-domain";
import type { Job } from "@/types/job";

interface CompanyLogoProps {
  job: Job;
  company?: string;
  size?: number;
  className?: string;
}

export function CompanyLogo({
  job,
  company,
  size = 32,
  className,
}: CompanyLogoProps) {
  const label = company ?? job.company;
  const domain = resolveCompanyDomain(job);
  const [showImage, setShowImage] = useState(Boolean(domain));

  const initial = companyInitial(label);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-control font-mono text-xs font-semibold text-foreground",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="absolute inset-0 flex items-center justify-center tabular-nums">
        {initial}
      </span>
      {domain && showImage ? (
        <img
          src={companyLogoUrl(domain)}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="relative z-10 h-full w-full object-cover"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth <= 16) setShowImage(false);
          }}
          onError={() => setShowImage(false)}
        />
      ) : null}
    </span>
  );
}