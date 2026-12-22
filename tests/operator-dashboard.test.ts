import assert from "node:assert/strict";
import { test } from "node:test";
import { mapDashboardResourceError } from "@/components/dashboard/use-dashboard-resource";
import { ApiClientError } from "@/lib/api-client";
import type { Batch } from "@/lib/batches";
import {
  canDeleteBatch,
  canEditBatch,
  formatOperatorDate,
  getAllowedBatchStatusTransitions,
  getBatchTransitionActions,
  getOperatorBatchSoldKg,
  mapOperatorBatchActionError,
  normalizeOperatorBatchOrdersResult,
  normalizeOperatorStats,
} from "@/lib/operator-dashboard";
import {
  toBatchFormValues,
  toUpdateBatchPayload,
  validateBatchForm,
} from "@/lib/operator-batches";

function buildBatch(overrides: Partial<Batch> = {}): Batch {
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

test("normalizes operator overview stats and rejects malformed payloads", () => {
  assert.deepEqual(
    normalizeOperatorStats({
      totalBatches: 6,
      openBatches: 2,
      totalKgSold: 145.5,
      totalRevenue: 24800,
    }),
    {
      totalBatches: 6,
      openBatches: 2,
      totalKgSold: 145.5,
      totalRevenue: 24800,
    }
  );

  assert.throws(
    () => normalizeOperatorStats(null),
    /unexpected response/i
  );

  assert.deepEqual(normalizeOperatorStats({}), {
    totalBatches: 0,
    openBatches: 0,
    totalKgSold: 0,
    totalRevenue: 0,
  });
});

test("exposes only status-appropriate batch transitions and edit/delete rules", () => {
  assert.deepEqual(getAllowedBatchStatusTransitions("open"), [
    "dispatched",
    "cancelled",
  ]);
  assert.deepEqual(getAllowedBatchStatusTransitions("dispatched"), [
    "delivered",
  ]);
  assert.deepEqual(getAllowedBatchStatusTransitions("delivered"), []);
  assert.deepEqual(getAllowedBatchStatusTransitions("cancelled"), []);

  assert.equal(canEditBatch("open"), true);
  assert.equal(canEditBatch("dispatched"), false);
  assert.equal(canEditBatch("delivered"), false);
  assert.equal(canEditBatch("cancelled"), false);

  assert.equal(canDeleteBatch("open"), true);
  assert.equal(canDeleteBatch("dispatched"), false);
  assert.equal(canDeleteBatch("delivered"), false);
  assert.equal(canDeleteBatch("cancelled"), false);

  const cancelAction = getBatchTransitionActions("open").find(
    (action) => action.target === "cancelled"
  );

  assert.ok(cancelAction);
  assert.equal(cancelAction.destructive, true);
  assert.match(
    cancelAction.confirmDescription("Himsagar Mango"),
    /refund pending/i
  );
});

test("normalizes batch orders without buyer email or payment gateway identifiers", () => {
  const result = normalizeOperatorBatchOrdersResult({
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
        tranId: "GATEWAY-SECRET-TRAN-ID",
        createdAt: "2026-05-01T10:30:00.000Z",
      },
    ],
    summary: {
      totalOrders: 1,
      totalKgSold: 5,
      remainingKg: 95,
      revenue: 1250,
    },
  });

  assert.deepEqual(result.summary, {
    totalOrders: 1,
    totalKgSold: 5,
    remainingKg: 95,
    revenue: 1250,
  });
  assert.deepEqual(Object.keys(result.orders[0]).sort(), [
    "_id",
    "buyerName",
    "buyerPhone",
    "createdAt",
    "deliveryAddress",
    "deliveryDistrict",
    "paymentStatus",
    "quantityKg",
    "status",
    "totalAmount",
  ]);

  const serialized = JSON.stringify(result);
  assert.equal(serialized.includes("buyer-secret@example.com"), false);
  assert.equal(serialized.includes("GATEWAY-SECRET-TRAN-ID"), false);
});

