import type { Metadata } from "next";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up | KrishiHaat",
  description:
    "Create a KrishiHaat account to pre-order harvests or register as an operator.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
