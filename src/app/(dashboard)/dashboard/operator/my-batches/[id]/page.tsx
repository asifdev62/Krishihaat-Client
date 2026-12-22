import type { Metadata } from "next";
import { BatchOrdersView } from "./batch-orders-view";

export const metadata: Metadata = {
  title: "Batch Orders | KrishiHaat",
  description:
    "Review buyer orders, delivery details and summary totals for a KrishiHaat harvest batch.",
};

export default async function OperatorBatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BatchOrdersView batchId={id} />;
}
