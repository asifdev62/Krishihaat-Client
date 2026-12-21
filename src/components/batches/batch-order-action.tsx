"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { buildSignInPath } from "@/lib/auth-roles";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const noteId = "batch-order-note";

type BatchOrderActionProps = {
  batchId: string;
  canOrder: boolean;
  unavailableReason: string | null;
};

export function BatchOrderAction({
  batchId,
  canOrder,
  unavailableReason,
}: BatchOrderActionProps) {
  const { user, isPending } = useAuth();
  const [notice, setNotice] = useState<string | null>(null);
  const batchPath = `/batches/${batchId}`;

  if (!canOrder) {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-describedby={noteId}
          className="h-11 w-full px-5 text-base"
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
  }

  if (isPending) {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-busy="true"
          className="h-11 w-full px-5 text-base"
        >
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
          />
          Checking account...
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-2.5">
        <Link
          href={buildSignInPath(batchPath)}
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            focusRing,
            "h-11 w-full px-5 text-base"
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
  }

  if (user.role !== "user") {
    return (
      <div className="space-y-2.5">
        <Button
          type="button"
          size="lg"
          disabled
          aria-describedby={noteId}
          className="h-11 w-full px-5 text-base"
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
  }

  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        size="lg"
        onClick={() => {
          setNotice(
            "Pre-order checkout will be available in the next step. Your buyer account is ready to order."
          );
        }}
        aria-describedby={noteId}
        className={cn("h-11 w-full px-5 text-base", focusRing)}
      >
        Pre-order Now
      </Button>
      <p
        id={noteId}
        role="status"
        className="text-center text-sm leading-6 text-muted-foreground"
      >
        {notice ??
          "You can pre-order this harvest with your buyer account."}
      </p>
    </div>
  );
}
