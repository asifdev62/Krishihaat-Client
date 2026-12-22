import type { ReactNode } from "react";
import { cn } from "cn";

export function DashboardStatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-3xl leading-none font-semibold tracking-tight break-words text-foreground">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-secondary text-primary"
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </article>
  );
}

export function DashboardStatGridSkeleton({
  label,
  count = 4,
  className,
}: {
  label: string;
  count?: number;
  className?: string;
}) {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-3">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-28 animate-pulse rounded bg-muted" />
            </div>
            <div className="size-10 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </section>
  );
}
