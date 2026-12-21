import { redirect } from "next/navigation";
import {
  buildSignInPath,
  getRedirectParamFromSearchParams,
} from "@/lib/auth-roles";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  redirect(buildSignInPath(getRedirectParamFromSearchParams(params)));
}
