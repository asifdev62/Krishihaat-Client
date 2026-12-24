import { apiClient } from "@/lib/api-client";
import {
  normalizeAdminCrop,
  type AdminCrop,
  type CreateCropPayload,
  type UpdateCropPayload,
} from "@/lib/admin-dashboard";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type CropOption = {
  _id: string;
  name: string;
  category: string;
  season: string;
  image: string;
  isActive: boolean;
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

function cropPath(cropId: string): string {
  return `/api/crops/${encodeURIComponent(cropId)}`;
}

/**
 * Fetch active crops for the authenticated batch creation form.
 * The crops listing endpoint is public, while batch creation is authenticated.
 */
export async function getActiveCrops(): Promise<CropOption[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>("/api/crops", {
    query: { isActive: true },
  });
  const data = requireEnvelopeData(
    response,
    "The crops API returned an unexpected response."
  );

  if (!Array.isArray(data)) {
    throw new Error("The crops API returned an unexpected response.");
  }

  return data
    .map((rawCrop) => normalizeAdminCrop(rawCrop))
    .filter((crop) => crop.isActive);
}

/**
 * Fetch the complete crop catalogue, including inactive crops, for admin
 * management. GET /api/crops is public and returns every crop when no filter
 * is supplied.
 */
export async function getAllCrops(): Promise<AdminCrop[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>("/api/crops");
  const data = requireEnvelopeData(
    response,
    "The crops API returned an unexpected response."
  );

  if (!Array.isArray(data)) {
    throw new Error("The crops API returned an unexpected response.");
  }

  return data.map((rawCrop) => normalizeAdminCrop(rawCrop));
}

export async function createCrop(
  payload: CreateCropPayload
): Promise<AdminCrop> {
  const response = await apiClient.post<ApiEnvelope<unknown>>(
    "/api/crops",
    payload,
    { auth: true }
  );

  return normalizeAdminCrop(
    requireEnvelopeData(
      response,
      "The crops API returned an unexpected response."
    )
  );
}

export async function updateCrop(
  cropId: string,
  payload: UpdateCropPayload
): Promise<AdminCrop> {
  const response = await apiClient.patch<ApiEnvelope<unknown>>(
    cropPath(cropId),
    payload,
    { auth: true }
  );

  return normalizeAdminCrop(
    requireEnvelopeData(
      response,
      "The crops API returned an unexpected response."
    )
  );
}

export async function deleteCrop(cropId: string): Promise<AdminCrop> {
  const response = await apiClient.delete<ApiEnvelope<unknown>>(
    cropPath(cropId),
    { auth: true }
  );

  return normalizeAdminCrop(
    requireEnvelopeData(
      response,
      "The crops API returned an unexpected response."
    )
  );
}
