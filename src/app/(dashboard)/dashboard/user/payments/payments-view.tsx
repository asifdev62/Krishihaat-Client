"use client";

import Link from "next/link";
import { cn } from "cn";
import { PaymentRecordStatusBadge } from "@/components/dashboard/buyer-status-badges";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { buttonVariants } from "@/components/ui/button";
import { formatCurrency } from "@/lib/batches";
import {
  formatPaymentDate,
  type BuyerPayment,
} from "@/lib/payments";
import { getMyPayments } from "@/lib/payments-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const myOrdersAction = (
  <Link
    href="/dashboard/user/orders"
    className={cn(
      buttonVariants({ variant: "outline", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    My Orders
  </Link>
);

function BatchReference({ payment }: { payment: BuyerPayment }) {
  if (!payment.batchId) {
    return (
      <span className="text-xs text-muted-foreground">
        Batch reference unavailable
      </span>
    );
  }

  return (
    <Link
      href={`/batches/${encodeURIComponent(payment.batchId)}`}
      title={`Batch ${payment.batchId}`}
      className={cn(
        "rounded-sm font-mono text-[0.68rem] text-muted-foreground decoration-primary/40 underline-offset-4 transition-colors hover:text-primary hover:underline",
        focusRing
      )}
    >
      Batch {payment.batchId.slice(-8).toUpperCase()}
    </Link>
  );
}

function PaymentMethod({ payment }: { payment: BuyerPayment }) {
  if (!payment.cardType) {
    return <span className="text-muted-foreground">Not recorded</span>;
  }

  return <span className="text-foreground">{payment.cardType}</span>;
}

export function BuyerPaymentsView() {
  const { state, retry } = useDashboardResource(
    getMyPayments,
    "payment history"
  );

  const browseAction = (
    <Link
      href="/batches"
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        focusRing,
        "h-10 w-full px-5 text-sm sm:w-auto"
      )}
    >
      Browse Harvests
    </Link>
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Payment History"
        description="Review every payment attempt for your harvest pre-orders, including successful, failed and cancelled transactions."
        action={myOrdersAction}
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton
          label="Loading your payment history..."
          rows={4}
        />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/user/payments"
          secondaryAction={browseAction}
        />
      ) : null}

      {state.status === "success" ? (
        <PaymentsContent payments={state.data} />
      ) : null}
    </div>
  );
}

function PaymentsContent({ payments }: { payments: BuyerPayment[] }) {
  if (payments.length === 0) {
    return (
      <DashboardStatePanel
        title="No payment history yet"
        description="Your SSLCommerz payment attempts will appear here after you start checkout for a harvest pre-order."
        action={
          <>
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
            {myOrdersAction}
          </>
        }
      />
    );
  }

  return (
    <>
      <section
        aria-label="Payment history table"
        className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[62rem] border-collapse text-left text-sm">
            <caption className="sr-only">Your payment history</caption>
            <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Crop / Batch
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-right font-semibold"
                >
                  Amount
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Transaction ID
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
                  <td className="px-5 py-4">
                    <p className="font-semibold text-foreground">
                      {payment.cropName || "Harvest payment"}
                    </p>
                    <div className="mt-0.5">
                      <BatchReference payment={payment} />
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold whitespace-nowrap text-foreground">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="max-w-60 px-5 py-4">
                    <span className="font-mono text-xs leading-5 break-all text-foreground">
                      {payment.tranId || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <PaymentMethod payment={payment} />
                  </td>
                  <td className="px-5 py-4">
                    <PaymentRecordStatusBadge status={payment.status} />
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

      <section aria-label="Payment history list" className="lg:hidden">
        <ul className="space-y-4">
          {payments.map((payment) => (
            <li key={payment._id}>
              <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-heading text-lg leading-snug font-semibold tracking-tight text-primary">
                      {payment.cropName || "Harvest payment"}
                    </h2>
                    <div className="mt-1">
                      <BatchReference payment={payment} />
                    </div>
                  </div>
                  <PaymentRecordStatusBadge status={payment.status} />
                </div>

                <p className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground">
                  {formatCurrency(payment.amount)}
                </p>

                <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm sm:grid-cols-2">
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Transaction ID
                    </dt>
                    <dd className="mt-1 font-mono text-xs leading-5 break-all text-foreground">
                      {payment.tranId || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Payment method
                    </dt>
                    <dd className="mt-1">
                      <PaymentMethod payment={payment} />
                    </dd>
                  </div>
                  <div>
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
          ))}
        </ul>
      </section>
    </>
  );
}
