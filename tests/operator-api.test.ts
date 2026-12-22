import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import { mapOperatorBatchActionError } from "@/lib/operator-dashboard";
import {
  createBatch,
  deleteBatch,
  getBatchOrders,
  getOperatorBatchDetails,
  getOperatorBatches,
  getOperatorStats,
  updateBatch,
  updateBatchStatus,
} from "@/lib/operator-batches-api";

const originalFetch = globalThis.fetch;

type CapturedRequest = {
  url: string;
  method: string;
  authorization: string | null;
  contentType: string | null;
  body: unknown;
};

type ApiHandler = (
  request: CapturedRequest
) => Response | Promise<Response>;

let capturedRequests: CapturedRequest[] = [];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function installApiMock(handler: ApiHandler) {
  capturedRequests = [];

  globalThis.fetch = (async (
    input: string | URL | Request,
    init?: RequestInit
  ) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    if (url === "http://site.test/api/auth/token") {
      return jsonResponse({ token: "test-jwt" });
    }

    const headers = new Headers(init?.headers);
    const body =
      typeof init?.body === "string" && init.body.length > 0
        ? (JSON.parse(init.body) as unknown)
        : init?.body;

    const request: CapturedRequest = {
      url,
      method: init?.method ?? "GET",
      authorization: headers.get("authorization"),
      contentType: headers.get("content-type"),
      body,
    };

    capturedRequests.push(request);
    return handler(request);
  }) as typeof fetch;
}

function buildBatchPayload(overrides: Record<string, unknown> = {}) {
  return {
    _id: "batch-123",
    cropId: "crop-1",
    cropName: "Mango",
    category: "Fruit",
    title: "Rajshahi Himsagar Mango",
    description: "Freshly harvested mangoes from a farmer group.",
    image: "https://example.com/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2030-06-10T00:00:00.000Z",
    totalKg: 100,
    availableKg: 70,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 50,
    status: "open",
    operatorName: "Test Operator",
    operatorEmail: "operator@example.com",
    farmName: "Test Farm",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("getOperatorStats authenticates with the Bearer token and normalizes stats", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/operator/stats");
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.equal(request.body, undefined);

    return jsonResponse({
      success: true,
      message: "Operator statistics retrieved successfully.",
      data: {
        totalBatches: 4,
        openBatches: 2,
        totalKgSold: 45.5,
        totalRevenue: 8125,
      },
    });
  });

  const stats = await getOperatorStats();

  assert.deepEqual(stats, {
    totalBatches: 4,
    openBatches: 2,
    totalKgSold: 45.5,
    totalRevenue: 8125,
  });
  assert.equal(capturedRequests.length, 1);
});

test("getOperatorBatches returns every operator batch status", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/operator/batches");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Batches retrieved successfully.",
      data: [
        buildBatchPayload(),
        buildBatchPayload({
          _id: "batch-456",
          status: "cancelled",
          availableKg: 100,
        }),
      ],
    });
  });

  const batches = await getOperatorBatches();

  assert.equal(batches.length, 2);
  assert.equal(batches[0]._id, "batch-123");
  assert.equal(batches[0].status, "open");
  assert.equal(batches[1]._id, "batch-456");
  assert.equal(batches[1].status, "cancelled");
});

test("getBatchOrders calls the protected orders endpoint and strips private fields", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(
      request.url,
      "http://api.test/api/batches/batch-123/orders"
    );
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Batch orders retrieved successfully.",
      data: {
        orders: [
          {
            _id: "order-1",
            buyerName: "Ayesha Rahman",
            buyerEmail: "buyer-secret@example.com",
            buyerPhone: "01700000000",
            deliveryDistrict: "Dhaka",
            deliveryAddress: "House 12, Road 4, Dhanmondi",
            quantityKg: 5,
            totalAmount: 1250,
            status: "confirmed",
            paymentStatus: "paid",
            tranId: "GATEWAY-SECRET",
            createdAt: "2026-05-01T10:30:00.000Z",
          },
        ],
        summary: {
          totalOrders: 1,
          totalKgSold: 5,
          remainingKg: 95,
          revenue: 1250,
        },
      },
    });
  });

  const result = await getBatchOrders("batch-123");

  assert.equal(result.orders.length, 1);
  assert.equal(result.orders[0].buyerName, "Ayesha Rahman");
  assert.equal(result.summary.remainingKg, 95);
  assert.equal(
    JSON.stringify(result).includes("buyer-secret@example.com"),
    false
  );
  assert.equal(JSON.stringify(result).includes("GATEWAY-SECRET"), false);
});

