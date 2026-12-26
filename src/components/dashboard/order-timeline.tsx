import { cn } from "cn";
import {
  buildOrderTimeline,
  type OrderTimelineStep,
} from "@/lib/order-timeline";
import type { Order } from "@/lib/orders";

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatTimelineTimestamp(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return timestampFormatter.format(date);
}

function StepMarker({ state }: { state: OrderTimelineStep["state"] }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[0.65rem] font-bold",
        state === "completed" &&
          "border-primary bg-primary text-primary-foreground",
        state === "current" &&
          "border-primary bg-card text-primary ring-4 ring-primary/15",
        state === "upcoming" && "border-border bg-card text-muted-foreground",
        state === "terminal" &&
          "border-destructive bg-destructive/10 text-destructive"
      )}
    >
      {state === "completed" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5"
        >
          <path d="m5 12 4.5 4.5L19 7" />
        </svg>
      ) : state === "terminal" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="size-3.5"
        >
          <path d="m6 6 12 12" />
          <path d="M18 6 6 18" />
        </svg>
      ) : state === "current" ? (
        <span className="size-2.5 rounded-full bg-primary" />
      ) : (
        <span className="size-2 rounded-full bg-border" />
      )}
    </span>
  );
}

export function OrderTimeline({
  order,
  className,
}: {
  order: Pick<Order, "status" | "paymentStatus" | "createdAt" | "statusHistory">;
  className?: string;
}) {
  const timeline = buildOrderTimeline(order);

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/70 bg-muted/25 p-4",
        className
      )}
    >
      <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Order timeline
      </p>
      <ol className="mt-4 flex flex-col gap-4 sm:flex-row sm:gap-0">
        {timeline.steps.map((step, index) => {
          const timestamp = formatTimelineTimestamp(step.timestamp);
          const isLast = index === timeline.steps.length - 1;

          return (
            <li
              key={`${step.status}-${index}`}
              className="relative flex flex-1 gap-3 sm:flex-col sm:gap-2"
              aria-current={step.state === "current" ? "step" : undefined}
            >
              <div className="flex flex-col items-center sm:w-full sm:flex-row">
                <StepMarker state={step.state} />
                {!isLast ? (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1 w-0.5 flex-1 rounded-full sm:hidden",
                        step.state === "completed" ? "bg-primary/50" : "bg-border"
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mx-2 hidden h-0.5 flex-1 rounded-full sm:block",
                        step.state === "completed" ? "bg-primary/50" : "bg-border"
                      )}
                    />
                  </>
                ) : null}
              </div>
              <div className="min-w-0 pb-1 sm:pb-0 sm:pr-3">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    step.state === "upcoming"
                      ? "text-muted-foreground"
                      : step.state === "terminal"
                        ? "text-destructive"
                        : "text-foreground"
                  )}
                >
                  {step.label}
                </p>
                {timestamp ? (
                  <time
                    dateTime={step.timestamp ?? undefined}
                    className="mt-0.5 block text-xs leading-5 text-muted-foreground"
                  >
                    {timestamp}
                  </time>
                ) : step.state === "upcoming" ? (
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                    Pending
                  </span>
                ) : null}
                {step.note ? (
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {step.note}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
