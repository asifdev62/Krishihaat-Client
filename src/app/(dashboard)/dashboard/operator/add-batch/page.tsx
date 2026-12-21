import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata: Metadata = {
  title: "Add Batch | KrishiHaat",
  description: "Add a new harvest batch to KrishiHaat.",
};

export default function AddBatchPage() {
  return (
    <DashboardPlaceholder
      title="Add harvest batch"
      description="Your operator account is verified. The harvest batch creation form will be added in the next batches task."
    />
  );
}
