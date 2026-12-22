import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import {
  getAdminBatches,
  getAdminPayments,
  getAdminStats,
  getAdminUsers,
  verifyOperator,
} from "@/lib/admin-api";
import { mapAdminActionError } from "@/lib/admin-dashboard";
import {
  createCrop,
  deleteCrop,
  getAllCrops,
  updateCrop,
} from "@/lib/crops-api";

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

function buildCropPayload(overrides: Record<string, unknown> = {}) {
  return {
    _id: "crop-1",
    name: "Himsagar Mango",
    slug: "himsagar-mango",
    category: "Fruit",
    varieties: ["Himsagar"],
    originDistricts: ["Rajshahi", "Chapainawabganj"],
    seasons: ["May to July"],
    image: "https://example.com/mango.jpg",
    description: "Sweet mangoes from Rajshahi.",
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
    ...overrides,
  };
}

function buildUserPayload(overrides: Record<string, unknown> = {}) {
  return {
    _id: "user-1",
    name: "Test Operator",
    email: "operator@example.com",
    image: "https://example.com/operator.jpg",
    district: "Rajshahi",
    role: "operator",
    isVerified: false,
    createdAt: "2026-02-01T10:00:00.000Z",
    ...overrides,
  };
}

function buildAdminBatchPayload(overrides: Record<string, unknown> = {}) {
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

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("getAllCrops fetches the full public crop catalogue including inactive crops", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/crops");
    assert.equal(request.authorization, null);
    assert.equal(request.body, undefined);

    return jsonResponse({
      success: true,
      message: "Crops retrieved successfully.",
      data: [
        buildCropPayload(),
        buildCropPayload({
          _id: "crop-2",
          name: "Aromatic Rice",
          slug: "aromatic-rice",
          category: "Rice & Grain",
          seasons: ["Winter"],
          isActive: false,
        }),
      ],
    });
  });

  const crops = await getAllCrops();

  assert.equal(crops.length, 2);
  assert.equal(crops[0].name, "Himsagar Mango");
  assert.deepEqual(crops[0].seasons, ["May to July"]);
  assert.equal(crops[1].isActive, false);
  assert.deepEqual(crops[1].seasons, ["Winter"]);
  assert.equal(capturedRequests.length, 1);
});

test("crop CRUD helpers send authenticated backend payloads and normalize responses", async () => {
  installApiMock((request) => {
    assert.equal(request.authorization, "Bearer test-jwt");

    if (request.method === "POST") {
      assert.equal(request.contentType, "application/json");
      assert.equal(request.url, "http://api.test/api/crops");
      assert.deepEqual(request.body, {
        name: "Himsagar Mango",
        slug: "himsagar-mango",
        category: "Fruit",
        seasons: ["May to July"],
        varieties: ["Himsagar"],
        originDistricts: ["Rajshahi"],
        image: "https://example.com/mango.jpg",
        description: "Sweet mangoes.",
      });
      return jsonResponse(
        {
          success: true,
          message: "Crop created successfully.",
          data: buildCropPayload(),
        },
        201
      );
    }

    if (request.method === "PATCH") {
      assert.equal(request.contentType, "application/json");
      assert.equal(request.url, "http://api.test/api/crops/crop-1");

      if (
        typeof request.body === "object" &&
        request.body !== null &&
        "isActive" in request.body
      ) {
        assert.deepEqual(request.body, { isActive: false });
        return jsonResponse({
          success: true,
          message: "Crop updated successfully.",
          data: buildCropPayload({ isActive: false }),
        });
      }

      assert.deepEqual(request.body, {
        name: "Himsagar Mango",
        slug: "himsagar-mango",
        category: "Fruit",
        seasons: ["May to July"],
        varieties: ["Himsagar"],
        originDistricts: ["Rajshahi"],
        image: "https://example.com/mango.jpg",
        description: "Sweet mangoes.",
      });
      return jsonResponse({
        success: true,
        message: "Crop updated successfully.",
        data: buildCropPayload({
          name: "Himsagar Mango",
          updatedAt: "2026-01-03T00:00:00.000Z",
        }),
      });
    }

    if (request.method === "DELETE") {
      assert.equal(request.contentType, null);
      assert.equal(request.url, "http://api.test/api/crops/crop-1");
      return jsonResponse({
        success: true,
        message: "Crop deleted successfully.",
        data: buildCropPayload(),
      });
    }

    throw new Error(`Unexpected request: ${request.method} ${request.url}`);
  });

  const created = await createCrop({
    name: "Himsagar Mango",
    slug: "himsagar-mango",
    category: "Fruit",
    seasons: ["May to July"],
    varieties: ["Himsagar"],
    originDistricts: ["Rajshahi"],
    image: "https://example.com/mango.jpg",
    description: "Sweet mangoes.",
  });
  const updated = await updateCrop("crop-1", {
    name: "Himsagar Mango",
    slug: "himsagar-mango",
    category: "Fruit",
    seasons: ["May to July"],
    varieties: ["Himsagar"],
    originDistricts: ["Rajshahi"],
    image: "https://example.com/mango.jpg",
    description: "Sweet mangoes.",
  });
  const deactivated = await updateCrop("crop-1", { isActive: false });
  const deleted = await deleteCrop("crop-1");

  assert.equal(created._id, "crop-1");
  assert.equal(updated.updatedAt, "2026-01-03T00:00:00.000Z");
  assert.equal(deactivated.isActive, false);
  assert.equal(deleted.name, "Himsagar Mango");
  assert.equal(capturedRequests.length, 4);
});

