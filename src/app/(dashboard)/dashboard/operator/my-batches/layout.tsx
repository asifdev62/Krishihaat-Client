import type { ReactNode } from "react";
import { VerifiedOperatorGuard } from "@/components/auth/verified-operator-guard";

export default function MyBatchesLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <VerifiedOperatorGuard>{children}</VerifiedOperatorGuard>;
}
