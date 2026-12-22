import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import { calculateBuyerOrderStats } from "@/lib/buyer-dashboard";
import { normalizeOrder, type Order } from "@/lib/orders";
import { getMyOrders } from "@/lib/orders-api";
import { normalizePaymentRecord } from "@/lib/payments";
import { getMyPayments } from "@/lib/payments-api";

const originalFetch = globalThis.fetch;

type CapturedRequest = {
  url: string;
  method: string;
  authorization: string | null;
};

type ApiHandler = (request: CapturedRequest) => Response | Promise<Response>;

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
    const request: CapturedRequest = {
      url,
      method: init?.method ?? "GET",
      authorization: headers.get("authorization"),
    };

    capturedRequests.push(request);
    return handler(request);
  }) as typeof fetch;
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    _id: "order-1",
    batchId: "batch-1",
    batchTitle: "Rajshahi Himsagar Mango",
    cropName: "Mango",
    image: "https://example.com/mango.jpg",
    harvestDate: "2030-06-10T00:00:00.000Z",
    operatorEmail: "operator@example.com",
    farmName: "Test Farm",
    buyerName: "Test Buyer",
    buyerEmail: "buyer@example.com",
    buyerPhone: "01700000000",
    deliveryAddress: "Dhaka",
    deliveryDistrict: "Dhaka",
    quantityKg: 5,
    pricePerKg: 120,
    deliveryCharge: 50,
    totalAmount: 650,
    status: "confirmed",
    paymentStatus: "paid",
    tranId: "KH-TEST",
    createdAt: "2026-05-01T10:30:00.000Z",
    ...overrides,
  };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("calculateBuyerOrderStats counts active paid orders and ignores unpaid or refund-pending orders", () => {
  const orders: Order[] = [
    buildOrder({
      _id: "order-confirmed",
      status: "confirmed",
      paymentStatus: "paid",
      quantityKg: 5,
      totalAmount: 650,
    }),
    buildOrder({
      _id: "order-dispatched",
      status: "dispatched",
      paymentStatus: "paid",
      quantityKg: 2,
      totalAmount: 290.5,
    }),
    buildOrder({
      _id: "order-delivered",
      status: "delivered",
      paymentStatus: "paid",
      quantityKg: 3,
      totalAmount: 400,
    }),
    buildOrder({
      _id: "order-cancelled",
      status: "cancelled",
      paymentStatus: "refund_pending",
      quantityKg: 4,
      totalAmount: 500,
    }),
    buildOrder({
      _id: "order-failed",
      status: "failed",
      paymentStatus: "unpaid",
      quantityKg: 1,
      totalAmount: 120,
    }),
    buildOrder({
      _id: "order-pending",
      status: "pending",
      paymentStatus: "unpaid",
      quantityKg: 2,
      totalAmount: 250,
    }),
  ];

  assert.deepEqual(calculateBuyerOrderStats(orders), {
    totalOrders: 6,
    activeOrders: 2,
    totalKgPurchased: 10,
    totalSpent: 1340.5,
    paidOrdersCount: 3,
  });
});

test("getMyOrders authenticates and normalizes the authenticated buyer's orders", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/orders/my");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Orders retrieved successfully.",
      data: [
        {
          ...buildOrder(),
          _id: "order-object-id",
          batchId: "batch-object-id",
          secretInternalField: "ignored",
        },
      ],
    });
  });

  const orders = await getMyOrders();

  assert.equal(orders.length, 1);
  assert.equal(orders[0]._id, "order-object-id");
  assert.equal(orders[0].batchId, "batch-object-id");
  assert.equal(orders[0].batchTitle, "Rajshahi Himsagar Mango");
  assert.equal(orders[0].farmName, "Test Farm");
  assert.equal(orders[0].quantityKg, 5);
  assert.equal(orders[0].totalAmount, 650);
  assert.equal(orders[0].status, "confirmed");
  assert.equal(orders[0].paymentStatus, "paid");
  assert.equal(
    JSON.stringify(orders).includes("secretInternalField"),
    false
  );
  assert.equal(capturedRequests.length, 1);
});

test("getMyPayments authenticates and normalizes buyer payment history safely", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/payments/my");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Payment history retrieved successfully.",
      data: [
        {
          _id: "payment-1",
          orderId: "order-1",
          batchId: "batch-1",
          tranId: "TRAN-123",
          amount: 1250,
          currency: "BDT",
          status: "VALID",
          cardType: "Visa",
          cropName: "Tomato",
          createdAt: "2026-03-03T10:00:00.000Z",
          valId: "internal-validator",
          buyerEmail: "buyer@example.com",
        },
        {
          _id: "payment-2",
          orderId: "order-2",
          batchId: "batch-2",
          tranId: "TRAN-456",
          amount: 900,
          currency: "BDT",
          status: "FAILED",
          cropName: "Rice",
          createdAt: "2026-03-04T10:00:00.000Z",
        },
      ],
    });
  });

  const payments = await getMyPayments();

  assert.equal(payments.length, 2);
  assert.deepEqual(payments[0], {
    _id: "payment-1",
    orderId: "order-1",
    batchId: "batch-1",
    tranId: "TRAN-123",
    amount: 1250,
    currency: "BDT",
    status: "VALID",
    cardType: "Visa",
    cropName: "Tomato",
    createdAt: "2026-03-03T10:00:00.000Z",
  });
  assert.equal(payments[1].status, "FAILED");
  assert.equal(payments[1].cardType, null);
  assert.equal(JSON.stringify(payments).includes("internal-validator"), false);
  assert.equal(JSON.stringify(payments).includes("buyer@example.com"), false);
  assert.equal(capturedRequests.length, 1);
});

test("buyer API helpers propagate authorization and server errors and reject malformed payloads", async () => {
  installApiMock(() =>
    jsonResponse({ success: false, message: "Forbidden." }, 403)
  );

  await assert.rejects(
    getMyOrders(),
    (error: unknown) =>
      error instanceof ApiClientError && error.status === 403
  );

  installApiMock(() =>
    jsonResponse({ success: false, message: "Internal server error." }, 500)
  );

  await assert.rejects(
    getMyPayments(),
    (error: unknown) =>
      error instanceof ApiClientError && error.status === 500
  );

  assert.throws(
    () => normalizeOrder({ batchTitle: "Missing id" }),
    /unexpected response/i
  );
  assert.throws(
    () => normalizePaymentRecord({ _id: "payment-1", status: "PENDING" }),
    /unexpected response/i
  );
});
