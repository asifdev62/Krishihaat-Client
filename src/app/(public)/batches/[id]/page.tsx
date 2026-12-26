import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "cn";
import { BatchOrderAction } from "@/components/batches/batch-order-action";
import { BatchReviewsSection } from "@/components/batches/batch-reviews-section";
import { StarRating } from "@/components/reviews/star-rating";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RetryButton } from "@/components/ui/retry-button";
import { ApiClientError } from "@/lib/api-client";
import { getBatchById } from "@/lib/batches-api";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
  formatNumber,
  getBatchOrderAvailability,
  getBatchProgressPercent,
  type Batch,
  type BatchStatus,
} from "@/lib/batches";
import { getBatchReviews } from "@/lib/reviews-api";
import type { BatchReviewsData } from "@/lib/reviews";

export const metadata: Metadata = {
  title: "Harvest Details | KrishiHaat",
  description:
    "View harvest details, pricing and the farmer group behind an open harvest batch on KrishiHaat.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const statusLabels: Record<BatchStatus, string> = {
  open: "Open for pre-order",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function LocationIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.75" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

function ScaleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 3v18" />
      <path d="M5 21h14" />
      <path d="M4 7h16" />
      <path d="M6.5 7 4 13a3 3 0 0 0 6 0L7.5 7" />
      <path d="M17.5 7 15 13a3 3 0 0 0 6 0l-2.5-6" />
    </svg>
  );
}

function TruckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M3 6h11v11H3z" />
      <path d="M14 9h4l3 3v5h-7" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  );
}

function FarmIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M3 21V9l6-4 6 4v12" />
      <path d="M15 21V11l6 3v7" />
      <path d="M7 21v-5h4v5" />
      <path d="M3 21h18" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function LeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 21v-8" />
      <path d="M12 13c0-4.2 2.8-7 7.5-7 0 4.8-2.8 7.5-7.5 7.5Z" />
      <path d="M12 16c0-3.7-2.5-6-6.5-6 0 4.1 2.5 6.5 6.5 6.5Z" />
    </svg>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 3 5 6v5c0 4.4 2.9 7.7 7 10 4.1-2.3 7-5.6 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" />
      <path d="M12 14v2.5" />
    </svg>
  );
}

type BatchFactProps = {
  label: string;
  value: string;
  icon: ReactNode;
};

function BatchFact({ label, value, icon }: BatchFactProps) {
  return (
    <div className="group/fact flex items-start gap-3 rounded-2xl border border-border/70 bg-card/85 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-sm">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary ring-1 ring-primary/10 transition-colors duration-200 group-hover/fact:bg-primary group-hover/fact:text-primary-foreground"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-semibold break-words text-foreground">
          {value}
        </dd>
      </div>
    </div>
  );
}

type FarmerDetailProps = {
  label: string;
  value: string;
  icon: ReactNode;
};

function FarmerDetail({ label, value, icon }: FarmerDetailProps) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-muted/35 p-3.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs ring-1 ring-border/80"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-semibold break-words text-foreground">
          {value}
        </dd>
      </div>
    </div>
  );
}

const trustHighlights = [
  {
    title: "Verified farmer group",
    description: "Every harvest is listed by an admin-verified operator.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Secure SSLCommerz checkout",
    description: "Your payment is processed through a protected gateway.",
    icon: LockIcon,
  },
  {
    title: "Harvest-day freshness",
    description: "Reserved harvests are packed fresh and delivered on schedule.",
    icon: LeafIcon,
  },
] as const;

type BatchDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BatchDetailsPage({
  params,
}: BatchDetailsPageProps) {
  const { id } = await params;

  let batch: Batch | null = null;
  let errorMessage: string | null = null;

  try {
    batch = await getBatchById(id);
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      (error.status === 404 || error.status === 400)
    ) {
      notFound();
    }

    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't load this harvest right now. Please try again shortly.";
  }

  if (!batch) {
    return (
      <main className="surface-page-hero relative overflow-hidden">
        <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-3xl border border-destructive/30 bg-card px-6 py-10 text-center shadow-lg shadow-primary/5"
          >
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <LeafIcon className="size-6" />
            </span>
            <h1 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
              We couldn&apos;t load this harvest
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {errorMessage}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <RetryButton />
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-11 rounded-xl px-4"
                )}
              >
                Back to Harvests
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const soldOut = batch.availableKg <= 0;
  const availability = getBatchOrderAvailability(batch);
  const progress = getBatchProgressPercent(batch.availableKg, batch.totalKg);
  const progressLabel = `${formatNumber(Math.round(progress))}%`;
  const imageAlt = `${batch.title} — ${batch.cropName} harvest from ${batch.farmName}, ${batch.district}`;
  const isOpenForOrder = batch.status === "open" && !soldOut;

  let batchReviews: BatchReviewsData = {
    reviews: [],
    summary: { averageRating: 0, totalReviews: 0 },
  };
  try {
    batchReviews = await getBatchReviews(batch._id);
  } catch {
    // Reviews are supplementary; the harvest page still renders without them.
  }
  const reviewSummary = batchReviews.summary;

  return (
    <main className="surface-page-hero relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] overflow-hidden"
      >
        <div className="hero-dot-grid absolute inset-0 opacity-35" />
        <div className="absolute -top-40 -right-24 size-[26rem] rounded-full border border-primary/10" />
        <div className="absolute top-24 -left-32 size-[22rem] rounded-full bg-secondary/50 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-8 pb-28 sm:px-6 sm:py-10 sm:pb-28 lg:px-8 lg:py-14 lg:pb-14">
        <nav
          aria-label="Breadcrumb"
          className="inline-flex max-w-full items-center rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-sm text-muted-foreground shadow-sm backdrop-blur"
        >
          <ol className="flex min-w-0 flex-wrap items-center gap-1.5">
            <li>
              <Link
                href="/"
                className={cn(
                  "rounded-full px-1 transition-colors hover:text-primary",
                  focusRing
                )}
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">
              /
            </li>
            <li>
              <Link
                href="/batches"
                className={cn(
                  "rounded-full px-1 transition-colors hover:text-primary",
                  focusRing
                )}
              >
                Harvest Batches
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">
              /
            </li>
            <li className="min-w-0">
              <span
                aria-current="page"
                className="line-clamp-1 text-foreground"
              >
                {batch.title}
              </span>
            </li>
          </ol>
        </nav>

        <header className="mt-7 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="h-7 border border-primary/15 bg-secondary/90 px-3 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-xs"
            >
              {batch.cropName}
            </Badge>
            <Badge
              variant="outline"
              className="h-7 border-border/80 bg-card/70 px-3 text-[0.68rem] font-semibold tracking-[0.12em] uppercase backdrop-blur"
            >
              {batch.category}
            </Badge>
            {isOpenForOrder ? (
              <Badge
                variant="secondary"
                className="h-7 gap-1.5 border border-success/20 bg-success/10 px-3 text-[0.68rem] font-semibold tracking-[0.12em] text-success uppercase"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-success"
                />
                {statusLabels.open}
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className={cn(
                  "h-7 px-3 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
                  soldOut
                    ? "border-destructive/25 bg-destructive/10 text-destructive"
                    : "border-border/80 bg-card/70 backdrop-blur"
                )}
              >
                {soldOut ? "Sold Out" : statusLabels[batch.status]}
              </Badge>
            )}
          </div>

          <h1 className="mt-4 font-heading text-3xl leading-[1.08] font-semibold tracking-tight text-primary sm:text-4xl lg:text-[2.9rem]">
            {batch.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <FarmIcon className="size-4 shrink-0 text-primary" />
              <span className="font-medium text-foreground">
                {batch.farmName}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-border sm:block"
            />
            <span className="inline-flex items-center gap-1.5">
              <LocationIcon className="size-4 shrink-0 text-primary" />
              {batch.district}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-border sm:block"
            />
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="size-4 shrink-0 text-primary" />
              Harvests {formatHarvestDate(batch.harvestDate)}
            </span>
            {reviewSummary.totalReviews > 0 ? (
              <>
                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-border sm:block"
                />
                <Link
                  href="#batch-reviews-heading"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full transition-colors hover:text-primary",
                    focusRing
                  )}
                >
                  <StarRating
                    value={reviewSummary.averageRating}
                    size="md"
                  />
                  <span className="font-semibold text-foreground">
                    {reviewSummary.averageRating.toFixed(1)}
                  </span>
                  <span className="underline decoration-primary/30 underline-offset-4">
                    {reviewSummary.totalReviews}{" "}
                    {reviewSummary.totalReviews === 1 ? "review" : "reviews"}
                  </span>
                </Link>
              </>
            ) : null}
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:items-start lg:gap-10">
          <div className="min-w-0 space-y-6">
            <figure className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-2 shadow-xl shadow-primary/10">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.15rem] bg-muted">
                {batch.image ? (
                  // Batch images are arbitrary remote URLs supplied by the backend.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={batch.image}
                    alt={imageAlt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`No image available for ${batch.title}`}
                    className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground"
                  >
                    No image available
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102b1d]/65 via-[#102b1d]/5 to-transparent"
                />

                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <Badge
                    variant="secondary"
                    className="h-7 border border-white/20 bg-background/90 px-3 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur"
                  >
                    {batch.category}
                  </Badge>
                  {soldOut ? (
                    <Badge
                      variant="destructive"
                      className="h-7 border border-destructive/20 bg-background/95 px-3 text-[0.68rem] font-semibold tracking-[0.12em] uppercase shadow-sm"
                    >
                      Sold Out
                    </Badge>
                  ) : null}
                </div>

                <figcaption className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 text-primary-foreground">
                  <div className="min-w-0">
                    <p className="text-[0.62rem] font-semibold tracking-[0.18em] text-primary-foreground/75 uppercase">
                      Grown by
                    </p>
                    <p className="mt-1 line-clamp-1 font-heading text-lg leading-snug font-semibold sm:text-xl">
                      {batch.farmName}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-primary-foreground/85">
                      <LocationIcon className="size-3.5 shrink-0" />
                      {batch.district}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-background/15 px-3 py-1.5 text-[0.68rem] font-semibold tracking-wide backdrop-blur-md">
                    <LeafIcon className="size-3.5" />
                    {batch.cropName}
                  </span>
                </figcaption>
              </div>
            </figure>

            <Card className="card-surface gap-0 rounded-3xl border border-border/70 p-0 shadow-lg shadow-primary/5 ring-0">
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary ring-1 ring-primary/10"
                  >
                    <LeafIcon className="size-5" />
                  </span>
                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                      Harvest story
                    </p>
                    <h2 className="font-heading text-2xl leading-tight font-semibold tracking-tight text-primary">
                      About this harvest
                    </h2>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 whitespace-pre-line text-muted-foreground sm:text-base">
                  {batch.description}
                </p>

                <dl className="mt-7 grid grid-cols-1 gap-3 border-t border-border/80 pt-6 sm:grid-cols-2">
                  <BatchFact
                    label="District"
                    value={batch.district}
                    icon={<LocationIcon className="size-[1.15rem]" />}
                  />
                  <BatchFact
                    label="Harvest date"
                    value={formatHarvestDate(batch.harvestDate)}
                    icon={<CalendarIcon className="size-[1.15rem]" />}
                  />
                  <BatchFact
                    label="Minimum order"
                    value={formatKg(batch.minOrderKg)}
                    icon={<ScaleIcon className="size-[1.15rem]" />}
                  />
                  <BatchFact
                    label="Delivery charge"
                    value={formatCurrency(batch.deliveryCharge)}
                    icon={<TruckIcon className="size-[1.15rem]" />}
                  />
                </dl>
              </CardContent>
            </Card>
          </div>

          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
            <Card className="gap-0 overflow-hidden rounded-3xl border border-primary/15 bg-card p-0 shadow-xl shadow-primary/10 ring-1 ring-primary/5">
              <div className="relative overflow-hidden border-b border-primary/10 bg-[linear-gradient(135deg,#eef4ea_0%,#fbf7ec_58%,#f4ead4_100%)] px-6 py-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full border border-primary/10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -bottom-16 size-32 rounded-full bg-brand-gold/15 blur-2xl"
                />
                <div className="relative flex items-center justify-between gap-3">
                  <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-primary/75 uppercase">
                    Price per kg
                  </p>
                  {isOpenForOrder ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-card/80 px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-xs">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-success"
                      />
                      Available
                    </span>
                  ) : null}
                </div>
                <p className="relative mt-2 font-heading text-4xl leading-none font-semibold tracking-tight text-primary sm:text-[2.75rem]">
                  {formatCurrency(batch.pricePerKg)}
                  <span className="ml-1 font-sans text-sm font-normal tracking-normal text-muted-foreground">
                    / kg
                  </span>
                </p>
              </div>

              <CardContent className="p-6">
                <div className="rounded-2xl border border-border/70 bg-muted/45 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        soldOut ? "text-destructive" : "text-foreground"
                      )}
                    >
                      {formatKg(batch.availableKg)} available
                    </span>
                    <span className="text-xs text-muted-foreground">
                      of {formatKg(batch.totalKg)} total harvest
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label="Available harvest quantity"
                    aria-valuemin={0}
                    aria-valuemax={batch.totalKg}
                    aria-valuenow={Math.max(0, batch.availableKg)}
                    aria-valuetext={`${formatKg(batch.availableKg)} available out of ${formatKg(batch.totalKg)} total`}
                    className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-secondary"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        soldOut
                          ? "bg-destructive/70"
                          : "bg-[linear-gradient(90deg,var(--primary),#3a7a56_68%,var(--brand-gold))]"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3 text-xs leading-5 text-muted-foreground">
                    <p>
                      {soldOut
                        ? "All kilograms from this harvest have been reserved."
                        : `${progressLabel} of this harvest is still available.`}
                    </p>
                    {!soldOut ? (
                      <span className="shrink-0 rounded-full bg-card px-2 py-0.5 font-semibold text-primary shadow-xs">
                        {progressLabel}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5">
                  <BatchOrderAction
                    batchId={batch._id}
                    canOrder={availability.canOrder}
                    unavailableReason={availability.reason}
                    pricePerKg={batch.pricePerKg}
                    deliveryCharge={batch.deliveryCharge}
                    minOrderKg={batch.minOrderKg}
                    availableKg={batch.availableKg}
                    harvestDate={batch.harvestDate}
                  />
                </div>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs leading-5 text-muted-foreground">
                  <LockIcon className="size-3.5 shrink-0 text-primary/80" />
                  Secure payment via SSLCommerz · Minimum{" "}
                  {formatKg(batch.minOrderKg)} · Delivery{" "}
                  {formatCurrency(batch.deliveryCharge)}
                </p>
              </CardContent>
            </Card>

            <Card className="gap-0 rounded-3xl border border-border/70 bg-card p-0 shadow-md shadow-primary/5 ring-0">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary ring-1 ring-primary/10"
                  >
                    <FarmIcon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
                      Farmer group
                    </h2>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <ShieldCheckIcon className="size-3.5 text-primary" />
                      Verified KrishiHaat operator
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-2.5">
                  <FarmerDetail
                    label="Farm name"
                    value={batch.farmName}
                    icon={<FarmIcon className="size-4" />}
                  />
                  <FarmerDetail
                    label="Operator"
                    value={batch.operatorName}
                    icon={<UserIcon className="size-4" />}
                  />
                  <FarmerDetail
                    label="District"
                    value={batch.district}
                    icon={<LocationIcon className="size-4" />}
                  />
                </dl>

                <p className="mt-4 rounded-2xl border border-primary/10 bg-secondary/40 px-4 py-3 text-xs leading-5 text-secondary-foreground">
                  Your pre-order goes directly to this farmer group, cutting out
                  middlemen and supporting local harvests.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>

        <BatchReviewsSection data={batchReviews} farmName={batch.farmName} />

        <section
          aria-label="KrishiHaat buyer protection"
          className="mt-10 grid gap-4 rounded-3xl border border-border/70 bg-card/80 p-5 shadow-sm backdrop-blur sm:grid-cols-3 sm:p-6"
        >
          {trustHighlights.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary ring-1 ring-primary/10"
                >
                  <Icon className="size-[1.15rem]" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.28)] backdrop-blur lg:hidden">
        <div className="mx-auto flex w-full max-w-(--container-page) items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Price per kg
            </p>
            <p className="font-heading text-xl leading-tight font-semibold text-primary">
              {formatCurrency(batch.pricePerKg)}
            </p>
          </div>
          {availability.canOrder ? (
            <Link
              href="#batch-order-form"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-11 flex-1 rounded-xl px-4 text-sm font-semibold shadow-lg shadow-primary/20 sm:flex-none sm:px-6"
              )}
            >
              Pre-order Now
            </Link>
          ) : (
            <span
              role="status"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border bg-muted px-4 text-sm font-semibold text-muted-foreground sm:flex-none"
            >
              {soldOut ? "Sold Out" : statusLabels[batch.status]}
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
