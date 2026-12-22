import type { Metadata } from "next";
import { AdminCropsView } from "./crops-view";

export const metadata: Metadata = {
  title: "Manage Crops | KrishiHaat Admin",
  description:
    "Add, edit, activate, deactivate and delete crops in the KrishiHaat master crop catalogue.",
};

export default function AdminCropsPage() {
  return <AdminCropsView />;
}
