import type { Metadata } from "next";
import { AdminTransactionsView } from "./transactions-view";

export const metadata: Metadata = {
  title: "Transactions | KrishiHaat Admin",
  description:
    "Review KrishiHaat payment transactions, filter by payment status and inspect total valid revenue.",
};

export default function AdminTransactionsPage() {
  return <AdminTransactionsView />;
}
