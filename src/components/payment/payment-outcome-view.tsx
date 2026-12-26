"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { isValidOrderId } from "@/lib/orders";
import { getOrderById, payOrder } from "@/lib/orders-api";
import { PaymentResultCard } from "./payment-result-card";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type PaymentOutcome = "fail" | "cancel";

type ResolvedOrder = {
  orderId: string;
  batchId: string;
};

const OUTCOME_COPY: Record<
  PaymentOutcome,
  { tone: "error" | "warning"; title: string; description: string }
> = {
  fail: {
    tone: "error",
    title: "Payment failed",
    description:
      "Your payment could not be completed, so you were not charged. The order remains unpaid — return to the harvest whenever you are ready to try again.",
  },
  cancel: {
    tone: "warning",
    title: "Payment cancelled",
    description:
      "Your payment was cancelled before it completed, so you were not charged. The order remains unpaid — return to the harvest whenever you are ready to try again.",
  },
};

export function PaymentOutcomeView({ outcome }: { outcome: PaymentOutcome }) {
  const searchParams = useSearchParams();
  const rawOrderId = searchParams.get("orderId")?.trim() ?? "";
  const hasValidOrderId = Boolean(rawOrderId) && isValidOrderId(rawOrderId);
  const [resolvedOrder, setResolvedOrder] = useState<ResolvedOrder | null>(
    null
  );
  const [isPaying, setIsPaying] = useState(false);

  async function handleRetryPayment() {
    if (!hasValidOrderId || isPaying) {
      return;
    }

    setIsPaying(true);

    try {
      const result = await payOrder(rawOrderId);
      window.location.assign(result.gatewayPageUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to restart payment right now. Please try again.";
      toast.error(message);
      setIsPaying(false);
    }
  }

  useEffect(() => {
    if (outcome === "fail") {
      toast.error("Payment failed. You were not charged.");
    } else {
      toast.warning("Payment cancelled. You were not charged.");
    }
  }, [outcome]);

  useEffect(() => {
    let cancelled = false;

    if (!hasValidOrderId) {
      return;
    }

    getOrderById(rawOrderId)
      .then((order) => {
        if (!cancelled) {
          setResolvedOrder({ orderId: rawOrderId, batchId: order.batchId });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedOrder({ orderId: rawOrderId, batchId: "" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasValidOrderId, rawOrderId]);

  const matchedOrder =
    resolvedOrder?.orderId === rawOrderId ? resolvedOrder : null;
  const isLoadingBatch = hasValidOrderId && !matchedOrder;
  const batchId = matchedOrder?.batchId ?? "";
  const batchHref = batchId
    ? `/batches/${encodeURIComponent(batchId)}`
    : "/batches";
  const batchLabel = batchId
    ? "Back to Harvest"
    : outcome === "fail"
      ? "Try Another Harvest"
      : "Browse Harvests";

  const copy = OUTCOME_COPY[outcome];

  return (
    <PaymentResultCard
      tone={copy.tone}
      title={copy.title}
      description={copy.description}
    >
      <div className="mb-5 rounded-xl border border-primary/15 bg-secondary/35 p-4">
        <h2 className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          What happens next
        </h2>
        <ol className="mt-3 grid gap-2.5 text-sm leading-6 text-muted-foreground sm:grid-cols-3">
          {[
            "Retry the secure payment while stock is still available.",
            "Once paid, your pre-order is confirmed automatically.",
            "Track your order status and payment from My Orders.",
          ].map((step, index) => (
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

      <div className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        {hasValidOrderId ? (
          <Button
            type="button"
            size="lg"
            disabled={isPaying}
            onClick={() => void handleRetryPayment()}
            className={cn("h-11 w-full px-5 text-base sm:w-auto", focusRing)}
          >
            {isPaying ? (
              <>
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                />
                Starting secure payment...
              </>
            ) : (
              "Try Payment Again"
            )}
          </Button>
        ) : null}

        {isLoadingBatch ? (
          <span
            role="status"
            aria-live="polite"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "pointer-events-none h-11 w-full px-5 text-base opacity-70 sm:w-auto"
            )}
          >
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-border border-t-primary"
            />
            Finding your harvest...
          </span>
        ) : (
          <Link
            href={batchHref}
            className={cn(
              buttonVariants({
                variant: hasValidOrderId ? "outline" : "default",
                size: "lg",
              }),
              focusRing,
              "h-11 w-full px-5 text-base sm:w-auto"
            )}
          >
            {batchLabel}
          </Link>
        )}

        <Link
          href="/dashboard/user/orders"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            focusRing,
            "h-11 w-full px-5 text-base sm:w-auto"
          )}
        >
          My Orders
        </Link>

        {batchId ? (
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
        ) : null}
      </div>
    </PaymentResultCard>
  );
}
