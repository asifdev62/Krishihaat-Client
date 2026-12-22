import type { Metadata } from "next";
import { AdminBlockedView } from "@/components/admin/admin-blocked-view";

export const metadata: Metadata = {
  title: "All Batches | KrishiHaat Admin",
  description: "Review all harvest batches listed on KrishiHaat.",
};

export default function AdminBatchesPage() {
  return (
    <AdminBlockedView
      title="All Batches"
      description="Review every harvest batch across operators, including crop, harvest date, sold and total quantity, and status."
      titleText="All batches is waiting on a backend endpoint"
      blockerDescription="The backend does not currently expose GET /api/admin/batches. The public GET /api/batches route is limited to open marketplace batches and cannot provide a complete read-only admin listing with sold and remaining quantities. This screen is intentionally left without a workaround."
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
