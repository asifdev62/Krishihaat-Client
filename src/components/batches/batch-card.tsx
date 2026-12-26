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
      <Card className="group/card h-full gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0 transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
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
              className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground"
            >
              No image available
            </div>
          )}

          <Badge
            variant="secondary"
            className="absolute top-3 left-3 h-6 border border-border/60 bg-background/90 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur-sm"
          >
            {batch.category}
          </Badge>

          {soldOut ? (
            <Badge
              variant="destructive"
              className="absolute top-3 right-3 h-6 border border-destructive/20 bg-background/95 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase shadow-sm"
            >
              Sold Out
            </Badge>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {batch.cropName}
            </p>
            {batch.totalReviews && batch.totalReviews > 0 ? (
              <StarRating
                value={batch.averageRating ?? 0}
                count={batch.totalReviews}
              />
            ) : null}
          </div>

          <h3 className="mt-1.5 line-clamp-2 min-h-[3.25rem] font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
            <Link
              href={detailsHref}
              className={cn("rounded-sm hover:underline", focusRing)}
            >
              {batch.title}
            </Link>
          </h3>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="min-w-0">
              <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                District
              </dt>
              <dd className="mt-1 flex items-start gap-1.5 font-medium text-foreground">
                <LocationIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="min-w-0 break-words">{batch.district}</span>
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Harvest date
              </dt>
              <dd className="mt-1 flex items-start gap-1.5 font-medium text-foreground">
                <CalendarIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                <time dateTime={batch.harvestDate} className="min-w-0 break-words">
                  {formatHarvestDate(batch.harvestDate)}
                </time>
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-border/70 bg-muted/50 p-3.5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Price per kg
                </p>
                <p className="mt-0.5 font-heading text-xl leading-none font-semibold text-primary">
                  {formatCurrency(batch.pricePerKg)}
                  <span className="font-sans text-xs font-normal text-muted-foreground">
                    {" "}
                    / kg
                  </span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Available
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-sm font-semibold",
                    soldOut ? "text-destructive" : "text-foreground"
                  )}
                >
                  {soldOut ? "0 kg" : formatKg(batch.availableKg)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <FarmIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="min-w-0 break-words">
              <span className="sr-only">Farm: </span>
              {batch.farmName}
            </span>
          </div>

          <div className="mt-auto pt-5">
            <Link
              href={detailsHref}
              aria-label={`View details for ${batch.title}`}
              className={cn(
                buttonVariants({
                  variant: soldOut ? "outline" : "default",
                  size: "lg",
                }),
                focusRing,
                "h-10 w-full px-4 text-sm"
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
