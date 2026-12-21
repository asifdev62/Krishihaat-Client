import { connection } from "next/server";
import { apiClient } from "@/lib/api-client";
import {
  BATCH_STATUSES,
  BATCHES_PAGE_SIZE,
  CROP_CATEGORIES,
  type Batch,
  type BatchesPageData,
  type BatchSortValue,
  type BatchStatus,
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

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBatchStatus(value: unknown): BatchStatus {
  return typeof value === "string" &&
    (BATCH_STATUSES as readonly string[]).includes(value)
    ? (value as BatchStatus)
    : "open";
}

function normalizeBatch(raw: unknown): Batch {
  if (
    !isRecord(raw) ||
    typeof raw._id !== "string" ||
    typeof raw.title !== "string"
  ) {
    throw new Error("The harvest API returned an unexpected response.");
  }

  return {
    _id: raw._id,
    cropId: asString(raw.cropId),
    cropName: asString(raw.cropName),
    category: asString(raw.category),
    title: raw.title,
    description: asString(raw.description),
    image: asString(raw.image),
    district: asString(raw.district),
    harvestDate: asString(raw.harvestDate),
    totalKg: asNumber(raw.totalKg),
    availableKg: asNumber(raw.availableKg),
    pricePerKg: asNumber(raw.pricePerKg),
    minOrderKg: asNumber(raw.minOrderKg),
    deliveryCharge: asNumber(raw.deliveryCharge),
    status: asBatchStatus(raw.status),
    operatorName: asString(raw.operatorName),
    operatorEmail: asString(raw.operatorEmail),
    farmName: asString(raw.farmName),
    createdAt: asString(raw.createdAt),
  };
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

  const response = await apiClient.get<ApiEnvelope<unknown[]>>("/api/crops", {
    query: { isActive: true },
    cache: "no-store",
  });

  const crops = response?.data;

  if (!Array.isArray(crops)) {
    return [...CROP_CATEGORIES];
  }

  const categories = new Set<string>();

  for (const crop of crops) {
    if (isRecord(crop) && typeof crop.category === "string") {
      const category = crop.category.trim();

      if (category) {
        categories.add(category);
      }
    }
  }

  if (categories.size === 0) {
    return [...CROP_CATEGORIES];
  }

  return Array.from(categories).sort((a, b) => a.localeCompare(b));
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
