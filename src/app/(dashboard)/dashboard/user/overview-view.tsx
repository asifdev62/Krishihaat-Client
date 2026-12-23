"use client";

import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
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
import { calculateBuyerOrderStats } from "@/lib/buyer-dashboard";
import {
  formatCurrency,
  formatKg,
  formatNumber,
} from "@/lib/batches";
import { getMyOrders } from "@/lib/orders-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type StatIconName = "orders" | "active" | "kg" | "spent";

function StatIcon({ name }: { name: StatIconName }) {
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
      {name === "orders" ? (
        <>
          <rect x="5" y="4" width="14" height="17" rx="2.5" />
          <path d="M9 4.5h6" />
          <path d="M9 10h6" />
          <path d="M9 14h6" />
          <path d="M9 18h4" />
        </>
      ) : name === "active" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5V12l3 2" />
        </>
      ) : name === "kg" ? (
        <>
          <path d="M5 20 7.5 8h9L19 20H5Z" />
          <path d="M9 8a3 3 0 0 1 6 0" />
          <path d="M12 4v1.5" />
        </>
      ) : (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="M2.5 10h19" />
          <path d="M6.5 15h4" />
        </>
      )}
    </svg>
  );
}

const browseAction = (
  <Link
    href="/batches"
    className={cn(
      buttonVariants({ variant: "outline", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    Browse Harvests
  </Link>
);

export function BuyerOverviewView() {
  const { state, retry } = useDashboardResource(getMyOrders, "orders");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Buyer overview"
        description="A quick summary of your harvest pre-orders, active deliveries and completed purchases."
        action={browseAction}
      />

      {state.status === "loading" ? (
        <DashboardStatGridSkeleton label="Loading your order summary..." />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/user"
        />
      ) : null}

      {state.status === "success" ? (
        <OverviewContent orders={state.data} />
      ) : null}
    </div>
  );
}

function OverviewContent({
  orders,
}: {
  orders: Awaited<ReturnType<typeof getMyOrders>>;
}) {
  const stats = calculateBuyerOrderStats(orders);
  const paidOrderLabel = `${formatNumber(stats.paidOrdersCount)} successfully paid ${
    stats.paidOrdersCount === 1 ? "order" : "orders"
  }`;

  return (
    <>
      <section
        aria-label="Order summary statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardStatCard
          label="Total Orders"
          value={formatNumber(stats.totalOrders)}
          description="All pre-orders placed with your buyer account."
          icon={<StatIcon name="orders" />}
          tone="blue"
        />
        <DashboardStatCard
          label="Active Orders"
          value={formatNumber(stats.activeOrders)}
          description="Orders currently confirmed or dispatched."
          icon={<StatIcon name="active" />}
          tone="primary"
        />
        <DashboardStatCard
          label="Total Kg Purchased"
          value={formatKg(stats.totalKgPurchased)}
          description={`Calculated from ${paidOrderLabel}.`}
          icon={<StatIcon name="kg" />}
          tone="teal"
        />
        <DashboardStatCard
          label="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          description="Total paid amount across successfully paid orders."
          icon={<StatIcon name="spent" />}
          tone="gold"
        />
      </section>

      {orders.length === 0 ? (
        <DashboardStatePanel
          title="No orders yet"
          description="When you pre-order a harvest, your order summary and payment progress will appear here."
          action={
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-10 px-5 text-sm"
              )}
            >
              Browse Harvests
            </Link>
          }
        />
      ) : (
        <section className="card-surface relative overflow-hidden rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 sm:p-6">
          <div
            aria-hidden="true"
            className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-1 opacity-80"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase">
                Quick access
              </p>
              <h2 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-primary">
                Manage your purchases
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                Review order progress and track every payment attempt from your
                buyer dashboard.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/dashboard/user/orders"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-10 px-4 text-sm"
                )}
              >
                View My Orders
              </Link>
              <Link
                href="/dashboard/user/payments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-10 px-4 text-sm"
                )}
              >
                Payment History
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
