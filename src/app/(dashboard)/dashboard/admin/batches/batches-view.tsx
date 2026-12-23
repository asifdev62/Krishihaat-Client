"use client";

import { useCallback, useState } from "react";
import { cn } from "cn";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { BatchStatusBadge } from "@/components/operator/batch-status-badge";
import { BatchThumbnail } from "@/components/operator/batch-thumbnail";
import { Button } from "@/components/ui/button";
import { getAdminBatches } from "@/lib/admin-api";
import {
  getAdminBatchSoldKg,
  type AdminBatch,
  type AdminBatchStatusFilter,
} from "@/lib/admin-dashboard";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
} from "@/lib/batches";
import { BATCH_STATUS_LABELS } from "@/lib/operator-dashboard";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const BATCH_FILTERS: ReadonlyArray<{
  value: AdminBatchStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "open", label: BATCH_STATUS_LABELS.open },
  { value: "dispatched", label: BATCH_STATUS_LABELS.dispatched },
  { value: "delivered", label: BATCH_STATUS_LABELS.delivered },
  { value: "cancelled", label: BATCH_STATUS_LABELS.cancelled },
];

export function AdminBatchesView() {
  const [statusFilter, setStatusFilter] =
    useState<AdminBatchStatusFilter>("all");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="All Batches"
        description="Review every harvest batch across operators, including crop, harvest date, sold and total quantity, pricing and status."
      />

      <section aria-label="Batch filters">
        <div
          role="group"
          aria-label="Filter batches by status"
          className="flex flex-wrap gap-2"
        >
          {BATCH_FILTERS.map((filter) => {
            const isActive = filter.value === statusFilter;

            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(filter.value)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  focusRing
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      <AdminBatchesResource
        key={statusFilter}
        statusFilter={statusFilter}
        onShowAll={() => setStatusFilter("all")}
      />
    </div>
  );
}

function AdminBatchesResource({
  statusFilter,
  onShowAll,
}: {
  statusFilter: AdminBatchStatusFilter;
  onShowAll: () => void;
}) {
  const loadBatches = useCallback(
    () =>
      getAdminBatches(statusFilter === "all" ? undefined : statusFilter),
    [statusFilter]
  );
  const { state, retry } = useDashboardResource(
    loadBatches,
    "harvest batches"
  );

  if (state.status === "loading") {
    return (
      <DashboardListSkeleton label="Loading harvest batches..." rows={4} />
    );
  }

  if (state.status === "error") {
    return (
      <DashboardErrorPanel
        error={state.error}
        onRetry={retry}
        signInRedirect="/dashboard/admin/batches"
      />
    );
  }

  return (
    <BatchesContent
      batches={state.data}
      activeFilter={statusFilter}
      onShowAll={onShowAll}
    />
  );
}

function BatchesContent({
  batches,
  activeFilter,
  onShowAll,
}: {
  batches: AdminBatch[];
  activeFilter: AdminBatchStatusFilter;
  onShowAll: () => void;
}) {
  const activeFilterLabel =
    BATCH_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  if (batches.length === 0) {
    return (
      <DashboardStatePanel
        title={
          activeFilter === "all"
            ? "No batches found"
            : `No ${activeFilterLabel.toLowerCase()} batches`
        }
        description={
          activeFilter === "all"
            ? "Harvest batches will appear here once operators create them."
            : `There are no ${activeFilterLabel.toLowerCase()} harvest batches right now.`
        }
        action={
          activeFilter === "all" ? undefined : (
            <Button
              type="button"
              size="lg"
              onClick={onShowAll}
              className={cn("h-10 px-5 text-sm", focusRing)}
            >
              Show all batches
            </Button>
          )
        }
      />
    );
  }

  const batchCountLabel =
    activeFilter === "all"
      ? `${batches.length} ${batches.length === 1 ? "batch" : "batches"}`
      : `${batches.length} ${activeFilterLabel.toLowerCase()} ${
          batches.length === 1 ? "batch" : "batches"
        }`;

  return (
    <>
      <p
        role="status"
        aria-live="polite"
        className="text-sm text-muted-foreground"
      >
        Showing {batchCountLabel}
      </p>

      <section
        aria-label="Batches table"
        className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[82rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              All harvest batches with crop, operator, harvest date, total,
              available and sold quantities, price per kg and status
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
                  Operator
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Harvest date
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Total quantity
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Available
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Sold
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Price per kg
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => {
                const soldKg = getAdminBatchSoldKg(batch);

                return (
                  <tr
                    key={batch._id}
                    className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <BatchThumbnail
                          image={batch.image}
                          className="size-14"
                        />
                        <p className="max-w-[14rem] font-semibold break-words text-foreground">
                          {batch.title || "Untitled batch"}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">
                        {batch.cropName || "Crop unavailable"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {batch.category || "Uncategorized"}
                      </p>
                    </td>
                    <td className="max-w-[14rem] px-5 py-4">
                      <p className="font-medium text-foreground">
                        {batch.operatorName || "Operator unavailable"}
                      </p>
                      <p className="mt-0.5 text-xs break-all text-muted-foreground">
                        {batch.operatorEmail || "Email unavailable"}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                      {formatHarvestDate(batch.harvestDate)}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-foreground">
                      {formatKg(batch.totalKg)}
                    </td>
                    <td className="px-5 py-4 text-sm whitespace-nowrap text-foreground">
                      {formatKg(batch.availableKg)}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold whitespace-nowrap text-foreground">
                      {formatKg(soldKg)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="font-semibold text-foreground">
                        {formatCurrency(batch.pricePerKg)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <BatchStatusBadge status={batch.status} />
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
          {batches.map((batch) => (
            <BatchCard key={batch._id} batch={batch} />
          ))}
        </ul>
      </section>
    </>
  );
}

function BatchCard({ batch }: { batch: AdminBatch }) {
  const soldKg = getAdminBatchSoldKg(batch);

  return (
    <li>
      <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <BatchThumbnail
            image={batch.image}
            className="h-40 w-full sm:size-28"
          />

          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <BatchStatusBadge status={batch.status} />
                  <span className="text-xs font-medium text-muted-foreground">
                    {batch.cropName || "Crop unavailable"}
                    {batch.category ? ` · ${batch.category}` : ""}
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight break-words text-primary">
                  {batch.title || "Untitled batch"}
                </h2>
              </div>

              <div className="shrink-0 sm:text-right">
                <p className="font-heading text-xl font-semibold tracking-tight text-primary">
                  {formatCurrency(batch.pricePerKg)}
                </p>
                <p className="text-xs text-muted-foreground">per kg</p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Operator
                </dt>
                <dd className="mt-1 text-foreground">
                  {batch.operatorName || "Operator unavailable"}
                </dd>
                <dd className="mt-0.5 text-xs break-all text-muted-foreground">
                  {batch.operatorEmail || "Email unavailable"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Harvest date
                </dt>
                <dd className="mt-1 text-foreground">
                  {formatHarvestDate(batch.harvestDate)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Quantity
                </dt>
                <dd className="mt-1 grid grid-cols-3 gap-3">
                  <div>
                    <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Total
                    </span>
                    <span className="mt-0.5 block font-medium text-foreground">
                      {formatKg(batch.totalKg)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Available
                    </span>
                    <span className="mt-0.5 block font-medium text-foreground">
                      {formatKg(batch.availableKg)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Sold
                    </span>
                    <span className="mt-0.5 block font-semibold text-foreground">
                      {formatKg(soldKg)}
                    </span>
                  </div>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </article>
    </li>
  );
}
