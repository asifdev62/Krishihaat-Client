"use client";

import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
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

function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: StatIconName;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl leading-none font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-secondary text-primary"
        >
          <StatIcon name={icon} />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </article>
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
        <section
          role="status"
          aria-live="polite"
          aria-label="Loading order summary"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <span className="sr-only">Loading your order summary...</span>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-3">
                  <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-8 w-28 animate-pulse rounded bg-muted" />
                </div>
                <div className="size-10 animate-pulse rounded-xl bg-muted" />
              </div>
              <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </section>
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
        <StatCard
          label="Total Orders"
          value={formatNumber(stats.totalOrders)}
          description="All pre-orders placed with your buyer account."
          icon="orders"
        />
        <StatCard
          label="Active Orders"
          value={formatNumber(stats.activeOrders)}
          description="Orders currently confirmed or dispatched."
          icon="active"
        />
        <StatCard
          label="Total Kg Purchased"
          value={formatKg(stats.totalKgPurchased)}
          description={`Calculated from ${paidOrderLabel}.`}
          icon="kg"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          description="Total paid amount across successfully paid orders."
          icon="spent"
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
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight text-primary">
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
