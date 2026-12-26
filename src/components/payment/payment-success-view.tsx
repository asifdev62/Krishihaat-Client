"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api-client";
import { buildSignInPath } from "@/lib/auth-roles";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
} from "@/lib/batches";
import { isOrderReviewable } from "@/lib/order-timeline";
import {
  ORDER_STATUS_BADGE_CLASSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_BADGE_CLASSES,
  PAYMENT_STATUS_LABELS,
  isValidOrderId,
  type Order,
} from "@/lib/orders";
import { getOrderById } from "@/lib/orders-api";
import {
  PaymentResultCard,
  PaymentResultLoading,
  type PaymentResultTone,
} from "./payment-result-card";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type ErrorState = {
  tone: PaymentResultTone;
  title: string;
  description: string;
  canRetry: boolean;
  showSignIn: boolean;
};

function mapOrderError(error: unknown): ErrorState {
  if (error instanceof ApiClientError) {
    if (error.status === 401) {
      return {
        tone: "warning",
        title: "Sign in to view this order",
        description:
          "Your session has expired. Sign in again with your buyer account to view this payment result and your orders.",
        canRetry: false,
        showSignIn: true,
      };
    }

    if (error.status === 403) {
      return {
        tone: "error",
        title: "You can't view this order",
        description:
          "Only the buyer who placed this order can view its payment result.",
        canRetry: false,
        showSignIn: false,
      };
    }

    if (error.status === 404) {
      return {
        tone: "info",
        title: "Order not found",
        description:
          "We couldn't find this order. It may not exist, or it may belong to another buyer account.",
        canRetry: false,
        showSignIn: false,
      };
    }

    if (error.status === 400) {
      return {
        tone: "info",
        title: "Invalid order reference",
        description:
          "The payment result link contains an invalid order reference. Open My Orders to find your purchases.",
        canRetry: false,
        showSignIn: false,
      };
    }

    if (error.status === 0) {
      return {
        tone: "error",
        title: "Couldn't load your order",
        description: error.message,
        canRetry: true,
        showSignIn: false,
      };
    }

    if (error.status >= 500) {
      return {
        tone: "error",
        title: "Couldn't load your order",
        description:
          "We couldn't load the order details right now. Please try again in a moment.",
        canRetry: true,
        showSignIn: false,
      };
    }
  }

  return {
    tone: "error",
    title: "Couldn't load your order",
    description:
      "We couldn't load the order details right now. Please try again.",
    canRetry: true,
    showSignIn: false,
  };
}

function getOrderResultPresentation(order: Order): {
  tone: PaymentResultTone;
  title: string;
  description: ReactNode;
} {
  const isRefundPending =
    order.paymentStatus === "refund_pending" ||
    (order.status === "cancelled" && order.paymentStatus !== "paid");
  const isPaid = order.paymentStatus === "paid";

  if (isRefundPending) {
    return {
      tone: "warning",
      title: "Payment received — refund pending",
      description: (
        <>
          Your payment was validated, but the remaining stock for this harvest
          was no longer available when we confirmed it. The order has been
          cancelled and <strong>your refund is pending</strong>. Please keep
          your transaction ID for reference.
        </>
      ),
    };
  }

  if (isPaid) {
    return {
      tone: "success",
      title: "Payment successful",
      description:
        "Your payment was confirmed and your pre-order is locked in. The farmer group will prepare your harvest for delivery.",
    };
  }

  return {
    tone: "info",
    title: "Order received — payment not confirmed yet",
    description:
      "We haven't received a confirmed payment for this order yet. If you completed a payment, check My Orders or contact support.",
  };
}

