"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
import {
  OrderPaymentStatusBadge,
  OrderStatusBadge,
} from "@/components/dashboard/buyer-status-badges";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
} from "@/lib/batches";
import type { Order } from "@/lib/orders";
import { getMyOrders } from "@/lib/orders-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const ORDER_FILTERS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

type OrderFilter = (typeof ORDER_FILTERS)[number]["value"];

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

function OrderThumbnail({
  order,
  className,
}: {
  order: Order;
  className?: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const baseClassName = "shrink-0 rounded-xl";
  const showImage = Boolean(
    order.image && failedImageUrl !== order.image
  );

  if (showImage) {
    return (
      // Batch images are arbitrary remote URLs supplied by the backend.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={order.image}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailedImageUrl(order.image)}
        className={cn(baseClassName, "object-cover", className)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        baseClassName,
        "flex items-center justify-center bg-muted px-2 text-center text-[0.6rem] leading-tight text-muted-foreground",
        className
      )}
    >
      No image
    </div>
  );
}

function OrderTitle({ order }: { order: Order }) {
  if (!order.batchId) {
    return (
      <span className="font-semibold text-foreground">{order.batchTitle}</span>
    );
  }

  return (
    <Link
      href={`/batches/${encodeURIComponent(order.batchId)}`}
      className={cn(
        "font-semibold text-foreground decoration-primary/40 underline-offset-4 transition-colors hover:text-primary hover:underline",
        focusRing,
        "rounded-sm"
      )}
    >
      {order.batchTitle}
    </Link>
  );
}

export function BuyerOrdersView() {
  const { state, retry } = useDashboardResource(getMyOrders, "orders");
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="My Orders"
        description="Track your harvest pre-orders, delivery progress and payment status."
        action={browseAction}
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton label="Loading your orders..." />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/user/orders"
          secondaryAction={browseAction}
        />
      ) : null}

      {state.status === "success" ? (
        <OrdersContent
          orders={state.data}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      ) : null}
    </div>
  );
}

function OrdersContent({
  orders,
  activeFilter,
  onFilterChange,
}: {
  orders: Order[];
  activeFilter: OrderFilter;
  onFilterChange: (filter: OrderFilter) => void;
}) {
  if (orders.length === 0) {
    return (
      <DashboardStatePanel
        title="No orders yet"
        description="You haven't placed any harvest pre-orders yet. Browse open harvests to reserve fresh produce directly from farmer groups."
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
    );
  }

  const filteredOrders =
    activeFilter === "all"
      ? orders
      : orders.filter((order) => order.status === activeFilter);

  const activeFilterLabel =
    ORDER_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  return (
    <>
      <section aria-label="Order filters" className="space-y-3">
        <div
          role="group"
          aria-label="Filter orders by status"
          className="flex flex-wrap gap-2"
        >
          {ORDER_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? orders.length
                : orders.filter((order) => order.status === filter.value)
                    .length;
            const isActive = filter.value === activeFilter;

            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange(filter.value)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  focusRing
                )}
              >
                <span>{filter.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold",
                    isActive
                      ? "bg-primary-foreground/15 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          Showing {filteredOrders.length} of {orders.length}{" "}
          {orders.length === 1 ? "order" : "orders"}
        </p>
      </section>

      {filteredOrders.length === 0 ? (
        <DashboardStatePanel
          title={`No ${activeFilterLabel.toLowerCase()} orders`}
          description={`You don't have any orders with the ${activeFilterLabel} status right now.`}
          action={
            <Button
              type="button"
              size="lg"
              onClick={() => onFilterChange("all")}
              className={cn("h-10 px-5 text-sm", focusRing)}
            >
              Show all orders
            </Button>
          }
        />
      ) : (
        <>
          <section
            aria-label="Orders table"
            className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[58rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  Your harvest pre-orders
                </caption>
                <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Harvest
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Farm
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
                      Total amount
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Harvest date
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
                  {filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <OrderThumbnail
                            order={order}
                            className="size-14"
                          />
                          <div className="min-w-0">
                            <OrderTitle order={order} />
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {order.cropName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-foreground">
                        {order.farmName || "—"}
                      </td>
                      <td className="px-5 py-4 text-right font-medium whitespace-nowrap text-foreground">
                        {formatKg(order.quantityKg)}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold whitespace-nowrap text-foreground">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                        {formatHarvestDate(order.harvestDate)}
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
          </section>

          <section aria-label="Orders list" className="lg:hidden">
            <ul className="space-y-4">
              {filteredOrders.map((order) => (
                <li key={order._id}>
                  <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <OrderThumbnail order={order} className="size-16" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                          {order.cropName}
                        </p>
                        <div className="mt-1 text-base leading-snug">
                          <OrderTitle order={order} />
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {order.farmName || "Farm name unavailable"}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm">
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
                          Total amount
                        </dt>
                        <dd className="mt-1 font-semibold text-foreground">
                          {formatCurrency(order.totalAmount)}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                          Harvest date
                        </dt>
                        <dd className="mt-1 text-foreground">
                          {formatHarvestDate(order.harvestDate)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <OrderPaymentStatusBadge
                        status={order.paymentStatus}
                      />
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
