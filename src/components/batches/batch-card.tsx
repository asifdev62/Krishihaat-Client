"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "cn";
import { StarRating } from "@/components/reviews/star-rating";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
  getBatchProgressPercent,
  type Batch,
} from "@/lib/batches";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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

type BatchCardProps = {
  batch: Batch;
  index?: number;
  priority?: boolean;
};

export function BatchCard({ batch, index = 0, priority = false }: BatchCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const reduceMotion = shouldReduceMotion === true;
  const soldOut = batch.availableKg <= 0;
  const reservedPercent =
    batch.totalKg > 0
      ? Math.round(
          100 - getBatchProgressPercent(batch.availableKg, batch.totalKg)
        )
      : 0;
  const detailsHref = `/batches/${batch._id}`;
  const imageAlt = `${batch.title} — ${batch.cropName} harvest from ${batch.farmName}, ${batch.district}`;

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.06, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className="h-full"
    >
      <Card className="group/card h-full gap-0 overflow-hidden rounded-xl border border-border/80 bg-card p-0 shadow-sm ring-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          {batch.image ? (
            // Batch images are arbitrary remote URLs supplied by the backend.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={batch.image}
              alt={imageAlt}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
            />
          ) : (
            <div
              role="img"
              aria-label={`No image available for ${batch.title}`}
              className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground"
            >
              No image available
            </div>
          )}

          <Badge
            variant="secondary"
            className="absolute top-2 left-2 h-5 border border-border/60 bg-background/90 px-2 text-[0.6rem] font-semibold tracking-[0.1em] text-primary uppercase shadow-sm backdrop-blur-sm"
          >
            {batch.category}
          </Badge>

          {soldOut ? (
            <Badge
              variant="destructive"
              className="absolute top-2 right-2 h-5 border border-destructive/20 bg-background/95 px-2 text-[0.6rem] font-semibold tracking-[0.1em] uppercase shadow-sm"
            >
              Sold Out
            </Badge>
          ) : reservedPercent > 0 ? (
            <span className="absolute bottom-2 left-2 inline-flex h-5 items-center rounded-full bg-primary/90 px-2 text-[0.6rem] font-semibold text-primary-foreground shadow-sm backdrop-blur-sm">
              {reservedPercent}% reserved
            </span>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[0.6rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {batch.cropName}
            </p>
            {batch.totalReviews && batch.totalReviews > 0 ? (
              <StarRating
                value={batch.averageRating ?? 0}
                count={batch.totalReviews}
                size="sm"
              />
            ) : null}
          </div>

          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] font-heading text-base leading-snug font-semibold tracking-tight text-primary">
            <Link
              href={detailsHref}
              className={cn("rounded-sm hover:underline", focusRing)}
            >
              {batch.title}
            </Link>
          </h3>

          <dl className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <div className="inline-flex min-w-0 items-center gap-1">
              <dt className="sr-only">District</dt>
              <LocationIcon className="size-3.5 shrink-0 text-primary" />
              <dd className="truncate font-medium text-foreground">
                {batch.district}
              </dd>
            </div>

            <div className="inline-flex min-w-0 items-center gap-1">
              <dt className="sr-only">Harvest date</dt>
              <CalendarIcon className="size-3.5 shrink-0 text-primary" />
              <dd className="truncate font-medium text-foreground">
                <time dateTime={batch.harvestDate}>
                  {formatHarvestDate(batch.harvestDate)}
                </time>
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/45 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[0.58rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Price per kg
              </p>
              <p className="mt-0.5 font-heading text-base leading-none font-semibold text-primary">
                {formatCurrency(batch.pricePerKg)}
                <span className="font-sans text-[0.65rem] font-normal text-muted-foreground">
                  {" "}
                  / kg
                </span>
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[0.58rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Available
              </p>
              <p
                className={cn(
                  "mt-0.5 text-xs font-semibold",
                  soldOut ? "text-destructive" : "text-foreground"
                )}
              >
                {soldOut ? "0 kg" : formatKg(batch.availableKg)}
              </p>
            </div>
          </div>

          <div className="mt-2 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <FarmIcon className="size-3.5 shrink-0 text-primary" />
            <span className="min-w-0 truncate">
              <span className="sr-only">Farm: </span>
              {batch.farmName}
            </span>
          </div>

          <div className="mt-auto pt-3">
            <Link
              href={detailsHref}
              aria-label={`View details for ${batch.title}`}
              className={cn(
                buttonVariants({
                  variant: soldOut ? "outline" : "default",
                  size: "lg",
                }),
                focusRing,
                "h-9 w-full rounded-lg px-3 text-xs"
              )}
            >
              View Details
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  );
}
