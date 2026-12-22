import { ApiClientError } from "@/lib/api-client";
import { isUserRole, type UserRole } from "@/lib/auth-roles";
import { BATCH_STATUSES, type BatchStatus } from "@/lib/batches";
import {
  isPaymentRecordStatus,
  type PaymentRecordStatus,
} from "@/lib/payments";

export type AdminCrop = {
  _id: string;
  name: string;
  slug: string;
  category: string;
  varieties: string[];
  originDistricts: string[];
  seasons: string[];
  image: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateCropPayload = {
  name: string;
  slug: string;
  category: string;
  image: string;
  varieties?: string[];
  originDistricts?: string[];
  seasons?: string[];
  description?: string;
  isActive?: boolean;
};

export type UpdateCropPayload = Partial<CreateCropPayload>;

export type AdminUser = {
  _id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  district: string | null;
  role: UserRole;
  isVerified: boolean;
  createdAt: string | null;
};

export type AdminPayment = {
  _id: string;
  tranId: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType: string | null;
  createdAt: string;
};

export type AdminPaymentsListing = {
  payments: AdminPayment[];
  totalValidRevenue: number;
};

export type AdminStatsChartPoint = {
  category: string;
  revenue: number;
  paymentCount: number;
};

export type AdminStatsChart = {
  type: string;
  currency: string;
  data: AdminStatsChartPoint[];
};

export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperatorVerifications: number;
  totalBatches: number;
  totalRevenue: number;
  chart: AdminStatsChart;
};

export type AdminBatch = {
  _id: string;
  cropId: string;
  cropName: string;
  category: string;
  title: string;
  image: string;
  operatorName: string;
  operatorEmail: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  status: BatchStatus;
  createdAt: string;
};

export type AdminBatchStatusFilter = "all" | BatchStatus;

export type AdminUserRoleFilter = "all" | UserRole;

export type AdminPaymentStatusFilter = "all" | PaymentRecordStatus;

export type AdminActionError = {
  message: string;
  status: number | null;
  requiresSignIn: boolean;
};

export type AdminCropFormValues = {
  name: string;
  slug: string;
  category: string;
  seasons: string;
  varieties: string;
  originDistricts: string;
  image: string;
  description: string;
};

export const ADMIN_CROP_FORM_FIELDS = [
  "name",
  "slug",
  "category",
  "seasons",
  "image",
  "varieties",
  "originDistricts",
  "description",
] as const;

export type AdminCropFormField = (typeof ADMIN_CROP_FORM_FIELDS)[number];

export type AdminCropFormErrors = Partial<
  Record<AdminCropFormField, string>
>;

