import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import { normalizeBatch, type Batch } from "@/lib/batches";
import {
  formatCalendarDay,
  formatMonthLabel,
  getCalendarDateKey,
  getCurrentMonthKey,
  groupCalendarBatchesByDate,
  parseMonthKey,
  shiftMonthKey,
  summarizeCalendarByDistrict,
} from "@/lib/harvest-calendar";
import {
  formatNotificationTime,
  getNotificationHref,
  normalizeNotification,
  normalizeNotificationList,
} from "@/lib/notifications";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications-api";
import {
  buildOrderTimeline,
  isOrderCancellable,
  isOrderPayable,
  isOrderReviewable,
} from "@/lib/order-timeline";
import {
  normalizeOrder,
  normalizeOrderStatusHistory,
  type Order,
} from "@/lib/orders";
import { cancelOrder, payOrder } from "@/lib/orders-api";
import {
  normalizeReview,
  normalizeReviewSummary,
  validateReviewComment,
} from "@/lib/reviews";
import {
  createReview,
  getBatchReviews,
  getMyReviews,
} from "@/lib/reviews-api";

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
    status: "pending",
    paymentStatus: "unpaid",
    tranId: "KH-TEST",
    createdAt: "2026-05-01T10:30:00.000Z",
    ...overrides,
  };
}

function buildOrderPayload(overrides: Record<string, unknown> = {}) {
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
    status: "pending",
    paymentStatus: "unpaid",
    tranId: "KH-TEST",
    createdAt: "2026-05-01T10:30:00.000Z",
    ...overrides,
  };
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

