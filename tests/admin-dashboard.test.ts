import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import {
  INITIAL_ADMIN_CROP_FORM_VALUES,
  filterAdminPaymentsByStatus,
  filterAdminUsersByRole,
  formatAdminDate,
  getAdminBatchSoldKg,
  isAdminCropCategory,
  mapAdminActionError,
  normalizeAdminBatch,
  normalizeAdminCrop,
  normalizeAdminPaymentsListing,
  normalizeAdminStats,
  normalizeAdminUser,
  toAdminCropFormValues,
  toCreateCropPayload,
  toUpdateCropPayload,
  validateAdminCropForm,
  type AdminBatch,
  type AdminCrop,
  type AdminPayment,
  type AdminUser,
} from "@/lib/admin-dashboard";
import { CROP_CATEGORIES } from "@/lib/batches";
import {
  ROLE_DASHBOARD_PATHS,
  isUserRole,
  normalizeUserRole,
} from "@/lib/auth-roles";

function buildCrop(overrides: Partial<AdminCrop> = {}): AdminCrop {
  return {
    _id: "crop-1",
    name: "Himsagar Mango",
    category: "Fruit",
    season: "May to July",
    image: "https://example.com/mango.jpg",
    description: "Sweet mangoes from Rajshahi.",
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function buildUser(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    _id: "user-1",
    name: "Ayesha Rahman",
    email: "buyer@example.com",
    image: "https://example.com/avatar.jpg",
    district: "Rajshahi",
    role: "user",
    isVerified: false,
    createdAt: "2026-02-01T10:00:00.000Z",
    ...overrides,
  };
}

function buildPayment(overrides: Partial<AdminPayment> = {}): AdminPayment {
  return {
    _id: "payment-1",
    tranId: "TRAN-123",
    buyerEmail: "buyer@example.com",
    operatorEmail: "operator@example.com",
    cropName: "Himsagar Mango",
    amount: 1250,
    currency: "BDT",
    status: "VALID",
    cardType: "VISA",
    createdAt: "2026-05-01T10:30:00.000Z",
    ...overrides,
  };
}

function buildBatch(overrides: Partial<AdminBatch> = {}): AdminBatch {
  return {
    _id: "batch-1",
    cropId: "crop-1",
    cropName: "Himsagar Mango",
    category: "Fruit",
    title: "Fresh Mangoes",
    image: "https://example.com/mango.jpg",
    operatorName: "Rahim Uddin",
    operatorEmail: "rahim@example.com",
    harvestDate: "2026-06-01T00:00:00.000Z",
    totalKg: 100,
    availableKg: 60,
    pricePerKg: 120,
    status: "delivered",
    createdAt: "2026-04-01T00:00:00.000Z",
    ...overrides,
  };
}

test("normalizeAdminCrop keeps the full crop contract and rejects malformed payloads", () => {
  const crop = normalizeAdminCrop({
    _id: "crop-1",
    name: "  Himsagar Mango  ",
    category: " Fruit ",
    season: "  May to July  ",
    image: "https://example.com/mango.jpg",
    description: "  Sweet mangoes.  ",
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    slug: "legacy-slug",
    varieties: ["Himsagar"],
    originDistricts: ["Rajshahi"],
    seasons: ["legacy array"],
    updatedAt: "2026-01-02T00:00:00.000Z",
  });

  assert.deepEqual(crop, buildCrop({
    description: "Sweet mangoes.",
    name: "Himsagar Mango",
    category: "Fruit",
    season: "May to July",
  }));
  assert.equal("slug" in crop, false);
  assert.equal("varieties" in crop, false);
  assert.equal("originDistricts" in crop, false);
  assert.equal("seasons" in crop, false);
  assert.equal("updatedAt" in crop, false);

  assert.throws(
    () => normalizeAdminCrop({ name: "Missing id" }),
    /unexpected response/i
  );
  assert.throws(() => normalizeAdminCrop(null), /unexpected response/i);
});

test("crop form validation and payload conversion follow backend constraints", () => {
  const validValues = {
    ...INITIAL_ADMIN_CROP_FORM_VALUES,
    name: "  Himsagar Mango ",
    category: "Fruit",
    season: " May to July ",
    image: "https://example.com/mango.jpg",
    description: "  Sweet mangoes. ",
  };

  assert.deepEqual(validateAdminCropForm(validValues), {});

  assert.deepEqual(toCreateCropPayload(validValues), {
    name: "Himsagar Mango",
    category: "Fruit",
    season: "May to July",
    image: "https://example.com/mango.jpg",
    description: "Sweet mangoes.",
  });
  assert.deepEqual(
    toUpdateCropPayload(validValues),
    toCreateCropPayload(validValues)
  );

  const formValues = toAdminCropFormValues(
    buildCrop({
      season: "May to July",
    })
  );
  assert.equal(formValues.season, "May to July");

  const invalid = validateAdminCropForm({
    ...INITIAL_ADMIN_CROP_FORM_VALUES,
    name: "A",
    category: "Fruits",
    season: "x".repeat(101),
    image: "javascript:alert(1)",
    description: "d".repeat(2001),
  });

  assert.match(invalid.name ?? "", /at least 2/i);
  assert.match(invalid.category ?? "", /one of/i);
  assert.match(invalid.season ?? "", /100/);
  assert.match(invalid.image ?? "", /HTTP or HTTPS/i);
  assert.match(invalid.description ?? "", /2000/);
});

test("crop categories match the six exact contract values and options", () => {
  assert.deepEqual([...CROP_CATEGORIES], [
    "Fruit",
    "Vegetable",
    "Rice & Grain",
    "Fish",
    "Honey & Dairy",
    "Spice",
  ]);

  for (const category of CROP_CATEGORIES) {
    assert.equal(isAdminCropCategory(category), true);
    assert.deepEqual(
      validateAdminCropForm({
        ...INITIAL_ADMIN_CROP_FORM_VALUES,
        name: `${category} Crop`,
        category,
        season: "May to July",
      }),
      {}
    );
  }

  for (const category of ["Fruits", "Vegetables", "Spices", "fruit", "Other"]) {
    assert.equal(isAdminCropCategory(category), false);
    assert.match(
      validateAdminCropForm({
        ...INITIAL_ADMIN_CROP_FORM_VALUES,
        name: "Invalid Category Crop",
        category,
      }).category ?? "",
      /one of/i
    );
  }
});

test("role and payment status filters return matching records without mutating input", () => {
  const users = [
    buildUser({ _id: "u1", role: "user" }),
    buildUser({ _id: "u2", role: "operator" }),
    buildUser({ _id: "u3", role: "operator", isVerified: true }),
    buildUser({ _id: "u4", role: "admin" }),
  ];

  assert.deepEqual(
    filterAdminUsersByRole(users, "operator").map((user) => user._id),
    ["u2", "u3"]
  );
  assert.deepEqual(
    filterAdminUsersByRole(users, "all").map((user) => user._id),
    ["u1", "u2", "u3", "u4"]
  );
  assert.deepEqual(filterAdminUsersByRole(users, "admin"), [users[3]]);

  const payments = [
    buildPayment({ _id: "p1", status: "VALID" }),
    buildPayment({ _id: "p2", status: "FAILED" }),
    buildPayment({ _id: "p3", status: "VALID" }),
    buildPayment({ _id: "p4", status: "CANCELLED" }),
  ];

  assert.deepEqual(
    filterAdminPaymentsByStatus(payments, "VALID").map((payment) => payment._id),
    ["p1", "p3"]
  );
  assert.deepEqual(
    filterAdminPaymentsByStatus(payments, "FAILED").map((payment) => payment._id),
    ["p2"]
  );
  assert.equal(filterAdminPaymentsByStatus(payments, "all").length, 4);
  assert.equal(users.length, 4);
  assert.equal(payments.length, 4);
});

test("admin user and payment normalizers whitelist only required fields", () => {
  const user = normalizeAdminUser({
    _id: "user-2",
    name: "Test Operator",
    email: "operator@example.com",
    image: null,
    role: "operator",
    isVerified: true,
    createdAt: "2026-03-01T00:00:00.000Z",
    phone: "01700000000",
    district: "Dhaka",
    passwordHash: "secret",
  });

  assert.deepEqual(user, {
    _id: "user-2",
    name: "Test Operator",
    email: "operator@example.com",
    image: null,
    district: "Dhaka",
    role: "operator",
    isVerified: true,
    createdAt: "2026-03-01T00:00:00.000Z",
  });
  assert.equal(JSON.stringify(user).includes("01700000000"), false);
  assert.equal(JSON.stringify(user).includes("secret"), false);
  assert.equal("phone" in user, false);
  assert.equal("passwordHash" in user, false);
  assert.equal(
    normalizeAdminUser({ _id: "user-3", role: "user", district: null })
      .district,
    null
  );
  assert.throws(() => normalizeAdminUser({ _id: "x", role: "owner" }));

  const listing = normalizeAdminPaymentsListing({
    payments: [
      {
        _id: "payment-1",
        orderId: "order-secret",
        batchId: "batch-secret",
        tranId: "TRAN-123",
        valId: "validator-secret",
        buyerEmail: "buyer@example.com",
        operatorEmail: "operator@example.com",
        cropName: "Himsagar Mango",
        amount: 1250,
        currency: "BDT",
        status: "VALID",
        cardType: " VISA ",
        createdAt: "2026-05-01T10:30:00.000Z",
        gatewayPayload: "sensitive",
      },
    ],
    totalValidRevenue: 1250,
  });

  assert.deepEqual(listing, {
    payments: [
      {
        _id: "payment-1",
        tranId: "TRAN-123",
        buyerEmail: "buyer@example.com",
        operatorEmail: "operator@example.com",
        cropName: "Himsagar Mango",
        amount: 1250,
        currency: "BDT",
        status: "VALID",
        cardType: "VISA",
        createdAt: "2026-05-01T10:30:00.000Z",
      },
    ],
    totalValidRevenue: 1250,
  });
  assert.equal(JSON.stringify(listing).includes("validator-secret"), false);
  assert.equal(JSON.stringify(listing).includes("order-secret"), false);
  assert.equal(JSON.stringify(listing).includes("gatewayPayload"), false);
  assert.throws(() =>
    normalizeAdminPaymentsListing({ payments: "not-an-array" })
  );
});

test("normalizeAdminStats maps metrics and chart points with graceful fallbacks", () => {
  const stats = normalizeAdminStats({
    totalUsers: 6,
    totalOperators: 3,
    pendingOperatorVerifications: 2,
    totalBatches: 4,
    totalRevenue: 225,
    chart: {
      type: "revenueByCategory",
      currency: "BDT",
      data: [
        { category: " Fruit ", revenue: 150, paymentCount: 2 },
        { category: "", revenue: "invalid", paymentCount: -3 },
        null,
        { category: "Vegetables", revenue: 75, paymentCount: 1 },
      ],
    },
  });

  assert.deepEqual(stats, {
    totalUsers: 6,
    totalOperators: 3,
    pendingOperatorVerifications: 2,
    totalBatches: 4,
    totalRevenue: 225,
    chart: {
      type: "revenueByCategory",
      currency: "BDT",
      data: [
        { category: "Fruit", revenue: 150, paymentCount: 2 },
        { category: "Uncategorized", revenue: 0, paymentCount: 0 },
        { category: "Vegetables", revenue: 75, paymentCount: 1 },
      ],
    },
  });

  const fallback = normalizeAdminStats({});
  assert.deepEqual(fallback, {
    totalUsers: 0,
    totalOperators: 0,
    pendingOperatorVerifications: 0,
    totalBatches: 0,
    totalRevenue: 0,
    chart: {
      type: "revenueByCategory",
      currency: "BDT",
      data: [],
    },
  });

  const malformedChart = normalizeAdminStats({
    totalUsers: -5,
    totalRevenue: "not-a-number",
    chart: {
      data: "not-an-array",
    },
  });
  assert.equal(malformedChart.totalUsers, 0);
  assert.equal(malformedChart.totalRevenue, 0);
  assert.deepEqual(malformedChart.chart.data, []);

  assert.throws(
    () => normalizeAdminStats(null),
    /unexpected response/i
  );
});

test("normalizeAdminBatch keeps admin batch fields and derives sold quantity safely", () => {
  const batch = normalizeAdminBatch({
    _id: "batch-1",
    cropId: "crop-1",
    cropName: "Himsagar Mango",
    category: "Fruit",
    title: "Fresh Mangoes",
    image: "https://example.com/mango.jpg",
    operatorName: "Rahim Uddin",
    operatorEmail: "rahim@example.com",
    harvestDate: "2026-06-01T00:00:00.000Z",
    totalKg: 100,
    availableKg: 60,
    pricePerKg: 120,
    status: "delivered",
    createdAt: "2026-04-01T00:00:00.000Z",
    description: "must not be exposed",
    district: "Rajshahi",
    farmName: "Rahim Farm",
    minOrderKg: 5,
    deliveryCharge: 50,
    secretInternal: "must not be exposed",
  });

  assert.deepEqual(batch, buildBatch());
  assert.equal("description" in batch, false);
  assert.equal("district" in batch, false);
  assert.equal("farmName" in batch, false);
  assert.equal("secretInternal" in batch, false);
  assert.equal(getAdminBatchSoldKg(batch), 40);
  assert.equal(getAdminBatchSoldKg({ totalKg: 10, availableKg: 15 }), 0);

  const partial = normalizeAdminBatch({
    _id: "batch-2",
    status: "open",
    totalKg: "invalid",
    availableKg: -5,
  });
  assert.equal(partial.cropId, "");
  assert.equal(partial.title, "");
  assert.equal(partial.totalKg, 0);
  assert.equal(partial.availableKg, 0);
  assert.equal(partial.pricePerKg, 0);
  assert.equal(partial.harvestDate, "");

  assert.throws(
    () => normalizeAdminBatch({ _id: "batch-3", status: "unknown" }),
    /unexpected response/i
  );
  assert.throws(
    () => normalizeAdminBatch({ status: "open" }),
    /unexpected response/i
  );
  assert.throws(() => normalizeAdminBatch(null), /unexpected response/i);
});

test("mapAdminActionError handles authorization, missing records, conflicts and server errors", () => {
  const unauthorized = mapAdminActionError(
    new ApiClientError("Authentication is required.", { status: 401 }),
    "fallback"
  );
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.requiresSignIn, true);
  assert.match(unauthorized.message, /sign in again/i);

  const forbidden = mapAdminActionError(
    new ApiClientError("Admins cannot modify their own verification status.", {
      status: 403,
    }),
    "fallback"
  );
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.requiresSignIn, false);
  assert.equal(
    forbidden.message,
    "Admins cannot modify their own verification status."
  );

  const notFound = mapAdminActionError(
    new ApiClientError("User not found.", { status: 404 }),
    "fallback"
  );
  assert.equal(notFound.status, 404);
  assert.equal(notFound.message, "User not found.");

  const conflict = mapAdminActionError(
    new ApiClientError(
      "Cannot delete a crop that is in use by existing batches.",
      { status: 409 }
    ),
    "fallback"
  );
  assert.equal(conflict.status, 409);
  assert.equal(
    conflict.message,
    "Cannot delete a crop that is in use by existing batches."
  );

  const validation = mapAdminActionError(
    new ApiClientError("Crop validation failed.", { status: 400 }),
    "fallback"
  );
  assert.equal(validation.message, "Crop validation failed.");

  const server = mapAdminActionError(
    new ApiClientError("stack trace exposed", { status: 500 }),
    "fallback"
  );
  assert.equal(server.status, 500);
  assert.equal(server.message.includes("stack trace"), false);

  const network = mapAdminActionError(
    new ApiClientError("Network request failed", { status: 0 }),
    "fallback"
  );
  assert.equal(network.status, 0);
  assert.match(network.message, /unable to reach the server/i);
});

test("admin authorization helpers restrict dashboard access to the admin role", () => {
  assert.equal(isUserRole("admin"), true);
  assert.equal(normalizeUserRole("admin"), "admin");
  assert.equal(normalizeUserRole("operator"), "operator");
  assert.equal(normalizeUserRole("unknown-role"), "user");
  assert.equal(ROLE_DASHBOARD_PATHS.admin, "/dashboard/admin");
});

test("formatAdminDate formats known dates and falls back safely", () => {
  assert.equal(formatAdminDate("2026-05-01T00:00:00.000Z"), "1 May 2026");
  assert.equal(formatAdminDate(null), "Unavailable");
  assert.equal(formatAdminDate("not-a-date"), "Unavailable");
});
