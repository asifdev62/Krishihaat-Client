import type { Metadata } from "next";
import { AdminBatchesView } from "./batches-view";

export const metadata: Metadata = {
  title: "All Batches | KrishiHaat Admin",
  description: "Review all harvest batches listed on KrishiHaat.",
};

export default function AdminBatchesPage() {
  return <AdminBatchesView />;
}
