import type { Metadata } from "next";
import { DashboardRedirect } from "@/components/auth/dashboard-redirect";

export const metadata: Metadata = {
  title: "Dashboard | KrishiHaat",
  description: "Access your KrishiHaat dashboard.",
};

export default function DashboardPage() {
  return <DashboardRedirect />;
}
