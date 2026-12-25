import type { Metadata } from "next";
import { getRedirectParamFromSearchParams } from "@/lib/auth-roles";
import { SignInForm } from "../sign-in/sign-in-form";

export const metadata: Metadata = {
  title: "Login | KrishiHaat",
  description:
    "Login to your KrishiHaat account to pre-order fresh harvests or manage your farm batches.",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = getRedirectParamFromSearchParams(params);

  return <SignInForm redirectTo={redirectTo} />;
}
