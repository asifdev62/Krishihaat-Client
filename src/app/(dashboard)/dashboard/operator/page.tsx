import type { Metadata } from "next";
import { OperatorOverviewView } from "./overview-view";

export const metadata: Metadata = {
  title: "Operator Dashboard | KrishiHaat",
  description:
    "View your KrishiHaat operator batch totals, open harvests, kilograms sold and revenue.",
};

export default function OperatorDashboardPage() {
  return <OperatorOverviewView />;
}
