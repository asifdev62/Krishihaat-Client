import { cn } from "cn";

function SproutGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6", className)}
    >
      <path
        d="M12 21v-8.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 12.5C7.4 12.5 5 10.1 5 6c4.4 0 7 2.2 7 6.5Z"
        fill="currentColor"
      />
      <path
        d="M12 11.5c0-3.9 2.4-6.2 6.6-6.2 0 4.1-2.3 6.2-6.6 6.2Z"
        fill="var(--brand-gold)"
      />
    </svg>
  );
}

export function SproutLoader({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        "relative flex size-20 shrink-0 items-center justify-center",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full border border-primary/15 bg-primary/5"
      />
      <span
        aria-hidden="true"
        className="animate-ring-expand absolute inset-0 rounded-full border-2 border-brand-gold/45"
      />
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full border border-dashed border-primary/25"
      />
      <span className="relative flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
        <SproutGlyph className="animate-sway size-6" />
      </span>
    </span>
  );
}

export function PublicLoadingScreen() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="surface-hero relative flex min-h-[70vh] items-center justify-center overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <span className="sr-only">Loading, please wait…</span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -top-24 -left-16 size-72 rounded-full bg-secondary/70 blur-3xl" />
        <span className="absolute -right-20 -bottom-24 size-80 rounded-full bg-accent/70 blur-3xl" />
        <span className="hero-dot-grid absolute inset-x-0 top-0 h-64 opacity-60" />
      </div>

      <div className="relative w-full max-w-md rounded-[2rem] border border-border/80 bg-card/85 px-6 py-10 text-center shadow-xl shadow-primary/5 backdrop-blur-sm sm:px-10">
        <div className="flex justify-center">
          <SproutLoader label="Loading KrishiHaat" />
        </div>

        <p className="mt-6 font-heading text-2xl font-semibold tracking-tight text-primary">
          KrishiHaat
        </p>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          Sowing fresh harvests for you…
        </p>

        <div aria-hidden="true" className="mt-7 space-y-2.5">
          <div className="skeleton-shimmer mx-auto h-2.5 w-3/4 rounded-full" />
          <div className="skeleton-shimmer mx-auto h-2.5 w-1/2 rounded-full" />
        </div>

        <div
          aria-hidden="true"
          className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="rounded-xl border border-border/60 bg-background/60 p-2"
            >
              <div className="skeleton-shimmer aspect-[4/3] w-full rounded-lg" />
              <div className="skeleton-shimmer mt-2 h-2 w-4/5 rounded" />
              <div className="skeleton-shimmer mt-1.5 h-2 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DashboardLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="mx-auto w-full max-w-6xl space-y-6"
    >
      <span className="sr-only">Loading dashboard, please wait…</span>

      <div
        aria-hidden="true"
        className="dashboard-page-header-surface relative overflow-hidden rounded-[1.75rem] border border-primary/10 p-5 shadow-md shadow-primary/5 sm:p-7"
      >
        <span className="accent-rule pointer-events-none absolute inset-x-0 bottom-0 h-1 opacity-75" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full space-y-3">
            <div className="skeleton-shimmer h-5 w-36 rounded-full" />
            <div className="skeleton-shimmer h-9 w-64 max-w-full rounded-xl" />
            <div className="skeleton-shimmer h-3.5 w-full max-w-xl rounded" />
            <div className="skeleton-shimmer h-3.5 w-2/3 max-w-md rounded" />
          </div>
          <div className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 sm:flex">
            <SproutGlyph className="animate-sway size-8" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="card-surface rounded-2xl border border-border/80 p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="skeleton-shimmer h-3 w-24 rounded" />
                <div className="skeleton-shimmer h-8 w-28 rounded" />
              </div>
              <div className="skeleton-shimmer size-11 rounded-2xl" />
            </div>
            <div className="skeleton-shimmer mt-4 h-3 w-4/5 rounded" />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="card-surface rounded-2xl border border-border/80 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-5 w-44 max-w-full rounded" />
            <div className="skeleton-shimmer h-3 w-64 max-w-full rounded" />
          </div>
          <div className="skeleton-shimmer hidden h-9 w-28 rounded-lg sm:block" />
        </div>

        <div className="mt-6 space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-xl border border-border/60 bg-background/50 px-4 py-3"
            >
              <div className="skeleton-shimmer size-9 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton-shimmer h-3 w-1/2 rounded" />
                <div className="skeleton-shimmer h-2.5 w-1/3 rounded" />
              </div>
              <div className="skeleton-shimmer hidden h-5 w-20 rounded-full sm:block" />
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-gold opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          Loading your workspace…
        </div>
      </div>
    </div>
  );
}
