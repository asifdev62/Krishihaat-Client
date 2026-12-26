import { NotFoundContent } from "@/components/common/not-found-content";

export default function DashboardNotFound() {
  return (
    <NotFoundContent
      title="This dashboard page doesn't exist"
      description="The workspace page you are looking for may have moved or is not available for your role. Use the sidebar to continue managing your KrishiHaat activity."
    />
  );
}
