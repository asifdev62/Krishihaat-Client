export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refund_pending"] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type OrderStatusHistoryEntry = {
  status: OrderStatus;
  changedAt: string;
  note?: string;
};

export type Order = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  statusHistory?: OrderStatusHistoryEntry[];
  createdAt: string;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending: "border-brand-gold/40 bg-brand-gold/15 text-brand-gold-foreground",
  confirmed: "border-success/30 bg-success/10 text-success",
  dispatched: "border-info/30 bg-info/10 text-info",
  delivered: "border-primary/25 bg-secondary text-primary",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  cancelled: "border-warning/30 bg-warning/10 text-warning",
};

export const PAYMENT_STATUS_BADGE_CLASSES: Record<PaymentStatus, string> = {
  unpaid: "border-warning/30 bg-warning/10 text-warning",
  paid: "border-success/30 bg-success/10 text-success",
  refund_pending: "border-warning/30 bg-warning/10 text-warning",
};

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export function isValidOrderId(value: string): boolean {
  return OBJECT_ID_PATTERN.test(value.trim());
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_STATUSES as readonly string[]).includes(value)
  );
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
 * Normalize an order payload returned by the backend into the shape used by
 * the buyer-facing payment result pages.
 */
export function normalizeOrderStatusHistory(
  raw: unknown
): OrderStatusHistoryEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const entries: OrderStatusHistoryEntry[] = [];

  for (const item of raw) {
    if (!isRecord(item) || !isOrderStatus(item.status)) {
      continue;
    }

    const changedAt = asString(item.changedAt);
    if (!changedAt) {
      continue;
    }

    const entry: OrderStatusHistoryEntry = {
      status: item.status,
      changedAt,
    };

    const note = asString(item.note).trim();
    if (note) {
      entry.note = note;
    }

    entries.push(entry);
  }

  return entries;
}

export function normalizeOrder(raw: unknown): Order {
  if (!isRecord(raw)) {
    throw new Error("The order API returned an unexpected response.");
  }

  const orderId = toIdString(raw._id);

  if (!orderId) {
    throw new Error("The order API returned an unexpected response.");
  }

  return {
    _id: orderId,
    batchId: toIdString(raw.batchId),
    batchTitle: asString(raw.batchTitle),
    cropName: asString(raw.cropName),
    image: asString(raw.image),
    harvestDate: asString(raw.harvestDate),
    operatorEmail: asString(raw.operatorEmail),
    farmName: asString(raw.farmName),
    buyerName: asString(raw.buyerName),
    buyerEmail: asString(raw.buyerEmail),
    buyerPhone: asString(raw.buyerPhone),
    deliveryAddress: asString(raw.deliveryAddress),
    deliveryDistrict: asString(raw.deliveryDistrict),
    quantityKg: asNumber(raw.quantityKg),
    pricePerKg: asNumber(raw.pricePerKg),
    deliveryCharge: asNumber(raw.deliveryCharge),
    totalAmount: asNumber(raw.totalAmount),
    status: isOrderStatus(raw.status) ? raw.status : "pending",
    paymentStatus: isPaymentStatus(raw.paymentStatus)
      ? raw.paymentStatus
      : "unpaid",
    tranId: asString(raw.tranId),
    statusHistory: normalizeOrderStatusHistory(raw.statusHistory),
    createdAt: asString(raw.createdAt),
  };
}
