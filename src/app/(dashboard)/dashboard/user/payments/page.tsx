import type { Metadata } from "next";
import { BuyerPaymentsView } from "./payments-view";

export const metadata: Metadata = {
  title: "Payment History | KrishiHaat",
  description:
    "Review SSLCommerz payment attempts for your KrishiHaat harvest pre-orders.",
};

export default function BuyerPaymentsPage() {
  return <BuyerPaymentsView />;
}
