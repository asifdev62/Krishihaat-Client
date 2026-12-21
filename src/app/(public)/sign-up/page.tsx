import type { Metadata } from "next";
import { getRedirectParamFromSearchParams } from "@/lib/auth-roles";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up | KrishiHaat",
  description:
    "Create a KrishiHaat account to pre-order harvests or register as an operator.",
};

type SignUpPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const redirectTo = getRedirectParamFromSearchParams(params);

  return <SignUpForm redirectTo={redirectTo} />;
}
