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

type OverviewIconName = "batches" | "open" | "kg" | "revenue" | "add";

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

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
      {name === "add" ? (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </>
      ) : null}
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
              tone="primary"
            />
            <DashboardStatCard
              label="Open Batches"
              value={formatNumber(state.data.openBatches)}
              description="Batches currently accepting pre-orders from buyers."
              icon={<OverviewIcon name="open" />}
              tone="blue"
            />
            <DashboardStatCard
              label="Total Kg Sold"
              value={formatKg(state.data.totalKgSold)}
              description="Paid order quantity across all your harvest batches."
              icon={<OverviewIcon name="kg" />}
              tone="teal"
            />
            <DashboardStatCard
              label="Total Revenue (BDT)"
              value={formatCurrency(state.data.totalRevenue)}
              description="Total paid revenue from valid payments across your batches."
              icon={<OverviewIcon name="revenue" />}
              tone="gold"
            />
          </section>

          <section
            aria-labelledby="operator-quick-actions-heading"
            className="space-y-4"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase">
                <span
                  aria-hidden="true"
                  className="h-px w-5 bg-brand-gold"
                />
                Harvest operations
              </p>
              <h2
                id="operator-quick-actions-heading"
                className="mt-1.5 font-heading text-2xl font-semibold tracking-tight text-primary"
              >
                Manage your harvests
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                Create a new harvest batch or manage existing listings, update
                delivery status, review buyer orders and handle cancellations.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Link
                href="/dashboard/operator/add-batch"
                className={cn(
                  "card-surface group relative overflow-hidden rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg sm:p-6",
                  focusRing
                )}
              >
                <div
                  aria-hidden="true"
                  className="accent-rule absolute inset-x-0 top-0 h-1 opacity-80"
                />
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm shadow-primary/20">
                    <OverviewIcon name="add" />
                  </span>
                  <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-primary shadow-xs transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowRightIcon className="size-4" />
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold tracking-tight text-primary">
                  Add a harvest batch
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
                  List a new upcoming harvest with crop, farm details, quantity,
                  price per kg and expected harvest date.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Create batch
                  <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                href="/dashboard/operator/my-batches"
                className={cn(
                  "card-surface group relative overflow-hidden rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg sm:p-6",
                  focusRing
                )}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-brand-gold"
                />
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-secondary text-primary shadow-xs">
                    <OverviewIcon name="batches" />
                  </span>
                  <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-primary shadow-xs transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowRightIcon className="size-4" />
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold tracking-tight text-primary">
                  Manage your batches
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
                  Review batch performance, update details, move delivery
                  status forward and inspect buyer orders.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Open my batches
                  <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
