"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { cn } from "cn";
import type { AdminCrop } from "@/lib/admin-dashboard";
import { CropForm } from "./crop-form";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type CropFormDialogProps = {
  open: boolean;
  crop: AdminCrop | null;
  onClose: () => void;
  onSaved: (crop: AdminCrop) => void;
};

export function CropFormDialog({
  open,
  crop,
  onClose,
  onSaved,
}: CropFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = crop !== null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px]" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <Dialog.Popup className="relative max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background shadow-2xl outline-none">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-background px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <Dialog.Title className="font-heading text-xl font-semibold tracking-tight text-primary">
                  {isEdit ? "Edit crop" : "Add crop"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                  {isEdit
                    ? `Update the catalogue details for "${crop.name}".`
                    : "Add a crop to the master catalogue so verified operators can create harvest batches for it."}
                </Dialog.Description>
              </div>
              <Dialog.Close
                type="button"
                disabled={isSubmitting}
                aria-label="Close crop dialog"
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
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
              {open ? (
                <CropForm
                  key={crop?._id ?? "new-crop"}
                  crop={crop}
                  onCancel={onClose}
                  onSaved={onSaved}
                  onSubmittingChange={setIsSubmitting}
                />
              ) : null}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
