import { Card, CardContent } from "@/components/ui/card";

function SkeletonBlock({ className }: { className: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div
          className={`animate-pulse rounded-lg bg-foreground/5 ${className}`}
        />
      </CardContent>
    </Card>
  );
}

export function LoadingState() {
  return (
    <div className="space-y-4" data-testid="loading-state">
      <SkeletonBlock className="h-24" />
      <SkeletonBlock className="h-32" />
      <SkeletonBlock className="h-64" />
      <SkeletonBlock className="h-96" />
    </div>
  );
}