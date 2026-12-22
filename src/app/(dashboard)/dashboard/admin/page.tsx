import type { Metadata } from "next";
import { AdminBlockedView } from "@/components/admin/admin-blocked-view";

export const metadata: Metadata = {
  title: "Admin Dashboard | KrishiHaat",
  description: "Access the KrishiHaat admin dashboard.",
};

export default function AdminDashboardPage() {
  return (
    <AdminBlockedView
      title="Admin Overview"
      description="Monitor platform-wide users, operators, harvest batches and revenue from one admin overview."
      titleText="Admin overview is waiting on backend contracts"
      blockerDescription="The backend does not currently expose GET /api/admin/stats or a chart aggregation payload. To avoid inventing stats or mock production data, this overview is not populated yet. The crop catalogue, user management and transaction screens are available from the admin navigation."
      links={[
        { href: "/dashboard/admin/crops", label: "Manage Crops" },
        { href: "/dashboard/admin/users", label: "Manage Users" },
        {
          href: "/dashboard/admin/transactions",
          label: "View Transactions",
        },
      ]}
    />
  );
}
