"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import {
  getRoleDashboardPath,
  type UserRole,
} from "@/lib/auth-roles";
import { AuthGuardLoading } from "./auth-loading";

type RoleGuardProps = {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
};

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const hasRedirectedRef = useRef(false);

  const isAllowed = Boolean(user && allowedRoles.includes(user.role));
  const ownDashboardPath = user ? getRoleDashboardPath(user.role) : null;

  useEffect(() => {
    if (
      isPending ||
      !user ||
      !ownDashboardPath ||
      isAllowed ||
      hasRedirectedRef.current
    ) {
      return;
    }

    hasRedirectedRef.current = true;
    toast.error(
      "You do not have permission to access that dashboard. Redirecting you to your own dashboard.",
      { id: "role-guard-redirect" }
    );
    router.replace(ownDashboardPath);
  }, [isAllowed, isPending, ownDashboardPath, router, user]);

  if (isPending || !user) {
    return <AuthGuardLoading label="Checking your session..." />;
  }

  if (!isAllowed) {
    return <AuthGuardLoading label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}
