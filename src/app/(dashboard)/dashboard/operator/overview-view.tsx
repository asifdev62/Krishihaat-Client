"use client";

import Link from "next/link";
import { cn } from "cn";
import {
  DashboardStatCard,
  DashboardStatGridSkeleton,
} from "@/components/dashboard/dashboard-stats";
import {
  DashboardErrorPanel,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import {
  formatCurrency,
  formatKg,
  formatNumber,
} from "@/lib/batches";
import { getOperatorStats } from "@/lib/operator-batches-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const addBatchLink = (
  <Link
    href="/dashboard/operator/add-batch"
    className={cn(
      buttonVariants({ variant: "default", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    Add Batch
  </Link>
);

const myBatchesLink = (
  <Link
    href="/dashboard/operator/my-batches"
    className={cn(
      buttonVariants({ variant: "outline", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    My Batches
  </Link>
);

type OverviewIconName = "batches" | "open" | "kg" | "revenue";

function OverviewIcon({ name }: { name: OverviewIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="size-5"
    >
      {name === "batches" ? (
        <>
          <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" />
          <path d="m4 12 8 4.5 8-4.5" />
          <path d="m4 16.5 8 4.5 8-4.5" />
        </>
      ) : null}
      {name === "open" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </>
      ) : null}
      {name === "kg" ? (
        <>
          <path d="M12 3.5c3.2 0 5.8 2.4 5.8 5.8 0 4.2-2.4 7.3-5.8 10.2-3.4-2.9-5.8-6-5.8-10.2 0-3.4 2.6-5.8 5.8-5.8Z" />
          <path d="M9.3 9.3h5.4" />
          <path d="M12 9.3v5.2" />
        </>
      ) : null}
      {name === "revenue" ? (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M3.5 10h17" />
          <path d="M15.5 14.5h2" />
        </>
      ) : null}
    </svg>
  );
}

export function OperatorOverviewView() {
  const { user } = useAuth();

  if (!user || user.role !== "operator") {
    return null;
  }

  if (!user.isVerified) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <DashboardPageHeader
          title="Operator Overview"
          description="Track your harvest batches, pre-order sales and revenue once your operator account has been verified by an admin."
        />
        <DashboardStatePanel
          title="Verification pending"
          description="Your account is waiting for admin verification. Batch creation and batch management are unavailable until an admin verifies your account. Once verified, your live batch totals, open harvests, kilograms sold and revenue will appear here."
        />
      </div>
    );
  }

  return <VerifiedOperatorOverview />;
}

function VerifiedOperatorOverview() {
  const { state, retry } = useDashboardResource(
    getOperatorStats,
    "operator statistics"
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Operator Overview"
        description="Track your harvest batches, pre-order sales and revenue at a glance. Only verified operator accounts can access live batch statistics."
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            {addBatchLink}
            {myBatchesLink}
          </div>
        }
      />

      {state.status === "loading" ? (
        <DashboardStatGridSkeleton label="Loading operator statistics..." />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/operator"
          secondaryAction={myBatchesLink}
        />
      ) : null}

      {state.status === "success" ? (
        <>
          <section
            aria-label="Operator statistics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <DashboardStatCard
              label="Total Batches"
              value={formatNumber(state.data.totalBatches)}
              description="All harvest batches created by your operator account."
              icon={<OverviewIcon name="batches" />}
            />
            <DashboardStatCard
              label="Open Batches"
              value={formatNumber(state.data.openBatches)}
              description="Batches currently accepting pre-orders from buyers."
              icon={<OverviewIcon name="open" />}
            />
            <DashboardStatCard
              label="Total Kg Sold"
              value={formatKg(state.data.totalKgSold)}
              description="Paid order quantity across all your harvest batches."
              icon={<OverviewIcon name="kg" />}
            />
            <DashboardStatCard
              label="Total Revenue (BDT)"
              value={formatCurrency(state.data.totalRevenue)}
              description="Total paid revenue from valid payments across your batches."
              icon={<OverviewIcon name="revenue" />}
            />
          </section>

          <section
            aria-labelledby="operator-quick-actions-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="operator-quick-actions-heading"
                  className="font-heading text-xl font-semibold tracking-tight text-primary"
                >
                  Manage your harvests
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Create a new harvest batch or open My Batches to edit details,
                  update delivery status, review orders and manage cancellation.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                {addBatchLink}
                {myBatchesLink}
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
