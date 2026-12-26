import { apiClient } from "@/lib/api-client";
import {
  normalizeNotificationList,
  type NotificationListData,
} from "@/lib/notifications";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export async function getNotifications(): Promise<NotificationListData> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/notifications",
    { auth: true }
  );

  return normalizeNotificationList(response?.data);
}

export async function markNotificationRead(
  notificationId: string
): Promise<void> {
  await apiClient.patch<ApiEnvelope<unknown>>(
    `/api/notifications/${encodeURIComponent(notificationId)}/read`,
    undefined,
    { auth: true }
  );
}

export async function markAllNotificationsRead(): Promise<number> {
  const response = await apiClient.post<ApiEnvelope<unknown>>(
    "/api/notifications/read-all",
    undefined,
    { auth: true }
  );

  const data = response?.data;
  if (
    typeof data === "object" &&
    data !== null &&
    "modifiedCount" in data &&
    typeof (data as { modifiedCount?: unknown }).modifiedCount === "number"
  ) {
    return (data as { modifiedCount: number }).modifiedCount;
  }

  return 0;
}
