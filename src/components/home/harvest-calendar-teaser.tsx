import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  formatCurrency,
  formatHarvestDate,
  type Batch,
} from "@/lib/batches";
import { getHarvestCalendar } from "@/lib/batches-api";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  shiftMonthKey,
} from "@/lib/harvest-calendar";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const TEASER_COUNT = 4;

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

function ArrowRightIcon({ className }: { className?: string }) {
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
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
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
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function HarvestCalendarTeaserSkeleton() {
  return (
    <section
      aria-label="Loading upcoming harvest calendar"
      aria-busy="true"
      className="border-b border-border bg-muted/30"
    >
      <div className="mx-auto grid w-full max-w-(--container-page) gap-6 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-10 lg:px-8 lg:py-16">
        <div>
          <div className="h-8 w-32 animate-pulse rounded-full bg-muted" />
          <div className="mt-4 h-9 w-64 animate-pulse rounded bg-muted" />
          <div className="mt-3 h-4 w-full max-w-sm animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-4/5 max-w-xs animate-pulse rounded bg-muted" />
          <div className="mt-5 h-10 w-44 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: TEASER_COUNT }, (_, index) => (
            <div
              key={index}
              className="h-[4.65rem] animate-pulse rounded-2xl border border-border/70 bg-card"
            />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading upcoming harvest calendar...</span>
    </section>
  );
}

function sortByHarvestDate(left: Batch, right: Batch): number {
  return (
    new Date(left.harvestDate).getTime() - new Date(right.harvestDate).getTime()
  );
}

export async function HarvestCalendarTeaser() {
  const currentMonth = getCurrentMonthKey();
  const nextMonth = shiftMonthKey(currentMonth, 1);

  const [currentData, nextData] = await Promise.all([
    getHarvestCalendar(currentMonth).catch(() => ({ batches: [] as Batch[] })),
    getHarvestCalendar(nextMonth).catch(() => ({ batches: [] as Batch[] })),
  ]);

  const seen = new Set<string>();
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const upcoming = [...currentData.batches, ...nextData.batches]
    .filter((batch) => {
      if (seen.has(batch._id)) {
        return false;
      }
      seen.add(batch._id);

      const harvestTime = new Date(batch.harvestDate).getTime();
      return (
        batch.status === "open" &&
        batch.availableKg > 0 &&
        !Number.isNaN(harvestTime) &&
        harvestTime >= todayStart.getTime()
      );
    })
    .sort(sortByHarvestDate)
    .slice(0, TEASER_COUNT);

  if (upcoming.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-calendar-heading"
      className="border-b border-border bg-muted/30"
    >
      <div className="mx-auto grid w-full max-w-(--container-page) gap-6 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-10 lg:px-8 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs sm:text-xs">
            <CalendarIcon className="size-4 shrink-0" />
            Plan ahead
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
          </p>

          <h2
            id="home-calendar-heading"
            className="mt-4 font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl"
          >
            Upcoming Harvest Calendar
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            See when the next harvests will be ready in{" "}
            {formatMonthLabel(currentMonth)} and {formatMonthLabel(nextMonth)}.
            Plan your pre-orders around fresh produce from verified farms.
          </p>

          <Link
            href={`/harvest-calendar?month=${encodeURIComponent(currentMonth)}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              focusRing,
              "mt-5 h-10 px-4 text-sm"
            )}
          >
            Open Harvest Calendar
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {upcoming.map((batch) => (
            <Link
              key={batch._id}
              href={`/batches/${batch._id}`}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-sm",
                focusRing
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <CalendarIcon className="size-[1.1rem]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.62rem] font-semibold tracking-[0.12em] text-primary uppercase">
                  {formatHarvestDate(batch.harvestDate)}
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                  {batch.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {batch.cropName} · {batch.district} ·{" "}
                  {formatCurrency(batch.pricePerKg)}/kg
                </span>
              </span>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
