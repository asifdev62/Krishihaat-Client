import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const trustPoints = [
  {
    title: "Fair prices, fewer middlemen",
    description:
      "Buyers pay the farmer group directly, so more of the value stays with the people who grow the food.",
  },
  {
    title: "Know where your food comes from",
    description:
      "Every batch lists the farm, operator, district and expected harvest date for full traceability.",
  },
  {
    title: "Fresh after harvest",
    description:
      "Pre-orders tell farmers what to pick and when to dispatch, so produce is harvested for real demand.",
  },
  {
    title: "Predictable income for farmers",
    description:
      "Farmer groups see demand before harvest and receive confirmed orders to plan labour, packing and delivery.",
  },
] as const;

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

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

export function WhyBuyDirect() {
  return (
    <section
      aria-labelledby="why-direct-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto grid w-full max-w-(--container-page) gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-12 lg:px-8 lg:py-20">
        <div className="relative order-2 lg:order-1">
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden -translate-x-4 translate-y-4 rounded-[2rem] bg-secondary lg:block"
          />
          <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-sm">
            <Image
              src="/images/whykrishihaat.jpg"
              alt="Aerial view of lush green farmland with greenhouse clusters and crop fields"
              width={736}
              height={736}
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent"
            />

            <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-background/60 bg-background/92 p-3.5 shadow-lg shadow-primary/15 backdrop-blur-md sm:right-auto sm:left-4 sm:max-w-xs">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
              >
                <LeafIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Direct from farmer groups
                </p>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                  Shorter supply chain · fresher produce
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="inline-flex items-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
            Why KrishiHaat
          </p>

          <h2
            id="why-direct-heading"
            className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
          >
            Why Buy Directly From Farmers?
          </h2>

          <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
            When buyers and farmer groups trade directly, fresh produce travels
            a shorter path from the field to your kitchen.
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {trustPoints.map((point) => (
              <li
                key={point.title}
                className="group flex gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4 transition-all duration-200 hover:border-primary/20 hover:bg-card hover:shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-primary shadow-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <CheckIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm leading-snug font-semibold text-foreground">
                    {point.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {point.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-10 px-4 text-sm"
              )}
            >
              Explore Open Harvests
            </Link>
            <Link
              href="/about"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "h-10 px-4 text-sm"
              )}
            >
              Learn About KrishiHaat
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
