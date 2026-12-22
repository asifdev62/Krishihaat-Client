import type { ReactNode } from "react";
import { cn } from "cn";

export type PaymentResultTone = "success" | "warning" | "error" | "info";

const TONE_STYLES: Record<
  PaymentResultTone,
  { card: string; header: string; icon: string }
> = {
  success: {
    card: "border-success/25",
    header: "border-success/20 bg-success/5",
    icon: "border-success/20 bg-success/10 text-success",
  },
  warning: {
    card: "border-warning/25",
    header: "border-warning/20 bg-warning/5",
    icon: "border-warning/20 bg-warning/10 text-warning",
  },
  error: {
    card: "border-destructive/25",
    header: "border-destructive/20 bg-destructive/5",
    icon: "border-destructive/20 bg-destructive/10 text-destructive",
  },
  info: {
    card: "border-info/25",
    header: "border-info/20 bg-info/5",
    icon: "border-info/20 bg-info/10 text-info",
  },
};

function PaymentResultIcon({
  tone,
  className,
}: {
  tone: PaymentResultTone;
  className?: string;
}) {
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
      className={className}
    >
      {tone === "success" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12.5 2.6 2.6L16.5 9" />
        </>
      ) : tone === "warning" ? (
        <>
          <path d="M12 3.5 21 19.5H3L12 3.5Z" />
          <path d="M12 9.5v4.5" />
          <path d="M12 17h.01" />
        </>
      ) : tone === "error" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6" />
          <path d="m15 9-6 6" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <path d="M12 7.5h.01" />
        </>
      )}
    </svg>
  );
}

type PaymentResultCardProps = {
  tone: PaymentResultTone;
  title: string;
  description: ReactNode;
  children?: ReactNode;
};

export function PaymentResultCard({
  tone,
  title,
  description,
  children,
}: PaymentResultCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <section
      aria-labelledby="payment-result-heading"
      className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div
        className={cn(
          "mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-sm",
          styles.card
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center border-b px-6 py-8 text-center sm:px-8",
            styles.header
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-12 items-center justify-center rounded-full border",
              styles.icon
            )}
          >
            <PaymentResultIcon tone={tone} className="size-6" />
          </span>
          <h1
            id="payment-result-heading"
            className="mt-4 font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl"
          >
            {title}
          </h1>
          <div className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {description}
          </div>
        </div>

        {children ? (
          <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
        ) : null}
      </div>
    </section>
  );
}

export function PaymentResultLoading({ label }: { label: string }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-(--container-page) flex-col items-center justify-center gap-3 px-4 py-20 text-center text-sm font-medium text-muted-foreground sm:px-6 lg:px-8"
    >
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-border border-t-primary"
      />
      <span>{label}</span>
    </section>
  );
}
