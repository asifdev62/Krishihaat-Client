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
    title: "Get It Delivered After Harvest",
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

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-border bg-muted/40"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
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

          <p className="mt-3 text-base leading-7 text-muted-foreground">
            From choosing a harvest to receiving it after picking, every step
            is designed to be clear for both buyers and farmers.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((step) => (
            <li key={step.number} className="h-full">
              <div className="card-surface group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-md">
                <div
                  aria-hidden="true"
                  className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-50 transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded-xl bg-secondary font-heading text-lg font-semibold text-primary shadow-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                  >
                    {step.number}
                  </span>
                  <span className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    Step {step.number}
                  </span>
                </div>

                <h3 className="mt-5 font-heading text-xl leading-snug font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>

                <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
