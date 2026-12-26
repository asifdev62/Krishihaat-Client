import type { Metadata } from "next";
import Image from "next/image";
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

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </svg>
  );
}

const heroHighlights = [
  "Verified farmer groups",
  "Pre-order by kilogram",
  "Secure online payment",
] as const;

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
      <section className="surface-page-hero relative overflow-hidden border-b border-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="hero-dot-grid absolute inset-0 opacity-45" />
          <div className="absolute -top-32 -left-24 size-[28rem] rounded-full border border-primary/10" />
          <div className="absolute -top-16 -left-10 size-[20rem] rounded-full border border-primary/[0.06]" />
          <div className="absolute top-1/2 -right-28 size-[30rem] -translate-y-1/2 rounded-full bg-brand-gold/15 blur-3xl" />
          <div className="absolute -bottom-40 left-[26%] h-72 w-[32rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -top-16 -right-20 hidden size-[30rem] rounded-full border border-brand-gold/20 lg:block" />
        </div>

        <div className="relative mx-auto grid w-full max-w-(--container-page) gap-10 px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.82fr)] lg:items-center lg:gap-14 lg:px-8 lg:pt-16 lg:pb-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/90 px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur-sm sm:text-xs">
              <LeafIcon className="size-4 shrink-0" />
              Open harvests across Bangladesh
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>

            <h1 className="mt-5 max-w-2xl font-heading text-4xl leading-[1.04] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.6rem]">
              Harvest{" "}
              <span className="relative inline-block text-primary">
                Batches
                <span
                  aria-hidden="true"
                  className="accent-rule absolute inset-x-0 -bottom-1.5 h-1 rounded-full opacity-80"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Browse every open harvest from verified farmer groups. Search by
              batch title or crop, filter by category and district, and compare
              prices before you reserve.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#open-harvests"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-11 px-5 text-base"
                )}
              >
                Browse Open Harvests
                <ArrowDownIcon className="size-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-11 px-5 text-base"
                )}
              >
                Sell Your Harvest
              </Link>
            </div>

            <ul
              aria-label="Harvest marketplace highlights"
              className="mt-7 flex flex-wrap gap-2.5"
            >
              {heroHighlights.map((highlight) => (
                <li
                  key={highlight}
                  className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
                  >
                    <CheckIcon className="size-2.5" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-[2rem] bg-secondary/80 lg:block"
            />

            <div className="group relative overflow-hidden rounded-[2rem] border border-border/80 bg-card p-2 shadow-xl shadow-primary/10 sm:p-2.5">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[1.55rem] bg-muted">
                <Image
                  src="/images/hervest.jpg"
                  alt="Freshly harvested vegetables arranged in baskets and wooden crates on a farm table"
                  fill
                  priority
                  sizes="(min-width: 1024px) 38vw, (min-width: 640px) 70vw, 100vw"
                  className="object-cover object-[center_62%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(20, 54, 32, 0.84), rgba(20, 54, 32, 0.14) 56%, transparent)",
                  }}
                />
                <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-background/40 bg-background/90 px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-brand-gold"
                  />
                  Verified farmer groups
                </span>
                <div className="absolute inset-x-4 bottom-12 sm:inset-x-5 sm:bottom-14">
                  <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-background/75 uppercase">
                    Harvest season is open
                  </p>
                  <p className="mt-1.5 max-w-xs font-heading text-2xl leading-snug font-semibold tracking-tight text-background sm:text-[1.7rem]">
                    Fresh produce, straight from the farm.
                  </p>
                </div>
              </div>
            </div>

            <dl className="card-surface relative z-10 mx-4 -mt-9 grid grid-cols-3 divide-x divide-border/80 overflow-hidden rounded-2xl border border-border/80 shadow-lg shadow-primary/10 sm:mx-8">
              <div className="px-2 py-3.5 text-center sm:px-4">
                <dt className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Open harvests
                </dt>
                <dd className="mt-1 font-heading text-2xl leading-none font-semibold text-primary">
                  {data ? data.total : "—"}
                </dd>
              </div>
              <div className="px-2 py-3.5 text-center sm:px-4">
                <dt className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Crop categories
                </dt>
                <dd className="mt-1 font-heading text-2xl leading-none font-semibold text-primary">
                  {categories.length}
                </dd>
              </div>
              <div className="px-2 py-3.5 text-center sm:px-4">
                <dt className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Checkout
                </dt>
                <dd className="mt-1.5 font-heading text-base leading-none font-semibold text-primary sm:text-lg">
                  SSLCommerz
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section
        id="open-harvests"
        aria-labelledby="batches-results-heading"
        className="scroll-mt-24 bg-muted/30"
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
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
