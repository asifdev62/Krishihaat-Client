"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type RetryButtonProps = {
  label?: string;
  className?: string;
};

export function RetryButton({
  label = "Try again",
  className,
}: RetryButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={isPending}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      className={cn("h-10 px-4", focusRing, className)}
    >
      {isPending ? (
        <>
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-border border-t-primary"
          />
          Retrying...
        </>
      ) : (
        label
      )}
    </Button>
  );
}
