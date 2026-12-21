import type { Metadata } from "next";
import { getRedirectParamFromSearchParams } from "@/lib/auth-roles";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign In | KrishiHaat",
  description: "Sign in to your KrishiHaat account.",
};

type SignInPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const redirectTo = getRedirectParamFromSearchParams(params);

  return <SignInForm redirectTo={redirectTo} />;
}
