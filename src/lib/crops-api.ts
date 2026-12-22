import { apiClient } from "@/lib/api-client";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type CropOption = {
  _id: string;
  name: string;
  category: string;
  image: string;
  isActive: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeCrop(raw: unknown): CropOption {
  if (!isRecord(raw)) {
    throw new Error("The crops API returned an unexpected response.");
  }

  const cropId = asString(raw._id).trim();
  const name = asString(raw.name).trim();

  if (!cropId || !name) {
    throw new Error("The crops API returned an unexpected response.");
  }

  return {
    _id: cropId,
    name,
    category: asString(raw.category).trim(),
    image: asString(raw.image),
    isActive: raw.isActive === true,
  };
}

/**
 * Fetch active crops for the authenticated batch creation form.
 * The crops listing endpoint is public, while batch creation is authenticated.
 */
export async function getActiveCrops(): Promise<CropOption[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>("/api/crops", {
    query: { isActive: true },
  });

  if (!Array.isArray(response?.data)) {
    throw new Error("The crops API returned an unexpected response.");
  }

  return response.data
    .map((rawCrop) => normalizeCrop(rawCrop))
    .filter((crop) => crop.isActive);
}
