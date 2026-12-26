"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { buildSignInPath } from "@/lib/auth-roles";
import type { Batch } from "@/lib/batches";
import {
  canDeleteBatch,
  canEditBatch,
  getBatchTransitionActions,
  mapOperatorBatchActionError,
  type BatchTransitionAction,
} from "@/lib/operator-dashboard";
import { deleteBatch, updateBatchStatus } from "@/lib/operator-batches-api";
import { ConfirmActionDialog } from "./confirm-action-dialog";
import { EditBatchDialog } from "./edit-batch-dialog";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const actionButtonClassName = cn(
  "h-9 rounded-xl px-3.5 text-xs font-semibold sm:text-sm",
  focusRing
);

type ConfirmTarget =
  | { kind: "status"; action: BatchTransitionAction }
  | { kind: "delete" };

type BatchActionsProps = {
  batch: Batch;
  onChanged: () => void;
  onDeleted?: () => void;
  showOrdersLink?: boolean;
};

export function BatchActions({
  batch,
  onChanged,
  onDeleted,
  showOrdersLink = true,
}: BatchActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null
  );
  const [editBatch, setEditBatch] = useState<Batch | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const pendingRef = useRef(false);

  const transitions = getBatchTransitionActions(batch.status);
  const primaryTransitions = transitions.filter((action) => !action.destructive);
  const destructiveTransitions = transitions.filter(
    (action) => action.destructive
  );
  const editable = canEditBatch(batch.status);
  const deletable = canDeleteBatch(batch.status);
  const showDestructiveGroup =
    destructiveTransitions.length > 0 || deletable;

  const confirmContent =
    confirmTarget?.kind === "status"
      ? {
          title: confirmTarget.action.confirmTitle,
          description: confirmTarget.action.confirmDescription(batch.title),
          confirmLabel: confirmTarget.action.confirmLabel,
          tone: confirmTarget.action.destructive
            ? ("destructive" as const)
            : ("default" as const),
        }
      : confirmTarget?.kind === "delete"
        ? {
            title: "Delete this batch?",
            description: `The batch "${batch.title}" will be permanently deleted. Batches with confirmed orders cannot be deleted. This action cannot be undone.`,
            confirmLabel: "Delete Batch",
            tone: "destructive" as const,
          }
        : null;

  async function handleConfirm() {
    const target = confirmTarget;

    if (!target || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setActionError(null);
    setIsPending(true);

    try {
      if (target.kind === "status") {
        await updateBatchStatus(batch._id, target.action.target);
        toast.success(target.action.successMessage(batch.title));
      } else {
        await deleteBatch(batch._id);
        toast.success(`"${batch.title}" was deleted.`);
      }

      setConfirmTarget(null);

      if (target.kind === "delete" && onDeleted) {
        onDeleted();
      } else {
        onChanged();
      }
    } catch (error) {
      const mapped = mapOperatorBatchActionError(
        error,
        "We couldn't complete this batch action. Please try again."
      );

      if (mapped.requiresSignIn) {
        toast.error(mapped.message, { id: "operator-session-expired" });
        router.replace(
          buildSignInPath(pathname || "/dashboard/operator/my-batches")
        );
        return;
      }

      setActionError(mapped.message);
      toast.error(mapped.message);
    } finally {
      pendingRef.current = false;
      setIsPending(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {showOrdersLink ? (
          <Link
            href={`/dashboard/operator/my-batches/${encodeURIComponent(batch._id)}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              actionButtonClassName
            )}
          >
            View Orders
          </Link>
        ) : null}

        {primaryTransitions.map((action) => (
          <Button
            key={action.target}
            type="button"
            variant="default"
            size="lg"
            onClick={() => {
              setActionError(null);
              setConfirmTarget({ kind: "status", action });
            }}
            className={cn(
              actionButtonClassName,
              "shadow-md shadow-primary/20"
            )}
          >
            {action.buttonLabel}
          </Button>
        ))}

        {editable ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => {
              setActionError(null);
              setEditBatch(batch);
            }}
            className={actionButtonClassName}
          >
            Edit Batch
          </Button>
        ) : null}

        {showDestructiveGroup ? (
          <div className="flex flex-wrap items-center gap-2 sm:ml-1 sm:border-l sm:border-border/80 sm:pl-3">
            {destructiveTransitions.map((action) => (
              <Button
                key={action.target}
                type="button"
                variant="destructive"
                size="lg"
                onClick={() => {
                  setActionError(null);
                  setConfirmTarget({ kind: "status", action });
                }}
                className={actionButtonClassName}
              >
                {action.buttonLabel}
              </Button>
            ))}

            {deletable ? (
              <Button
                type="button"
                variant="destructive"
                size="lg"
                onClick={() => {
                  setActionError(null);
                  setConfirmTarget({ kind: "delete" });
                }}
                className={actionButtonClassName}
              >
                Delete Batch
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <ConfirmActionDialog
        open={confirmTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmTarget(null);
            setActionError(null);
          }
        }}
        title={confirmContent?.title ?? ""}
        description={confirmContent?.description ?? ""}
        confirmLabel={confirmContent?.confirmLabel ?? "Confirm"}
        tone={confirmContent?.tone ?? "default"}
        isPending={isPending}
        error={actionError}
        onConfirm={handleConfirm}
      />

      <EditBatchDialog
        batch={editBatch}
        onClose={() => setEditBatch(null)}
        onUpdated={() => {
          setEditBatch(null);
          onChanged();
        }}
      />
    </>
  );
}
