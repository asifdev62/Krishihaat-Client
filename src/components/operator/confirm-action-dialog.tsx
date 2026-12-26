"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type ConfirmActionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "destructive";
  isPending?: boolean;
  error?: string | null;
  onConfirm: () => void;
};

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel = "Working...",
  cancelLabel = "Cancel",
  tone = "default",
  isPending = false,
  error = null,
  onConfirm,
}: ConfirmActionDialogProps) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending || nextOpen) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px]" />
        <AlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <AlertDialog.Popup className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-2xl outline-none sm:p-6">
            <AlertDialog.Title className="font-heading text-xl font-semibold tracking-tight text-primary">
              {title}
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </AlertDialog.Description>

            {error ? (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
              >
                {error}
              </div>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <AlertDialog.Close
                type="button"
                disabled={isPending}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-10 px-4 text-sm"
                )}
              >
                {cancelLabel}
              </AlertDialog.Close>
              <Button
                type="button"
                variant={tone === "destructive" ? "destructive" : "default"}
                size="lg"
                disabled={isPending}
                onClick={onConfirm}
                className={cn("h-10 px-4 text-sm", focusRing)}
              >
                {isPending ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current"
                    />
                    {pendingLabel}
                  </>
                ) : (
                  confirmLabel
                )}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
