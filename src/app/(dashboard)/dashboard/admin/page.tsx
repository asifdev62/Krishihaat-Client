import type { Metadata } from "next";
import { AdminOverviewView } from "./overview-view";

export const metadata: Metadata = {
  title: "Admin Dashboard | KrishiHaat",
  description: "Access the KrishiHaat admin dashboard.",
};

export default function AdminDashboardPage() {
  return <AdminOverviewView />;
}
