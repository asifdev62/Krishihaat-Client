import type { Metadata } from "next";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = {
  title: "My Profile | KrishiHaat",
  description: "View and manage your KrishiHaat account details.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
