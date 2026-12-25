import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  buildSignInPath,
  getRedirectParamFromSearchParams,
} from "@/lib/auth-roles";

export const metadata: Metadata = {
  title: "Login | KrishiHaat",
  description:
    "Login to your KrishiHaat account to pre-order fresh harvests or manage your farm batches.",
};

type SignInPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Backwards-compatible alias for the canonical /login route.
export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  redirect(buildSignInPath(getRedirectParamFromSearchParams(params)));
}
