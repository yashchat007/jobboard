import { cn } from "@/lib/utils";

interface CompanyCareersLinkProps {
  href: string;
  company: string;
  className?: string;
  children: React.ReactNode;
}

export function CompanyCareersLink({
  href,
  company,
  className,
  children,
}: CompanyCareersLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "link-accent rounded-sm underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        className,
      )}
      data-testid={`careers-link-${company}`}
    >
      {children}
    </a>
  );
}