export const INITIAL_ADMIN_CROP_FORM_VALUES: AdminCropFormValues = {
  name: "",
  slug: "",
  category: "",
  seasons: "",
  varieties: "",
  originDistricts: "",
  image: "",
  description: "",
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ADMIN_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asFiniteNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asNonNegativeNumber(value: unknown): number {
  return Math.max(0, asFiniteNumber(value));
}

function toNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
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

function toIsoDateString(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }

  return "";
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isAdminBatchStatus(value: unknown): value is BatchStatus {
  return (
    typeof value === "string" &&
    (BATCH_STATUSES as readonly string[]).includes(value)
  );
}

export function formatAdminDate(value: string | null): string {
  if (!value) {
    return "Unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return ADMIN_DATE_FORMATTER.format(date);
}

export function normalizeAdminCrop(raw: unknown): AdminCrop {
  if (!isRecord(raw)) {
    throw new Error("The crops API returned an unexpected response.");
  }

  const cropId = toIdString(raw._id).trim();
  const name = asString(raw.name).trim();

  if (!cropId || !name) {
    throw new Error("The crops API returned an unexpected response.");
  }

  return {
    _id: cropId,
    name,
    slug: asString(raw.slug).trim(),
    category: asString(raw.category).trim(),
    varieties: toStringArray(raw.varieties),
    originDistricts: toStringArray(raw.originDistricts),
    seasons: toStringArray(raw.seasons),
    image: asString(raw.image),
    description: asString(raw.description).trim(),
    isActive: raw.isActive === true,
    createdAt: toIsoDateString(raw.createdAt),
    updatedAt: toIsoDateString(raw.updatedAt),
  };
}

export function normalizeAdminUser(raw: unknown): AdminUser {
  if (!isRecord(raw)) {
    throw new Error("The admin users API returned an unexpected response.");
  }

  const userId = toIdString(raw._id).trim();

  if (!userId || !isUserRole(raw.role)) {
    throw new Error("The admin users API returned an unexpected response.");
  }

  const createdAt = toIsoDateString(raw.createdAt);

  return {
    _id: userId,
    name: toNullableString(raw.name),
    email: toNullableString(raw.email),
    image: toNullableString(raw.image),
    district: toNullableString(raw.district),
    role: raw.role,
    isVerified: raw.isVerified === true,
    createdAt: createdAt || null,
  };
}

export function normalizeAdminPayment(raw: unknown): AdminPayment {
  if (!isRecord(raw)) {
    throw new Error("The admin payments API returned an unexpected response.");
  }

  const paymentId = toIdString(raw._id).trim();

  if (!paymentId || !isPaymentRecordStatus(raw.status)) {
    throw new Error("The admin payments API returned an unexpected response.");
  }

  const rawCardType =
    typeof raw.cardType === "string" ? raw.cardType.trim() : "";

  return {
    _id: paymentId,
    tranId: asString(raw.tranId),
    buyerEmail: asString(raw.buyerEmail),
    operatorEmail: asString(raw.operatorEmail),
    cropName: asString(raw.cropName),
    amount: asFiniteNumber(raw.amount),
    currency: asString(raw.currency, "BDT"),
    status: raw.status,
    cardType: rawCardType || null,
    createdAt: toIsoDateString(raw.createdAt),
  };
}

export function normalizeAdminPaymentsListing(
  raw: unknown
): AdminPaymentsListing {
  if (!isRecord(raw) || !Array.isArray(raw.payments)) {
    throw new Error("The admin payments API returned an unexpected response.");
  }

  return {
    payments: raw.payments.map(normalizeAdminPayment),
    totalValidRevenue: asNonNegativeNumber(raw.totalValidRevenue),
  };
}

export function normalizeAdminStats(raw: unknown): AdminStats {
  if (!isRecord(raw)) {
    throw new Error(
      "The admin statistics API returned an unexpected response."
    );
  }

  const chart = isRecord(raw.chart) ? raw.chart : null;
  const chartType = chart ? asString(chart.type).trim() : "";
  const chartCurrency = chart ? asString(chart.currency).trim() : "";
  const rawChartData =
    chart && Array.isArray(chart.data) ? chart.data : [];

  const chartData = rawChartData.flatMap(
    (item): AdminStatsChartPoint[] => {
      if (!isRecord(item)) {
        return [];
      }

      const category = asString(item.category).trim() || "Uncategorized";

      return [
        {
          category,
          revenue: asNonNegativeNumber(item.revenue),
          paymentCount: asNonNegativeNumber(item.paymentCount),
        },
      ];
    }
  );

  return {
    totalUsers: asNonNegativeNumber(raw.totalUsers),
    totalOperators: asNonNegativeNumber(raw.totalOperators),
    pendingOperatorVerifications: asNonNegativeNumber(
      raw.pendingOperatorVerifications
    ),
    totalBatches: asNonNegativeNumber(raw.totalBatches),
    totalRevenue: asNonNegativeNumber(raw.totalRevenue),
    chart: {
      type: chartType || "revenueByCategory",
      currency: chartCurrency || "BDT",
      data: chartData,
    },
  };
}

export function normalizeAdminBatch(raw: unknown): AdminBatch {
  if (!isRecord(raw)) {
    throw new Error("The admin batches API returned an unexpected response.");
  }

  const batchId = toIdString(raw._id).trim();

  if (!batchId || !isAdminBatchStatus(raw.status)) {
    throw new Error("The admin batches API returned an unexpected response.");
  }

  return {
    _id: batchId,
    cropId: toIdString(raw.cropId),
    cropName: asString(raw.cropName),
    category: asString(raw.category),
    title: asString(raw.title),
    image: asString(raw.image),
    operatorName: asString(raw.operatorName),
    operatorEmail: asString(raw.operatorEmail),
    harvestDate: toIsoDateString(raw.harvestDate),
    totalKg: asNonNegativeNumber(raw.totalKg),
    availableKg: asNonNegativeNumber(raw.availableKg),
    pricePerKg: asNonNegativeNumber(raw.pricePerKg),
    status: raw.status,
    createdAt: toIsoDateString(raw.createdAt),
  };
}

export function getAdminBatchSoldKg(
  batch: Pick<AdminBatch, "totalKg" | "availableKg">
): number {
  return Math.max(0, batch.totalKg - batch.availableKg);
}

export function filterAdminUsersByRole(
  users: readonly AdminUser[],
  role: AdminUserRoleFilter
): AdminUser[] {
  if (role === "all") {
    return [...users];
  }

  return users.filter((user) => user.role === role);
}

export function filterAdminPaymentsByStatus(
  payments: readonly AdminPayment[],
  status: AdminPaymentStatusFilter
): AdminPayment[] {
  if (status === "all") {
    return [...payments];
  }

  return payments.filter((payment) => payment.status === status);
}

export function parseAdminCropList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function toAdminCropFormValues(
  crop: AdminCrop
): AdminCropFormValues {
  return {
    name: crop.name,
    slug: crop.slug,
    category: crop.category,
    seasons: crop.seasons.join(", "),
    varieties: crop.varieties.join(", "),
    originDistricts: crop.originDistricts.join(", "),
    image: crop.image,
    description: crop.description,
  };
}

export function validateAdminCropForm(
  values: AdminCropFormValues
): AdminCropFormErrors {
  const errors: AdminCropFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Crop name is required.";
  } else if (name.length < 2) {
    errors.name = "Crop name must be at least 2 characters.";
  } else if (name.length > 150) {
    errors.name = "Crop name cannot exceed 150 characters.";
  }

  const slug = values.slug.trim();
  if (!slug) {
    errors.slug = "Crop slug is required.";
  } else if (slug.length < 2) {
    errors.slug = "Crop slug must be at least 2 characters.";
  } else if (slug.length > 180) {
    errors.slug = "Crop slug cannot exceed 180 characters.";
  } else if (!SLUG_PATTERN.test(slug)) {
    errors.slug =
      "Slug must contain only lowercase letters, numbers, and single hyphens.";
  }

  const category = values.category.trim();
  if (!category) {
    errors.category = "Crop category is required.";
  } else if (category.length < 2) {
    errors.category = "Crop category must be at least 2 characters.";
  } else if (category.length > 100) {
    errors.category = "Crop category cannot exceed 100 characters.";
  }

  const image = values.image.trim();
  if (!image) {
    errors.image = "Image URL is required.";
  } else if (image.length > 2048) {
    errors.image = "Image URL cannot exceed 2048 characters.";
  } else if (!isHttpOrHttpsUrl(image)) {
    errors.image = "Enter a valid HTTP or HTTPS image URL.";
  }

  const seasons = parseAdminCropList(values.seasons);
  if (seasons.length > 20) {
    errors.seasons = "Add no more than 20 seasons.";
  } else if (seasons.some((season) => season.length > 100)) {
    errors.seasons = "Each season cannot exceed 100 characters.";
  }

  const varieties = parseAdminCropList(values.varieties);
  if (varieties.length > 100) {
    errors.varieties = "Add no more than 100 varieties.";
  } else if (varieties.some((variety) => variety.length > 120)) {
    errors.varieties = "Each variety cannot exceed 120 characters.";
  }

  const originDistricts = parseAdminCropList(values.originDistricts);
  if (originDistricts.length > 100) {
    errors.originDistricts = "Add no more than 100 origin districts.";
  } else if (originDistricts.some((district) => district.length > 80)) {
    errors.originDistricts = "Each origin district cannot exceed 80 characters.";
  }

  const description = values.description.trim();
  if (description.length > 2000) {
    errors.description = "Description cannot exceed 2000 characters.";
  }

  return errors;
}

export function toCreateCropPayload(
  values: AdminCropFormValues
): CreateCropPayload {
  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    category: values.category.trim(),
    image: values.image.trim(),
    seasons: parseAdminCropList(values.seasons),
    varieties: parseAdminCropList(values.varieties),
    originDistricts: parseAdminCropList(values.originDistricts),
    description: values.description.trim(),
  };
}

