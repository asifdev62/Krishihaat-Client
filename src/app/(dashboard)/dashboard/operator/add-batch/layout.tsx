import type { ReactNode } from "react";
import { VerifiedOperatorGuard } from "@/components/auth/verified-operator-guard";

export default function AddBatchLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <VerifiedOperatorGuard>{children}</VerifiedOperatorGuard>;
}
