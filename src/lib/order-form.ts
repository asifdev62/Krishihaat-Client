import { formatKg } from "@/lib/batches";
import { isBangladeshDistrict } from "@/lib/districts";

export type OrderFormValues = {
  phone: string;
  district: string;
  address: string;
  quantityKg: string;
};

export type OrderFormField = keyof OrderFormValues;

export type OrderFormErrors = Partial<Record<OrderFormField, string>>;

export type OrderFormLimits = {
  minOrderKg: number;
  availableKg: number;
};

export type OrderPriceSummary = {
  quantityKg: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
};

const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;
const WHOLE_NUMBER_PATTERN = /^\d+$/;
const MAX_ADDRESS_LENGTH = 500;

function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function parseWholeQuantity(value: string): number | null {
  const trimmed = value.trim();

  if (!WHOLE_NUMBER_PATTERN.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);

  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function validateOrderForm(
  values: OrderFormValues,
  limits: OrderFormLimits
): OrderFormErrors {
  const errors: OrderFormErrors = {};

  const trimmedPhone = values.phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");

  if (!trimmedPhone) {
    errors.phone = "Phone number is required.";
  } else if (
    !PHONE_PATTERN.test(trimmedPhone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number (10–15 digits).";
  }

  if (!values.district.trim()) {
    errors.district = "Select your delivery district.";
  } else if (!isBangladeshDistrict(values.district.trim())) {
    errors.district = "Select a valid Bangladesh district.";
  }

  const trimmedAddress = values.address.trim();

  if (!trimmedAddress) {
    errors.address = "Delivery address is required.";
  } else if (trimmedAddress.length > MAX_ADDRESS_LENGTH) {
    errors.address = `Delivery address must be ${MAX_ADDRESS_LENGTH} characters or fewer.`;
  }

  const trimmedQuantity = values.quantityKg.trim();

  if (!trimmedQuantity) {
    errors.quantityKg = "Quantity is required.";
  } else {
    const quantityKg = parseWholeQuantity(trimmedQuantity);

    if (quantityKg === null) {
      errors.quantityKg = "Enter a whole number of kilograms.";
    } else if (quantityKg < limits.minOrderKg) {
      errors.quantityKg = `Minimum order is ${formatKg(limits.minOrderKg)}.`;
    } else if (quantityKg > limits.availableKg) {
      errors.quantityKg = `Only ${formatKg(limits.availableKg)} is available for this harvest.`;
    }
  }

  return errors;
}

export function calculateOrderSummary(
  quantityInput: string,
  pricePerKg: number,
  deliveryCharge: number
): OrderPriceSummary {
  const quantityKg = parseWholeQuantity(quantityInput) ?? 0;
  const subtotal = roundCurrency(quantityKg * pricePerKg);
  const safeDeliveryCharge = Number.isFinite(deliveryCharge)
    ? deliveryCharge
    : 0;

  return {
    quantityKg,
    subtotal,
    deliveryCharge: safeDeliveryCharge,
    total: roundCurrency(quantityKg * pricePerKg + safeDeliveryCharge),
  };
}
