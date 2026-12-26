"use client";

import { useState } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { validateReviewComment, type Review } from "@/lib/reviews";
import { createReview } from "@/lib/reviews-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

function StarButton({
  value,
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  value: number;
  selected: boolean;
  hovered: boolean;
  onSelect: (value: number) => void;
  onHover: (value: number | null) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      onMouseEnter={() => onHover(value)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(value)}
      onBlur={() => onHover(null)}
      aria-label={`Rate ${value} out of 5 — ${RATING_LABELS[value]}`}
      aria-pressed={selected}
      className={cn(
        "rounded-md p-0.5 text-brand-gold transition-transform hover:scale-110",
        focusRing
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill={selected || hovered ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-7"
      >
        <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" />
      </svg>
    </button>
  );
}

type ReviewFormProps = {
  orderId: string;
  harvestTitle: string;
  onSubmitted: (review: Review) => void;
  onCancel: () => void;
};

export function ReviewForm({
  orderId,
  harvestTitle,
  onSubmitted,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeRating = hoverRating ?? rating;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating < 1 || rating > 5) {
      setError("Please choose a star rating from 1 to 5.");
      return;
    }

    const commentError = validateReviewComment(comment);
    if (commentError) {
      setError(commentError);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const review = await createReview({
        orderId,
        rating,
        comment: comment.trim(),
      });
      toast.success("Thanks! Your review has been posted.");
      onSubmitted(review);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit your review right now.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-primary/15 bg-card p-4 shadow-sm"
    >
      <p className="text-sm font-semibold text-foreground">
        Rate {harvestTitle}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Your feedback helps other buyers trust this farmer group.
      </p>

      <fieldset className="mt-4">
        <legend className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Your rating
        </legend>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div
            className="flex items-center"
            role="radiogroup"
            aria-label="Star rating"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <StarButton
                key={value}
                value={value}
                selected={value <= rating}
                hovered={hoverRating !== null && value <= hoverRating}
                onSelect={setRating}
                onHover={setHoverRating}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-muted-foreground">
            {activeRating > 0
              ? `${activeRating}/5 · ${RATING_LABELS[activeRating]}`
              : "Select a rating"}
          </span>
        </div>
      </fieldset>

      <div className="mt-4">
        <label
          htmlFor={`review-comment-${orderId}`}
          className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase"
        >
          Review (optional)
        </label>
        <textarea
          id={`review-comment-${orderId}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="How was the freshness, packaging and taste?"
          className="mt-2 w-full resize-y rounded-xl border border-border bg-background px-3 py-2.5 text-sm leading-6 text-foreground shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
        />
        <p className="mt-1 text-right text-[0.65rem] text-muted-foreground">
          {comment.trim().length}/1000
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isSubmitting}
          onClick={onCancel}
          className={cn("h-9 px-4 text-sm", focusRing)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className={cn("h-9 px-4 text-sm", focusRing)}
        >
          {isSubmitting ? "Submitting..." : "Submit review"}
        </Button>
      </div>
    </form>
  );
}