export function toUpdateCropPayload(
  values: AdminCropFormValues
): UpdateCropPayload {
  return toCreateCropPayload(values);
}

export function mapAdminActionError(
  error: unknown,
  fallbackMessage: string
): AdminActionError {
  if (error instanceof ApiClientError) {
    if (error.status === 401) {
      return {
        message:
          "Your session has expired. Please sign in again to continue using the admin dashboard.",
        status: 401,
        requiresSignIn: true,
      };
    }

    if (error.status === 403) {
      return {
        message:
          error.message ||
          "You do not have permission to perform this admin action.",
        status: 403,
        requiresSignIn: false,
      };
    }

    if (error.status === 404) {
      return {
        message:
          error.message ||
          "The requested record could not be found. It may have been removed.",
        status: 404,
        requiresSignIn: false,
      };
    }

    if (error.status === 409) {
      return {
        message:
          error.message ||
          "This change conflicts with the current record state. Refresh and try again.",
        status: 409,
        requiresSignIn: false,
      };
    }

    if (error.status === 0) {
      return {
        message:
          "Unable to reach the server. Please check your connection and try again.",
        status: 0,
        requiresSignIn: false,
      };
    }

    if (error.status >= 500) {
      return {
        message:
          "We couldn't complete this admin action right now. Please try again in a moment.",
        status: error.status,
        requiresSignIn: false,
      };
    }

    return {
      message: error.message || fallbackMessage,
      status: error.status,
      requiresSignIn: false,
    };
  }

  return {
    message:
      error instanceof Error && error.message
        ? error.message
        : fallbackMessage,
    status: null,
    requiresSignIn: false,
  };
}