test("getOperatorBatchDetails loads public batch metadata alongside protected orders", async () => {
  installApiMock((request) => {
    assert.equal(request.authorization, "Bearer test-jwt");

    if (request.url.endsWith("/orders")) {
      return jsonResponse({
        success: true,
        message: "Batch orders retrieved successfully.",
        data: {
          orders: [],
          summary: {
            totalOrders: 0,
            totalKgSold: 0,
            remainingKg: 100,
            revenue: 0,
          },
        },
      });
    }

    return jsonResponse({
      success: true,
      message: "Batch retrieved successfully.",
      data: buildBatchPayload(),
    });
  });

  const result = await getOperatorBatchDetails("batch-123");

  assert.equal(result.batch._id, "batch-123");
  assert.equal(result.orders.orders.length, 0);
  assert.deepEqual(
    capturedRequests.map((request) => request.url).sort(),
    [
      "http://api.test/api/batches/batch-123",
      "http://api.test/api/batches/batch-123/orders",
    ]
  );
});

test("createBatch and updateBatch send only mutable batch fields", async () => {
  installApiMock((request) => {
    if (request.method === "POST") {
      assert.equal(request.url, "http://api.test/api/batches");
      assert.deepEqual(request.body, {
        cropId: "crop-1",
        title: "New Mango Batch",
        description: "Fresh mangoes.",
        image: "https://example.com/mango.jpg",
        district: "Rajshahi",
        harvestDate: "2030-06-10",
        totalKg: 100,
        pricePerKg: 120,
        minOrderKg: 5,
        deliveryCharge: 50,
      });
    } else {
      assert.equal(request.method, "PATCH");
      assert.equal(request.url, "http://api.test/api/batches/batch-123");
      assert.deepEqual(request.body, {
        title: "Updated Mango Batch",
        description: "Updated description.",
        image: "https://example.com/mango.jpg",
        district: "Rajshahi",
        harvestDate: "2030-06-12",
        totalKg: 90,
        pricePerKg: 130,
        minOrderKg: 5,
        deliveryCharge: 60,
      });
    }

    assert.equal(request.authorization, "Bearer test-jwt");
    assert.match(request.contentType ?? "", /application\/json/i);

    return jsonResponse({
      success: true,
      message: "Batch saved successfully.",
      data: buildBatchPayload({ title: "Updated Mango Batch" }),
    });
  });

  const created = await createBatch({
    cropId: "crop-1",
    title: "New Mango Batch",
    description: "Fresh mangoes.",
    image: "https://example.com/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2030-06-10",
    totalKg: 100,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 50,
  });
  assert.equal(created._id, "batch-123");

  const updated = await updateBatch("batch-123", {
    title: "Updated Mango Batch",
    description: "Updated description.",
    image: "https://example.com/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2030-06-12",
    totalKg: 90,
    pricePerKg: 130,
    minOrderKg: 5,
    deliveryCharge: 60,
  });
  assert.equal(updated.title, "Updated Mango Batch");
  assert.equal(capturedRequests.length, 2);
});

test("updateBatchStatus patches the lifecycle status endpoint", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "PATCH");
    assert.equal(
      request.url,
      "http://api.test/api/batches/batch-123/status"
    );
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.deepEqual(request.body, { status: "dispatched" });

    return jsonResponse({
      success: true,
      message: "Batch status updated successfully.",
      data: buildBatchPayload({ status: "dispatched" }),
    });
  });

  const updated = await updateBatchStatus("batch-123", "dispatched");

  assert.equal(updated.status, "dispatched");
});

test("deleteBatch handles success and surfaces 409 conflicts clearly", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "DELETE");
    assert.equal(request.url, "http://api.test/api/batches/batch-123");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Batch deleted successfully.",
      data: buildBatchPayload(),
    });
  });

  const deleted = await deleteBatch("batch-123");
  assert.equal(deleted._id, "batch-123");

  installApiMock((request) => {
    assert.equal(request.method, "DELETE");
    assert.equal(request.url, "http://api.test/api/batches/batch-123");

    return jsonResponse(
      {
        success: false,
        message: "Cannot delete a batch that has confirmed orders.",
        code: "BATCH_HAS_CONFIRMED_ORDERS",
      },
      409
    );
  });

  await assert.rejects(
    () => deleteBatch("batch-123"),
    (error: unknown) => {
      assert.ok(error instanceof ApiClientError);
      assert.equal(error.status, 409);
      assert.equal(error.code, "BATCH_HAS_CONFIRMED_ORDERS");
      assert.equal(
        error.message,
        "Cannot delete a batch that has confirmed orders."
      );

      const mapped = mapOperatorBatchActionError(error, "Fallback");
      assert.equal(mapped.status, 409);
      assert.equal(
        mapped.message,
        "Cannot delete a batch that has confirmed orders."
      );
      return true;
    }
  );
});
