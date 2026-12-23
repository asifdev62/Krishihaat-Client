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
    <div className="dashboard-page-header-surface relative overflow-hidden rounded-[1.75rem] border border-primary/10 p-5 shadow-md shadow-primary/5 sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-14 size-56 rounded-full border-[22px] border-primary/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 -bottom-5 hidden text-primary/[0.055] sm:block"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-36"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
            fill="currentColor"
          />
          <path
            d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="accent-rule pointer-events-none absolute inset-x-0 bottom-0 h-1 opacity-75"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-background/75 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
            KrishiHaat workspace
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl leading-[1.08] font-semibold tracking-tight text-primary sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {description}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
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
      className="card-surface relative overflow-hidden rounded-[1.75rem] border border-border/80 px-6 py-12 text-center shadow-md shadow-primary/5 sm:px-10 sm:py-14"
    >
      <div
        aria-hidden="true"
        className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-1 opacity-70"
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl",
          tone === "error" ? "bg-destructive/5" : "bg-secondary/50"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative mx-auto flex size-14 items-center justify-center rounded-2xl border shadow-sm",
          tone === "error"
            ? "border-destructive/20 bg-destructive/10 text-destructive"
            : "border-primary/15 bg-secondary text-primary"
        )}
      >
        <StateIcon tone={tone} />
      </span>
      <h2 className="relative mt-5 font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
        {title}
      </h2>
      <p className="relative mx-auto mt-2.5 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? (
        <div className="relative mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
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
          className="card-surface flex items-center gap-4 rounded-2xl border border-border/80 p-4 shadow-sm sm:p-5"
        >
          <div className="size-16 shrink-0 animate-pulse rounded-2xl bg-muted" />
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
