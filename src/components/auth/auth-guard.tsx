"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { buildSignInPath } from "@/lib/auth-roles";
import { AuthLoadingScreen } from "./auth-loading";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isPending } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isPending || user) {
      return;
    }

    const search =
      typeof window === "undefined" ? "" : window.location.search;
    const hash = typeof window === "undefined" ? "" : window.location.hash;
    const intendedDestination = `${pathname}${search}${hash}`;

    router.replace(buildSignInPath(intendedDestination));
  }, [isPending, pathname, router, user]);

  if (isPending || !user) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
