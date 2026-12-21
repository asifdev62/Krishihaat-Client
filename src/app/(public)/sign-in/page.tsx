import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign In | KrishiHaat",
  description: "Sign in to your KrishiHaat account.",
};

export default function SignInPage() {
  return <SignInForm />;
}
