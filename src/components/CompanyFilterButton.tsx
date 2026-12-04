import { ListFilter } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompanyFilterButtonProps {
  company: string;
  active: boolean;
  onToggle: (company: string) => void;
  className?: string;
  size?: "sm" | "md";
}

export function CompanyFilterButton({
  company,
  active,
  onToggle,
  className,
  size = "md",
}: CompanyFilterButtonProps) {
  const dim = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const icon = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle(company);
      }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-muted transition-colors",
        "hover:border-accent/40 hover:bg-accent-tint hover:text-accent-link",
        active && "border-accent/50 bg-accent-tint-strong text-accent-link",
        dim,
        className,
      )}
      aria-pressed={active}
      aria-label={
        active
          ? `Clear filter for ${company}`
          : `Filter table to ${company}`
      }
      data-testid={`filter-company-${company}`}
    >
      <ListFilter className={icon} aria-hidden />
    </button>
  );
}