test("deleteCrop surfaces a backend crop-in-use conflict clearly", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "DELETE");
    assert.equal(request.url, "http://api.test/api/crops/crop-1");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse(
      {
        success: false,
        message: "Cannot delete a crop that is in use by existing batches.",
        code: "CROP_IN_USE",
      },
      409
    );
  });

  await assert.rejects(
    () => deleteCrop("crop-1"),
    (error) => {
      assert.ok(error instanceof ApiClientError);
      assert.equal(error.status, 409);
      assert.equal(error.code, "CROP_IN_USE");
      assert.equal(
        error.message,
        "Cannot delete a crop that is in use by existing batches."
      );

      const mapped = mapAdminActionError(error, "fallback");
      assert.equal(mapped.status, 409);
      assert.equal(
        mapped.message,
        "Cannot delete a crop that is in use by existing batches."
      );
      return true;
    }
  );
});

test("getAdminUsers uses the Bearer token and normalizes only exposed user fields", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/admin/users");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Users retrieved successfully.",
      data: [
        buildUserPayload(),
        buildUserPayload({
          _id: "user-2",
          name: "Ayesha Rahman",
          email: "buyer@example.com",
          image: null,
          district: null,
          role: "user",
          isVerified: false,
        }),
        buildUserPayload({
          _id: "user-3",
          name: "Platform Admin",
          email: "admin@example.com",
          role: "admin",
          isVerified: true,
          district: "Dhaka",
          phone: "01700000000",
          passwordHash: "secret",
        }),
      ],
    });
  });

  const users = await getAdminUsers();

  assert.equal(users.length, 3);
  assert.equal(users[0].role, "operator");
  assert.equal(users[0].isVerified, false);
  assert.equal(users[0].district, "Rajshahi");
  assert.equal(users[1].district, null);
  assert.equal(users[2].role, "admin");
  assert.equal(users[2].district, "Dhaka");
  assert.equal(JSON.stringify(users).includes("01700000000"), false);
  assert.equal(JSON.stringify(users).includes("secret"), false);
  assert.equal("phone" in users[2], false);
  assert.equal("passwordHash" in users[2], false);
  assert.equal(capturedRequests.length, 1);
});

test("verifyOperator sends PATCH verification state with Bearer auth", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "PATCH");
    assert.equal(
      request.url,
      "http://api.test/api/admin/users/user-1/verify"
    );
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.equal(request.contentType, "application/json");

    const body = request.body as { isVerified: boolean };
    assert.equal(typeof body.isVerified, "boolean");

    return jsonResponse({
      success: true,
      message: body.isVerified
        ? "Operator verified successfully."
        : "Operator unverified successfully.",
      data: buildUserPayload({ isVerified: body.isVerified }),
    });
  });

  const verified = await verifyOperator("user-1", true);
  const unverified = await verifyOperator("user-1", false);

  assert.equal(verified.isVerified, true);
  assert.equal(unverified.isVerified, false);
  assert.equal(capturedRequests.length, 2);
  assert.deepEqual(capturedRequests[0].body, { isVerified: true });
  assert.deepEqual(capturedRequests[1].body, { isVerified: false });
});

test("getAdminPayments authenticates, supports status filtering and returns total valid revenue", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/admin/payments");
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.equal(request.body, undefined);

    return jsonResponse({
      success: true,
      message: "Payments retrieved successfully.",
      data: {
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
            cardType: "VISA",
            createdAt: "2026-05-01T10:30:00.000Z",
            gatewayPayload: "sensitive",
          },
          {
            _id: "payment-2",
            orderId: "order-2",
            batchId: "batch-2",
            tranId: "TRAN-456",
            buyerEmail: "buyer2@example.com",
            operatorEmail: "operator@example.com",
            cropName: "Aromatic Rice",
            amount: 900,
            currency: "BDT",
            status: "FAILED",
            createdAt: "2026-05-02T11:00:00.000Z",
          },
        ],
        totalValidRevenue: 1250,
      },
    });
  });

  const listing = await getAdminPayments();

  assert.equal(listing.totalValidRevenue, 1250);
  assert.equal(listing.payments.length, 2);
  assert.equal(listing.payments[0].tranId, "TRAN-123");
  assert.equal(listing.payments[0].status, "VALID");
  assert.equal(listing.payments[0].cardType, "VISA");
  assert.equal(listing.payments[1].status, "FAILED");
  assert.equal(listing.payments[1].cardType, null);
  assert.equal(JSON.stringify(listing).includes("validator-secret"), false);
  assert.equal(JSON.stringify(listing).includes("gatewayPayload"), false);
  assert.equal(JSON.stringify(listing).includes("order-secret"), false);
  assert.equal(capturedRequests.length, 1);

  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(
      request.url,
      "http://api.test/api/admin/payments?status=FAILED"
    );
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Payments retrieved successfully.",
      data: {
        payments: [
          {
            _id: "payment-2",
            orderId: "order-2",
            batchId: "batch-2",
            tranId: "TRAN-456",
            buyerEmail: "buyer2@example.com",
            operatorEmail: "operator@example.com",
            cropName: "Aromatic Rice",
            amount: 900,
            currency: "BDT",
            status: "FAILED",
            createdAt: "2026-05-02T11:00:00.000Z",
          },
        ],
        totalValidRevenue: 1250,
      },
    });
  });

  const failedOnly = await getAdminPayments("FAILED");

  assert.equal(failedOnly.totalValidRevenue, 1250);
  assert.equal(failedOnly.payments.length, 1);
  assert.equal(failedOnly.payments[0].status, "FAILED");
  assert.equal(capturedRequests.length, 1);
  assert.equal(
    capturedRequests[0].url,
    "http://api.test/api/admin/payments?status=FAILED"
  );
});

