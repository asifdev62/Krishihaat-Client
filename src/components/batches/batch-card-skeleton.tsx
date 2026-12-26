import { Card } from "@/components/ui/card";

type BatchGridSkeletonProps = {
  count?: number;
};

export function BatchGridSkeleton({ count = 6 }: BatchGridSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
    >
      {Array.from({ length: count }, (_, index) => (
        <Card
          key={index}
          className="h-full gap-0 overflow-hidden rounded-xl border border-border/80 bg-card p-0 ring-0"
        >
          <div className="aspect-[16/9] w-full animate-pulse bg-muted" />
          <div className="flex flex-1 flex-col p-3.5">
            <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-5 w-4/5 animate-pulse rounded bg-muted" />
            <div className="mt-1.5 h-5 w-3/5 animate-pulse rounded bg-muted" />
            <div className="mt-3 flex gap-3">
              <div className="h-3 w-20 animate-pulse rounded bg-muted" />
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            </div>
            <div className="mt-3 h-14 animate-pulse rounded-lg bg-muted" />
            <div className="mt-2.5 h-3.5 w-2/3 animate-pulse rounded bg-muted" />
            <div className="mt-auto pt-3">
              <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function BatchDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading harvest details"
      className="surface-page-hero relative overflow-hidden"
    >
      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
        <div className="h-8 w-64 animate-pulse rounded-full bg-card/80 shadow-sm" />

        <div className="mt-7 max-w-3xl">
          <div className="flex gap-2">
            <div className="h-7 w-24 animate-pulse rounded-full bg-muted" />
            <div className="h-7 w-20 animate-pulse rounded-full bg-muted" />
            <div className="h-7 w-32 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-muted sm:h-12" />
          <div className="mt-3 h-10 w-3/5 animate-pulse rounded-xl bg-muted sm:h-12" />
          <div className="mt-4 flex gap-4">
            <div className="h-4 w-44 animate-pulse rounded bg-muted" />
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-10">
          <div className="min-w-0">
            <div className="aspect-[4/3] w-full animate-pulse rounded-3xl border border-border/70 bg-muted" />
            <div className="mt-6 space-y-3 rounded-3xl border border-border/70 bg-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="size-10 animate-pulse rounded-2xl bg-muted" />
                <div className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                </div>
              </div>
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-border/80 pt-6 sm:grid-cols-2">
                <div className="h-[4.5rem] animate-pulse rounded-2xl bg-muted" />
                <div className="h-[4.5rem] animate-pulse rounded-2xl bg-muted" />
                <div className="h-[4.5rem] animate-pulse rounded-2xl bg-muted" />
                <div className="h-[4.5rem] animate-pulse rounded-2xl bg-muted" />
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-5">
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
              <div className="h-28 animate-pulse border-b border-border/70 bg-muted/70" />
              <div className="space-y-3 p-6">
                <div className="h-24 animate-pulse rounded-2xl bg-muted" />
                <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="space-y-3 rounded-3xl border border-border/70 bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="size-11 animate-pulse rounded-2xl bg-muted" />
                <div className="space-y-2">
                  <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-40 animate-pulse rounded bg-muted" />
                </div>
              </div>
              <div className="h-16 animate-pulse rounded-2xl bg-muted" />
              <div className="h-16 animate-pulse rounded-2xl bg-muted" />
              <div className="h-16 animate-pulse rounded-2xl bg-muted" />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 rounded-3xl border border-border/70 bg-card/80 p-6 sm:grid-cols-3">
          <div className="h-14 animate-pulse rounded-xl bg-muted" />
          <div className="h-14 animate-pulse rounded-xl bg-muted" />
          <div className="h-14 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
      <span className="sr-only">Loading harvest details...</span>
    </div>
  );
}
