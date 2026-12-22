"use client";

import Link from "next/link";
import { cn } from "cn";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { BatchForm } from "@/components/operator/batch-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { getActiveCrops } from "@/lib/crops-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const myBatchesAction = (
  <Link
    href="/dashboard/operator/my-batches"
    className={cn(
      buttonVariants({ variant: "outline", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    My Batches
  </Link>
);

export function AddBatchView() {
  const { state, retry } = useDashboardResource(
    getActiveCrops,
    "active crops"
  );

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <DashboardPageHeader
        title="Add a Batch"
        description="Create a new harvest batch from an active crop and open it for buyer pre-orders."
        action={myBatchesAction}
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton label="Loading active crops..." rows={2} />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/operator/add-batch"
        />
      ) : null}

      {state.status === "success" ? (
        state.data.length === 0 ? (
          <DashboardStatePanel
            title="No active crops available"
            description="An administrator needs to activate at least one crop before you can create a harvest batch. Refresh after the crop catalogue is updated."
            action={
              <Button
                type="button"
                size="lg"
                onClick={retry}
                className={cn("h-10 px-5 text-sm", focusRing)}
              >
                Refresh crops
              </Button>
            }
          />
        ) : (
          <BatchForm crops={state.data} onReloadCrops={retry} />
        )
      ) : null}
    </div>
  );
}
