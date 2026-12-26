"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { buildSignInPath } from "@/lib/auth-roles";
import { BatchOrderForm } from "./batch-order-form";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const noteId = "batch-order-note";

type BatchOrderActionProps = {
  batchId: string;
  canOrder: boolean;
  unavailableReason: string | null;
  pricePerKg: number;
  deliveryCharge: number;
  minOrderKg: number;
  availableKg: number;
  harvestDate: string;
};

export function BatchOrderAction({
  batchId,
  canOrder,
  unavailableReason,
  pricePerKg,
  deliveryCharge,
  minOrderKg,
  availableKg,
  harvestDate,
}: BatchOrderActionProps) {
  const { user, isPending } = useAuth();
  const batchPath = `/batches/${batchId}`;
  let content: ReactNode;

  if (!canOrder) {
    content = (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-describedby={noteId}
          className="h-12 w-full rounded-xl px-5 text-base font-semibold"
        >
          Pre-order Now
        </Button>
        <p
          id={noteId}
          role="status"
          className="text-center text-sm leading-6 text-muted-foreground"
        >
          {unavailableReason ?? "This harvest is not available for pre-order."}
        </p>
      </div>
    );
  } else if (isPending) {
    content = (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-busy="true"
          className="h-12 w-full rounded-xl px-5 text-base font-semibold"
        >
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
          />
          Checking account...
        </Button>
      </div>
    );
  } else if (!user) {
    content = (
      <div className="space-y-2.5">
        <Link
          href={buildSignInPath(batchPath)}
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            focusRing,
            "h-12 w-full rounded-xl px-5 text-base font-semibold shadow-lg shadow-primary/20"
          )}
        >
          Pre-order Now
        </Link>
        <p className="text-center text-sm leading-6 text-muted-foreground">
          Sign in as a buyer to reserve this harvest. You will return to this
          page after signing in.
        </p>
      </div>
    );
  } else if (user.role !== "user") {
    content = (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-describedby={noteId}
          className="h-12 w-full rounded-xl px-5 text-base font-semibold"
        >
          Pre-order Now
        </Button>
        <p
          id={noteId}
          role="status"
          className="text-center text-sm leading-6 text-muted-foreground"
        >
          Only buyers can place orders.
        </p>
      </div>
    );
  } else {
    content = (
      <BatchOrderForm
        key={user.id}
        batchId={batchId}
        pricePerKg={pricePerKg}
        deliveryCharge={deliveryCharge}
        minOrderKg={minOrderKg}
        availableKg={availableKg}
        harvestDate={harvestDate}
      />
    );
  }

  return (
    <div id="batch-order-form" className="scroll-mt-28">
      {content}
    </div>
  );
}
