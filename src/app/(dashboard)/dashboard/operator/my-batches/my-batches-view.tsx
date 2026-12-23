"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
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
  type Batch,
  type BatchStatus,
} from "@/lib/batches";
import {
  BATCH_STATUS_LABELS,
  formatOperatorDate,
  getOperatorBatchSoldKg,
} from "@/lib/operator-dashboard";
import { getOperatorBatches } from "@/lib/operator-batches-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const BATCH_FILTERS: ReadonlyArray<{
  value: "all" | BatchStatus;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "open", label: BATCH_STATUS_LABELS.open },
  { value: "dispatched", label: BATCH_STATUS_LABELS.dispatched },
  { value: "delivered", label: BATCH_STATUS_LABELS.delivered },
  { value: "cancelled", label: BATCH_STATUS_LABELS.cancelled },
];

type BatchFilter = (typeof BATCH_FILTERS)[number]["value"];

const addBatchLink = (
  <Link
    href="/dashboard/operator/add-batch"
    className={cn(
      buttonVariants({ variant: "default", size: "lg" }),
      focusRing,
      "h-10 w-full px-4 text-sm sm:w-auto"
    )}
  >
    Add Batch
  </Link>
);

export function MyBatchesView() {
  const { state, retry, refresh, isRefreshing } = useDashboardResource(
    getOperatorBatches,
    "harvest batches"
  );
  const [activeFilter, setActiveFilter] = useState<BatchFilter>("all");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="My Batches"
        description="Review your harvest batches, manage open listings and keep buyers updated as delivery progresses."
        action={addBatchLink}
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton
          label="Loading your harvest batches..."
          rows={4}
        />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/operator/my-batches"
          secondaryAction={addBatchLink}
        />
      ) : null}

      {state.status === "success" ? (
        <BatchesContent
          batches={state.data}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onChanged={refresh}
          isRefreshing={isRefreshing}
        />
      ) : null}
    </div>
  );
}

function BatchesContent({
  batches,
  activeFilter,
  onFilterChange,
  onChanged,
  isRefreshing,
}: {
  batches: Batch[];
  activeFilter: BatchFilter;
  onFilterChange: (filter: BatchFilter) => void;
  onChanged: () => void;
  isRefreshing: boolean;
}) {
  if (batches.length === 0) {
    return (
      <DashboardStatePanel
        title="No harvest batches yet"
        description="Create your first harvest batch so buyers can start placing pre-orders directly with your farm group."
        action={addBatchLink}
      />
    );
  }

  const filteredBatches =
    activeFilter === "all"
      ? batches
      : batches.filter((batch) => batch.status === activeFilter);
  const activeFilterLabel =
    BATCH_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  return (
    <>
      <section aria-label="Batch filters" className="space-y-3">
        <div
          role="group"
          aria-label="Filter batches by status"
          className="flex flex-wrap gap-2"
        >
          {BATCH_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? batches.length
                : batches.filter((batch) => batch.status === filter.value)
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
          Showing {filteredBatches.length} of {batches.length}{" "}
          {batches.length === 1 ? "batch" : "batches"}
          {isRefreshing ? " · Refreshing batches..." : ""}
        </p>
      </section>

      {filteredBatches.length === 0 ? (
        <DashboardStatePanel
          title={`No ${activeFilterLabel.toLowerCase()} batches`}
          description={`You don't have any batches with the ${activeFilterLabel} status right now.`}
          action={
            <Button
              type="button"
              size="lg"
              onClick={() => onFilterChange("all")}
              className={cn("h-10 px-5 text-sm", focusRing)}
            >
              Show all batches
            </Button>
          }
        />
      ) : (
        <>
          <section
            aria-label="Batches table"
            className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[80rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  Your harvest batches with image, title, crop, harvest date,
                  sold and total quantity, price per kg, status and actions
                </caption>
                <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Batch
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Crop
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Harvest date
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Sold / Total
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Price per kg
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.map((batch) => {
                    const soldKg = getOperatorBatchSoldKg(batch);
                    const detailHref = `/dashboard/operator/my-batches/${encodeURIComponent(
                      batch._id
                    )}`;

                    return (
                      <tr
                        key={batch._id}
                        className="border-t border-border/80 align-top transition-colors hover:bg-muted/20"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <BatchThumbnail
                              image={batch.image}
                              className="size-14"
                            />
                            <div className="min-w-0">
                              <Link
                                href={detailHref}
                                className={cn(
                                  "max-w-[15rem] rounded-sm font-semibold break-words text-foreground decoration-primary/40 underline-offset-4 transition-colors hover:text-primary hover:underline",
                                  focusRing
                                )}
                              >
                                {batch.title}
                              </Link>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Created {formatOperatorDate(batch.createdAt)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-foreground">
                            {batch.cropName || "Uncategorised crop"}
                          </p>
                          {batch.category ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {batch.category}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                          {formatHarvestDate(batch.harvestDate)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <p className="font-semibold text-foreground">
                            {formatKg(soldKg)} / {formatKg(batch.totalKg)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Available: {formatKg(batch.availableKg)}
                          </p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <p className="font-semibold text-foreground">
                            {formatCurrency(batch.pricePerKg)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            per kg
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <BatchStatusBadge status={batch.status} />
                        </td>
                        <td className="min-w-[16rem] px-5 py-4">
                          <BatchActions
                            batch={batch}
                            onChanged={onChanged}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="Batches list" className="lg:hidden">
            <ul className="space-y-4">
              {filteredBatches.map((batch) => (
                <li key={batch._id}>
                  <BatchCard batch={batch} onChanged={onChanged} />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

function BatchCard({
  batch,
  onChanged,
}: {
  batch: Batch;
  onChanged: () => void;
}) {
  const soldKg = getOperatorBatchSoldKg(batch);
  const soldPercent =
    batch.totalKg > 0
      ? Math.min(100, Math.max(0, (soldKg / batch.totalKg) * 100))
      : 0;
  const detailHref = `/dashboard/operator/my-batches/${encodeURIComponent(
    batch._id
  )}`;

  return (
    <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <BatchThumbnail
          image={batch.image}
          className="h-36 w-full sm:size-28"
        />

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <BatchStatusBadge status={batch.status} />
                <span className="text-xs font-medium text-muted-foreground">
                  {batch.cropName || "Uncategorised crop"}
                  {batch.category ? ` · ${batch.category}` : ""}
                </span>
              </div>
              <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-primary">
                <Link
                  href={detailHref}
                  className={cn(
                    "rounded-sm decoration-primary/40 underline-offset-4 transition-colors hover:text-primary/80 hover:underline",
                    focusRing
                  )}
                >
                  {batch.title}
                </Link>
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Created {formatOperatorDate(batch.createdAt)}
              </p>
            </div>

            <div className="shrink-0 sm:text-right">
              <p className="font-heading text-xl font-semibold tracking-tight text-primary">
                {formatCurrency(batch.pricePerKg)}
              </p>
              <p className="text-xs text-muted-foreground">per kg</p>
            </div>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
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

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Sold / Total: {formatKg(soldKg)} / {formatKg(batch.totalKg)}
              </span>
              <span>Available: {formatKg(batch.availableKg)}</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${batch.title} sold quantity`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(soldPercent)}
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${soldPercent}%` }}
              />
            </div>
          </div>

          <BatchActions batch={batch} onChanged={onChanged} />
        </div>
      </div>
    </article>
  );
}
