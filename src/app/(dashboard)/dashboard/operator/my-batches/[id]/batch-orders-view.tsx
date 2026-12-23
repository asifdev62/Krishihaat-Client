"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { cn } from "cn";
import {
  OrderPaymentStatusBadge,
  OrderStatusBadge,
} from "@/components/dashboard/buyer-status-badges";
import {
  DashboardStatCard,
  DashboardStatGridSkeleton,
} from "@/components/dashboard/dashboard-stats";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { BatchActions } from "@/components/operator/batch-actions";
import { BatchStatusBadge } from "@/components/operator/batch-status-badge";
import { BatchThumbnail } from "@/components/operator/batch-thumbnail";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
  formatNumber,
  type Batch,
} from "@/lib/batches";
import {
  formatOperatorDate,
  type OperatorBatchOrder,
  type OperatorBatchOrdersResult,
} from "@/lib/operator-dashboard";
import { getOperatorBatchDetails } from "@/lib/operator-batches-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const backToBatchesLink = (
  <Link
    href="/dashboard/operator/my-batches"
    className={cn(
      buttonVariants({ variant: "outline", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    Back to My Batches
  </Link>
);

type SummaryIconName = "orders" | "kg" | "remaining" | "revenue";

function SummaryIcon({ name }: { name: SummaryIconName }) {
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
          <path d="M7 4.5h10l2 3v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5v-11l2-3Z" />
          <path d="M5 8h14" />
          <path d="M9 12h6" />
          <path d="M9 16h4" />
        </>
      ) : null}
      {name === "kg" ? (
        <>
          <path d="M12 3.5c3.2 0 5.8 2.4 5.8 5.8 0 4.2-2.4 7.3-5.8 10.2-3.4-2.9-5.8-6-5.8-10.2 0-3.4 2.6-5.8 5.8-5.8Z" />
          <path d="M9.3 9.3h5.4" />
          <path d="M12 9.3v5.2" />
        </>
      ) : null}
      {name === "remaining" ? (
        <>
          <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" />
          <path d="M4 12l8 4.5 8-4.5" />
          <path d="M4 16.5 12 21l8-4.5" />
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

type BatchOrdersData = {
  batch: Batch;
  orders: OperatorBatchOrdersResult;
};

export function BatchOrdersView({ batchId }: { batchId: string }) {
  const router = useRouter();
  const loadBatchDetails = useCallback(
    () => getOperatorBatchDetails(batchId),
    [batchId]
  );
  const { state, retry, refresh, isRefreshing } = useDashboardResource(
    loadBatchDetails,
    "batch orders"
  );

  const handleBatchDeleted = useCallback(() => {
    router.push("/dashboard/operator/my-batches");
    router.refresh();
  }, [router]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Batch Details & Orders"
        description="Review buyer orders, delivery information and summary totals for this harvest batch. Buyer contact details are limited to fulfilment information only."
        action={backToBatchesLink}
      />

      {state.status === "loading" ? (
        <div className="space-y-4">
          <DashboardStatGridSkeleton
            label="Loading batch orders summary..."
            count={4}
          />
          <DashboardListSkeleton label="Loading buyer orders..." rows={3} />
        </div>
      ) : null}

      {state.status === "error" ? (
        state.error.status === 404 ? (
          <DashboardStatePanel
            tone="error"
            title="Batch not found"
            description={
              state.error.message ||
              "This batch could not be found. It may have already been deleted."
            }
            action={
              <>
                <Button
                  type="button"
                  size="lg"
                  onClick={retry}
                  className={cn("h-10 px-5 text-sm", focusRing)}
                >
                  Try again
                </Button>
                {backToBatchesLink}
              </>
            }
          />
        ) : (
          <DashboardErrorPanel
            error={state.error}
            onRetry={retry}
            signInRedirect={`/dashboard/operator/my-batches/${encodeURIComponent(
              batchId
            )}`}
            secondaryAction={backToBatchesLink}
          />
        )
      ) : null}

      {state.status === "success" ? (
        <BatchOrdersContent
          data={state.data}
          onChanged={refresh}
          onDeleted={handleBatchDeleted}
          isRefreshing={isRefreshing}
        />
      ) : null}
    </div>
  );
}

function BatchOrdersContent({
  data,
  onChanged,
  onDeleted,
  isRefreshing,
}: {
  data: BatchOrdersData;
  onChanged: () => void;
  onDeleted: () => void;
  isRefreshing: boolean;
}) {
  const { batch, orders } = data;
  const { summary } = orders;

  return (
    <>
      <section
        aria-labelledby="batch-overview-heading"
        className="card-surface relative overflow-hidden rounded-[1.75rem] border border-border/80 p-5 shadow-md shadow-primary/5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
            <BatchThumbnail
              image={batch.image}
              className="h-40 w-full sm:size-28"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <BatchStatusBadge status={batch.status} />
                <span className="text-xs font-medium text-muted-foreground">
                  {batch.cropName || "Uncategorised crop"}
                  {batch.category ? ` · ${batch.category}` : ""}
                </span>
              </div>
              <h2
                id="batch-overview-heading"
                className="mt-2 font-heading text-2xl font-semibold tracking-tight text-primary"
              >
                {batch.title}
              </h2>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    District
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {batch.district || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Harvest date
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatHarvestDate(batch.harvestDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Price per kg
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatCurrency(batch.pricePerKg)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Available quantity
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatKg(batch.availableKg)} of {formatKg(batch.totalKg)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Minimum order
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatKg(batch.minOrderKg)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Delivery charge
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatCurrency(batch.deliveryCharge)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <p
            role="status"
            aria-live="polite"
            className="text-xs leading-5 text-muted-foreground"
          >
            {isRefreshing
              ? "Refreshing batch details and orders..."
              : "Available actions depend on the batch status. Open batches can be edited, dispatched, cancelled or deleted."}
          </p>
          <div className="mt-3">
            <BatchActions
              batch={batch}
              onChanged={onChanged}
              onDeleted={onDeleted}
              showOrdersLink={false}
            />
          </div>
        </div>
      </section>

      <section
        aria-label="Batch order summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <DashboardStatCard
          label="Total Orders"
          value={formatNumber(summary.totalOrders)}
          description="All buyer orders recorded for this harvest batch."
          icon={<SummaryIcon name="orders" />}
          tone="blue"
        />
        <DashboardStatCard
          label="Total Kg Sold"
          value={formatKg(summary.totalKgSold)}
          description="Paid order quantity across this harvest batch."
          icon={<SummaryIcon name="kg" />}
          tone="teal"
        />
        <DashboardStatCard
          label="Kg Left"
          value={formatKg(summary.remainingKg)}
          description="Quantity still available from the listed batch total."
          icon={<SummaryIcon name="remaining" />}
          tone="gold"
        />
        <DashboardStatCard
          label="Revenue (BDT)"
          value={formatCurrency(summary.revenue)}
          description="Paid revenue from valid payments for this batch."
          icon={<SummaryIcon name="revenue" />}
          tone="primary"
        />
      </section>

      <OrdersSection orders={orders.orders} />
    </>
  );
}

function OrdersSection({
  orders,
}: {
  orders: OperatorBatchOrder[];
}) {
  return (
    <section aria-labelledby="batch-orders-heading" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="batch-orders-heading"
            className="font-heading text-xl font-semibold tracking-tight text-primary sm:text-2xl"
          >
            Buyer Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Delivery contact details are shown only for fulfilling orders on
            this batch.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </p>
      </div>

      {orders.length === 0 ? (
        <DashboardStatePanel
          title="No orders for this batch yet"
          description="When buyers place pre-orders for this harvest batch, their fulfilment details and payment status will appear here."
        />
      ) : (
        <>
          <div className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[78rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  Buyer orders for this harvest batch
                </caption>
                <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Buyer
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Phone
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Delivery district
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Delivery address
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-right font-semibold"
                    >
                      Quantity
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-right font-semibold"
                    >
                      Amount
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Order status
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Payment status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-border/80 align-top transition-colors hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">
                          {order.buyerName || "—"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Placed {formatOperatorDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-medium whitespace-nowrap text-foreground">
                        {order.buyerPhone || "—"}
                      </td>
                      <td className="px-5 py-4 text-sm text-foreground">
                        {order.deliveryDistrict || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-[16rem] text-sm leading-6 break-words text-foreground">
                          {order.deliveryAddress || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-right font-medium whitespace-nowrap text-foreground">
                        {formatKg(order.quantityKg)}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold whitespace-nowrap text-foreground">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-4">
                        <OrderPaymentStatusBadge
                          status={order.paymentStatus}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="space-y-4 lg:hidden">
            {orders.map((order) => (
              <li key={order._id}>
                <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground">
                        {order.buyerName || "Buyer name unavailable"}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Placed {formatOperatorDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <OrderStatusBadge status={order.status} />
                      <OrderPaymentStatusBadge
                        status={order.paymentStatus}
                      />
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm">
                    <div>
                      <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Phone
                      </dt>
                      <dd className="mt-1 font-medium break-words text-foreground">
                        {order.buyerPhone || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Delivery district
                      </dt>
                      <dd className="mt-1 font-medium text-foreground">
                        {order.deliveryDistrict || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Quantity
                      </dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {formatKg(order.quantityKg)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Amount
                      </dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {formatCurrency(order.totalAmount)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Delivery address
                      </dt>
                      <dd className="mt-1 leading-6 break-words text-foreground">
                        {order.deliveryAddress || "—"}
                      </dd>
                    </div>
                  </dl>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
