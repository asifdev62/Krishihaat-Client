import { BatchGridSkeleton } from "@/components/batches/batch-card-skeleton";
import { BatchesToolbarSkeleton } from "@/components/batches/batches-toolbar";
import { BATCHES_PAGE_SIZE } from "@/lib/batches";

export function BatchesPageSkeleton() {
  return (
    <main>
      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="h-7 w-64 animate-pulse rounded-full bg-muted" />
          <div className="mt-4 h-10 w-72 animate-pulse rounded bg-muted" />
          <div className="mt-4 h-4 w-full max-w-2xl animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-2/3 max-w-xl animate-pulse rounded bg-muted" />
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
