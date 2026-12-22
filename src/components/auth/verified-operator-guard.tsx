"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { getRoleDashboardPath } from "@/lib/auth-roles";
import { AuthGuardLoading } from "./auth-loading";

export function VerifiedOperatorGuard({
  children,
}: {
  children: ReactNode;
}) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const hasRedirectedRef = useRef(false);

  const isVerifiedOperator = Boolean(
    user && user.role === "operator" && user.isVerified
  );

  useEffect(() => {
    if (
      isPending ||
      !user ||
      user.role !== "operator" ||
      user.isVerified ||
      hasRedirectedRef.current
    ) {
      return;
    }

    hasRedirectedRef.current = true;
    toast.error(
      "Admin verification is required before you can manage harvest batches. Please wait for an admin to verify your operator account.",
      { id: "operator-verification-required" }
    );
    router.replace(getRoleDashboardPath("operator"));
  }, [isPending, router, user]);

  if (isPending || !user) {
    return <AuthGuardLoading label="Checking verification status..." />;
  }

  if (user.role !== "operator") {
    return <AuthGuardLoading label="Redirecting to your dashboard..." />;
  }

  if (!isVerifiedOperator) {
    return (
      <AuthGuardLoading label="Admin verification is required to manage harvest batches." />
    );
  }

  return <>{children}</>;
}
