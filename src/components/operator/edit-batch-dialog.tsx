"use client";

import { Dialog } from "@base-ui/react/dialog";
import { cn } from "cn";
import { BatchForm } from "@/components/operator/batch-form";
import type { Batch } from "@/lib/batches";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type EditBatchDialogProps = {
  batch: Batch | null;
  onClose: () => void;
  onUpdated: () => void;
};

export function EditBatchDialog({
  batch,
  onClose,
  onUpdated,
}: EditBatchDialogProps) {
  return (
    <Dialog.Root
      open={batch !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px]" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <Dialog.Popup className="relative max-h-[calc(100dvh-2rem)] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background shadow-2xl outline-none">
            {batch ? (
              <>
                <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-background px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <Dialog.Title className="font-heading text-xl font-semibold tracking-tight text-primary">
                      Edit batch
                    </Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                      Update details for &quot;{batch.title}&quot;. Only open
                      batches can be edited.
                    </Dialog.Description>
                  </div>
                  <Dialog.Close
                    type="button"
                    aria-label="Close edit batch dialog"
                    className={cn(
                      "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      focusRing
                    )}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden="true"
                      focusable="false"
                      className="size-5"
                    >
                      <path d="m6 6 12 12" />
                      <path d="M18 6 6 18" />
                    </svg>
                  </Dialog.Close>
                </div>
                <div className="p-5 sm:p-6">
                  <BatchForm
                    key={batch._id}
                    mode="edit"
                    initialBatch={batch}
                    crops={[]}
                    onCancel={onClose}
                    onEditSuccess={onUpdated}
                  />
                </div>
              </>
            ) : null}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
