import { ApiClientError } from "@/lib/api-client";
import type { Batch, BatchStatus } from "@/lib/batches";
import {
  isOrderStatus,
  isPaymentStatus,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orders";

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

export type OperatorBatchOrder = {
  _id: string;
  buyerName: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
};

export type OperatorBatchOrdersSummary = {
  totalOrders: number;
  totalKgSold: number;
  remainingKg: number;
  revenue: number;
};

export type OperatorBatchOrdersResult = {
  orders: OperatorBatchOrder[];
  summary: OperatorBatchOrdersSummary;
};

export type OperatorActionError = {
  message: string;
  status: number | null;
  requiresSignIn: boolean;
};

export type BatchTransitionAction = {
  target: BatchStatus;
  buttonLabel: string;
  confirmTitle: string;
  confirmDescription: (batchTitle: string) => string;
  confirmLabel: string;
  successMessage: (batchTitle: string) => string;
  destructive: boolean;
};

export const BATCH_STATUS_LABELS: Record<BatchStatus, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const BATCH_STATUS_BADGE_CLASSES: Record<BatchStatus, string> = {
  open: "border-success/30 bg-success/10 text-success",
  dispatched: "border-info/30 bg-info/10 text-info",
  delivered: "border-primary/25 bg-secondary text-primary",
  cancelled: "border-warning/30 bg-warning/10 text-warning",
};

const BATCH_TRANSITION_ACTIONS: Record<BatchStatus, BatchTransitionAction[]> = {
  open: [
    {
      target: "dispatched",
      buttonLabel: "Mark Dispatched",
      confirmTitle: "Mark batch as dispatched?",
      confirmDescription: (batchTitle) =>
        `Confirmed orders for "${batchTitle}" will move to dispatched. This status change cannot be reversed.`,
      confirmLabel: "Mark Dispatched",
      successMessage: (batchTitle) =>
        `"${batchTitle}" is now marked as dispatched.`,
      destructive: false,
    },
    {
      target: "cancelled",
      buttonLabel: "Cancel Batch",
      confirmTitle: "Cancel this batch?",
      confirmDescription: (batchTitle) =>
        `The batch "${batchTitle}" will be cancelled. Confirmed paid orders will become cancelled and their payment status will be marked Refund Pending. This action cannot be undone.`,
      confirmLabel: "Cancel Batch",
      successMessage: (batchTitle) =>
        `"${batchTitle}" was cancelled and confirmed orders are marked refund pending.`,
      destructive: true,
    },
  ],
  dispatched: [
    {
      target: "delivered",
      buttonLabel: "Mark Delivered",
      confirmTitle: "Mark batch as delivered?",
      confirmDescription: (batchTitle) =>
        `Dispatched orders for "${batchTitle}" will be marked as delivered. This action cannot be undone.`,
      confirmLabel: "Mark Delivered",
      successMessage: (batchTitle) =>
        `"${batchTitle}" is now marked as delivered.`,
      destructive: false,
    },
  ],
  delivered: [],
  cancelled: [],
};

const OPERATOR_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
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

export function getAllowedBatchStatusTransitions(
  status: BatchStatus
): BatchStatus[] {
  return BATCH_TRANSITION_ACTIONS[status].map((action) => action.target);
}

export function getBatchTransitionActions(
  status: BatchStatus
): readonly BatchTransitionAction[] {
  return BATCH_TRANSITION_ACTIONS[status];
}

export function canEditBatch(status: BatchStatus): boolean {
  return status === "open";
}

export function canDeleteBatch(status: BatchStatus): boolean {
  return status === "open";
}

export function getOperatorBatchSoldKg(
  batch: Pick<Batch, "totalKg" | "availableKg">
): number {
  return Math.max(0, batch.totalKg - batch.availableKg);
}

export function formatOperatorDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return OPERATOR_DATE_FORMATTER.format(date);
}

export function normalizeOperatorStats(raw: unknown): OperatorStats {
  if (!isRecord(raw)) {
    throw new Error("The operator API returned an unexpected response.");
  }

  return {
    totalBatches: asNonNegativeNumber(raw.totalBatches),
    openBatches: asNonNegativeNumber(raw.openBatches),
    totalKgSold: asNonNegativeNumber(raw.totalKgSold),
    totalRevenue: asNonNegativeNumber(raw.totalRevenue),
  };
}

/**
 * Normalize a batch order record while intentionally selecting only the safe
 * buyer and order fields returned by GET /api/batches/:id/orders. Buyer email,
 * payment gateway identifiers and other internal fields are never included.
 */
export function normalizeOperatorBatchOrder(raw: unknown): OperatorBatchOrder {
  if (!isRecord(raw)) {
    throw new Error("The batch orders API returned an unexpected response.");
  }

  const orderId = toIdString(raw._id);

  if (!orderId) {
    throw new Error("The batch orders API returned an unexpected response.");
  }

  return {
    _id: orderId,
    buyerName: asString(raw.buyerName),
    buyerPhone: asString(raw.buyerPhone),
    deliveryDistrict: asString(raw.deliveryDistrict),
    deliveryAddress: asString(raw.deliveryAddress),
    quantityKg: asFiniteNumber(raw.quantityKg),
    totalAmount: asFiniteNumber(raw.totalAmount),
    status: isOrderStatus(raw.status) ? raw.status : "pending",
    paymentStatus: isPaymentStatus(raw.paymentStatus)
      ? raw.paymentStatus
      : "unpaid",
    createdAt: toIsoDateString(raw.createdAt),
  };
}

export function normalizeOperatorBatchOrdersResult(
  raw: unknown
): OperatorBatchOrdersResult {
  if (
    !isRecord(raw) ||
    !Array.isArray(raw.orders) ||
    !isRecord(raw.summary)
  ) {
    throw new Error("The batch orders API returned an unexpected response.");
  }

  return {
    orders: raw.orders.map(normalizeOperatorBatchOrder),
    summary: {
      totalOrders: asNonNegativeNumber(raw.summary.totalOrders),
      totalKgSold: asNonNegativeNumber(raw.summary.totalKgSold),
      remainingKg: asNonNegativeNumber(raw.summary.remainingKg),
      revenue: asNonNegativeNumber(raw.summary.revenue),
    },
  };
}

export function mapOperatorBatchActionError(
  error: unknown,
  fallbackMessage: string
): OperatorActionError {
  if (error instanceof ApiClientError) {
    if (error.status === 401) {
      return {
        message:
          "Your session has expired. Please sign in again to manage your batches.",
        status: 401,
        requiresSignIn: true,
      };
    }

    if (error.status === 403) {
      return {
        message:
          error.message ||
          "You do not have permission to perform this batch action. Only verified operators can manage batches.",
        status: 403,
        requiresSignIn: false,
      };
    }

    if (error.status === 404) {
      return {
        message:
          error.message ||
          "This batch could not be found. It may have already been deleted.",
        status: 404,
        requiresSignIn: false,
      };
    }

    if (error.status === 409) {
      return {
        message:
          error.message ||
          "This batch was changed elsewhere. Refresh the page and try again.",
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
          "We couldn't complete this batch action right now. Please try again in a moment.",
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
