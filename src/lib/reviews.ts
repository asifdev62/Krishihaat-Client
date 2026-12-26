export const REVIEW_RATING_VALUES = [1, 2, 3, 4, 5] as const;

export type ReviewRating = (typeof REVIEW_RATING_VALUES)[number];

export type Review = {
  _id: string;
  orderId: string;
  batchId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ReviewSummary = {
  averageRating: number;
  totalReviews: number;
};

export type BatchReviewsData = {
  reviews: Review[];
  summary: ReviewSummary;
};

export type MyReviewsData = {
  reviews: Review[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function toIdString(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (
    isRecord(value) &&
    "toString" in value &&
    typeof value.toString === "function" &&
    value.toString !== Object.prototype.toString
  ) {
    return value.toString();
  }

  return "";
}

export function isValidReviewRating(value: unknown): value is ReviewRating {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export function normalizeReview(raw: unknown): Review {
  if (!isRecord(raw)) {
    throw new Error("The reviews API returned an unexpected response.");
  }

  const rating = asNumber(raw.rating);
  const clampedRating = Math.max(1, Math.min(5, rating));

  return {
    _id: toIdString(raw._id),
    orderId: toIdString(raw.orderId),
    batchId: toIdString(raw.batchId),
    buyerName: asString(raw.buyerName) || "Verified buyer",
    rating: clampedRating,
    comment: asString(raw.comment),
    createdAt: asString(raw.createdAt),
  };
}

export function normalizeReviewSummary(raw: unknown): ReviewSummary {
  if (!isRecord(raw)) {
    return { averageRating: 0, totalReviews: 0 };
  }

  return {
    averageRating: Math.max(0, Math.min(5, asNumber(raw.averageRating))),
    totalReviews: Math.max(0, asNumber(raw.totalReviews)),
  };
}

export function normalizeBatchReviewsData(raw: unknown): BatchReviewsData {
  if (!isRecord(raw)) {
    throw new Error("The reviews API returned an unexpected response.");
  }

  const reviews = Array.isArray(raw.reviews)
    ? raw.reviews.map(normalizeReview)
    : [];

  return {
    reviews,
    summary: normalizeReviewSummary(raw.summary),
  };
}

export function normalizeMyReviewsData(raw: unknown): MyReviewsData {
  if (!isRecord(raw)) {
    throw new Error("The reviews API returned an unexpected response.");
  }

  return {
    reviews: Array.isArray(raw.reviews)
      ? raw.reviews.map(normalizeReview)
      : [],
  };
}

export function validateReviewComment(value: string): string | null {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return null;
  }

  if (trimmed.length > 1000) {
    return "Review comment cannot exceed 1000 characters.";
  }

  return null;
}