test("getAdminStats authenticates and normalizes overview metrics and chart data", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/admin/stats");
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.equal(request.body, undefined);

    return jsonResponse({
      success: true,
      message: "Admin statistics retrieved successfully.",
      data: {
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
            { category: "Vegetables", revenue: 75, paymentCount: 1 },
          ],
        },
      },
    });
  });

  const stats = await getAdminStats();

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
        { category: "Vegetables", revenue: 75, paymentCount: 1 },
      ],
    },
  });
  assert.equal(capturedRequests.length, 1);
});

test("getAdminBatches omits the status query for All and sends it when filtering", async () => {
  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "http://api.test/api/admin/batches");
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Batches retrieved successfully.",
      data: [
        buildAdminBatchPayload(),
        buildAdminBatchPayload({
          _id: "batch-2",
          title: "Open Rice Batch",
          status: "open",
        }),
      ],
    });
  });

  const allBatches = await getAdminBatches();

  assert.equal(allBatches.length, 2);
  assert.equal(allBatches[0]._id, "batch-1");
  assert.equal(allBatches[0].cropName, "Himsagar Mango");
  assert.equal(allBatches[0].totalKg, 100);
  assert.equal(allBatches[0].availableKg, 60);
  assert.equal(allBatches[0].status, "delivered");
  assert.equal(allBatches[1].status, "open");
  assert.equal(capturedRequests.length, 1);
  assert.equal(capturedRequests[0].url.includes("status"), false);

  installApiMock((request) => {
    assert.equal(request.method, "GET");
    assert.equal(
      request.url,
      "http://api.test/api/admin/batches?status=delivered"
    );
    assert.equal(request.authorization, "Bearer test-jwt");

    return jsonResponse({
      success: true,
      message: "Batches retrieved successfully.",
      data: [buildAdminBatchPayload()],
    });
  });

  const deliveredBatches = await getAdminBatches("delivered");

  assert.equal(deliveredBatches.length, 1);
  assert.equal(deliveredBatches[0].status, "delivered");
  assert.equal(capturedRequests.length, 1);
  assert.equal(
    capturedRequests[0].url,
    "http://api.test/api/admin/batches?status=delivered"
  );
});

test("getAdminStats and getAdminBatches reject malformed envelope data", async () => {
  installApiMock(() =>
    jsonResponse({
      success: true,
      message: "Unexpected payload.",
      data: "not-an-object",
    })
  );

  await assert.rejects(
    () => getAdminStats(),
    /unexpected response/i
  );

  installApiMock(() =>
    jsonResponse({
      success: true,
      message: "Unexpected payload.",
      data: { batches: [] },
    })
  );

  await assert.rejects(
    () => getAdminBatches(),
    /unexpected response/i
  );
});

test("admin API errors propagate 401, 403, 404 and 409 statuses for UI handling", async () => {
  const cases = [
    { status: 401, message: "Authentication is required." },
    {
      status: 403,
      message: "You do not have permission to access this resource.",
    },
    { status: 404, message: "User not found." },
    { status: 409, message: "This record conflicts with existing data." },
  ];

  for (const testCase of cases) {
    installApiMock((request) => {
      assert.equal(request.url, "http://api.test/api/admin/users");
      assert.equal(request.authorization, "Bearer test-jwt");
      return jsonResponse(
        {
          success: false,
          message: testCase.message,
        },
        testCase.status
      );
    });

    await assert.rejects(
      () => getAdminUsers(),
      (error) => {
        assert.ok(error instanceof ApiClientError);
        assert.equal(error.status, testCase.status);
        assert.equal(error.message, testCase.message);
        const mapped = mapAdminActionError(error, "fallback");
        assert.equal(mapped.status, testCase.status);
        assert.equal(mapped.requiresSignIn, testCase.status === 401);
        return true;
      }
    );
  }
});
