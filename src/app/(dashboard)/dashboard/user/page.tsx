import type { Metadata } from "next";
import { BuyerOverviewView } from "./overview-view";

export const metadata: Metadata = {
  title: "Buyer Dashboard | KrishiHaat",
  description:
    "View your KrishiHaat order totals, active pre-orders, purchased kilograms and total spend.",
};

export default function UserDashboardPage() {
  return <BuyerOverviewView />;
}
