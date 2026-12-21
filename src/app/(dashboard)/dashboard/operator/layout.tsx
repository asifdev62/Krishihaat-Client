import type { ReactNode } from "react";
import { OperatorVerificationBanner } from "@/components/auth/operator-verification-banner";
import { RoleGuard } from "@/components/auth/role-guard";

export default function OperatorDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <RoleGuard allowedRoles={["operator"]}>
      <OperatorVerificationBanner />
      {children}
    </RoleGuard>
  );
}
