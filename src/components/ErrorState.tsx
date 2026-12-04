export function ErrorState({ message }: { message: string }) {
  return (
    <div
      className="glass-panel mx-4 mt-6 border-glass p-6 sm:mx-6"
      data-testid="error-state"
    >
      <p className="font-medium text-foreground">Could not load openings</p>
      <p className="mt-2 font-mono text-xs text-muted">{message}</p>
    </div>
  );
}