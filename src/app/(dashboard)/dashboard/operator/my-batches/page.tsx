import type { Metadata } from "next";
import { MyBatchesView } from "./my-batches-view";

export const metadata: Metadata = {
  title: "My Batches | KrishiHaat",
  description:
    "Manage your KrishiHaat harvest batches, edit open batches, update delivery status and review buyer orders.",
};

export default function MyBatchesPage() {
  return <MyBatchesView />;
}
