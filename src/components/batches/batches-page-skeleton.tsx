import { BatchGridSkeleton } from "@/components/batches/batch-card-skeleton";
import { BatchesToolbarSkeleton } from "@/components/batches/batches-toolbar";
import { BATCHES_PAGE_SIZE } from "@/lib/batches";

export function BatchesPageSkeleton() {
  return (
    <main>
      <section className="surface-hero relative overflow-hidden border-b border-border bg-background">
        <div className="relative mx-auto grid w-full max-w-(--container-page) gap-10 px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.82fr)] lg:items-center lg:gap-14 lg:px-8 lg:pt-16 lg:pb-20">
          <div>
            <div className="h-7 w-64 max-w-full animate-pulse rounded-full bg-secondary" />
            <div className="mt-5 h-14 w-4/5 max-w-md animate-pulse rounded-xl bg-muted" />
            <div className="mt-5 h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-2/3 max-w-md animate-pulse rounded bg-muted" />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="h-11 w-full animate-pulse rounded-lg bg-muted sm:w-48" />
              <div className="h-11 w-full animate-pulse rounded-lg bg-muted sm:w-40" />
            </div>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <div className="h-7 w-40 animate-pulse rounded-full bg-muted" />
              <div className="h-7 w-36 animate-pulse rounded-full bg-muted" />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none">
            <div className="h-72 animate-pulse rounded-[2rem] border border-border/80 bg-muted sm:h-80" />
            <div className="card-surface relative z-10 mx-4 -mt-9 grid h-20 grid-cols-3 divide-x divide-border/80 rounded-2xl border border-border/80 shadow-lg shadow-primary/10 sm:mx-8" />
          </div>
        </div>
      </section>

      <section className="bg-muted/30">
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <BatchesToolbarSkeleton />
          <div className="mt-8">
            <div className="h-8 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-40 animate-pulse rounded bg-muted" />
          </div>
          <div className="mt-6">
            <BatchGridSkeleton count={BATCHES_PAGE_SIZE} />
          </div>
        </div>
      </section>
    </main>
  );
}
