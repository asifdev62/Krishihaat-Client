export const PAYMENT_RECORD_STATUSES = [
  "VALID",
  "FAILED",
  "CANCELLED",
] as const;

export type PaymentRecordStatus = (typeof PAYMENT_RECORD_STATUSES)[number];

export type BuyerPayment = {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType: string | null;
  cropName: string;
  createdAt: string;
};

export const PAYMENT_RECORD_STATUS_BADGE_CLASSES: Record<
  PaymentRecordStatus,
  string
> = {
  VALID: "border-success/30 bg-success/10 text-success",
  FAILED: "border-destructive/30 bg-destructive/10 text-destructive",
  CANCELLED: "border-warning/30 bg-warning/10 text-warning",
};

const paymentDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function isPaymentRecordStatus(
  value: unknown
): value is PaymentRecordStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_RECORD_STATUSES as readonly string[]).includes(value)
  );
}

export function formatPaymentDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return paymentDateFormatter.format(date);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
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

/**
 * Normalize a buyer payment summary returned by GET /api/payments/my.
 * Field names mirror the backend BuyerPaymentSummary contract.
 */
export function normalizePaymentRecord(raw: unknown): BuyerPayment {
  if (!isRecord(raw)) {
    throw new Error("The payments API returned an unexpected response.");
  }

  const paymentId = toIdString(raw._id);

  if (!paymentId || !isPaymentRecordStatus(raw.status)) {
    throw new Error("The payments API returned an unexpected response.");
  }

  const cardType =
    typeof raw.cardType === "string" && raw.cardType.trim().length > 0
      ? raw.cardType.trim()
      : null;

  return {
    _id: paymentId,
    orderId: toIdString(raw.orderId),
    batchId: toIdString(raw.batchId),
    tranId: asString(raw.tranId),
    amount: asNumber(raw.amount),
    currency: asString(raw.currency, "BDT"),
    status: raw.status,
    cardType,
    cropName: asString(raw.cropName),
    createdAt: asString(raw.createdAt),
  };
}
