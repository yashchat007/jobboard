export function LoadingState() {
  return (
    <div className="space-y-3 px-4 pb-8 sm:px-6" data-testid="loading-state">
      <div className="h-24 animate-pulse rounded-[14px] bg-hover" />
      <div className="h-12 animate-pulse rounded-[14px] bg-hover" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-36 animate-pulse rounded-[14px] bg-hover"
        />
      ))}
    </div>
  );
}