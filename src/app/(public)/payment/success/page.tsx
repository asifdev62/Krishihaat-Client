import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGuardLoading } from "@/components/auth/auth-loading";
import { PaymentSuccessView } from "@/components/payment/payment-success-view";

export const metadata: Metadata = {
  title: "Payment Success | KrishiHaat",
  description:
    "View your KrishiHaat pre-order payment result, order status and transaction details.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={<AuthGuardLoading label="Loading your payment result..." />}
    >
      <PaymentSuccessView />
    </Suspense>
  );
}
