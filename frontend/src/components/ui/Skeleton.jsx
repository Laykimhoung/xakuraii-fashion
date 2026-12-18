export function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse bg-ivory-muted ${className}`}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-3/4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3.5 w-1/3" />
    </div>
  );
}
