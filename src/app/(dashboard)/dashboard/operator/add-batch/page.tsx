import type { Metadata } from "next";
import { AddBatchView } from "./add-batch-view";

export const metadata: Metadata = {
  title: "Add Batch | KrishiHaat",
  description: "Add a new harvest batch to KrishiHaat.",
};

export default function AddBatchPage() {
  return <AddBatchView />;
}
