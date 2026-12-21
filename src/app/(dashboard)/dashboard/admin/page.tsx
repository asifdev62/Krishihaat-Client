import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata: Metadata = {
  title: "Admin Dashboard | KrishiHaat",
  description: "Access the KrishiHaat admin dashboard.",
};

export default function AdminDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Admin dashboard"
      description="Manage crops, users, harvest batches, and transactions from the admin workspace."
    />
  );
}
