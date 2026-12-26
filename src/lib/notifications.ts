export const NOTIFICATION_TYPES = [
  "order_placed",
  "order_confirmed",
  "order_dispatched",
  "order_delivered",
  "order_cancelled",
  "order_failed",
  "payment_succeeded",
  "payment_failed",
  "payment_cancelled",
  "refund_pending",
  "new_order",
  "review_received",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type AppNotification = {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  orderId?: string;
  batchId?: string;
  readAt: string | null;
  createdAt: string;
};

export type NotificationListData = {
  notifications: AppNotification[];
  unreadCount: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toIdString(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (
    isRecord(value) &&
    typeof value.toString === "function" &&
    value.toString !== Object.prototype.toString
  ) {
    return value.toString();
  }

  return "";
}

function isNotificationType(value: unknown): value is NotificationType {
  return (
    typeof value === "string" &&
    (NOTIFICATION_TYPES as readonly string[]).includes(value)
  );
}

export function normalizeNotification(raw: unknown): AppNotification | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = toIdString(raw._id);
  const title = asString(raw.title).trim();
  const message = asString(raw.message).trim();

  if (!id || !title || !message || !isNotificationType(raw.type)) {
    return null;
  }

  const notification: AppNotification = {
    _id: id,
    type: raw.type,
    title,
    message,
    readAt: typeof raw.readAt === "string" ? raw.readAt : null,
    createdAt: asString(raw.createdAt),
  };

  const orderId = toIdString(raw.orderId);
  if (orderId) {
    notification.orderId = orderId;
  }

  const batchId = toIdString(raw.batchId);
  if (batchId) {
    notification.batchId = batchId;
  }

  return notification;
}

export function normalizeNotificationList(raw: unknown): NotificationListData {
  if (!isRecord(raw)) {
    return { notifications: [], unreadCount: 0 };
  }

  const notifications = Array.isArray(raw.notifications)
    ? raw.notifications
        .map(normalizeNotification)
        .filter((item): item is AppNotification => item !== null)
    : [];

  const unreadCount =
    typeof raw.unreadCount === "number" &&
    Number.isFinite(raw.unreadCount) &&
    raw.unreadCount >= 0
      ? Math.floor(raw.unreadCount)
      : notifications.filter((item) => item.readAt === null).length;

  return { notifications, unreadCount };
}

export function getNotificationHref(
  notification: Pick<AppNotification, "type" | "orderId" | "batchId">
): string {
  if (
    notification.type === "new_order" ||
    notification.type === "review_received"
  ) {
    return notification.batchId
      ? `/dashboard/operator/my-batches/${encodeURIComponent(notification.batchId)}`
      : "/dashboard/operator/my-batches";
  }

  return "/dashboard/user/orders";
}

export function formatNotificationTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