function buildBatch(overrides: Partial<Batch> = {}): Batch {
  return {
    _id: "batch-1",
    cropId: "crop-1",
    cropName: "Mango",
    category: "Fruit",
    title: "Rajshahi Himsagar Mango",
    description: "",
    image: "",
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

test("normalizeOrderStatusHistory keeps valid entries and trims notes", () => {
  const history = normalizeOrderStatusHistory([
    { status: "pending", changedAt: "2026-05-01T10:30:00.000Z" },
    {
      status: "confirmed",
      changedAt: "2026-05-01T10:35:00.000Z",
      note: "  Payment verified  ",
    },
    { status: "unknown", changedAt: "2026-05-01T10:36:00.000Z" },
    { status: "cancelled", changedAt: "" },
    null,
  ]);

  assert.deepEqual(history, [
    { status: "pending", changedAt: "2026-05-01T10:30:00.000Z" },
    {
      status: "confirmed",
      changedAt: "2026-05-01T10:35:00.000Z",
      note: "Payment verified",
    },
  ]);

  const order = normalizeOrder(
    buildOrderPayload({ statusHistory: history })
  );
  assert.deepEqual(order.statusHistory, history);
});

test("order action helpers allow pay, cancel and review only for eligible states", () => {
  assert.equal(isOrderPayable({ status: "pending", paymentStatus: "unpaid" }), true);
  assert.equal(isOrderPayable({ status: "failed", paymentStatus: "unpaid" }), true);
  assert.equal(isOrderPayable({ status: "confirmed", paymentStatus: "unpaid" }), false);
  assert.equal(isOrderPayable({ status: "pending", paymentStatus: "paid" }), false);

  assert.equal(
    isOrderCancellable({ status: "pending", paymentStatus: "unpaid" }),
    true
  );
  assert.equal(
    isOrderCancellable({ status: "failed", paymentStatus: "unpaid" }),
    false
  );
  assert.equal(
    isOrderCancellable({ status: "confirmed", paymentStatus: "paid" }),
    false
  );

  assert.equal(
    isOrderReviewable({ status: "delivered", paymentStatus: "paid" }),
    true
  );
  assert.equal(
    isOrderReviewable({ status: "delivered", paymentStatus: "refund_pending" }),
    false
  );
  assert.equal(
    isOrderReviewable({ status: "dispatched", paymentStatus: "paid" }),
    false
  );
});

test("buildOrderTimeline renders active order progress from history", () => {
  const timeline = buildOrderTimeline(
    buildOrder({
      status: "confirmed",
      paymentStatus: "paid",
      createdAt: "2026-05-01T10:30:00.000Z",
      statusHistory: [
        { status: "pending", changedAt: "2026-05-01T10:30:00.000Z" },
        {
          status: "confirmed",
          changedAt: "2026-05-01T10:35:00.000Z",
          note: "Payment confirmed",
        },
      ],
    })
  );

  assert.equal(timeline.isTerminal, false);
  assert.equal(timeline.currentStatus, "confirmed");
  assert.deepEqual(
    timeline.steps.map((step) => ({
      status: step.status,
      state: step.state,
      timestamp: step.timestamp,
      note: step.note,
    })),
    [
      {
        status: "pending",
        state: "completed",
        timestamp: "2026-05-01T10:30:00.000Z",
        note: undefined,
      },
      {
        status: "confirmed",
        state: "current",
        timestamp: "2026-05-01T10:35:00.000Z",
        note: "Payment confirmed",
      },
      { status: "dispatched", state: "upcoming", timestamp: null, note: undefined },
      { status: "delivered", state: "upcoming", timestamp: null, note: undefined },
    ]
  );
});

test("buildOrderTimeline appends terminal status with legacy fallback timestamp", () => {
  const timeline = buildOrderTimeline(
    buildOrder({
      status: "cancelled",
      paymentStatus: "paid",
      createdAt: "2026-05-01T10:30:00.000Z",
      statusHistory: [],
    })
  );

  assert.equal(timeline.isTerminal, true);
  assert.equal(timeline.steps.length, 5);
  assert.equal(timeline.steps[0].state, "completed");
  assert.equal(timeline.steps[1].state, "completed");
  assert.equal(timeline.steps[1].timestamp, "2026-05-01T10:30:00.000Z");
  assert.equal(timeline.steps[2].state, "upcoming");
  const terminal = timeline.steps[4];
  assert.equal(terminal.status, "cancelled");
  assert.equal(terminal.state, "terminal");
  assert.equal(terminal.timestamp, "2026-05-01T10:30:00.000Z");
});

test("payOrder re-initializes checkout for an encoded order id", async () => {
  installApiMock((request) => {
    assert.equal(request.url, "http://api.test/api/orders/order-1/pay");
    assert.equal(request.method, "POST");
    assert.equal(request.authorization, "Bearer test-jwt");
    return jsonResponse({
      success: true,
      data: {
        GatewayPageURL: "https://sandbox.sslcommerz.com/gwprocess/v4/gw.php",
        order: buildOrderPayload(),
      },
    });
  });

  const result = await payOrder("order-1");
  assert.equal(
    result.gatewayPageUrl,
    "https://sandbox.sslcommerz.com/gwprocess/v4/gw.php"
  );
  assert.equal(result.order._id, "order-1");
  assert.equal(capturedRequests.length, 1);
});

test("payOrder rejects unsafe gateway URLs", async () => {
  installApiMock(() =>
    jsonResponse({
      success: true,
      data: {
        GatewayPageURL: "javascript:alert(1)",
        order: buildOrderPayload(),
      },
    })
  );

  await assert.rejects(
    () => payOrder("order-1"),
    (error: unknown) =>
      error instanceof ApiClientError && error.code === "INVALID_GATEWAY_URL"
  );
});

test("cancelOrder posts to the cancel route and normalizes the order", async () => {
  installApiMock((request) => {
    assert.equal(request.url, "http://api.test/api/orders/order-1/cancel");
    assert.equal(request.method, "POST");
    assert.equal(request.authorization, "Bearer test-jwt");
    return jsonResponse({
      success: true,
      data: buildOrderPayload({
        status: "cancelled",
        statusHistory: [
          { status: "pending", changedAt: "2026-05-01T10:30:00.000Z" },
          {
            status: "cancelled",
            changedAt: "2026-05-01T11:00:00.000Z",
            note: "Cancelled by buyer",
          },
        ],
      }),
    });
  });

  const order = await cancelOrder("order-1");
  assert.equal(order.status, "cancelled");
  assert.equal(order.statusHistory?.length, 2);
  assert.equal(order.statusHistory?.[1].note, "Cancelled by buyer");
});

test("review normalizers clamp values and reject malformed payloads", () => {
  assert.deepEqual(normalizeReviewSummary(null), {
    averageRating: 0,
    totalReviews: 0,
  });
  assert.deepEqual(
    normalizeReviewSummary({ averageRating: 7.2, totalReviews: -3 }),
    { averageRating: 5, totalReviews: 0 }
  );

  const review = normalizeReview({
    _id: "review-1",
    orderId: "order-1",
    batchId: "batch-1",
    buyerName: "",
    rating: 9,
    comment: "Great mangoes",
    createdAt: "2026-05-10T00:00:00.000Z",
  });
  assert.equal(review.buyerName, "Verified buyer");
  assert.equal(review.rating, 5);

  assert.equal(validateReviewComment("   "), null);
  assert.equal(validateReviewComment("a".repeat(1000)), null);
  assert.equal(
    validateReviewComment("a".repeat(1001)),
    "Review comment cannot exceed 1000 characters."
  );
});

test("review API helpers authenticate private routes and send create payloads", async () => {
  installApiMock((request) => {
    if (request.url.endsWith("/api/reviews/batch/batch-1")) {
      return jsonResponse({
        success: true,
        data: {
          reviews: [
            {
              _id: "review-1",
              orderId: "order-1",
              batchId: "batch-1",
              buyerName: "Ayesha",
              rating: 4,
              comment: "Sweet",
              createdAt: "2026-05-10T00:00:00.000Z",
            },
          ],
          summary: { averageRating: 4, totalReviews: 1 },
        },
      });
    }

    if (request.url.endsWith("/api/reviews/my")) {
      return jsonResponse({ success: true, data: { reviews: [] } });
    }

    if (request.url.endsWith("/api/reviews")) {
      return jsonResponse(
        {
          success: true,
          data: {
            review: {
              _id: "review-2",
              orderId: "order-1",
              batchId: "batch-1",
              buyerName: "Test Buyer",
              rating: 5,
              comment: "Excellent",
              createdAt: "2026-05-11T00:00:00.000Z",
            },
          },
        },
        201
      );
    }

    throw new Error(`Unexpected request: ${request.url}`);
  });

  const batchReviews = await getBatchReviews("batch-1");
  assert.equal(batchReviews.summary.totalReviews, 1);
  assert.equal(batchReviews.reviews[0].rating, 4);

  const myReviews = await getMyReviews();
  assert.deepEqual(myReviews.reviews, []);

  const created = await createReview({
    orderId: "order-1",
    rating: 5,
    comment: "Excellent",
  });
  assert.equal(created._id, "review-2");
  assert.equal(created.rating, 5);

  assert.equal(capturedRequests[0].authorization, null);
  assert.equal(capturedRequests[1].authorization, "Bearer test-jwt");
  assert.equal(capturedRequests[2].authorization, "Bearer test-jwt");
  assert.equal(capturedRequests[2].method, "POST");
  assert.deepEqual(capturedRequests[2].body, {
    orderId: "order-1",
    rating: 5,
    comment: "Excellent",
  });
});

test("notification normalizers filter malformed items and fall back unread count", () => {
  const valid = {
    _id: "notification-1",
    type: "order_confirmed",
    title: "Order confirmed",
    message: "Your order is confirmed.",
    orderId: "order-1",
    readAt: null,
    createdAt: "2026-05-01T10:35:00.000Z",
  };

  assert.equal(
    normalizeNotification({ ...valid, type: "not_a_type" }),
    null
  );
  assert.equal(normalizeNotification({ ...valid, title: "  " }), null);

  const normalized = normalizeNotification(valid);
  assert.equal(normalized?._id, "notification-1");
  assert.equal(normalized?.orderId, "order-1");

  const list = normalizeNotificationList({
    notifications: [valid, { ...valid, _id: "bad", message: "" }],
  });
  assert.equal(list.notifications.length, 1);
  assert.equal(list.unreadCount, 1);
});

test("notification href and time helpers are safe for all types", () => {
  assert.equal(
    getNotificationHref({ type: "new_order", batchId: "batch 1" }),
    "/dashboard/operator/my-batches/batch%201"
  );
  assert.equal(
    getNotificationHref({ type: "review_received" }),
    "/dashboard/operator/my-batches"
  );
  assert.equal(
    getNotificationHref({ type: "order_delivered", orderId: "order-1" }),
    "/dashboard/user/orders"
  );
  assert.equal(formatNotificationTime("not-a-date"), "");
  assert.notEqual(
    formatNotificationTime("2026-05-01T10:35:00.000Z"),
    ""
  );
});

test("notification API helpers authenticate and parse mutation responses", async () => {
  installApiMock((request) => {
    if (request.url.endsWith("/api/notifications")) {
      return jsonResponse({
        success: true,
        data: {
          notifications: [
            {
              _id: "n1",
              type: "order_placed",
              title: "Order placed",
              message: "We received your order.",
              readAt: null,
              createdAt: "2026-05-01T10:30:00.000Z",
            },
          ],
          unreadCount: 1,
        },
      });
    }

    if (request.url.endsWith("/api/notifications/n1/read")) {
      return jsonResponse({ success: true, data: {} });
    }

    if (request.url.endsWith("/api/notifications/read-all")) {
      return jsonResponse({ success: true, data: { modifiedCount: 3 } });
    }

    throw new Error(`Unexpected request: ${request.url}`);
  });

  const list = await getNotifications();
  assert.equal(list.unreadCount, 1);
  await markNotificationRead("n1");
  const modified = await markAllNotificationsRead();
  assert.equal(modified, 3);

  assert.deepEqual(
    capturedRequests.map((request) => ({
      path: request.url.replace("http://api.test", ""),
      method: request.method,
      authorization: request.authorization,
    })),
    [
      {
        path: "/api/notifications",
        method: "GET",
        authorization: "Bearer test-jwt",
      },
      {
        path: "/api/notifications/n1/read",
        method: "PATCH",
        authorization: "Bearer test-jwt",
      },
      {
        path: "/api/notifications/read-all",
        method: "POST",
        authorization: "Bearer test-jwt",
      },
    ]
  );
});

test("harvest calendar month helpers parse and shift safely", () => {
  assert.equal(getCurrentMonthKey(new Date("2026-12-26T00:00:00Z")), "2026-12");
  assert.equal(parseMonthKey("2026-12"), "2026-12");
  assert.equal(parseMonthKey("2026-13"), null);
  assert.equal(parseMonthKey("1999-01"), null);
  assert.equal(parseMonthKey(202612), null);
  assert.equal(shiftMonthKey("2026-12", 1), "2027-01");
  assert.equal(shiftMonthKey("2026-01", -1), "2025-12");
  assert.equal(formatMonthLabel("2026-01"), "January 2026");
  assert.equal(formatCalendarDay("not-a-date"), "Date to be announced");
  assert.equal(
    getCalendarDateKey("2030-06-10T00:00:00.000Z"),
    "2030-06-10"
  );
});

test("harvest calendar grouping sorts batches by date and summarizes districts", () => {
  const batches = [
    buildBatch({
      _id: "b-late",
      harvestDate: "2030-06-12T00:00:00.000Z",
      district: "Rajshahi",
      availableKg: 40,
      cropName: "Mango",
    }),
    buildBatch({
      _id: "b-early",
      harvestDate: "2030-06-10T00:00:00.000Z",
      district: "Rajshahi",
      availableKg: 50,
      cropName: "Mango",
    }),
    buildBatch({
      _id: "b-same-day",
      harvestDate: "2030-06-10T08:00:00.000Z",
      district: "Bogura",
      availableKg: 30,
      cropName: "Litchi",
    }),
  ];

  const groups = groupCalendarBatchesByDate(batches);
  assert.deepEqual(
    groups.map((group) => ({
      dateKey: group.dateKey,
      ids: group.batches.map((batch) => batch._id),
    })),
    [
      { dateKey: "2030-06-10", ids: ["b-early", "b-same-day"] },
      { dateKey: "2030-06-12", ids: ["b-late"] },
    ]
  );

  const summary = summarizeCalendarByDistrict(batches);
  assert.equal(summary.length, 2);
  assert.deepEqual(summary[0], {
    district: "Rajshahi",
    batchCount: 2,
    totalAvailableKg: 90,
    cropNames: ["Mango"],
  });
  assert.deepEqual(summary[1], {
    district: "Bogura",
    batchCount: 1,
    totalAvailableKg: 30,
    cropNames: ["Litchi"],
  });
});

test("normalizeBatch exposes optional rating fields safely", () => {
  const withRatings = normalizeBatch(
    buildBatchPayload({ averageRating: 4.56, totalReviews: 12 })
  );
  assert.equal(withRatings.averageRating, 4.56);
  assert.equal(withRatings.totalReviews, 12);

  const withoutRatings = normalizeBatch(buildBatchPayload());
  assert.equal(withoutRatings.averageRating, 0);
  assert.equal(withoutRatings.totalReviews, 0);
});
