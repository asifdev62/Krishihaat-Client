import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata: Metadata = {
  title: "Operator Dashboard | KrishiHaat",
  description: "Access your KrishiHaat operator dashboard.",
};

export default function OperatorDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Operator dashboard"
      description="Manage your harvest batches from this workspace. New operator accounts must be verified by an admin before batches can be added."
    />
  );
}
