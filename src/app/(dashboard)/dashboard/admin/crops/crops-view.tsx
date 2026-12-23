"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { CropFormDialog } from "@/components/admin/crop-form-dialog";
import { CropThumbnail } from "@/components/admin/crop-thumbnail";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { ConfirmActionDialog } from "@/components/operator/confirm-action-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  mapAdminActionError,
  type AdminCrop,
} from "@/lib/admin-dashboard";
import { buildSignInPath } from "@/lib/auth-roles";
import { deleteCrop, getAllCrops, updateCrop } from "@/lib/crops-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const actionButtonClassName = cn("h-9 px-3 text-sm", focusRing);

type CropDialogState =
  | { mode: "create" }
  | { mode: "edit"; crop: AdminCrop }
  | null;

function CropStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
        isActive
          ? "border-success/30 bg-success/10 text-success"
          : "border-border bg-muted text-muted-foreground"
      )}
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}

export function AdminCropsView() {
  const router = useRouter();
  const pathname = usePathname();
  const { state, retry, refresh, isRefreshing } = useDashboardResource(
    getAllCrops,
    "crops"
  );
  const [dialogState, setDialogState] = useState<CropDialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCrop | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminCrop | null>(null);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const togglePendingRef = useRef(false);
  const deletePendingRef = useRef(false);

  async function handleToggleConfirm() {
    const target = statusTarget;

    if (!target || togglePendingRef.current) {
      return;
    }

    togglePendingRef.current = true;
    setIsToggling(true);
    setStatusError(null);

    try {
      const updated = await updateCrop(target._id, {
        isActive: !target.isActive,
      });
      toast.success(
        `"${updated.name}" was ${updated.isActive ? "activated" : "deactivated"}.`
      );
      setStatusTarget(null);
      refresh();
    } catch (error) {
      const mapped = mapAdminActionError(
        error,
        "We couldn't update this crop status right now. Please try again."
      );

      if (mapped.requiresSignIn) {
        toast.error(mapped.message, { id: "admin-session-expired" });
        setStatusTarget(null);
        router.replace(
          buildSignInPath(pathname || "/dashboard/admin/crops")
        );
        return;
      }

      setStatusError(mapped.message);
      toast.error(mapped.message);
    } finally {
      togglePendingRef.current = false;
      setIsToggling(false);
    }
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;

    if (!target || deletePendingRef.current) {
      return;
    }

    deletePendingRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteCrop(target._id);
      toast.success(`"${target.name}" was deleted from the crop catalogue.`);
      setDeleteTarget(null);
      refresh();
    } catch (error) {
      const mapped = mapAdminActionError(
        error,
        "We couldn't delete this crop right now. Please try again."
      );

      if (mapped.requiresSignIn) {
        toast.error(mapped.message, { id: "admin-session-expired" });
        setDeleteTarget(null);
        router.replace(
          buildSignInPath(pathname || "/dashboard/admin/crops")
        );
        return;
      }

      setDeleteError(mapped.message);
      toast.error(mapped.message);
    } finally {
      deletePendingRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Manage Crops"
        description="Maintain the master crop catalogue used by verified operators when creating harvest batches."
        action={
          <Button
            type="button"
            size="lg"
            onClick={() => setDialogState({ mode: "create" })}
            className={cn("h-10 w-full px-4 text-sm sm:w-auto", focusRing)}
          >
            Add Crop
          </Button>
        }
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton
          label="Loading the crop catalogue..."
          rows={4}
        />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/admin/crops"
        />
      ) : null}

      {state.status === "success" ? (
        <CropsContent
          crops={state.data}
          isRefreshing={isRefreshing}
          onAdd={() => setDialogState({ mode: "create" })}
          onEdit={(crop) => setDialogState({ mode: "edit", crop })}
          onRequestToggle={(crop) => {
            setStatusError(null);
            setStatusTarget(crop);
          }}
          onDelete={(crop) => {
            setDeleteError(null);
            setDeleteTarget(crop);
          }}
        />
      ) : null}

      <CropFormDialog
        open={dialogState !== null}
        crop={dialogState?.mode === "edit" ? dialogState.crop : null}
        onClose={() => setDialogState(null)}
        onSaved={() => {
          setDialogState(null);
          refresh();
        }}
      />

      <ConfirmActionDialog
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setStatusTarget(null);
            setStatusError(null);
          }
        }}
        title={
          statusTarget?.isActive
            ? "Deactivate this crop?"
            : "Activate this crop?"
        }
        description={
          statusTarget
            ? statusTarget.isActive
              ? `"${statusTarget.name}" will be hidden from active crop selection, so operators cannot create new batches with it. Existing batches will remain intact.`
              : `"${statusTarget.name}" will become available to verified operators when creating new harvest batches.`
            : ""
        }
        confirmLabel={
          statusTarget?.isActive ? "Deactivate Crop" : "Activate Crop"
        }
        tone={statusTarget?.isActive ? "destructive" : "default"}
        isPending={isToggling}
        error={statusError}
        onConfirm={handleToggleConfirm}
      />

      <ConfirmActionDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete this crop?"
        description={
          deleteTarget
            ? `The crop "${deleteTarget.name}" will be permanently deleted. A crop that is already used by a harvest batch cannot be deleted; deactivate it instead.`
            : ""
        }
        confirmLabel="Delete Crop"
        tone="destructive"
        isPending={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

function CropsContent({
  crops,
  isRefreshing,
  onAdd,
  onEdit,
  onRequestToggle,
  onDelete,
}: {
  crops: AdminCrop[];
  isRefreshing: boolean;
  onAdd: () => void;
  onEdit: (crop: AdminCrop) => void;
  onRequestToggle: (crop: AdminCrop) => void;
  onDelete: (crop: AdminCrop) => void;
}) {
  if (crops.length === 0) {
    return (
      <DashboardStatePanel
        title="No crops in the catalogue yet"
        description="Add the first crop so verified operators can start creating harvest batches."
        action={
          <Button
            type="button"
            size="lg"
            onClick={onAdd}
            className={cn("h-10 px-5 text-sm", focusRing)}
          >
            Add Crop
          </Button>
        }
      />
    );
  }

  const actionButtons = (crop: AdminCrop) => (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={() => onEdit(crop)}
        aria-label={`Edit ${crop.name}`}
        className={actionButtonClassName}
      >
        Edit
      </Button>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={() => onRequestToggle(crop)}
        aria-label={`${crop.isActive ? "Deactivate" : "Activate"} ${crop.name}`}
        className={actionButtonClassName}
      >
        {crop.isActive ? "Deactivate" : "Activate"}
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="lg"
        onClick={() => onDelete(crop)}
        aria-label={`Delete ${crop.name}`}
        className={actionButtonClassName}
      >
        Delete
      </Button>
    </div>
  );

  return (
    <>
      <p
        role="status"
        aria-live="polite"
        className="text-sm text-muted-foreground"
      >
        Showing {crops.length} {crops.length === 1 ? "crop" : "crops"}
        {isRefreshing ? " - Refreshing crops..." : ""}
      </p>

      <section
        aria-label="Crop catalogue table"
        className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[62rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Master crop catalogue with category, season and status
            </caption>
            <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Crop
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Season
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
              {crops.map((crop) => (
                <tr
                  key={crop._id}
                  className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <CropThumbnail
                        image={crop.image}
                        className="size-14"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                          {crop.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs break-all text-muted-foreground">
                          {crop.slug || "No slug"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-foreground">
                    {crop.category || "-"}
                  </td>
                  <td className="px-5 py-4 text-sm text-muted-foreground">
                    {crop.seasons.length > 0
                      ? crop.seasons.join(", ")
                      : "Not specified"}
                  </td>
                  <td className="px-5 py-4">
                    <CropStatusBadge isActive={crop.isActive} />
                  </td>
                  <td className="px-5 py-4">{actionButtons(crop)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-label="Crop catalogue list" className="lg:hidden">
        <ul className="space-y-4">
          {crops.map((crop) => (
            <li key={crop._id}>
              <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <CropThumbnail image={crop.image} className="size-16" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg leading-snug font-semibold tracking-tight text-primary">
                        {crop.name}
                      </h2>
                      <CropStatusBadge isActive={crop.isActive} />
                    </div>
                    <p className="mt-1 font-mono text-xs break-all text-muted-foreground">
                      {crop.slug || "No slug"}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Category
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {crop.category || "-"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Season
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {crop.seasons.length > 0
                        ? crop.seasons.join(", ")
                        : "Not specified"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">{actionButtons(crop)}</div>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
