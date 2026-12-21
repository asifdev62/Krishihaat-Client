import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { cn } from "cn";
import { BatchCard } from "@/components/batches/batch-card";
import { BatchesPagination } from "@/components/batches/batches-pagination";
import {
  BatchesToolbar,
  BatchesToolbarSkeleton,
} from "@/components/batches/batches-toolbar";
import { buttonVariants } from "@/components/ui/button";
import { RetryButton } from "@/components/ui/retry-button";
import { ApiClientError } from "@/lib/api-client";
import { getBatches, getCropCategories } from "@/lib/batches-api";
import {
  BATCHES_PAGE_SIZE,
  buildBatchesHref,
  hasActiveBatchFilters,
  parseBatchesSearchParams,
  type BatchesPageData,
} from "@/lib/batches";

export const metadata: Metadata = {
  title: "Harvest Batches | KrishiHaat",
  description:
    "Browse open harvest batches from verified farmer groups across Bangladesh. Search, filter by category and district, and compare prices.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function LeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
        fill="currentColor"
      />
      <path
        d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
        stroke="var(--secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

type BatchesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BatchesPage({ searchParams }: BatchesPageProps) {
  const rawSearchParams = await searchParams;
  const params = parseBatchesSearchParams(rawSearchParams);
  const filtersActive = hasActiveBatchFilters(params);

  let data: BatchesPageData | null = null;
  let errorMessage: string | null = null;
  let categories: string[] = [];

  const [batchesResult, categoryResult] = await Promise.all([
    getBatches({
      search: params.search || undefined,
      category: params.category || undefined,
      district: params.district || undefined,
      sort: params.sort || undefined,
      page: params.page,
      limit: BATCHES_PAGE_SIZE,
    })
      .then((result) => ({ data: result, error: null as unknown }))
      .catch((error: unknown) => ({ data: null, error })),
    getCropCategories().catch(() => [] as string[]),
  ]);

  data = batchesResult.data;
  categories = categoryResult;

  if (batchesResult.error) {
    errorMessage =
      batchesResult.error instanceof ApiClientError
        ? batchesResult.error.message
        : "We couldn't load harvest batches right now. Please try again shortly.";
  }

  if (
    data &&
    data.batches.length === 0 &&
    data.total > 0 &&
    data.totalPages > 0 &&
    params.page > data.totalPages
  ) {
    redirect(buildBatchesHref({ ...params, page: data.totalPages }));
  }

  return (
    <main>
      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
            <LeafIcon className="size-4 shrink-0" />
            Open harvests across Bangladesh
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
          </p>

          <h1 className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl">
            Harvest Batches
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Browse every open harvest from verified farmer groups. Search by
            batch title or crop, filter by category and district, and compare
            prices before you reserve.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="batches-results-heading"
        className="bg-muted/30"
      >
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <Suspense fallback={<BatchesToolbarSkeleton />}>
            <BatchesToolbar params={params} categories={categories} />
          </Suspense>

          <div className="mt-8">
            <h2
              id="batches-results-heading"
              className="font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl"
            >
              Open harvests
            </h2>
            {data ? (
              <p className="mt-1.5 text-sm text-muted-foreground">
                {data.total === 0
                  ? "No harvests found"
                  : `Showing ${data.batches.length} of ${data.total} ${
                      data.total === 1 ? "harvest" : "harvests"
                    }`}
              </p>
            ) : null}
          </div>

          <div className="mt-6">
            {errorMessage ? (
              <div
                role="alert"
                className="rounded-2xl border border-destructive/30 bg-card px-5 py-10 text-center sm:px-8"
              >
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  We couldn&apos;t load harvest batches
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                  {errorMessage}
                </p>
                <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                  <RetryButton />
                  {filtersActive ? (
                    <Link
                      href="/batches"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        focusRing,
                        "h-10 px-4"
                      )}
                    >
                      Clear all filters
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : !data || data.batches.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card px-5 py-12 text-center sm:px-8">
                <span
                  aria-hidden="true"
                  className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"
                >
                  <LeafIcon className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
                  {filtersActive
                    ? "No harvests match your filters"
                    : "No open harvests right now"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  {filtersActive
                    ? "Try a different search term, category, district or sort order. You can also clear all filters to see every open harvest."
                    : "Verified farmer groups are preparing their next harvest batches. Please check back soon."}
                </p>
                <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                  {filtersActive ? (
                    <>
                      <Link
                        href="/batches"
                        className={cn(
                          buttonVariants({ variant: "default", size: "lg" }),
                          focusRing,
                          "h-10 px-4"
                        )}
                      >
                        Clear all filters
                      </Link>
                      <Link
                        href="/"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          focusRing,
                          "h-10 px-4"
                        )}
                      >
                        Back to Home
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/"
                        className={cn(
                          buttonVariants({ variant: "default", size: "lg" }),
                          focusRing,
                          "h-10 px-4"
                        )}
                      >
                        Back to Home
                      </Link>
                      <Link
                        href="/register"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          focusRing,
                          "h-10 px-4"
                        )}
                      >
                        Sell Your Harvest
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {data.batches.map((batch, index) => (
                  <BatchCard
                    key={batch._id}
                    batch={batch}
                    index={index}
                    priority={index < 3}
                  />
                ))}
              </div>
            )}
          </div>

          {data && data.batches.length > 0 ? (
            <BatchesPagination
              page={data.page}
              totalPages={data.totalPages}
              params={params}
            />
          ) : null}
        </div>
      </section>
    </main>
  );
}
