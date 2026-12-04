import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  showClearFilters?: boolean;
  onClearFilters?: () => void;
  testId?: string;
}

export function EmptyState({
  title,
  description,
  showClearFilters,
  onClearFilters,
  testId = "empty-state",
}: EmptyStateProps) {
  return (
    <div
      className="glass-panel mx-4 mb-8 flex flex-col items-center justify-center border-glass px-6 py-16 text-center sm:mx-6"
      data-testid={testId}
    >
      <p className="font-display text-base font-semibold text-foreground">
        {title}
      </p>
      <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>
      {showClearFilters && onClearFilters ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="pressable mt-6 rounded-full"
          onClick={onClearFilters}
          data-testid="clear-filters"
        >
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}