import { apiClient } from "@/lib/api-client";
import { normalizeBatch, type Batch } from "@/lib/batches";
import type { CreateBatchPayload } from "@/lib/operator-batches";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Create a new harvest batch for the authenticated verified operator.
 * Operator identity and farm details are derived by the backend from the
 * authenticated account, so the payload only contains batch-owned fields.
 */
export async function createBatch(
  payload: CreateBatchPayload
): Promise<Batch> {
  const response = await apiClient.post<ApiEnvelope<unknown>>(
    "/api/batches",
    payload,
    { auth: true }
  );

  if (!isRecord(response) || !isRecord(response.data)) {
    throw new Error("The batch API returned an unexpected response.");
  }

  return normalizeBatch(response.data);
}
