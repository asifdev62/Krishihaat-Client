"use client";

import {
  DashboardStatCard,
  DashboardStatGridSkeleton,
} from "@/components/dashboard/dashboard-stats";
import {
  DashboardErrorPanel,
  DashboardPageHeader,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { getAdminStats } from "@/lib/admin-api";
import type {
  AdminStatsChartPoint,
} from "@/lib/admin-dashboard";
import { formatCurrency, formatNumber } from "@/lib/batches";

type OverviewIconName =
  | "users"
  | "operators"
  | "pending"
  | "batches"
  | "revenue";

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
      {name === "users" ? (
        <>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
          <path d="M16 5.5a3.5 3.5 0 0 1 0 6.5" />
          <path d="M17.5 14.5a5.5 5.5 0 0 1 4 5.5" />
        </>
      ) : null}
      {name === "operators" ? (
        <>
          <path d="M4 20v-2.5A4.5 4.5 0 0 1 8.5 13h7a4.5 4.5 0 0 1 4.5 4.5V20" />
          <circle cx="12" cy="8" r="3.5" />
          <path d="M9.5 8h5" />
          <path d="M12 5.5v5" />
        </>
      ) : null}
      {name === "pending" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </>
      ) : null}
      {name === "batches" ? (
        <>
          <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" />
          <path d="m4 12 8 4.5 8-4.5" />
          <path d="m4 16.5 8 4.5 8-4.5" />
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

function OverviewLoadingSkeleton() {
  return (
    <>
      <DashboardStatGridSkeleton
        label="Loading admin overview statistics..."
        count={5}
        className="sm:grid-cols-2 xl:grid-cols-3"
      />
      <div
        role="status"
        aria-live="polite"
        className="card-surface rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 sm:p-6"
      >
        <span className="sr-only">Loading revenue by category chart...</span>
        <div aria-hidden="true" className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="size-11 animate-pulse rounded-2xl bg-muted" />
            <div className="space-y-2">
              <div className="h-5 w-52 animate-pulse rounded bg-muted" />
              <div className="h-3 w-80 max-w-full animate-pulse rounded bg-muted" />
            </div>
          </div>
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between gap-4">
                <div className="h-4 w-28 animate-pulse rounded bg-muted" />
                <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-2.5 w-full animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function AdminOverviewView() {
  const { state, retry } = useDashboardResource(
    getAdminStats,
    "admin statistics"
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Admin Overview"
        description="Monitor platform-wide users, operators, harvest batches and revenue from one admin overview."
      />

      {state.status === "loading" ? <OverviewLoadingSkeleton /> : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/admin"
        />
      ) : null}

      {state.status === "success" ? (
        <>
          <section
            aria-label="Platform statistics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6"
          >
            <DashboardStatCard
              label="Total Users"
              value={formatNumber(state.data.totalUsers)}
              description="All registered KrishiHaat accounts."
              icon={<OverviewIcon name="users" />}
              tone="blue"
            />
            <DashboardStatCard
              label="Total Operators"
              value={formatNumber(state.data.totalOperators)}
              description="Accounts with the operator role."
              icon={<OverviewIcon name="operators" />}
              tone="primary"
            />
            <DashboardStatCard
              label="Pending Verifications"
              value={formatNumber(state.data.pendingOperatorVerifications)}
              description="Operator accounts awaiting admin verification."
              icon={<OverviewIcon name="pending" />}
              tone="terra"
            />
            <DashboardStatCard
              label="Total Batches"
              value={formatNumber(state.data.totalBatches)}
              description="Harvest batches across every status."
              icon={<OverviewIcon name="batches" />}
              tone="teal"
            />
            <div className="sm:col-span-2 xl:col-span-2 [&>article]:h-full">
              <DashboardStatCard
                label="Total Revenue (BDT)"
                value={formatCurrency(state.data.totalRevenue)}
                description="Total amount from all VALID payments."
                icon={<OverviewIcon name="revenue" />}
                tone="gold"
              />
            </div>
          </section>

          <RevenueByCategoryChart data={state.data.chart.data} />
        </>
      ) : null}
    </div>
  );
}

function RevenueByCategoryChart({
  data,
}: {
  data: AdminStatsChartPoint[];
}) {
  const maxRevenue = data.reduce(
    (highest, point) => Math.max(highest, point.revenue),
    0
  );

  return (
    <section
      aria-labelledby="admin-revenue-chart-heading"
      className="card-surface relative overflow-hidden rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-1 opacity-75"
      />
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-secondary text-primary shadow-xs"
        >
          <OverviewIcon name="revenue" />
        </span>
        <div>
          <h2
            id="admin-revenue-chart-heading"
            className="font-heading text-xl font-semibold tracking-tight text-primary sm:text-2xl"
          >
            Revenue by Crop Category
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Valid payment revenue in BDT grouped by crop category. Bars are
            scaled to the highest-revenue category.
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-10 text-center">
          <h3 className="font-heading text-lg font-semibold tracking-tight text-primary">
            No revenue chart data yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
            Revenue by crop category will appear here once valid payments are
            recorded.
          </p>
        </div>
      ) : (
        <ul
          aria-label="Revenue by crop category"
          className="mt-7 space-y-7"
        >
          {data.map((point, index) => {
            const barWidth =
              maxRevenue > 0
                ? Math.min(
                    100,
                    Math.max(0, (point.revenue / maxRevenue) * 100)
                  )
                : 0;

            return (
              <li key={`${point.category}-${index}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-primary/70"
                    />
                    {point.category}
                  </span>
                  <span className="font-heading text-lg font-semibold tracking-tight text-primary">
                    {formatCurrency(point.revenue)}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="h-3 flex-1 overflow-hidden rounded-full border border-border/50 bg-muted/80 p-0.5"
                  >
                    <div
                      className="dashboard-bar-fill h-full rounded-full shadow-sm"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <span className="w-28 shrink-0 text-right text-xs text-muted-foreground">
                    {formatNumber(point.paymentCount)} valid{" "}
                    {point.paymentCount === 1 ? "payment" : "payments"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
