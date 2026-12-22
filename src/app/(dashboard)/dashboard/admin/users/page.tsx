import type { Metadata } from "next";
import { AdminUsersView } from "./users-view";

export const metadata: Metadata = {
  title: "Manage Users | KrishiHaat Admin",
  description:
    "Review KrishiHaat users by role and verify or unverify operator accounts.",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