test("maps operator batch action errors for auth and conflict states", () => {
  const unauthorized = mapOperatorBatchActionError(
    new ApiClientError("Authentication is required.", { status: 401 }),
    "Fallback"
  );
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.requiresSignIn, true);
  assert.match(unauthorized.message, /session has expired/i);

  const forbidden = mapOperatorBatchActionError(
    new ApiClientError("Operator account is not verified.", { status: 403 }),
    "Fallback"
  );
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.requiresSignIn, false);
  assert.equal(forbidden.message, "Operator account is not verified.");

  const notFound = mapOperatorBatchActionError(
    new ApiClientError("Batch not found.", { status: 404 }),
    "Fallback"
  );
  assert.equal(notFound.status, 404);
  assert.equal(notFound.message, "Batch not found.");

  const conflict = mapOperatorBatchActionError(
    new ApiClientError(
      "Cannot delete a batch that has confirmed orders.",
      { status: 409, code: "BATCH_HAS_CONFIRMED_ORDERS" }
    ),
    "Fallback"
  );
  assert.equal(conflict.status, 409);
  assert.equal(
    conflict.message,
    "Cannot delete a batch that has confirmed orders."
  );

  const serverError = mapOperatorBatchActionError(
    new ApiClientError("Internal details", { status: 500 }),
    "Fallback"
  );
  assert.equal(serverError.status, 500);
  assert.match(serverError.message, /couldn't complete this batch action/i);

  const networkError = mapOperatorBatchActionError(
    new ApiClientError("Network down", { status: 0 }),
    "Fallback"
  );
  assert.equal(networkError.status, 0);
  assert.match(networkError.message, /unable to reach the server/i);
});

test("maps dashboard resource authorization and conflict states", () => {
  const unauthorized = mapDashboardResourceError(
    new ApiClientError("Authentication is required.", { status: 401 }),
    "harvest batches"
  );
  assert.equal(unauthorized.title, "Session expired");
  assert.equal(unauthorized.requiresSignIn, true);

  const forbidden = mapDashboardResourceError(
    new ApiClientError("Forbidden", { status: 403 }),
    "harvest batches"
  );
  assert.equal(forbidden.title, "Access denied");
  assert.equal(forbidden.requiresSignIn, false);

  const notFound = mapDashboardResourceError(
    new ApiClientError("Batch not found.", { status: 404 }),
    "batch orders"
  );
  assert.equal(notFound.title, "Not found");
  assert.equal(notFound.message, "Batch not found.");

  const conflict = mapDashboardResourceError(
    new ApiClientError("Batch status changed.", { status: 409 }),
    "batch orders"
  );
  assert.equal(conflict.title, "Request conflict");
  assert.equal(conflict.message, "Batch status changed.");
});

test("prepares edit form values and enforces edit validation rules", () => {
  const batch = buildBatch();
  const values = toBatchFormValues(batch);

  assert.deepEqual(values, {
    cropId: "crop-1",
    title: "Rajshahi Himsagar Mango",
    description: "Freshly harvested mangoes from a farmer group.",
    image: "https://example.com/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2030-06-10",
    totalKg: "100",
    pricePerKg: "120",
    minOrderKg: "5",
    deliveryCharge: "50",
  });

  const updatePayload = toUpdateBatchPayload({
    ...values,
    totalKg: "80",
    cropId: "should-not-be-sent",
  });

  assert.equal("cropId" in updatePayload, false);
  assert.deepEqual(updatePayload, {
    title: "Rajshahi Himsagar Mango",
    description: "Freshly harvested mangoes from a farmer group.",
    image: "https://example.com/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2030-06-10",
    totalKg: 80,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 50,
  });

  const now = new Date("2026-01-01T00:00:00.000Z");
  assert.equal(
    validateBatchForm(values, { now, minimumTotalKg: 30 }).totalKg,
    undefined
  );

  const belowSoldError = validateBatchForm(
    { ...values, totalKg: "20" },
    { now, minimumTotalKg: 30 }
  );
  assert.match(belowSoldError.totalKg ?? "", /cannot be less than/i);

  const pastValues = { ...values, harvestDate: "2020-01-01" };
  assert.match(
    validateBatchForm(pastValues, { now }).harvestDate ?? "",
    /future date/i
  );
  assert.equal(
    validateBatchForm(pastValues, {
      now,
      allowPastHarvestDate: true,
    }).harvestDate,
    undefined
  );
});

test("formats operator dates safely", () => {
  assert.equal(formatOperatorDate("2026-05-01T10:30:00.000Z"), "1 May 2026");
  assert.equal(formatOperatorDate("not-a-date"), "—");
});

test("calculates sold quantity without allowing negative values", () => {
  assert.equal(
    getOperatorBatchSoldKg({ totalKg: 100, availableKg: 70 }),
    30
  );
  assert.equal(
    getOperatorBatchSoldKg({ totalKg: 100, availableKg: 100 }),
    0
  );
  assert.equal(
    getOperatorBatchSoldKg({ totalKg: 100, availableKg: 120 }),
    0
  );
});
