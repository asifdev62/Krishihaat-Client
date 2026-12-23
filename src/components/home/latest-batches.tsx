import Link from "next/link";
import { cn } from "cn";
import { BatchCard } from "@/components/batches/batch-card";
import { BatchGridSkeleton } from "@/components/batches/batch-card-skeleton";
import { RetryButton } from "@/components/ui/retry-button";
import { buttonVariants } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api-client";
import { getBatches } from "@/lib/batches-api";
import {
  HOME_LATEST_BATCHES_LIMIT,
  type BatchesPageData,
} from "@/lib/batches";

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

function SectionHeading() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
          <LeafIcon className="size-4 shrink-0" />
          Fresh from verified farms
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-brand-gold"
          />
        </p>

        <h2
          id="latest-batches-heading"
          className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
        >
          Latest Open Harvests
        </h2>

        <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
          Reserve this season&apos;s harvest before it is picked. These are the
          newest open batches from verified farmer groups across Bangladesh.
        </p>
      </div>

      <Link
        href="/batches"
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          focusRing,
          "h-11 w-full shrink-0 px-5 text-base sm:w-auto"
        )}
      >
        View All Harvests
      </Link>
    </div>
  );
}

export function LatestBatchesSkeleton() {
  return (
    <section
      aria-label="Loading latest open harvests"
      aria-busy="true"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <SectionHeading />
        <div className="mt-10">
          <BatchGridSkeleton count={HOME_LATEST_BATCHES_LIMIT} />
        </div>
      </div>
    </section>
  );
}

export async function LatestBatches() {
  let data: BatchesPageData | null = null;
  let errorMessage: string | null = null;

  try {
    data = await getBatches({
      available: true,
      page: 1,
      limit: HOME_LATEST_BATCHES_LIMIT,
    });
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't load the latest harvests right now. Please try again shortly.";
  }

  return (
    <section
      aria-labelledby="latest-batches-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <SectionHeading />

        {errorMessage ? (
          <div
            role="alert"
            className="mt-10 rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-8 text-center sm:px-8"
          >
            <h3 className="font-heading text-xl font-semibold text-foreground">
              We couldn&apos;t load the latest harvests
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
              {errorMessage}
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <RetryButton />
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-10 px-4"
                )}
              >
                Browse Harvests
              </Link>
            </div>
          </div>
        ) : !data || data.batches.length === 0 ? (
          <div className="card-surface mt-10 rounded-2xl border border-border px-5 py-12 text-center shadow-sm sm:px-8">
            <span
              aria-hidden="true"
              className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-secondary text-primary shadow-xs"
            >
              <LeafIcon className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No open harvests right now
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Verified farmer groups are preparing their next harvest batches.
              Explore the crop catalogue while you wait, or list your own
              harvest if you are a farmer.
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/#featured-crops-heading"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-10 px-4"
                )}
              >
                Explore Crop Catalogue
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
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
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
    </section>
  );
}
