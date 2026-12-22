import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "cn";
import { BatchOrderAction } from "@/components/batches/batch-order-action";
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

export const metadata: Metadata = {
  title: "Harvest Details | KrishiHaat",
  description:
    "View harvest details, pricing and the farmer group behind an open harvest batch on KrishiHaat.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const statusLabels: Record<BatchStatus, string> = {
  open: "Open",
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

type BatchFactProps = {
  label: string;
  value: string;
  icon: ReactNode;
};

function BatchFact({ label, value, icon }: BatchFactProps) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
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
      <main>
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-card px-6 py-10 text-center shadow-sm"
          >
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
              We couldn&apos;t load this harvest
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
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

  return (
    <main>
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link
                href="/"
                className={cn(
                  "rounded-sm transition-colors hover:text-primary",
                  focusRing
                )}
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/batches"
                className={cn(
                  "rounded-sm transition-colors hover:text-primary",
                  focusRing
                )}
              >
                Harvest Batches
              </Link>
            </li>
            <li aria-hidden="true">/</li>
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

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-10">
          <div className="min-w-0 space-y-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
              {batch.image ? (
                // Batch images are arbitrary remote URLs supplied by the backend.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={batch.image}
                  alt={imageAlt}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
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

              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <Badge
                  variant="secondary"
                  className="h-6 border border-border/60 bg-background/90 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur-sm"
                >
                  {batch.category}
                </Badge>
                {batch.status !== "open" ? (
                  <Badge
                    variant="outline"
                    className="h-6 border-border/60 bg-background/90 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase shadow-sm backdrop-blur-sm"
                  >
                    {statusLabels[batch.status]}
                  </Badge>
                ) : null}
                {soldOut ? (
                  <Badge
                    variant="destructive"
                    className="h-6 border border-destructive/20 bg-background/95 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase shadow-sm"
                  >
                    Sold Out
                  </Badge>
                ) : null}
              </div>
            </div>

            <Card className="gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
              <CardContent className="p-6 sm:p-7">
                <h2 className="font-heading text-2xl leading-tight font-semibold tracking-tight text-primary">
                  About this harvest
                </h2>
                <p className="mt-3 text-sm leading-7 whitespace-pre-line text-muted-foreground sm:text-base">
                  {batch.description}
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2">
                  <BatchFact
                    label="District"
                    value={batch.district}
                    icon={<LocationIcon className="size-4" />}
                  />
                  <BatchFact
                    label="Harvest date"
                    value={formatHarvestDate(batch.harvestDate)}
                    icon={<CalendarIcon className="size-4" />}
                  />
                  <BatchFact
                    label="Minimum order"
                    value={formatKg(batch.minOrderKg)}
                    icon={<ScaleIcon className="size-4" />}
                  />
                  <BatchFact
                    label="Delivery charge"
                    value={formatCurrency(batch.deliveryCharge)}
                    icon={<TruckIcon className="size-4" />}
                  />
                </dl>
              </CardContent>
            </Card>
          </div>

          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="h-6 border border-border/60 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase"
                >
                  {batch.cropName}
                </Badge>
                <Badge
                  variant="outline"
                  className="h-6 border-border px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase"
                >
                  {batch.category}
                </Badge>
              </div>

              <h1 className="mt-3 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl">
                {batch.title}
              </h1>

              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span>{batch.farmName}</span>
                <span aria-hidden="true">·</span>
                <span>{batch.district}</span>
              </p>
            </div>

            <Card className="gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
              <CardContent className="p-6">
                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Price per kg
                </p>
                <p className="mt-1 font-heading text-3xl leading-none font-semibold text-primary">
                  {formatCurrency(batch.pricePerKg)}
                  <span className="font-sans text-sm font-normal text-muted-foreground">
                    {" "}
                    / kg
                  </span>
                </p>

                <div className="mt-5 rounded-xl border border-border/70 bg-muted/50 p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        soldOut ? "text-destructive" : "text-foreground"
                      )}
                    >
                      {formatKg(batch.availableKg)} available
                    </span>
                    <span className="text-xs text-muted-foreground">
                      of {formatKg(batch.totalKg)} total
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label="Available harvest quantity"
                    aria-valuemin={0}
                    aria-valuemax={batch.totalKg}
                    aria-valuenow={Math.max(0, batch.availableKg)}
                    aria-valuetext={`${formatKg(batch.availableKg)} available out of ${formatKg(batch.totalKg)} total`}
                    className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-secondary"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full",
                        soldOut ? "bg-destructive/70" : "bg-primary"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {soldOut
                      ? "All kilograms from this harvest have been reserved."
                      : `${progressLabel} of this harvest is still available.`}
                  </p>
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
                  />
                </div>

                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                  Secure payment via SSLCommerz. Minimum order{" "}
                  {formatKg(batch.minOrderKg)} · Delivery{" "}
                  {formatCurrency(batch.deliveryCharge)}
                </p>
              </CardContent>
            </Card>

            <Card className="gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
              <CardContent className="p-6">
                <h2 className="font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
                  Farmer group
                </h2>

                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
                    >
                      <FarmIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        Farm name
                      </dt>
                      <dd className="mt-0.5 font-semibold break-words text-foreground">
                        {batch.farmName}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
                    >
                      <UserIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        Operator
                      </dt>
                      <dd className="mt-0.5 font-semibold break-words text-foreground">
                        {batch.operatorName}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
                    >
                      <LocationIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        District
                      </dt>
                      <dd className="mt-0.5 font-semibold break-words text-foreground">
                        {batch.district}
                      </dd>
                    </div>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
