import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { MyDistrictLink } from "@/components/harvest-calendar/my-district-link";
import { StarRating } from "@/components/reviews/star-rating";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { RetryButton } from "@/components/ui/retry-button";
import { ApiClientError } from "@/lib/api-client";
import { getHarvestCalendar, type HarvestCalendarData } from "@/lib/batches-api";
import { formatCurrency, formatKg, formatNumber } from "@/lib/batches";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  groupCalendarBatchesByDate,
  parseMonthKey,
  shiftMonthKey,
  summarizeCalendarByDistrict,
} from "@/lib/harvest-calendar";

export const metadata: Metadata = {
  title: "Harvest Calendar | KrishiHaat",
  description:
    "Explore month-by-month harvests across Bangladesh. See which crops are harvested in each district and pre-order directly from verified farmer groups.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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

function ArrowLeftIcon({ className }: { className?: string }) {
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
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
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

function PinIcon({ className }: { className?: string }) {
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

function buildCalendarHref(monthKey: string, district?: string): string {
  const query = new URLSearchParams({ month: monthKey });
  if (district) {
    query.set("district", district);
  }
  return `/harvest-calendar?${query.toString()}`;
}

function MonthNavLink({
  monthKey,
  direction,
  label,
  district,
}: {
  monthKey: string;
  direction: "prev" | "next";
  label: string;
  district?: string;
}) {
  return (
    <Link
      href={buildCalendarHref(monthKey, district)}
      aria-label={label}
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        focusRing,
        "h-10 px-3 text-sm"
      )}
    >
      {direction === "prev" ? (
        <ArrowLeftIcon className="size-4" />
      ) : (
        <ArrowRightIcon className="size-4" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

type HarvestCalendarPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HarvestCalendarPage({
  searchParams,
}: HarvestCalendarPageProps) {
  const rawSearchParams = await searchParams;
  const rawMonth = Array.isArray(rawSearchParams.month)
    ? rawSearchParams.month[0]
    : rawSearchParams.month;
  const rawDistrict = Array.isArray(rawSearchParams.district)
    ? rawSearchParams.district[0]
    : rawSearchParams.district;
  const currentMonth = getCurrentMonthKey();
  const month = parseMonthKey(rawMonth) ?? currentMonth;
  const monthLabel = formatMonthLabel(month);
  const previousMonth = shiftMonthKey(month, -1);
  const nextMonth = shiftMonthKey(month, 1);
  const currentNextMonth = shiftMonthKey(currentMonth, 1);

  let calendar: HarvestCalendarData | null = null;
  let errorMessage: string | null = null;

  try {
    calendar = await getHarvestCalendar(month);
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't load the harvest calendar right now. Please try again shortly.";
  }

  const batches = calendar?.batches ?? [];
  const districtSummaries = summarizeCalendarByDistrict(batches);
  const requestedDistrict = rawDistrict?.trim() ?? "";
  const activeDistrict = districtSummaries.some(
    (summary) => summary.district === requestedDistrict
  )
    ? requestedDistrict
    : "";
  const visibleBatches = activeDistrict
    ? batches.filter((batch) => batch.district.trim() === activeDistrict)
    : batches;
  const dayGroups = groupCalendarBatchesByDate(visibleBatches);
  const cropNames = new Set(visibleBatches.map((batch) => batch.cropName));
  const totalAvailableKg = visibleBatches.reduce(
    (total, batch) => total + Math.max(0, batch.availableKg),
    0
  );
  const isCurrentMonth = month === currentMonth;
  const isNextCalendarMonth = nextMonth === currentNextMonth;
  const districtNames = districtSummaries.map((summary) => summary.district);

  return (
    <main className="surface-page-hero relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] overflow-hidden"
      >
        <div className="hero-dot-grid absolute inset-0 opacity-35" />
        <div className="absolute -top-40 -right-24 size-[26rem] rounded-full border border-primary/10" />
        <div className="absolute top-24 -left-32 size-[22rem] rounded-full bg-secondary/50 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <header className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur">
            <CalendarIcon className="size-3.5" />
            Seasonal harvest planner
          </p>
          <h1 className="mt-4 font-heading text-3xl leading-[1.08] font-semibold tracking-tight text-primary sm:text-4xl lg:text-[2.9rem]">
            Harvest Calendar
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Plan ahead by month. See where harvests are coming in across
            Bangladesh, which crops are in season, and reserve your share before
            the harvest is picked.
          </p>
        </header>

        <section
          aria-label="Choose a month"
          className="mt-8 flex flex-col gap-4 rounded-3xl border border-border/70 bg-card/85 p-4 shadow-md shadow-primary/5 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex items-center gap-2">
            <MonthNavLink
              monthKey={previousMonth}
              direction="prev"
              label={`Previous month: ${formatMonthLabel(previousMonth)}`}
              district={activeDistrict || undefined}
            />
            <div className="min-w-0 px-2 text-center sm:min-w-44">
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Showing
              </p>
              <p className="font-heading text-xl leading-tight font-semibold text-primary sm:text-2xl">
                {monthLabel}
              </p>
            </div>
            <MonthNavLink
              monthKey={nextMonth}
              direction="next"
              label={`Next month: ${formatMonthLabel(nextMonth)}`}
              district={activeDistrict || undefined}
            />
          </div>

          <form
            action="/harvest-calendar"
            method="get"
            className="flex flex-wrap items-center gap-2"
          >
            <label
              htmlFor="harvest-calendar-month"
              className="sr-only"
            >
              Jump to month
            </label>
            <input
              id="harvest-calendar-month"
              type="month"
              name="month"
              min="2000-01"
              max="2100-12"
              defaultValue={month}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground shadow-xs focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            {activeDistrict ? (
              <input type="hidden" name="district" value={activeDistrict} />
            ) : null}
            <button
              type="submit"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-10 px-4 text-sm"
              )}
            >
              Go
            </button>
          </form>
        </section>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link
            href={buildCalendarHref(
              currentMonth,
              activeDistrict || undefined
            )}
            aria-current={isCurrentMonth ? "true" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-3 text-xs font-semibold transition-colors",
              isCurrentMonth
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-primary",
              focusRing
            )}
          >
            This month
          </Link>
          <Link
            href={buildCalendarHref(
              currentNextMonth,
              activeDistrict || undefined
            )}
            aria-current={isNextCalendarMonth ? "true" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-3 text-xs font-semibold transition-colors",
              isNextCalendarMonth
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/25 hover:text-primary",
              focusRing
            )}
          >
            Next month
          </Link>
          <MyDistrictLink
            month={month}
            districts={districtNames}
            activeDistrict={activeDistrict}
          />
          {activeDistrict ? (
            <Link
              href={buildCalendarHref(month)}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-3 text-xs font-semibold text-primary underline-offset-4 transition-colors hover:underline",
                focusRing
              )}
            >
              Clear district filter
            </Link>
          ) : null}
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-8 rounded-3xl border border-destructive/30 bg-card px-6 py-10 text-center shadow-lg shadow-primary/5"
          >
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <LeafIcon className="size-6" />
            </span>
            <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
              We couldn&apos;t load the harvest calendar
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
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
                Browse Harvests
              </Link>
            </div>
          </div>
        ) : (
          <>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: activeDistrict
                    ? `Open harvests in ${activeDistrict}`
                    : "Open harvests",
                  value: formatNumber(visibleBatches.length),
                },
                {
                  label: "Districts",
                  value: formatNumber(
                    activeDistrict ? 1 : districtSummaries.length
                  ),
                },
                {
                  label: "Crops in season",
                  value: formatNumber(cropNames.size),
                },
                {
                  label: "Available",
                  value: formatKg(totalAvailableKg),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border/70 bg-card/85 p-4 shadow-xs backdrop-blur"
                >
                  <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-heading text-2xl leading-tight font-semibold text-primary">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            {batches.length === 0 ? (
              <section className="mt-8 rounded-3xl border border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-sm backdrop-blur">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <CalendarIcon className="size-6" />
                </span>
                <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-primary">
                  No open harvests scheduled for {monthLabel}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Try another month, or browse every open harvest batch
                  available right now.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href={buildCalendarHref(nextMonth)}
                    className={cn(
                      buttonVariants({ variant: "default", size: "lg" }),
                      focusRing,
                      "h-11 rounded-xl px-5"
                    )}
                  >
                    View {formatMonthLabel(nextMonth)}
                    <ArrowRightIcon className="size-4" />
                  </Link>
                  <Link
                    href="/batches"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      focusRing,
                      "h-11 rounded-xl px-5"
                    )}
                  >
                    Browse Harvests
                  </Link>
                </div>
              </section>
            ) : (
              <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
                <section aria-label={`Harvests in ${monthLabel}`} className="space-y-4">
                  {activeDistrict ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/15 bg-secondary/50 px-4 py-3 text-sm">
                      <p className="text-secondary-foreground">
                        Showing harvests in{" "}
                        <span className="font-semibold text-primary">
                          {activeDistrict}
                        </span>
                      </p>
                      <Link
                        href={buildCalendarHref(month)}
                        className={cn(
                          "rounded-sm text-xs font-semibold text-primary underline-offset-4 hover:underline",
                          focusRing
                        )}
                      >
                        Show all districts
                      </Link>
                    </div>
                  ) : null}
                  {dayGroups.map((group) => (
                    <div
                      key={group.dateKey}
                      className="rounded-3xl border border-border/70 bg-card/85 p-4 shadow-md shadow-primary/5 backdrop-blur sm:p-5"
                    >
                      <div className="flex items-center gap-3 border-b border-border/70 pb-4">
                        <span
                          aria-hidden="true"
                          className="flex size-11 shrink-0 flex-col items-center justify-center rounded-2xl bg-secondary text-primary ring-1 ring-primary/10"
                        >
                          <CalendarIcon className="size-5" />
                        </span>
                        <div>
                          <h2 className="font-heading text-lg leading-tight font-semibold text-primary">
                            {group.dateLabel}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            {group.batches.length}{" "}
                            {group.batches.length === 1
                              ? "harvest batch"
                              : "harvest batches"}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-4 grid gap-3">
                        {group.batches.map((batch) => {
                          const soldOut = batch.availableKg <= 0;
                          return (
                            <li key={batch._id}>
                              <Link
                                href={`/batches/${encodeURIComponent(batch._id)}`}
                                className={cn(
                                  "group flex flex-col gap-3 rounded-2xl border border-border/70 p-3 transition-all sm:flex-row sm:items-center",
                                  soldOut
                                    ? "bg-muted/30 hover:border-border hover:bg-muted/45"
                                    : "bg-background/70 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card hover:shadow-sm",
                                  focusRing
                                )}
                              >
                                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-20 sm:w-28">
                                  {batch.image ? (
                                    // Batch images are arbitrary remote URLs supplied by the backend.
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={batch.image}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                                      No image
                                    </div>
                                  )}
                                  {soldOut ? (
                                    <Badge
                                      variant="destructive"
                                      className="absolute top-1.5 left-1.5 h-5 border border-destructive/20 bg-background/95 px-2 text-[0.58rem] font-semibold tracking-[0.1em] uppercase"
                                    >
                                      Sold Out
                                    </Badge>
                                  ) : null}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                                      {batch.cropName}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="size-1 rounded-full bg-border"
                                    />
                                    <span className="text-[0.62rem] font-medium text-muted-foreground">
                                      {batch.category}
                                    </span>
                                  </div>
                                  <h3 className="mt-1 line-clamp-2 font-heading text-base leading-snug font-semibold text-primary sm:text-lg">
                                    {batch.title}
                                  </h3>
                                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                    <span className="inline-flex items-center gap-1">
                                      <PinIcon className="size-3.5 text-primary" />
                                      {batch.district}
                                    </span>
                                    <span className="truncate">
                                      {batch.farmName}
                                    </span>
                                    {batch.totalReviews && batch.totalReviews > 0 ? (
                                      <StarRating
                                        value={batch.averageRating ?? 0}
                                        count={batch.totalReviews}
                                      />
                                    ) : null}
                                  </p>
                                </div>

                                <div className="flex shrink-0 items-end justify-between gap-3 border-t border-border/60 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 sm:text-right">
                                  <div>
                                    <p className="font-heading text-lg leading-none font-semibold text-primary">
                                      {formatCurrency(batch.pricePerKg)}
                                      <span className="font-sans text-xs font-normal text-muted-foreground">
                                        {" "}
                                        / kg
                                      </span>
                                    </p>
                                    <p
                                      className={cn(
                                        "mt-1 text-xs font-medium",
                                        soldOut
                                          ? "text-destructive"
                                          : "text-muted-foreground"
                                      )}
                                    >
                                      {soldOut
                                        ? "Sold out"
                                        : `${formatKg(batch.availableKg)} available`}
                                    </p>
                                  </div>
                                  <span
                                    className={cn(
                                      "text-xs font-semibold",
                                      soldOut
                                        ? "text-muted-foreground"
                                        : "text-primary group-hover:underline"
                                    )}
                                  >
                                    {soldOut
                                      ? "Sold out · view details"
                                      : "View harvest"}
                                  </span>
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </section>

                <aside className="space-y-4 lg:sticky lg:top-24">
                  <section
                    aria-labelledby="district-summary-heading"
                    className="rounded-3xl border border-border/70 bg-card/85 p-5 shadow-md shadow-primary/5 backdrop-blur"
                  >
                    <h2
                      id="district-summary-heading"
                      className="font-heading text-xl leading-tight font-semibold text-primary"
                    >
                      Harvests by district
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Where {monthLabel} harvests are coming from. Tap a
                      district to filter the list.
                    </p>
                    <ul className="mt-4 space-y-2.5">
                      {districtSummaries.map((summary) => {
                        const isActive = activeDistrict === summary.district;

                        return (
                          <li key={summary.district}>
                            <Link
                              href={
                                isActive
                                  ? buildCalendarHref(month)
                                  : buildCalendarHref(month, summary.district)
                              }
                              aria-current={isActive ? "true" : undefined}
                              className={cn(
                                "block rounded-2xl border p-3 transition-colors",
                                isActive
                                  ? "border-primary/35 bg-secondary/70 shadow-xs"
                                  : "border-border/70 bg-background/70 hover:border-primary/25 hover:bg-card",
                                focusRing
                              )}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                  <PinIcon className="size-4 text-primary" />
                                  {summary.district}
                                </p>
                                <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[0.65rem] font-semibold text-primary">
                                  {summary.batchCount}{" "}
                                  {summary.batchCount === 1 ? "batch" : "batches"}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                                {summary.cropNames.slice(0, 4).join(", ")}
                                {summary.cropNames.length > 4
                                  ? ` +${summary.cropNames.length - 4} more`
                                  : ""}
                              </p>
                              <p className="mt-1 text-xs font-medium text-primary">
                                {formatKg(summary.totalAvailableKg)} available
                              </p>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  <div className="rounded-3xl border border-primary/15 bg-secondary/45 p-5 text-sm leading-6 text-secondary-foreground">
                    <p className="font-semibold text-primary">
                      Not seeing your month?
                    </p>
                    <p className="mt-1 text-xs leading-5">
                      Harvest dates vary with weather and crop maturity. Check
                      the next month or browse all open batches for the latest
                      listings from verified farmer groups.
                    </p>
                    <Link
                      href="/batches"
                      className={cn(
                        "mt-3 inline-flex text-xs font-semibold text-primary underline-offset-4 hover:underline",
                        focusRing,
                        "rounded-sm"
                      )}
                    >
                      Browse all open harvests →
                    </Link>
                  </div>
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
