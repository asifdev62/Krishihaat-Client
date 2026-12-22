import { isBangladeshDistrict } from "@/lib/districts";
import { formatNumber, type Batch } from "@/lib/batches";

export type BatchFormValues = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

export type BatchFormField = keyof BatchFormValues;

export type BatchFormErrors = Partial<Record<BatchFormField, string>>;

export type CreateBatchPayload = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

export type UpdateBatchPayload = {
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

export type BatchFormValidationOptions = {
  now?: Date;
  allowPastHarvestDate?: boolean;
  minimumTotalKg?: number;
};

export const BATCH_FORM_FIELDS: readonly BatchFormField[] = [
  "cropId",
  "title",
  "description",
  "image",
  "district",
  "harvestDate",
  "totalKg",
  "pricePerKg",
  "minOrderKg",
  "deliveryCharge",
];

export const INITIAL_BATCH_FORM_VALUES: BatchFormValues = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "",
};

const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER_INPUT_PATTERN = /^-?(?:\d+\.?\d*|\.\d+)$/;

function parseFiniteNumber(value: string): number | null {
  const trimmed = value.trim();

  if (!trimmed || !NUMBER_INPUT_PATTERN.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseDateInput(value: string): Date | null {
  const match = DATE_INPUT_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function toDateInputKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function toDateInputValue(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function toNumberInputValue(value: number): string {
  return typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : "";
}

export function toBatchFormValues(batch: Batch): BatchFormValues {
  return {
    cropId: batch.cropId,
    title: batch.title,
    description: batch.description,
    image: batch.image,
    district: batch.district,
    harvestDate: toDateInputValue(batch.harvestDate),
    totalKg: toNumberInputValue(batch.totalKg),
    pricePerKg: toNumberInputValue(batch.pricePerKg),
    minOrderKg: toNumberInputValue(batch.minOrderKg),
    deliveryCharge: toNumberInputValue(batch.deliveryCharge),
  };
}

export function validateBatchForm(
  values: BatchFormValues,
  options: BatchFormValidationOptions = {}
): BatchFormErrors {
  const errors: BatchFormErrors = {};
  const now = options.now ?? new Date();

  if (!values.cropId.trim()) {
    errors.cropId = "Select an active crop.";
  }

  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title = "Batch title is required.";
  } else if (trimmedTitle.length < 2) {
    errors.title = "Batch title must be at least 2 characters.";
  } else if (trimmedTitle.length > 200) {
    errors.title = "Batch title cannot exceed 200 characters.";
  }

  const trimmedDescription = values.description.trim();
  if (!trimmedDescription) {
    errors.description = "Description is required.";
  } else if (trimmedDescription.length > 2000) {
    errors.description = "Description cannot exceed 2000 characters.";
  }

  const trimmedImage = values.image.trim();
  if (!trimmedImage) {
    errors.image = "Image URL is required.";
  } else if (trimmedImage.length > 2048) {
    errors.image = "Image URL cannot exceed 2048 characters.";
  } else if (!isHttpOrHttpsUrl(trimmedImage)) {
    errors.image = "Enter a valid HTTP or HTTPS image URL.";
  }

  const trimmedDistrict = values.district.trim();
  if (!trimmedDistrict) {
    errors.district = "Select a district.";
  } else if (!isBangladeshDistrict(trimmedDistrict)) {
    errors.district = "Select a valid Bangladesh district.";
  }

  const trimmedHarvestDate = values.harvestDate.trim();
  if (!trimmedHarvestDate) {
    errors.harvestDate = "Harvest date is required.";
  } else {
    const harvestDate = parseDateInput(trimmedHarvestDate);

    if (!harvestDate) {
      errors.harvestDate = "Enter a valid harvest date.";
    } else if (
      !options.allowPastHarvestDate &&
      toDateInputKey(harvestDate) <= toDateInputKey(now)
    ) {
      errors.harvestDate = "Harvest date must be a future date.";
    }
  }

  const totalKg = parseFiniteNumber(values.totalKg);
  if (!values.totalKg.trim()) {
    errors.totalKg = "Total quantity is required.";
  } else if (totalKg === null) {
    errors.totalKg = "Enter a valid total quantity (kg).";
  } else if (totalKg <= 0) {
    errors.totalKg = "Total quantity must be greater than 0 kg.";
  } else if (
    options.minimumTotalKg !== undefined &&
    Number.isFinite(options.minimumTotalKg) &&
    options.minimumTotalKg > 0 &&
    totalKg < options.minimumTotalKg
  ) {
    errors.totalKg = `Total quantity cannot be less than the quantity already sold (${formatNumber(options.minimumTotalKg)} kg).`;
  }

  const pricePerKg = parseFiniteNumber(values.pricePerKg);
  if (!values.pricePerKg.trim()) {
    errors.pricePerKg = "Price per kg is required.";
  } else if (pricePerKg === null) {
    errors.pricePerKg = "Enter a valid price per kg.";
  } else if (pricePerKg <= 0) {
    errors.pricePerKg = "Price per kg must be greater than 0.";
  }

  const minOrderKg = parseFiniteNumber(values.minOrderKg);
  if (!values.minOrderKg.trim()) {
    errors.minOrderKg = "Minimum order quantity is required.";
  } else if (
    minOrderKg === null ||
    !Number.isInteger(minOrderKg) ||
    minOrderKg <= 0
  ) {
    errors.minOrderKg =
      "Minimum order quantity must be a positive whole number of kilograms.";
  } else if (
    totalKg !== null &&
    totalKg > 0 &&
    !errors.totalKg &&
    minOrderKg > totalKg
  ) {
    errors.minOrderKg = "Minimum order cannot exceed total quantity.";
  }

  const deliveryCharge = parseFiniteNumber(values.deliveryCharge);
  if (!values.deliveryCharge.trim()) {
    errors.deliveryCharge = "Delivery charge is required.";
  } else if (deliveryCharge === null) {
    errors.deliveryCharge = "Enter a valid delivery charge.";
  } else if (deliveryCharge < 0) {
    errors.deliveryCharge = "Delivery charge cannot be negative.";
  }

  return errors;
}

export function toCreateBatchPayload(
  values: BatchFormValues
): CreateBatchPayload {
  return {
    cropId: values.cropId.trim(),
    title: values.title.trim(),
    description: values.description.trim(),
    image: values.image.trim(),
    district: values.district.trim(),
    harvestDate: values.harvestDate.trim(),
    totalKg: Number(values.totalKg.trim()),
    pricePerKg: Number(values.pricePerKg.trim()),
    minOrderKg: Number(values.minOrderKg.trim()),
    deliveryCharge: Number(values.deliveryCharge.trim()),
  };
}

export function toUpdateBatchPayload(
  values: BatchFormValues
): UpdateBatchPayload {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    image: values.image.trim(),
    district: values.district.trim(),
    harvestDate: values.harvestDate.trim(),
    totalKg: Number(values.totalKg.trim()),
    pricePerKg: Number(values.pricePerKg.trim()),
    minOrderKg: Number(values.minOrderKg.trim()),
    deliveryCharge: Number(values.deliveryCharge.trim()),
  };
}
