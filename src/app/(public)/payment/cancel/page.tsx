import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuardLoading } from "@/components/auth/auth-loading";
import { PaymentOutcomeView } from "@/components/payment/payment-outcome-view";

export const metadata: Metadata = {
  title: "Payment Cancelled | KrishiHaat",
  description:
    "Your KrishiHaat payment was cancelled. No successful charge was recorded.",
};

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<AuthGuardLoading label="Checking payment result..." />}>
      <PaymentOutcomeView outcome="cancel" />
    </Suspense>
  );
}
