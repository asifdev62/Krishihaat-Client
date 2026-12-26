import { apiClient } from "@/lib/api-client";
import {
  normalizeBatchReviewsData,
  normalizeMyReviewsData,
  normalizeReview,
  type BatchReviewsData,
  type MyReviewsData,
  type Review,
} from "@/lib/reviews";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type CreateReviewPayload = {
  orderId: string;
  rating: number;
  comment?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function getBatchReviews(
  batchId: string
): Promise<BatchReviewsData> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    `/api/reviews/batch/${encodeURIComponent(batchId)}`,
    { cache: "no-store" }
  );

  return normalizeBatchReviewsData(response?.data);
}

export async function getMyReviews(): Promise<MyReviewsData> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/reviews/my",
    { auth: true }
  );

  return normalizeMyReviewsData(response?.data);
}

export async function createReview(
  payload: CreateReviewPayload
): Promise<Review> {
  const response = await apiClient.post<ApiEnvelope<unknown>>(
    "/api/reviews",
    payload,
    { auth: true }
  );

  const data = response?.data;

  if (!isRecord(data) || !isRecord(data.review)) {
    throw new Error("The reviews API returned an unexpected response.");
  }

  return normalizeReview(data.review);
}
