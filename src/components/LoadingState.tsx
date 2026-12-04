export function LoadingState() {
  return (
    <div className="space-y-3 px-4 pb-8 sm:px-6" data-testid="loading-state">
      <div className="frosted-glass h-24 animate-pulse bg-raised/80" />
      <div className="frosted-glass h-12 animate-pulse bg-raised/80" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="frosted-glass h-36 animate-pulse bg-raised/80"
        />
      ))}
    </div>
  );
}