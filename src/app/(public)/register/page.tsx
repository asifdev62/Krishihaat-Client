import { redirect } from "next/navigation";
import {
  buildSignUpPath,
  getRedirectParamFromSearchParams,
} from "@/lib/auth-roles";

type RegisterPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;
  redirect(buildSignUpPath(getRedirectParamFromSearchParams(params)));
}
