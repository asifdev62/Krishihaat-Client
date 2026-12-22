import { apiClient } from "@/lib/api-client";
import {
  normalizeAdminPaymentsListing,
  normalizeAdminUser,
  type AdminPaymentsListing,
  type AdminUser,
} from "@/lib/admin-dashboard";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function requireEnvelopeData(
  response: unknown,
  errorMessage: string
): unknown {
  if (
    typeof response !== "object" ||
    response === null ||
    !("data" in response) ||
    response.data === undefined ||
    response.data === null
  ) {
    throw new Error(errorMessage);
  }

  return response.data;
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/admin/users",
    { auth: true }
  );
  const data = requireEnvelopeData(
    response,
    "The admin users API returned an unexpected response."
  );

  if (!Array.isArray(data)) {
    throw new Error("The admin users API returned an unexpected response.");
  }

  return data.map((rawUser) => normalizeAdminUser(rawUser));
}

export async function verifyOperator(
  userId: string,
  isVerified: boolean
): Promise<AdminUser> {
  const response = await apiClient.patch<ApiEnvelope<unknown>>(
    `/api/admin/users/${encodeURIComponent(userId)}/verify`,
    { isVerified },
    { auth: true }
  );

  return normalizeAdminUser(
    requireEnvelopeData(
      response,
      "The admin users API returned an unexpected response."
    )
  );
}

export async function getAdminPayments(): Promise<AdminPaymentsListing> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/admin/payments",
    { auth: true }
  );

  return normalizeAdminPaymentsListing(
    requireEnvelopeData(
      response,
      "The admin payments API returned an unexpected response."
    )
  );
}
