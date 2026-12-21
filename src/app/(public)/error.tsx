"use client";

import Link from "next/link";
import { useEffect } from "react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type PublicErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function PublicError({ error, reset }: PublicErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div
          role="alert"
          className="w-full max-w-xl rounded-2xl border border-destructive/30 bg-card px-6 py-10 text-center shadow-sm"
        >
          <p className="inline-flex items-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase">
            Something went wrong
          </p>
          <h1 className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl">
            We couldn&apos;t load this page
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
            An unexpected error occurred while loading KrishiHaat. Please try
            again, or head back to the homepage.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              size="lg"
              onClick={() => reset()}
              className={cn("h-10 px-4", focusRing)}
            >
              Try again
            </Button>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "h-10 px-4"
              )}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
