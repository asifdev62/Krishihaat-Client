import type { Metadata } from "next";
import { getRedirectParamFromSearchParams } from "@/lib/auth-roles";
import { SignUpForm } from "../sign-up/sign-up-form";

export const metadata: Metadata = {
  title: "Register | KrishiHaat",
  description:
    "Create a KrishiHaat account to pre-order harvests or register as an operator.",
};

type RegisterPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const redirectTo = getRedirectParamFromSearchParams(params);

  return <SignUpForm redirectTo={redirectTo} />;
}
