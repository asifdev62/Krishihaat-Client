import { APIError, betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function resolvePublicSignupRole(context: {
  path?: unknown;
  body?: unknown;
} | null): PublicSignupRole {
  if (!context || context.path !== "/sign-up/email" || !isRecord(context.body)) {
    return "user";
  }

  const accountType = context.body.accountType;

  if (accountType === undefined) {
    return "user";
  }

  if (accountType === "user" || accountType === "operator") {
    return accountType;
  }

  throw APIError.from("BAD_REQUEST", {
    message: "Choose a valid account type.",
    code: "INVALID_ACCOUNT_TYPE",
  });
}

const mongodbUrl = getRequiredEnv("MONGODB_URL");
const authSecret = getRequiredEnv("BETTER_AUTH_SECRET");
const authBaseUrl = getRequiredEnv("BETTER_AUTH_URL");

const client = new MongoClient(mongodbUrl);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: authSecret,
  baseURL: authBaseUrl,
  emailAndPassword: {
    enabled: true,
  },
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
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const role = resolvePublicSignupRole(context);

          return {
            data: {
              ...user,
              role,
              isVerified: false,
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
