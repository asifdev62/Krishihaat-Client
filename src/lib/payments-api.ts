import { apiClient } from "@/lib/api-client";
import { normalizePaymentRecord, type BuyerPayment } from "@/lib/payments";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export async function getMyPayments(): Promise<BuyerPayment[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/payments/my",
    { auth: true }
  );

  if (!Array.isArray(response?.data)) {
    throw new Error("The payments API returned an unexpected response.");
  }

  return response.data.map((rawPayment) => normalizePaymentRecord(rawPayment));
}
