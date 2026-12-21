import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata: Metadata = {
  title: "Buyer Dashboard | KrishiHaat",
  description: "Access your KrishiHaat buyer dashboard.",
};

export default function UserDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Buyer dashboard"
      description="Welcome to KrishiHaat. Your orders and payment history will be available here as those features are added."
    />
  );
}
