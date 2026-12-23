import type { ReactNode } from "react";
import { cn } from "cn";

export type DashboardStatTone = "primary" | "gold" | "blue" | "teal" | "terra";

const STAT_TONE_STYLES: Record<
  DashboardStatTone,
  { accent: string; icon: string; glow: string }
> = {
  primary: {
    accent: "bg-primary",
    icon: "border-primary/10 bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground",
    glow: "bg-secondary/80",
  },
  gold: {
    accent: "bg-brand-gold",
    icon: "border-brand-gold/30 bg-brand-gold/15 text-brand-gold-foreground group-hover:bg-brand-gold group-hover:text-primary",
    glow: "bg-brand-gold/15",
  },
  blue: {
    accent: "bg-info",
    icon: "border-info/20 bg-info/10 text-info group-hover:bg-info group-hover:text-info-foreground",
    glow: "bg-info/10",
  },
  teal: {
    accent: "bg-[#2f7d78]",
    icon: "border-[#2f7d78]/20 bg-[#2f7d78]/10 text-[#23615d] group-hover:bg-[#2f7d78] group-hover:text-white",
    glow: "bg-[#2f7d78]/10",
  },
  terra: {
    accent: "bg-[#b5653a]",
    icon: "border-[#b5653a]/20 bg-[#b5653a]/10 text-[#8e4b27] group-hover:bg-[#b5653a] group-hover:text-white",
    glow: "bg-[#b5653a]/10",
  },
};

export function DashboardStatCard({
  label,
  value,
  description,
  icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
  tone?: DashboardStatTone;
}) {
  const styles = STAT_TONE_STYLES[tone];

  return (
    <article className="card-surface group relative overflow-hidden rounded-2xl border border-border/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <div
        aria-hidden="true"
        className={cn(
          "absolute top-0 left-6 h-1 w-16 rounded-b-full",
          styles.accent
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-8 -bottom-10 size-28 rounded-full opacity-70 blur-2xl transition-opacity duration-300 group-hover:opacity-100",
          styles.glow
        )}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {label}
          </p>
          <p className="mt-2.5 font-heading text-[2rem] leading-none font-semibold tracking-tight break-words text-foreground sm:text-3xl">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl border shadow-xs transition-all duration-300 group-hover:scale-105",
            styles.icon
          )}
        >
          {icon}
        </span>
      </div>
      <p className="relative mt-3.5 text-xs leading-5 text-muted-foreground">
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
          className="card-surface rounded-2xl border border-border/80 p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-28 animate-pulse rounded bg-muted" />
            </div>
            <div className="size-11 animate-pulse rounded-2xl bg-muted" />
          </div>
          <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </section>
  );
}
