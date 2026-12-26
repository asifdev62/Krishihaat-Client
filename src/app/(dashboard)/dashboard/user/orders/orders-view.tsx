"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { cn } from "cn";
import { toast } from "sonner";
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
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { ConfirmActionDialog } from "@/components/operator/confirm-action-dialog";
import { ReviewForm } from "@/components/reviews/review-form";
import { StarRating } from "@/components/reviews/star-rating";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
} from "@/lib/batches";
import {
  isOrderCancellable,
  isOrderPayable,
  isOrderReviewable,
} from "@/lib/order-timeline";
import type { Order } from "@/lib/orders";
import {
  cancelOrder,
  getMyOrders,
  payOrder,
} from "@/lib/orders-api";
import type { Review } from "@/lib/reviews";
import { getMyReviews } from "@/lib/reviews-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const ORDER_FILTERS = [
  { value: "all", label: "All" },
  { value: "needs_action", label: "Needs payment" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

type OrderFilter = (typeof ORDER_FILTERS)[number]["value"];

type BuyerOrdersData = {
  orders: Order[];
  reviews: Review[];
};

async function loadBuyerOrdersData(): Promise<BuyerOrdersData> {
  const [orders, reviews] = await Promise.all([
    getMyOrders(),
    getMyReviews()
      .then((data) => data.reviews)
      .catch(() => [] as Review[]),
  ]);

  return { orders, reviews };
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

function OrderThumbnail({
  order,
  className,
}: {
  order: Order;
  className?: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const baseClassName = "shrink-0 rounded-xl";
  const showImage = Boolean(order.image && failedImageUrl !== order.image);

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

function CopyOrderIdButton({ orderId }: { orderId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
      toast.success("Order ID copied.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy the order ID.");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label="Copy order ID"
      className={cn(
        "rounded-md border border-border/80 bg-card px-2 py-0.5 text-[0.65rem] font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary",
        focusRing
      )}
    >
      {copied ? "Copied" : "Copy"}
    </button>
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

type OrderActionButtonsProps = {
  order: Order;
  reviewed?: Review;
  isExpanded: boolean;
  isReviewing: boolean;
  isPaying: boolean;
  onToggleDetails: (orderId: string) => void;
  onPay: (order: Order) => void;
  onCancelRequest: (order: Order) => void;
  onToggleReview: (orderId: string) => void;
};

function OrderActionButtons({
  order,
  reviewed,
  isExpanded,
  isReviewing,
  isPaying,
  onToggleDetails,
  onPay,
  onCancelRequest,
  onToggleReview,
}: OrderActionButtonsProps) {
  const payable = isOrderPayable(order);
  const cancellable = isOrderCancellable(order);
  const reviewable = isOrderReviewable(order) && !reviewed;
  const buttonClass = "h-8 flex-1 rounded-lg px-3 text-xs sm:flex-none";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={isExpanded}
        onClick={() => onToggleDetails(order._id)}
        className={cn(buttonClass, focusRing)}
      >
        {isExpanded ? "Hide Timeline" : "Track Order"}
      </Button>

      {payable ? (
        <Button
          type="button"
          size="sm"
          disabled={isPaying}
          onClick={() => onPay(order)}
          className={cn(buttonClass, focusRing)}
        >
          {isPaying ? "Starting..." : "Pay Now"}
        </Button>
      ) : null}

      {cancellable ? (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isPaying}
          onClick={() => onCancelRequest(order)}
          className={cn(buttonClass, focusRing)}
        >
          Cancel Order
        </Button>
      ) : null}

      {reviewable ? (
        <>
          {!isReviewing ? (
            <span className="inline-flex items-center rounded-full border border-brand-gold/40 bg-brand-gold/15 px-2.5 py-1 text-[0.65rem] font-semibold text-brand-gold-foreground">
              Review pending
            </span>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onToggleReview(order._id)}
            className={cn(buttonClass, focusRing)}
          >
            {isReviewing ? "Close Review" : "Write Review"}
          </Button>
        </>
      ) : null}

      {reviewed ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-secondary/60 px-2.5 py-1 text-[0.65rem] font-semibold text-primary">
          Reviewed
          <StarRating value={reviewed.rating} size="sm" />
        </span>
      ) : null}
    </div>
  );
}

function OrderDetailsPanel({
  order,
  reviewed,
  isReviewing,
  onReviewSubmitted,
  onReviewCancel,
}: {
  order: Order;
  reviewed?: Review;
  isReviewing: boolean;
  onReviewSubmitted: () => void;
  onReviewCancel: () => void;
}) {
  const reviewable = isOrderReviewable(order) && !reviewed;

  return (
    <div className="space-y-4">
      <OrderTimeline order={order} />

      {reviewed ? (
        <div className="rounded-2xl border border-primary/15 bg-secondary/35 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Your review
            </p>
            <StarRating value={reviewed.rating} size="sm" showValue />
          </div>
          {reviewed.comment ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {reviewed.comment}
            </p>
          ) : null}
        </div>
      ) : null}

      {isReviewing && reviewable ? (
        <ReviewForm
          orderId={order._id}
          harvestTitle={order.batchTitle || order.cropName}
          onSubmitted={onReviewSubmitted}
          onCancel={onReviewCancel}
        />
      ) : null}

      <dl className="grid gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Order ID
          </dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 leading-6 text-foreground">
            <span className="font-mono text-xs break-all">{order._id}</span>
            <CopyOrderIdButton orderId={order._id} />
          </dd>
        </div>
        <div>
          <dt className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Delivery address
          </dt>
          <dd className="mt-1 leading-6 text-foreground">
            {order.deliveryAddress || "—"}
            {order.deliveryDistrict ? `, ${order.deliveryDistrict}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Contact phone
          </dt>
          <dd className="mt-1 leading-6 text-foreground">
            {order.buyerPhone || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Transaction ID
          </dt>
          <dd className="mt-1 font-mono text-xs leading-6 break-all text-foreground">
            {order.tranId || "—"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function BuyerOrdersView() {
  const { state, retry, refresh } = useDashboardResource(
    loadBuyerOrdersData,
    "orders"
  );
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [reviewingOrderId, setReviewingOrderId] = useState<string | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  function handleToggleDetails(orderId: string) {
    setExpandedOrderId((current) => (current === orderId ? null : orderId));
  }

  function handleToggleReview(orderId: string) {
    setExpandedOrderId(orderId);
    setReviewingOrderId((current) => (current === orderId ? null : orderId));
  }

  function handleReviewSubmitted() {
    setReviewingOrderId(null);
    refresh();
  }

  function handleReviewCancel() {
    setReviewingOrderId(null);
  }

  async function handlePay(order: Order) {
    if (payingOrderId) {
      return;
    }

    setPayingOrderId(order._id);

    try {
      const result = await payOrder(order._id);
      window.location.assign(result.gatewayPageUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to start payment right now. Please try again.";
      toast.error(message);
      setPayingOrderId(null);
    }
  }

  function handleCancelRequest(order: Order) {
    setCancelError(null);
    setCancelTarget(order);
  }

  async function handleConfirmCancel() {
    if (!cancelTarget || isCancelling) {
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    try {
      await cancelOrder(cancelTarget._id);
      toast.success("Order cancelled successfully.");
      setCancelTarget(null);
      setReviewingOrderId((current) =>
        current === cancelTarget._id ? null : current
      );
      refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to cancel this order. Please try again.";
      setCancelError(message);
      toast.error(message);
    } finally {
      setIsCancelling(false);
    }
  }

  const reviewsByOrderId = new Map<string, Review>();
  if (state.status === "success") {
    for (const review of state.data.reviews) {
      reviewsByOrderId.set(review.orderId, review);
    }
  }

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
          orders={state.data.orders}
          reviewsByOrderId={reviewsByOrderId}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          expandedOrderId={expandedOrderId}
          reviewingOrderId={reviewingOrderId}
          payingOrderId={payingOrderId}
          onToggleDetails={handleToggleDetails}
          onPay={handlePay}
          onCancelRequest={handleCancelRequest}
          onToggleReview={handleToggleReview}
          onReviewSubmitted={handleReviewSubmitted}
          onReviewCancel={handleReviewCancel}
        />
      ) : null}

      <ConfirmActionDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isCancelling) {
            setCancelTarget(null);
            setCancelError(null);
          }
        }}
        title="Cancel this order?"
        description={
          cancelTarget
            ? `This will cancel your unpaid order for ${formatKg(cancelTarget.quantityKg)} of ${cancelTarget.cropName} (${formatCurrency(cancelTarget.totalAmount)}). You can place a new order later if the harvest is still open.`
            : ""
        }
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        tone="destructive"
        isPending={isCancelling}
        error={cancelError}
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  );
}

type OrdersContentProps = {
  orders: Order[];
  reviewsByOrderId: Map<string, Review>;
  activeFilter: OrderFilter;
  onFilterChange: (filter: OrderFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  expandedOrderId: string | null;
  reviewingOrderId: string | null;
  payingOrderId: string | null;
  onToggleDetails: (orderId: string) => void;
  onPay: (order: Order) => void;
  onCancelRequest: (order: Order) => void;
  onToggleReview: (orderId: string) => void;
  onReviewSubmitted: () => void;
  onReviewCancel: () => void;
};

function OrdersContent({
  orders,
  reviewsByOrderId,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  expandedOrderId,
  reviewingOrderId,
  payingOrderId,
  onToggleDetails,
  onPay,
  onCancelRequest,
  onToggleReview,
  onReviewSubmitted,
  onReviewCancel,
}: OrdersContentProps) {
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

  const actionableOrders = orders.filter(isOrderPayable);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const statusFilteredOrders =
    activeFilter === "all"
      ? orders
      : activeFilter === "needs_action"
        ? actionableOrders
        : orders.filter((order) => order.status === activeFilter);
  const filteredOrders = normalizedQuery
    ? statusFilteredOrders.filter((order) =>
        [
          order.batchTitle,
          order.cropName,
          order.farmName,
          order.tranId,
          order._id,
        ].some((value) => value.toLowerCase().includes(normalizedQuery))
      )
    : statusFilteredOrders;
  const hasSearch = normalizedQuery.length > 0;

  const activeFilterLabel =
    ORDER_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  return (
    <>
      {actionableOrders.length > 0 && activeFilter !== "needs_action" ? (
        <section
          aria-label="Orders needing payment"
          className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {actionableOrders.length}{" "}
              {actionableOrders.length === 1 ? "order is" : "orders are"}{" "}
              waiting for payment
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              Complete payment to confirm your pre-order and reserve your
              harvest share.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onFilterChange("needs_action");
              onSearchChange("");
            }}
            className={cn(
              "h-9 shrink-0 self-start rounded-lg px-3.5 text-xs font-semibold sm:self-auto",
              focusRing
            )}
          >
            Show{" "}
            {actionableOrders.length === 1 ? "order" : "orders"}
          </Button>
        </section>
      ) : null}

      <section aria-label="Order filters" className="space-y-3">
        <div className="relative max-w-md">
          <label htmlFor="orders-search" className="sr-only">
            Search orders
          </label>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <Input
            id="orders-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search harvest, farm, order ID or transaction ID"
            className="h-10 rounded-xl pr-9 pl-9"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear order search"
              onClick={() => onSearchChange("")}
              className={cn(
                "absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                focusRing
              )}
            >
              ×
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filter orders by status"
          className="flex flex-wrap gap-2"
        >
          {ORDER_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? orders.length
                : filter.value === "needs_action"
                  ? actionableOrders.length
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

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          Showing {filteredOrders.length} of {orders.length}{" "}
          {orders.length === 1 ? "order" : "orders"}
          {hasSearch ? ` matching “${searchQuery.trim()}”` : ""}
        </p>
      </section>

      {filteredOrders.length === 0 ? (
        <DashboardStatePanel
          title={
            hasSearch
              ? "No matching orders"
              : `No ${activeFilterLabel.toLowerCase()} orders`
          }
          description={
            hasSearch
              ? "Try a different harvest name, farm, order ID or transaction ID, or clear the search to see all orders."
              : activeFilter === "needs_action"
                ? "You don't have any unpaid orders waiting for payment right now."
                : `You don't have any orders with the ${activeFilterLabel} status right now.`
          }
          action={
            hasSearch ? (
              <Button
                type="button"
                size="lg"
                onClick={() => onSearchChange("")}
                className={cn("h-10 px-5 text-sm", focusRing)}
              >
                Clear search
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                onClick={() => onFilterChange("all")}
                className={cn("h-10 px-5 text-sm", focusRing)}
              >
                Show all orders
              </Button>
            )
          }
        />
      ) : (
        <>
          <section
            aria-label="Orders table"
            className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[66rem] border-collapse text-left text-sm">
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
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const isExpanded = expandedOrderId === order._id;
                    const reviewed = reviewsByOrderId.get(order._id);

                    return (
                      <Fragment key={order._id}>
                        <tr className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20">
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
                          <td className="px-5 py-4">
                            <OrderActionButtons
                              order={order}
                              reviewed={reviewed}
                              isExpanded={isExpanded}
                              isReviewing={reviewingOrderId === order._id}
                              isPaying={payingOrderId === order._id}
                              onToggleDetails={onToggleDetails}
                              onPay={onPay}
                              onCancelRequest={onCancelRequest}
                              onToggleReview={onToggleReview}
                            />
                          </td>
                        </tr>

                        {isExpanded ? (
                          <tr className="border-t border-border/60 bg-muted/15">
                            <td colSpan={8} className="px-5 pt-2 pb-5">
                              <OrderDetailsPanel
                                order={order}
                                reviewed={reviewed}
                                isReviewing={reviewingOrderId === order._id}
                                onReviewSubmitted={onReviewSubmitted}
                                onReviewCancel={onReviewCancel}
                              />
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="Orders list" className="lg:hidden">
            <ul className="space-y-4">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order._id;
                const reviewed = reviewsByOrderId.get(order._id);

                return (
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

                      <div className="mt-4">
                        <OrderActionButtons
                          order={order}
                          reviewed={reviewed}
                          isExpanded={isExpanded}
                          isReviewing={reviewingOrderId === order._id}
                          isPaying={payingOrderId === order._id}
                          onToggleDetails={onToggleDetails}
                          onPay={onPay}
                          onCancelRequest={onCancelRequest}
                          onToggleReview={onToggleReview}
                        />
                      </div>

                      {isExpanded ? (
                        <div className="mt-4">
                          <OrderDetailsPanel
                            order={order}
                            reviewed={reviewed}
                            isReviewing={reviewingOrderId === order._id}
                            onReviewSubmitted={onReviewSubmitted}
                            onReviewCancel={onReviewCancel}
                          />
                        </div>
                      ) : null}
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
