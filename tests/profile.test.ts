import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import {
  hasProfileChanges,
  mapProfileUpdateError,
  toProfileFormValues,
  toUpdateProfilePayload,
  validateProfileForm,
  type ProfileFormValues,
} from "@/lib/profile";

const baseValues: ProfileFormValues = {
  name: "Ayesha Rahman",
  image: "https://example.com/ayesha.jpg",
  phone: "+880 1712-345678",
  district: "Dhaka",
  address: "House 12, Road 5, Dhanmondi",
  farmName: "",
};

test("toProfileFormValues prefills profile fields from the authenticated session user", () => {
  assert.deepEqual(
    toProfileFormValues({
      name: "Ayesha Rahman",
      image: "https://example.com/ayesha.jpg",
      phone: "01712345678",
      district: "Rajshahi",
      address: "Farm Road",
      farmName: null,
    }),
    {
      name: "Ayesha Rahman",
      image: "https://example.com/ayesha.jpg",
      phone: "01712345678",
      district: "Rajshahi",
      address: "Farm Road",
      farmName: "",
    }
  );
});

test("validateProfileForm accepts valid user and operator profiles", () => {
  assert.deepEqual(validateProfileForm(baseValues, "user"), {});
  assert.deepEqual(
    validateProfileForm(
      { ...baseValues, farmName: "Sundarban Organic Farmers Group" },
      "operator"
    ),
    {}
  );
  assert.deepEqual(
    validateProfileForm({ ...baseValues, image: "" }, "user"),
    {}
  );
});

test("validateProfileForm rejects invalid profile fields consistently with auth and district contracts", () => {
  const errors = validateProfileForm(
    {
      name: "",
      image: "ftp://example.com/photo.jpg",
      phone: "123",
      district: "Not a district",
      address: "x".repeat(501),
      farmName: "",
    },
    "operator"
  );

  assert.equal(errors.name, "Full name is required.");
  assert.equal(errors.image, "Enter a valid HTTP or HTTPS image URL.");
  assert.equal(errors.phone, "Enter a valid phone number (10–15 digits).");
  assert.equal(errors.district, "Select a valid Bangladesh district.");
  assert.equal(
    errors.address,
    "Address must be 500 characters or fewer."
  );
  assert.equal(
    errors.farmName,
    "Farm or group name is required for operators."
  );
});

test("validateProfileForm does not require farm name for non-operator accounts", () => {
  const errors = validateProfileForm({ ...baseValues, farmName: "" }, "user");

  assert.equal(errors.farmName, undefined);
});

test("toUpdateProfilePayload sends only editable fields and omits protected account fields", () => {
  const operatorPayload = toUpdateProfilePayload(
    {
      ...baseValues,
      name: "  Ayesha Rahman  ",
      image: "  https://example.com/ayesha.jpg  ",
      phone: "  +880 1712-345678  ",
      district: "  Dhaka  ",
      address: "  House 12, Road 5  ",
      farmName: "  Sundarban Organic Farmers Group  ",
    },
    "operator"
  );

  assert.deepEqual(operatorPayload, {
    name: "Ayesha Rahman",
    image: "https://example.com/ayesha.jpg",
    phone: "+880 1712-345678",
    district: "Dhaka",
    address: "House 12, Road 5",
    farmName: "Sundarban Organic Farmers Group",
  });

  const serialized = JSON.stringify(operatorPayload);
  assert.equal(serialized.includes("email"), false);
  assert.equal(serialized.includes("role"), false);
  assert.equal(serialized.includes("isVerified"), false);

  const userPayload = toUpdateProfilePayload(
    { ...baseValues, image: "   ", farmName: "Hidden farm" },
    "user"
  );

  assert.deepEqual(userPayload, {
    name: "Ayesha Rahman",
    image: null,
    phone: "+880 1712-345678",
    district: "Dhaka",
    address: "House 12, Road 5, Dhanmondi",
  });
  assert.equal("farmName" in userPayload, false);
});

test("hasProfileChanges detects edited fields without treating whitespace or empty photos as changes", () => {
  const user = {
    role: "user" as const,
    name: "Ayesha Rahman",
    image: null,
    phone: "+880 1712-345678",
    district: "Dhaka",
    address: "House 12, Road 5, Dhanmondi",
    farmName: null,
  };

  assert.equal(
    hasProfileChanges({ ...baseValues, image: "  " }, user),
    false
  );
  assert.equal(
    hasProfileChanges({ ...baseValues, phone: "01712345678" }, user),
    true
  );
  assert.equal(
    hasProfileChanges(
      { ...baseValues, image: "https://example.com/new.jpg" },
      user
    ),
    true
  );
});

test("mapProfileUpdateError handles 401, 403, validation, network and server failures safely", () => {
  const unauthorized = mapProfileUpdateError({ status: 401 });
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.requiresSignIn, true);
  assert.match(unauthorized.message, /session has expired/i);

  const forbidden = mapProfileUpdateError(
    new ApiClientError("Forbidden", { status: 403 })
  );
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.requiresSignIn, false);
  assert.match(forbidden.message, /permission/i);

  const validation = mapProfileUpdateError({
    status: 400,
    message: "Phone number is invalid.",
  });
  assert.equal(validation.status, 400);
  assert.equal(validation.message, "Phone number is invalid.");

  const network = mapProfileUpdateError(new TypeError("Failed to fetch"));
  assert.equal(network.status, 0);
  assert.match(network.message, /Unable to reach/i);

  const server = mapProfileUpdateError({ status: 500 });
  assert.equal(server.status, 500);
  assert.match(server.message, /server encountered an error/i);
});
