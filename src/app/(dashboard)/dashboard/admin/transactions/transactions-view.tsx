"use client";

import { useCallback, useState } from "react";
import { cn } from "cn";
import { PaymentRecordStatusBadge } from "@/components/dashboard/buyer-status-badges";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stats";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { Button } from "@/components/ui/button";
import { getAdminPayments } from "@/lib/admin-api";
import {
  type AdminPayment,
  type AdminPaymentStatusFilter,
  type AdminPaymentsListing,
} from "@/lib/admin-dashboard";
import { formatCurrency } from "@/lib/batches";
import { formatPaymentDate } from "@/lib/payments";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const STATUS_FILTERS: ReadonlyArray<{
  value: AdminPaymentStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function RevenueIcon() {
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
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </svg>
  );
}

export function AdminTransactionsView() {
  const [statusFilter, setStatusFilter] =
    useState<AdminPaymentStatusFilter>("all");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Transactions"
        description="Review payment records across KrishiHaat and track total revenue collected from valid transactions."
      />

      <section aria-label="Transaction filters">
        <div
          role="group"
          aria-label="Filter transactions by payment status"
          className="flex flex-wrap gap-2"
        >
          {STATUS_FILTERS.map((filter) => {
            const isActive = filter.value === statusFilter;

            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(filter.value)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  focusRing
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      <AdminTransactionsResource
        key={statusFilter}
        statusFilter={statusFilter}
        onShowAll={() => setStatusFilter("all")}
      />
    </div>
  );
}

function AdminTransactionsResource({
  statusFilter,
  onShowAll,
}: {
  statusFilter: AdminPaymentStatusFilter;
  onShowAll: () => void;
}) {
  const loadPayments = useCallback(
    () =>
      getAdminPayments(statusFilter === "all" ? undefined : statusFilter),
    [statusFilter]
  );
  const { state, retry } = useDashboardResource(loadPayments, "transactions");

  if (state.status === "loading") {
    return (
      <DashboardListSkeleton label="Loading transactions..." rows={4} />
    );
  }

  if (state.status === "error") {
    return (
      <DashboardErrorPanel
        error={state.error}
        onRetry={retry}
        signInRedirect="/dashboard/admin/transactions"
      />
    );
  }

  return (
    <TransactionsContent
      listing={state.data}
      activeFilter={statusFilter}
      onShowAll={onShowAll}
    />
  );
}

function TransactionsContent({
  listing,
  activeFilter,
  onShowAll,
}: {
  listing: AdminPaymentsListing;
  activeFilter: AdminPaymentStatusFilter;
  onShowAll: () => void;
}) {
  const { payments, totalValidRevenue } = listing;
  const activeFilterLabel =
    STATUS_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  const transactionCountLabel = `${activeFilter === "all" ? "" : `${activeFilterLabel.toLowerCase()} `}${payments.length === 1 ? "transaction" : "transactions"}`;

  return (
    <>
      <section aria-label="Revenue summary" className="max-w-md">
        <DashboardStatCard
          label="Total Valid Revenue (BDT)"
          value={formatCurrency(totalValidRevenue)}
          description="Total amount from all VALID payments. This total is independent of the selected status filter."
          icon={<RevenueIcon />}
          tone="gold"
        />
      </section>

      {payments.length === 0 ? (
        activeFilter === "all" ? (
          <DashboardStatePanel
            title="No transactions yet"
            description="Payment records will appear here as buyers complete or attempt checkout."
          />
        ) : (
          <DashboardStatePanel
            title={`No ${activeFilterLabel.toLowerCase()} transactions`}
            description={`There are no ${activeFilterLabel.toLowerCase()} payment records right now.`}
            action={
              <Button
                type="button"
                size="lg"
                onClick={onShowAll}
                className={cn("h-10 px-5 text-sm", focusRing)}
              >
                Show all transactions
              </Button>
            }
          />
        )
      ) : (
        <>
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-muted-foreground"
          >
            Showing {payments.length} {transactionCountLabel}
          </p>

          <section
            aria-label="Transactions table"
            className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[78rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  Payment transactions with buyer, operator, crop, amount,
                  payment method, status and date
                </caption>
                <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Transaction ID
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Buyer
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Operator
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Crop
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Amount
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Payment method
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20"
                    >
                      <td className="max-w-[14rem] px-5 py-4">
                        <span className="font-mono text-xs break-all text-foreground">
                          {payment.tranId || "Not available"}
                        </span>
                      </td>
                      <td className="max-w-[14rem] px-5 py-4">
                        <span
                          className="text-sm break-all text-foreground"
                          title={payment.buyerEmail || undefined}
                        >
                          {payment.buyerEmail || "Unavailable"}
                        </span>
                      </td>
                      <td className="max-w-[14rem] px-5 py-4">
                        <span
                          className="text-sm break-all text-foreground"
                          title={payment.operatorEmail || undefined}
                        >
                          {payment.operatorEmail || "Unavailable"}
                        </span>
                      </td>
                      <td className="max-w-[12rem] px-5 py-4">
                        <span className="text-sm text-foreground">
                          {payment.cropName || "Unavailable"}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-semibold text-foreground">
                          {formatCurrency(payment.amount)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-muted-foreground">
                        {payment.cardType || "Not recorded"}
                      </td>
                      <td className="px-5 py-4">
                        <PaymentRecordStatusBadge
                          status={payment.status}
                        />
                      </td>
                      <td className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                        {formatPaymentDate(payment.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="Transactions list" className="lg:hidden">
            <ul className="space-y-4">
              {payments.map((payment) => (
                <TransactionCard key={payment._id} payment={payment} />
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

function TransactionCard({ payment }: { payment: AdminPayment }) {
  return (
    <li>
      <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Transaction ID
            </p>
            <p className="mt-1 font-mono text-xs break-all text-foreground">
              {payment.tranId || "Not available"}
            </p>
          </div>
          <PaymentRecordStatusBadge status={payment.status} />
        </div>

        <p className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
          {formatCurrency(payment.amount)}
        </p>

        <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Buyer
            </dt>
            <dd className="mt-1 break-all text-foreground">
              {payment.buyerEmail || "Unavailable"}
            </dd>
          </div>
          <div>
            <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Operator
            </dt>
            <dd className="mt-1 break-all text-foreground">
              {payment.operatorEmail || "Unavailable"}
            </dd>
          </div>
          <div>
            <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Crop
            </dt>
            <dd className="mt-1 text-foreground">
              {payment.cropName || "Unavailable"}
            </dd>
          </div>
          <div>
            <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Payment method
            </dt>
            <dd className="mt-1 text-foreground">
              {payment.cardType || "Not recorded"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Date
            </dt>
            <dd className="mt-1 text-foreground">
              {formatPaymentDate(payment.createdAt)}
            </dd>
          </div>
        </dl>
      </article>
    </li>
  );
}
