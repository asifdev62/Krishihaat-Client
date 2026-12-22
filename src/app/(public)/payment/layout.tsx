import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { RoleGuard } from "@/components/auth/role-guard";

export default function PaymentLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthGuard>
      <RoleGuard allowedRoles={["user"]}>{children}</RoleGuard>
    </AuthGuard>
  );
}
