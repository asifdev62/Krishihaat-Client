import { connection } from "next/server";
import { apiClient } from "@/lib/api-client";
import {
  BATCHES_PAGE_SIZE,
  CROP_CATEGORIES,
  normalizeBatch,
  type Batch,
  type BatchesPageData,
  type BatchSortValue,
} from "@/lib/batches";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type GetBatchesQuery = {
  search?: string;
  category?: string;
  district?: string;
  sort?: BatchSortValue;
  page?: number;
  limit?: number;
  available?: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Server-side fetch for the public batches endpoint.
 * All search, filter, sort and pagination work is performed by the backend.
 */
export async function getBatches(
  query: GetBatchesQuery = {}
): Promise<BatchesPageData> {
  await connection();

  const response = await apiClient.get<ApiEnvelope<BatchesPageData>>(
    "/api/batches",
    {
      query: {
        search: query.search,
        category: query.category,
        district: query.district,
        sort: query.sort,
        page: query.page,
        limit: query.limit,
        available: query.available,
      },
      cache: "no-store",
    }
  );

  const data = response?.data;

  if (!isRecord(data) || !Array.isArray(data.batches)) {
    throw new Error("The harvest API returned an unexpected response.");
  }

  return {
    batches: data.batches.map(normalizeBatch),
    total: Math.max(0, asNumber(data.total)),
    page: Math.max(1, asNumber(data.page, 1)),
    totalPages: Math.max(0, asNumber(data.totalPages)),
    limit: Math.max(1, asNumber(data.limit, BATCHES_PAGE_SIZE)),
  };
}

export async function getCropCategories(): Promise<string[]> {
  await connection();

  return [...CROP_CATEGORIES];
}

export async function getBatchById(id: string): Promise<Batch> {
  await connection();

  const response = await apiClient.get<ApiEnvelope<Batch>>(
    `/api/batches/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (!isRecord(response?.data)) {
    throw new Error("The harvest API returned an unexpected response.");
  }

  return normalizeBatch(response.data);
}

export type HarvestCalendarData = {
  month: string;
  batches: Batch[];
};

export async function getHarvestCalendar(
  month: string
): Promise<HarvestCalendarData> {
  await connection();

  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/batches/calendar",
    {
      query: { month },
      cache: "no-store",
    }
  );

  const data = response?.data;

  if (!isRecord(data) || !Array.isArray(data.batches)) {
    throw new Error("The harvest calendar API returned an unexpected response.");
  }

  return {
    month: typeof data.month === "string" ? data.month : month,
    batches: data.batches.map(normalizeBatch),
  };
}
