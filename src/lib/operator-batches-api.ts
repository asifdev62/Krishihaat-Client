import { apiClient } from "@/lib/api-client";
import { normalizeBatch, type Batch, type BatchStatus } from "@/lib/batches";
import {
  normalizeOperatorBatchOrdersResult,
  normalizeOperatorStats,
  type OperatorBatchOrdersResult,
  type OperatorStats,
} from "@/lib/operator-dashboard";
import type {
  CreateBatchPayload,
  UpdateBatchPayload,
} from "@/lib/operator-batches";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireEnvelopeData(
  response: unknown,
  errorMessage: string
): unknown {
  if (
    !isRecord(response) ||
    !("data" in response) ||
    response.data === undefined ||
    response.data === null
  ) {
    throw new Error(errorMessage);
  }

  return response.data;
}

function batchPath(id: string, suffix = ""): string {
  return `/api/batches/${encodeURIComponent(id)}${suffix}`;
}

/**
 * Fetch the authenticated verified operator's overview statistics.
 * Operator identity is derived by the backend from the Bearer token.
 */
export async function getOperatorStats(): Promise<OperatorStats> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/operator/stats",
    { auth: true }
  );

  return normalizeOperatorStats(
    requireEnvelopeData(
      response,
      "The operator API returned an unexpected response."
    )
  );
}

/**
 * Fetch every batch owned by the authenticated verified operator, including
 * open, dispatched, delivered and cancelled batches.
 */
export async function getOperatorBatches(): Promise<Batch[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/operator/batches",
    { auth: true }
  );
  const data = requireEnvelopeData(
    response,
    "The operator API returned an unexpected response."
  );

  if (!Array.isArray(data)) {
    throw new Error("The operator API returned an unexpected response.");
  }

  return data.map(normalizeBatch);
}

/**
 * Fetch a batch's public metadata. Ownership is enforced by the protected
 * orders endpoint that is requested alongside this resource.
 */
export async function getOperatorBatch(batchId: string): Promise<Batch> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    batchPath(batchId),
    { auth: true }
  );

  return normalizeBatch(
    requireEnvelopeData(
      response,
      "The batch API returned an unexpected response."
    )
  );
}

/**
 * Fetch the safe order list and summary for an operator-owned batch.
 */
export async function getBatchOrders(
  batchId: string
): Promise<OperatorBatchOrdersResult> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    batchPath(batchId, "/orders"),
    { auth: true }
  );

  return normalizeOperatorBatchOrdersResult(
    requireEnvelopeData(
      response,
      "The batch orders API returned an unexpected response."
    )
  );
}

export async function getOperatorBatchDetails(batchId: string): Promise<{
  batch: Batch;
  orders: OperatorBatchOrdersResult;
}> {
  const [batch, orders] = await Promise.all([
    getOperatorBatch(batchId),
    getBatchOrders(batchId),
  ]);

  return { batch, orders };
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

  return normalizeBatch(
    requireEnvelopeData(
      response,
      "The batch API returned an unexpected response."
    )
  );
}

/**
 * Update the mutable fields of an open batch. Operator identity, crop and
 * status fields are intentionally not sent from the client.
 */
export async function updateBatch(
  batchId: string,
  payload: UpdateBatchPayload
): Promise<Batch> {
  const response = await apiClient.patch<ApiEnvelope<unknown>>(
    batchPath(batchId),
    payload,
    { auth: true }
  );

  return normalizeBatch(
    requireEnvelopeData(
      response,
      "The batch API returned an unexpected response."
    )
  );
}

export async function updateBatchStatus(
  batchId: string,
  status: BatchStatus
): Promise<Batch> {
  const response = await apiClient.patch<ApiEnvelope<unknown>>(
    batchPath(batchId, "/status"),
    { status },
    { auth: true }
  );

  return normalizeBatch(
    requireEnvelopeData(
      response,
      "The batch API returned an unexpected response."
    )
  );
}

export async function deleteBatch(batchId: string): Promise<Batch> {
  const response = await apiClient.delete<ApiEnvelope<unknown>>(
    batchPath(batchId),
    { auth: true }
  );

  return normalizeBatch(
    requireEnvelopeData(
      response,
      "The batch API returned an unexpected response."
    )
  );
}
