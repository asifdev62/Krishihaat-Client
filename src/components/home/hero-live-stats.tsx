import { formatNumber } from "@/lib/batches";
import { getBatches } from "@/lib/batches-api";

function LeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
        fill="currentColor"
      />
      <path
        d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
        stroke="var(--secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

const wrapperClassName =
  "absolute top-4 right-4 z-10 rounded-2xl border border-background/70 bg-background/92 px-3.5 py-2.5 shadow-lg shadow-primary/10 backdrop-blur-md sm:top-5 sm:right-5";

export function HeroLiveStatsSkeleton() {
  return (
    <div aria-hidden="true" className={wrapperClassName}>
      <div className="flex items-center gap-2.5">
        <span className="size-8 animate-pulse rounded-xl bg-muted" />
        <div>
          <div className="h-4 w-8 animate-pulse rounded bg-muted" />
          <div className="mt-1.5 h-2 w-24 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

export async function HeroLiveStats() {
  let total: number | null = null;

  try {
    const data = await getBatches({ available: true, limit: 1 });
    total = data.total;
  } catch {
    total = null;
  }

  if (total === null) {
    return null;
  }

  return (
    <div className={wrapperClassName}>
      <div className="flex items-center gap-2.5">
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <LeafIcon className="size-4" />
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-success ring-2 ring-background"
          />
        </span>
        <div>
          <p className="font-heading text-lg leading-none font-semibold text-primary">
            {formatNumber(total)}
          </p>
          <p className="mt-1 text-[0.58rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Open harvests now
          </p>
        </div>
      </div>
    </div>
  );
}
