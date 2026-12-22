import type { Metadata } from "next";
import { BuyerOrdersView } from "./orders-view";

export const metadata: Metadata = {
  title: "My Orders | KrishiHaat",
  description:
    "View your KrishiHaat pre-orders, delivery progress, order status and payment status.",
};

export default function BuyerOrdersPage() {
  return <BuyerOrdersView />;
}
