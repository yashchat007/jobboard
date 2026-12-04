import { X } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import type { Job } from "@/types/job";

interface ActiveCompanyChipProps {
  company: string;
  jobStub: Job;
  onRemove: () => void;
}

export function ActiveCompanyChip({
  company,
  jobStub,
  onRemove,
}: ActiveCompanyChipProps) {
  return (
    <div
      className="inline-flex max-w-none shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-accent/40 bg-accent-tint px-2 py-1 text-xs"
      data-testid="active-company-chip"
    >
      <CompanyLogo job={jobStub} company={company} size={18} className="rounded-md" />
      <span className="font-medium">{company}</span>
      <button
        type="button"
        onClick={onRemove}
        className="pressable flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-hover hover:text-foreground"
        aria-label={`Remove ${company} filter`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}