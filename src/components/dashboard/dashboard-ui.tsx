"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { buildSignInPath } from "@/lib/auth-roles";
import type { DashboardResourceError } from "./use-dashboard-resource";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type DashboardPageHeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function DashboardPageHeader({
  title,
  description,
  action,
}: DashboardPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

function StateIcon({ tone }: { tone: "empty" | "error" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="size-6"
    >
      {tone === "error" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4.5" />
          <path d="M12 16h.01" />
        </>
      ) : (
        <>
          <path d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z" />
          <path d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3" />
        </>
      )}
    </svg>
  );
}

type DashboardStatePanelProps = {
  title: string;
  description: string;
  action?: ReactNode;
  tone?: "empty" | "error";
};

export function DashboardStatePanel({
  title,
  description,
  action,
  tone = "empty",
}: DashboardStatePanelProps) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className="rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12"
    >
      <span
        aria-hidden="true"
        className={cn(
          "mx-auto flex size-12 items-center justify-center rounded-full border",
          tone === "error"
            ? "border-destructive/20 bg-destructive/10 text-destructive"
            : "border-primary/15 bg-secondary text-primary"
        )}
      >
        <StateIcon tone={tone} />
      </span>
      <h2 className="mt-4 font-heading text-xl font-semibold tracking-tight text-primary sm:text-2xl">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? (
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          {action}
        </div>
      ) : null}
    </div>
  );
}

type DashboardErrorPanelProps = {
  error: DashboardResourceError;
  onRetry: () => void;
  signInRedirect: string;
  secondaryAction?: ReactNode;
};

export function DashboardErrorPanel({
  error,
  onRetry,
  signInRedirect,
  secondaryAction,
}: DashboardErrorPanelProps) {
  return (
    <DashboardStatePanel
      tone="error"
      title={error.title}
      description={error.message}
      action={
        <>
          {error.requiresSignIn ? (
            <Link
              href={buildSignInPath(signInRedirect)}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-10 w-full px-5 text-sm sm:w-auto"
              )}
            >
              Sign in again
            </Link>
          ) : null}
          <Button
            type="button"
            variant={error.requiresSignIn ? "outline" : "default"}
            size="lg"
            onClick={onRetry}
            className={cn("h-10 w-full px-5 text-sm sm:w-auto", focusRing)}
          >
            Try again
          </Button>
          {secondaryAction}
        </>
      }
    />
  );
}

export function DashboardListSkeleton({
  label,
  rows = 4,
}: {
  label: string;
  rows?: number;
}) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        >
          <div className="size-16 shrink-0 animate-pulse rounded-xl bg-muted" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="h-4 w-2/3 max-w-xs animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 max-w-48 animate-pulse rounded bg-muted" />
            <div className="flex gap-2 pt-1">
              <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
              <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
