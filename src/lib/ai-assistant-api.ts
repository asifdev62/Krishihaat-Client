import { ApiClientError, apiClient } from "@/lib/api-client";
import type { AiAssistantHistoryItem } from "@/lib/ai-assistant";

export type AiAssistantRequestBody = {
  message: string;
  history: AiAssistantHistoryItem[];
};

export type AiAssistantResponseData = {
  reply: string;
  batchCount: number;
};

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeAiAssistantResponse(
  payload: unknown
): AiAssistantResponseData {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new ApiClientError(
      "The Harvest Assistant returned an unexpected response. Please try again.",
      {
        status: 500,
        code: "INVALID_AI_RESPONSE",
        payload,
      }
    );
  }

  const reply =
    typeof payload.data.reply === "string" ? payload.data.reply.trim() : "";

  if (!reply) {
    throw new ApiClientError(
      "The Harvest Assistant returned an empty reply. Please try again.",
      {
        status: 500,
        code: "EMPTY_AI_RESPONSE",
        payload,
      }
    );
  }

  const rawBatchCount = payload.data.batchCount;
  const batchCount =
    typeof rawBatchCount === "number" &&
    Number.isFinite(rawBatchCount) &&
    rawBatchCount >= 0
      ? Math.floor(rawBatchCount)
      : 0;

  return { reply, batchCount };
}

export async function askHarvestAssistant(
  body: AiAssistantRequestBody
): Promise<AiAssistantResponseData> {
  const payload = await apiClient.post<ApiEnvelope<AiAssistantResponseData>>(
    "/api/ai/assistant",
    body,
    { auth: true }
  );

  return normalizeAiAssistantResponse(payload);
}
