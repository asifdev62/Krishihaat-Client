import { isBangladeshDistrict } from "@/lib/districts";

export const CROP_CATEGORIES = [
  "Fruits",
  "Vegetables",
  "Leafy Greens",
  "Rice & Grains",
  "Pulses & Lentils",
  "Spices",
  "Fish & Seafood",
  "Meat & Poultry",
  "Dairy Products",
  "Honey & Natural Sweeteners",
  "Oil Seeds & Edible Oils",
  "Nuts & Dry Fruits",
  "Flowers",
  "Herbs & Medicinal Plants",
  "Tea & Coffee",
  "Seeds & Seedlings",
  "Nursery & Garden Plants",
  "Organic Products",
  "Processed Agricultural Products",
  "Traditional & Local Foods",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export const BATCH_SORT_VALUES = [
  "price-asc",
  "price-desc",
  "harvest-soon",
] as const;

export type BatchSortValue = (typeof BATCH_SORT_VALUES)[number];

export const BATCH_SORT_OPTIONS: ReadonlyArray<{
  value: "" | BatchSortValue;
  label: string;
}> = [
  { value: "", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-soon", label: "Harvest Date: Soonest" },
];

export const BATCHES_PAGE_SIZE = 9;
export const HOME_LATEST_BATCHES_LIMIT = 6;

export const BATCH_STATUSES = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

export type Batch = {
  _id: string;
  cropId: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
};

export type BatchesPageData = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
};

export type BatchesQueryParams = {
  search: string;
  category: string;
  district: string;
  sort: "" | BatchSortValue;
  page: number;
};

export const EMPTY_BATCHES_QUERY: BatchesQueryParams = {
  search: "",
  category: "",
  district: "",
  sort: "",
  page: 1,
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export function parseBatchesSearchParams(
  raw: RawSearchParams
): BatchesQueryParams {
  const search = getSingleParam(raw.search).trim().slice(0, 100);

  const rawCategory = getSingleParam(raw.category).trim();
  const category = rawCategory.slice(0, 100);

  const rawDistrict = getSingleParam(raw.district).trim();
  const district = isBangladeshDistrict(rawDistrict) ? rawDistrict : "";

  const rawSort = getSingleParam(raw.sort).trim();
  const sort = (BATCH_SORT_VALUES as readonly string[]).includes(rawSort)
    ? (rawSort as BatchSortValue)
    : "";

  const rawPage = getSingleParam(raw.page).trim();
  const parsedPage = /^[1-9]\d*$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? Math.min(parsedPage, 100000)
      : 1;

  return { search, category, district, sort, page };
}

export function hasActiveBatchFilters(
  params: Pick<BatchesQueryParams, "search" | "category" | "district" | "sort">
): boolean {
  return Boolean(params.search || params.category || params.district || params.sort);
}

export function buildBatchesHref(
  params: Partial<BatchesQueryParams>
): string {
  const searchParams = new URLSearchParams();
  const search = params.search?.trim();

  if (search) {
    searchParams.set("search", search);
  }

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.district) {
    searchParams.set("district", params.district);
  }

  if (params.sort) {
    searchParams.set("sort", params.sort);
  }

  if (params.page && params.page > 1) {
    searchParams.set("page", String(params.page));
  }

  const query = searchParams.toString();
  return query ? `/batches?${query}` : "/batches";
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const harvestDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "0";
  }

  return numberFormatter.format(value);
}

export function formatCurrency(value: number): string {
  return `BDT ${formatNumber(value)}`;
}

export function formatKg(value: number): string {
  return `${formatNumber(value)} kg`;
}

export function formatHarvestDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return harvestDateFormatter.format(date);
}

export function isHarvestDatePassed(value: string): boolean {
  const time = new Date(value).getTime();

  if (Number.isNaN(time)) {
    return false;
  }

  return time < Date.now();
}

export function getBatchProgressPercent(
  availableKg: number,
  totalKg: number
): number {
  if (!Number.isFinite(availableKg) || !Number.isFinite(totalKg) || totalKg <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, (availableKg / totalKg) * 100));
}

function isBatchRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function batchString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function batchNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function batchStatus(value: unknown): BatchStatus {
  return typeof value === "string" &&
    (BATCH_STATUSES as readonly string[]).includes(value)
    ? (value as BatchStatus)
    : "open";
}

export function normalizeBatch(raw: unknown): Batch {
  if (
    !isBatchRecord(raw) ||
    typeof raw._id !== "string" ||
    typeof raw.title !== "string"
  ) {
    throw new Error("The batch API returned an unexpected response.");
  }

  return {
    _id: raw._id,
    cropId: batchString(raw.cropId),
    cropName: batchString(raw.cropName),
    category: batchString(raw.category),
    title: raw.title,
    description: batchString(raw.description),
    image: batchString(raw.image),
    district: batchString(raw.district),
    harvestDate: batchString(raw.harvestDate),
    totalKg: batchNumber(raw.totalKg),
    availableKg: batchNumber(raw.availableKg),
    pricePerKg: batchNumber(raw.pricePerKg),
    minOrderKg: batchNumber(raw.minOrderKg),
    deliveryCharge: batchNumber(raw.deliveryCharge),
    status: batchStatus(raw.status),
    operatorName: batchString(raw.operatorName),
    operatorEmail: batchString(raw.operatorEmail),
    farmName: batchString(raw.farmName),
    createdAt: batchString(raw.createdAt),
  };
}

export function getBatchOrderAvailability(batch: {
  status: BatchStatus;
  availableKg: number;
  harvestDate: string;
}): { canOrder: boolean; reason: string | null } {
  if (batch.status !== "open") {
    const statusMessages: Record<Exclude<BatchStatus, "open">, string> = {
      dispatched:
        "This harvest has already been dispatched and is no longer open for pre-orders.",
      delivered:
        "This harvest has already been delivered and is no longer open for pre-orders.",
      cancelled:
        "This harvest has been cancelled and is no longer open for pre-orders.",
    };

    return {
      canOrder: false,
      reason:
        statusMessages[batch.status] ??
        "This harvest is not open for pre-orders.",
    };
  }

  if (!Number.isFinite(batch.availableKg) || batch.availableKg <= 0) {
    return {
      canOrder: false,
      reason: "This harvest is sold out.",
    };
  }

  if (isHarvestDatePassed(batch.harvestDate)) {
    return {
      canOrder: false,
      reason: "The harvest date has passed, so pre-orders are closed.",
    };
  }

  return { canOrder: true, reason: null };
}
