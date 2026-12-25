import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  buildSignUpPath,
  getRedirectParamFromSearchParams,
} from "@/lib/auth-roles";

export const metadata: Metadata = {
  title: "Register | KrishiHaat",
  description:
    "Create a KrishiHaat account to pre-order harvests or register as an operator.",
};

type SignUpPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Backwards-compatible alias for the canonical /register route.
export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  redirect(buildSignUpPath(getRedirectParamFromSearchParams(params)));
}