function OrderDetails({ order }: { order: Order }) {
  const isPaidAndActive = order.paymentStatus === "paid" && order.status !== "cancelled";
  const nextSteps = isPaidAndActive
    ? [
        "The farmer group prepares your harvest for packing.",
        "Your order is dispatched and delivered on schedule.",
        "Track updates in My Orders and leave a review after delivery.",
      ]
    : [
        "Complete your payment from My Orders to confirm the pre-order.",
        "The farmer group prepares your harvest after payment is confirmed.",
        "Track every status update from My Orders.",
      ];

  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border border-border/80 bg-muted/30 p-4 sm:flex-row sm:items-center">
        {order.image ? (
          // Batch images are arbitrary remote URLs supplied by the backend.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={order.image}
            alt={`${order.batchTitle} — ${order.cropName}`}
            loading="eager"
            decoding="async"
            className="h-28 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-32"
          />
        ) : (
          <div
            role="img"
            aria-label={`No image available for ${order.batchTitle}`}
            className="flex h-28 w-full shrink-0 items-center justify-center rounded-xl bg-muted px-3 text-center text-xs text-muted-foreground sm:h-24 sm:w-32"
          >
            No image available
          </div>
        )}

        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            {order.cropName}
          </p>
          <h2 className="mt-1 font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
            {order.batchTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.farmName}
            {order.harvestDate
              ? ` · Harvest ${formatHarvestDate(order.harvestDate)}`
              : ""}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-border/80 p-4 sm:grid-cols-2 sm:p-5">
        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Order ID
          </dt>
          <dd className="mt-1 font-mono text-xs leading-5 break-all text-foreground sm:text-sm">
            {order._id}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Transaction ID
          </dt>
          <dd className="mt-1 font-mono text-xs leading-5 break-all text-foreground sm:text-sm">
            {order.tranId || "—"}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Quantity
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatKg(order.quantityKg)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Order amount
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatCurrency(order.totalAmount)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Order status
          </dt>
          <dd className="mt-1.5">
            <Badge
              variant="outline"
              className={cn(
                "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
                ORDER_STATUS_BADGE_CLASSES[order.status]
              )}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </Badge>
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Payment status
          </dt>
          <dd className="mt-1.5">
            <Badge
              variant="outline"
              className={cn(
                "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
                PAYMENT_STATUS_BADGE_CLASSES[order.paymentStatus]
              )}
            >
              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </Badge>
          </dd>
        </div>
      </dl>

      <OrderTimeline order={order} className="mt-5" />

      <div className="mt-5 rounded-xl border border-primary/15 bg-secondary/35 p-4">
        <h3 className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          What happens next
        </h3>
        <ol className="mt-3 grid gap-2.5 text-sm leading-6 text-muted-foreground sm:grid-cols-3">
          {nextSteps.map((step, index) => (
            <li key={step} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[0.65rem] font-bold text-primary"
              >
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/dashboard/user/orders"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            focusRing,
            "h-11 w-full px-5 text-base sm:w-auto"
          )}
        >
          Track Order
        </Link>
        {isOrderReviewable(order) ? (
          <Link
            href="/dashboard/user/orders"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              focusRing,
              "h-11 w-full px-5 text-base sm:w-auto"
            )}
          >
            Write a Review
          </Link>
        ) : null}
        {order.batchId ? (
          <Link
            href={`/batches/${encodeURIComponent(order.batchId)}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              focusRing,
              "h-11 w-full px-5 text-base sm:w-auto"
            )}
          >
            View Harvest
          </Link>
        ) : null}
      </div>
    </>
  );
}

function PaymentErrorCard({
  error,
  orderId,
  onRetry,
}: {
  error: ErrorState;
  orderId: string;
  onRetry?: () => void;
}) {
  const signInRedirect = orderId
    ? `/payment/success?orderId=${encodeURIComponent(orderId)}`
    : "/payment/success";
  const showPrimaryAction = error.showSignIn || error.canRetry;

  return (
    <PaymentResultCard
      tone={error.tone}
      title={error.title}
      description={error.description}
    >
      <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        {error.showSignIn ? (
          <Link
            href={buildSignInPath(signInRedirect)}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              focusRing,
              "h-11 w-full px-5 text-base sm:w-auto"
            )}
          >
            Sign in again
          </Link>
        ) : null}
        {error.canRetry && onRetry ? (
          <Button
            type="button"
            size="lg"
            onClick={onRetry}
            className={cn("h-11 w-full px-5 text-base sm:w-auto", focusRing)}
          >
            Try again
          </Button>
        ) : null}
        <Link
          href="/dashboard/user/orders"
          className={cn(
            buttonVariants({
              variant: showPrimaryAction ? "outline" : "default",
              size: "lg",
            }),
            focusRing,
            "h-11 w-full px-5 text-base sm:w-auto"
          )}
        >
          My Orders
        </Link>
        <Link
          href="/batches"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            focusRing,
            "h-11 w-full px-5 text-base sm:w-auto"
          )}
        >
          Browse Harvests
        </Link>
      </div>
    </PaymentResultCard>
  );
}

function PaymentSuccessRequest({
  orderId,
  onRetry,
}: {
  orderId: string;
  onRetry: () => void;
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getOrderById(orderId)
      .then((loadedOrder) => {
        if (!cancelled) {
          setOrder(loadedOrder);

          if (loadedOrder.paymentStatus === "paid") {
            toast.success("Payment confirmed successfully.");
          } else if (
            loadedOrder.paymentStatus === "refund_pending" ||
            loadedOrder.status === "cancelled"
          ) {
            toast.warning(
              "Payment received, but the batch sold out — your refund is pending."
            );
          } else {
            toast.info("Order loaded. Payment is not confirmed yet.");
          }
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(mapOrderError(loadError));
          toast.error("We couldn't load your payment result.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (isLoading) {
    return <PaymentResultLoading label="Loading your payment result..." />;
  }

  if (error) {
    return (
      <PaymentErrorCard error={error} orderId={orderId} onRetry={onRetry} />
    );
  }

  if (!order) {
    return null;
  }

  const presentation = getOrderResultPresentation(order);

  return (
    <PaymentResultCard
      tone={presentation.tone}
      title={presentation.title}
      description={presentation.description}
    >
      <OrderDetails order={order} />
    </PaymentResultCard>
  );
}

export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const rawOrderId = searchParams.get("orderId")?.trim() ?? "";
  const [reloadKey, setReloadKey] = useState(0);

  if (!rawOrderId || !isValidOrderId(rawOrderId)) {
    return (
      <PaymentErrorCard
        error={{
          tone: "info",
          title: "Order reference missing",
          description:
            "This payment result link is missing a valid order reference. If you completed a payment, sign in and open My Orders or contact support.",
          canRetry: false,
          showSignIn: false,
        }}
        orderId={rawOrderId}
      />
    );
  }

  return (
    <PaymentSuccessRequest
      key={`${rawOrderId}:${reloadKey}`}
      orderId={rawOrderId}
      onRetry={() => setReloadKey((key) => key + 1)}
    />
  );
}
