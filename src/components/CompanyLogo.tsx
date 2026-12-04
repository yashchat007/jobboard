import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  companyInitial,
  companyLogoUrlDuckDuckGo,
  companyLogoUrlGoogle,
  resolveCompanyDomain,
} from "@/lib/company-domain";
import type { Job } from "@/types/job";

type LogoSource = "google" | "duckduckgo" | "site" | "none";

interface CompanyLogoProps {
  job: Job;
  company?: string;
  size?: number;
  className?: string;
}

function logoSrcFor(domain: string, source: LogoSource): string | null {
  switch (source) {
    case "google":
      return companyLogoUrlGoogle(domain);
    case "duckduckgo":
      return companyLogoUrlDuckDuckGo(domain);
    case "site":
      return `https://${domain}/favicon.ico`;
    default:
      return null;
  }
}

function nextLogoSource(current: LogoSource): LogoSource {
  switch (current) {
    case "google":
      return "duckduckgo";
    case "duckduckgo":
      return "site";
    default:
      return "none";
  }
}

export function CompanyLogo({
  job,
  company,
  size = 32,
  className,
}: CompanyLogoProps) {
  const label = company ?? job.company;
  const domain = useMemo(
    () => resolveCompanyDomain(job, label),
    [job, label],
  );
  const [source, setSource] = useState<LogoSource>(() =>
    domain ? "google" : "none",
  );

  useEffect(() => {
    setSource(domain ? "google" : "none");
  }, [domain]);

  const initial = companyInitial(label);
  const src = domain ? logoSrcFor(domain, source) : null;
  const showImage = Boolean(domain && src && source !== "none");

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[color:color-mix(in_srgb,var(--c-text)_92%,var(--c-base))] font-mono text-xs font-semibold text-[color:var(--c-base)] ring-1 ring-[color:color-mix(in_srgb,var(--c-text)_20%,transparent)]",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center tabular-nums",
          showImage && "opacity-0",
        )}
      >
        {initial}
      </span>
      {showImage && src ? (
        <img
          key={`${domain}-${source}`}
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="relative z-10 h-full w-full object-contain"
          onError={() => setSource((s) => nextLogoSource(s))}
        />
      ) : null}
    </span>
  );
}