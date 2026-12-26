import { StarRating } from "@/components/reviews/star-rating";
import type { BatchReviewsData } from "@/lib/reviews";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatReviewDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return dateFormatter.format(date);
}

function MessageIcon({ className }: { className?: string }) {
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
      <path d="M21 12a8 8 0 0 1-8 8H5l-2 1 1-4.5A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h7" />
      <path d="M8.5 14.5h4" />
    </svg>
  );
}

export function BatchReviewsSection({
  data,
  farmName,
}: {
  data: BatchReviewsData;
  farmName?: string;
}) {
  const { reviews, summary } = data;

  return (
    <section
      aria-labelledby="batch-reviews-heading"
      className="mt-10 rounded-3xl border border-border/70 bg-card/85 p-6 shadow-md shadow-primary/5 backdrop-blur sm:p-8"
    >
      <div className="flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary ring-1 ring-primary/10"
          >
            <MessageIcon className="size-5" />
          </span>
          <div>
            <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
              Verified buyer feedback
            </p>
            <h2
              id="batch-reviews-heading"
              className="font-heading text-2xl leading-tight font-semibold tracking-tight text-primary"
            >
              Reviews &amp; ratings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {farmName
                ? `What buyers say about ${farmName}.`
                : "What buyers say about this harvest."}
            </p>
          </div>
        </div>

        {summary.totalReviews > 0 ? (
          <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-muted/35 px-4 py-3">
            <span className="font-heading text-4xl leading-none font-semibold text-primary">
              {summary.averageRating.toFixed(1)}
            </span>
            <div>
              <StarRating
                value={summary.averageRating}
                size="md"
                className="text-brand-gold"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Based on {summary.totalReviews}{" "}
                {summary.totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            No reviews yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            Buyers who receive their delivered order can rate this harvest and
            share their experience from the orders page.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => {
            const initial = review.buyerName.trim().charAt(0).toUpperCase() || "B";
            const dateLabel = formatReviewDate(review.createdAt);

            return (
              <li
                key={review._id}
                className="rounded-2xl border border-border/70 bg-background/70 p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-primary ring-1 ring-primary/10"
                    >
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {review.buyerName}
                      </p>
                      {dateLabel ? (
                        <time
                          dateTime={review.createdAt}
                          className="text-xs text-muted-foreground"
                        >
                          {dateLabel}
                        </time>
                      ) : null}
                    </div>
                  </div>
                  <StarRating value={review.rating} size="sm" />
                </div>
                {review.comment ? (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
