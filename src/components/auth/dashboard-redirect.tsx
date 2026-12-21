"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { getRoleDashboardPath } from "@/lib/auth-roles";
import { AuthGuardLoading } from "@/components/auth/auth-loading";

export function DashboardRedirect() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      return;
    }

    router.replace(getRoleDashboardPath(user.role));
  }, [router, user]);

  return <AuthGuardLoading label="Redirecting to your dashboard..." />;
}
