import { betterAuth } from "better-auth";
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
  plugins: [
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
      },
    }),
  ],
});
