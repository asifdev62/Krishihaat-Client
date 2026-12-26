import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const steps = [
  {
    number: "01",
    title: "Choose a Harvest",
    description:
      "Browse open harvest batches from verified farmer groups and compare crop, farm, district, harvest date and price per kg.",
  },
  {
    number: "02",
    title: "Pre-order in kg",
    description:
      "Reserve the exact quantity you need in kilograms, subject to the batch's minimum order and available supply.",
  },
  {
    number: "03",
    title: "Pay Securely",
    description:
      "Complete your payment online through SSLCommerz. Your order is confirmed once the payment is validated.",
  },
  {
    number: "04",
    title: "Delivered After Harvest",
    description:
      "The farmer harvests your produce and dispatches it after the harvest date, so it reaches you fresh from the source.",
  },
] as const;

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

function SearchIcon({ className }: { className?: string }) {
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
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function BasketIcon({ className }: { className?: string }) {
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
      <path d="M5 9h14l-1.2 10.5a1.5 1.5 0 0 1-1.5 1.5H7.7a1.5 1.5 0 0 1-1.5-1.5L5 9Z" />
      <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
      <path d="M9.5 13.5h5" />
    </svg>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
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
      <path d="M12 3 5 6v5c0 4.4 2.9 7.7 7 10 4.1-2.3 7-5.6 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function TruckIcon({ className }: { className?: string }) {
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
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7z" />
      <circle cx="7" cy="17.5" r="2" />
      <circle cx="17.5" cy="17.5" r="2" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

const stepIcons = [
  SearchIcon,
  BasketIcon,
  ShieldCheckIcon,
  TruckIcon,
] as const;

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative overflow-hidden border-b border-border bg-muted/35"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-20 size-80 rounded-full bg-secondary/55 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs sm:text-xs">
            <LeafIcon className="size-4 shrink-0" />
            Simple and transparent
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
          </p>

          <h2
            id="how-it-works-heading"
            className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
          >
            How KrishiHaat Works
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-muted-foreground">
            From choosing a harvest to receiving it after picking, every step
            is clear for both buyers and farmers.
          </p>
        </div>

        <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {steps.map((step, index) => {
            const StepIcon = stepIcons[index];

            return (
              <li
                key={step.number}
                className="group relative flex flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-secondary text-primary shadow-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                  >
                    <StepIcon className="size-5" />
                  </span>
                  <span className="font-heading text-3xl leading-none font-semibold text-brand-gold/70">
                    {step.number}
                  </span>
                </div>

                <p className="mt-4 text-[0.62rem] font-semibold tracking-[0.16em] text-primary uppercase">
                  Step {step.number}
                </p>
                <h3 className="mt-1 font-heading text-lg leading-snug font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="mt-7 flex flex-col items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-card/80 px-4 py-3.5 text-center shadow-xs backdrop-blur-sm sm:flex-row sm:text-left">
          <p className="text-sm leading-6 text-muted-foreground">
            <span className="font-semibold text-foreground">
              Have a harvest to sell?
            </span>{" "}
            List your batch and reach verified buyers across Bangladesh.
          </p>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              focusRing,
              "h-10 shrink-0 px-4 text-sm"
            )}
          >
            Join as a farmer
            <ArrowIcon className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
