import { ApiClientError, apiClient } from "@/lib/api-client";
import { normalizeOrder, type Order } from "@/lib/orders";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type CreateOrderPayload = {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
};

export type CreateOrderResult = {
  order: Order;
  gatewayPageUrl: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafeGatewayUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Create a buyer order and return the SSLCommerz gateway redirect URL.
 * Only checkout-owned fields are sent; pricing, buyer identity, transaction ID
 * and payment state are derived by the backend.
 */
export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResult> {
  const response = await apiClient.post<ApiEnvelope<unknown>>(
    "/api/orders",
    payload,
    { auth: true }
  );

  const data = response?.data;

  if (!isRecord(data)) {
    throw new Error("The order API returned an unexpected response.");
  }

  const gatewayPageUrl = data.GatewayPageURL;

  if (
    typeof gatewayPageUrl !== "string" ||
    !isSafeGatewayUrl(gatewayPageUrl)
  ) {
    throw new ApiClientError(
      "We couldn't open the secure payment page. Please try again.",
      { status: 502, code: "INVALID_GATEWAY_URL" }
    );
  }

  return {
    order: normalizeOrder(data.order),
    gatewayPageUrl,
  };
}

export async function getOrderById(orderId: string): Promise<Order> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    `/api/orders/${encodeURIComponent(orderId)}`,
    { auth: true }
  );

  if (!isRecord(response?.data)) {
    throw new Error("The order API returned an unexpected response.");
  }

  return normalizeOrder(response.data);
}

export async function getMyOrders(): Promise<Order[]> {
  const response = await apiClient.get<ApiEnvelope<unknown>>(
    "/api/orders/my",
    { auth: true }
  );

  if (!Array.isArray(response?.data)) {
    throw new Error("The orders API returned an unexpected response.");
  }

  return response.data.map((rawOrder) => normalizeOrder(rawOrder));
}
