import type { AuthUser } from "@/components/providers/auth-provider";
import { ApiClientError } from "@/lib/api-client";
import type { UserRole } from "@/lib/auth-roles";
import { isBangladeshDistrict } from "@/lib/districts";

export type ProfileFormValues = {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
};

export type ProfileFormField = keyof ProfileFormValues;

export type ProfileFormErrors = Partial<
  Record<ProfileFormField, string>
>;

export type UpdateProfilePayload = {
  name: string;
  image: string | null;
  phone: string;
  district: string;
  address: string;
  farmName?: string;
};

export type ProfileActionError = {
  message: string;
  status: number | null;
  requiresSignIn: boolean;
};

export const PROFILE_NAME_MAX_LENGTH = 100;
export const PROFILE_IMAGE_URL_MAX_LENGTH = 2048;
export const PROFILE_PHONE_MAX_LENGTH = 30;
export const PROFILE_ADDRESS_MAX_LENGTH = 500;
export const PROFILE_FARM_NAME_MAX_LENGTH = 150;

const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

export function toProfileFormValues(
  user: Pick<
    AuthUser,
    "name" | "image" | "phone" | "district" | "address" | "farmName"
  >
): ProfileFormValues {
  return {
    name: user.name ?? "",
    image: user.image ?? "",
    phone: user.phone ?? "",
    district: user.district ?? "",
    address: user.address ?? "",
    farmName: user.farmName ?? "",
  };
}

export function validateProfileForm(
  values: ProfileFormValues,
  role: UserRole
): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length > PROFILE_NAME_MAX_LENGTH) {
    errors.name = `Full name must be ${PROFILE_NAME_MAX_LENGTH} characters or fewer.`;
  }

  const image = values.image.trim();
  if (image) {
    if (image.length > PROFILE_IMAGE_URL_MAX_LENGTH) {
      errors.image = `Photo URL must be ${PROFILE_IMAGE_URL_MAX_LENGTH} characters or fewer.`;
    } else if (!isHttpOrHttpsUrl(image)) {
      errors.image = "Enter a valid HTTP or HTTPS image URL.";
    }
  }

  const phone = values.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (phone.length > PROFILE_PHONE_MAX_LENGTH) {
    errors.phone = `Phone number must be ${PROFILE_PHONE_MAX_LENGTH} characters or fewer.`;
  } else if (
    !PHONE_PATTERN.test(phone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number (10–15 digits).";
  }

  const district = values.district.trim();
  if (!district) {
    errors.district = "Select your district.";
  } else if (!isBangladeshDistrict(district)) {
    errors.district = "Select a valid Bangladesh district.";
  }

  const address = values.address.trim();
  if (address.length > PROFILE_ADDRESS_MAX_LENGTH) {
    errors.address = `Address must be ${PROFILE_ADDRESS_MAX_LENGTH} characters or fewer.`;
  }

  if (role === "operator") {
    const farmName = values.farmName.trim();
    if (!farmName) {
      errors.farmName = "Farm or group name is required for operators.";
    } else if (farmName.length > PROFILE_FARM_NAME_MAX_LENGTH) {
      errors.farmName = `Farm or group name must be ${PROFILE_FARM_NAME_MAX_LENGTH} characters or fewer.`;
    }
  }

  return errors;
}

/**
 * Build the exact Better Auth update-user payload. Protected account fields
 * (email, role and operator verification state) are intentionally omitted.
 */
export function toUpdateProfilePayload(
  values: ProfileFormValues,
  role: UserRole
): UpdateProfilePayload {
  const payload: UpdateProfilePayload = {
    name: values.name.trim(),
    image: values.image.trim() || null,
    phone: values.phone.trim(),
    district: values.district.trim(),
    address: values.address.trim(),
  };

  if (role === "operator") {
    payload.farmName = values.farmName.trim();
  }

  return payload;
}

export function hasProfileChanges(
  values: ProfileFormValues,
  user: Pick<
    AuthUser,
    "role" | "name" | "image" | "phone" | "district" | "address" | "farmName"
  >
): boolean {
  const payload = toUpdateProfilePayload(values, user.role);

  return (
    payload.name !== (user.name ?? "").trim() ||
    (payload.image ?? "") !== (user.image ?? "").trim() ||
    payload.phone !== (user.phone ?? "").trim() ||
    payload.district !== (user.district ?? "").trim() ||
    payload.address !== (user.address ?? "").trim() ||
    (user.role === "operator" &&
      (payload.farmName ?? "") !== (user.farmName ?? "").trim())
  );
}

export function mapProfileUpdateError(
  error: unknown,
  fallbackMessage = "We couldn't update your profile. Please try again."
): ProfileActionError {
  let status: number | null = null;
  let code: string | undefined;
  let message: string | null = null;

  if (error instanceof ApiClientError) {
    status = error.status;
    code = error.code;
    message = error.message.trim() || null;
  } else if (isRecord(error)) {
    if (typeof error.status === "number") {
      status = error.status;
    } else if (typeof error.statusCode === "number") {
      status = error.statusCode;
    }

    if (typeof error.code === "string") {
      code = error.code;
    }

    if (typeof error.message === "string" && error.message.trim()) {
      message = error.message.trim();
    }
  } else if (error instanceof Error && error.message.trim()) {
    message = error.message.trim();
  }

  if (status === 401 || code === "AUTH_REQUIRED" || code === "UNAUTHORIZED") {
    return {
      message:
        "Your session has expired. Please sign in again to update your profile.",
      status: 401,
      requiresSignIn: true,
    };
  }

  if (status === 403 || code === "FORBIDDEN") {
    return {
      message:
        "You do not have permission to update this profile. Please sign in with the correct account.",
      status: 403,
      requiresSignIn: false,
    };
  }

  if (status !== null && status >= 500) {
    return {
      message:
        "The server encountered an error while updating your profile. Please try again.",
      status,
      requiresSignIn: false,
    };
  }

  const looksLikeNetworkFailure =
    status === 0 ||
    code === "NETWORK_ERROR" ||
    error instanceof TypeError ||
    (status === null &&
      message !== null &&
      /fetch|network|connection/i.test(message));

  if (looksLikeNetworkFailure) {
    return {
      message:
        "Unable to reach the authentication service. Please check your connection and try again.",
      status: status ?? 0,
      requiresSignIn: false,
    };
  }

  if (status === 400) {
    return {
      message: message ?? fallbackMessage,
      status,
      requiresSignIn: false,
    };
  }

  return {
    message: message ?? fallbackMessage,
    status,
    requiresSignIn: false,
  };
}
