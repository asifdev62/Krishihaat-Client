import { APIError, betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { isBangladeshDistrict } from "./districts";

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Authentication configuration error: missing required environment variable "${name}".`
    );
  }

  return value;
}

type PublicSignupRole = "user" | "operator";

type SignupProfile = {
  role: PublicSignupRole;
  isVerified: false;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
};

const PASSWORD_MIN_LENGTH = 6;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function trimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function resolveSignupProfile(
  user: unknown,
  context: { path?: unknown; body?: unknown } | null | undefined
): SignupProfile {
  if (!context || context.path !== "/sign-up/email" || !isRecord(context.body)) {
    return {
      role: "user",
      isVerified: false,
    };
  }

  const body = context.body;
  const userData = isRecord(user) ? user : {};
  const accountType = body.accountType;

  // Public registration can only create buyers or operators. Any other value,
  // including attempts to self-register as an admin, falls back to "user".
  const role: PublicSignupRole =
    accountType === "operator" ? "operator" : "user";

  const password = body.password;

  if (
    typeof password !== "string" ||
    password.length < PASSWORD_MIN_LENGTH ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password)
  ) {
    throw APIError.from("BAD_REQUEST", {
      message:
        "Password must be at least 6 characters and include both uppercase and lowercase letters.",
      code: "INVALID_PASSWORD",
    });
  }

  const phone = trimmedString(body.phone) || trimmedString(userData.phone);

  if (!phone) {
    throw APIError.from("BAD_REQUEST", {
      message: "Phone number is required.",
      code: "INVALID_PHONE",
    });
  }

  if (phone.length > 30) {
    throw APIError.from("BAD_REQUEST", {
      message: "Phone number is too long.",
      code: "INVALID_PHONE",
    });
  }

  const district = trimmedString(body.district);

  if (!district || !isBangladeshDistrict(district)) {
    throw APIError.from("BAD_REQUEST", {
      message: "Select a valid Bangladesh district.",
      code: "INVALID_DISTRICT",
    });
  }

  const farmName = trimmedString(body.farmName);

  if (role === "operator" && !farmName) {
    throw APIError.from("BAD_REQUEST", {
      message: "Farm or group name is required for operator accounts.",
      code: "INVALID_FARM_NAME",
    });
  }

  return {
    role,
    isVerified: false,
    phone,
    district,
    address: trimmedString(body.address) || trimmedString(userData.address),
    farmName: role === "operator" ? farmName : "",
  };
}

function normalizeOrigin(value: string | undefined): string | null {
  const trimmed = value?.trim().replace(/\/+$/, "");
  return trimmed ? trimmed : null;
}

function parseOriginList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((origin) => normalizeOrigin(origin))
    .filter((origin): origin is string => Boolean(origin));
}

const mongodbUrl = getRequiredEnv("MONGODB_URL");
const authSecret = getRequiredEnv("BETTER_AUTH_SECRET");
const authBaseUrl = getRequiredEnv("BETTER_AUTH_URL");

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const googleProvider =
  googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : undefined;

const normalizedAuthBaseUrl = normalizeOrigin(authBaseUrl) ?? authBaseUrl;
const trustedOrigins = Array.from(
  new Set(
    [
      normalizedAuthBaseUrl,
      normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL),
      ...parseOriginList(process.env.BETTER_AUTH_TRUSTED_ORIGINS),
    ].filter((origin): origin is string => Boolean(origin))
  )
);

const client = new MongoClient(mongodbUrl);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: authSecret,
  baseURL: authBaseUrl,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
  },
  ...(googleProvider ? { socialProviders: googleProvider } : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
        returned: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
        returned: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
      farmName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
        returned: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const profile = resolveSignupProfile(user, context);

          return {
            data: {
              ...user,
              ...profile,
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
      },
    }),
  ],
});
