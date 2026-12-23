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
      "Buyers pay for the harvest directly from the farmer group, so more of the value stays with the people who grow the food.",
  },
  {
    title: "Know where your food comes from",
    description:
      "Every batch lists the farm, operator, district and expected harvest date, so you can trace your produce back to the source.",
  },
  {
    title: "Fresh after harvest",
    description:
      "Pre-orders tell farmers what to pick and when to dispatch, so produce is harvested for real demand instead of sitting in storage.",
  },
  {
    title: "Predictable income for farmers",
    description:
      "Farmer groups see demand before harvest and receive confirmed orders, making it easier to plan labour, packing and delivery.",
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

export function WhyBuyDirect() {
  return (
    <section
      aria-labelledby="why-direct-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto grid w-full max-w-(--container-page) gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:py-24">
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
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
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

          <p className="mt-3 text-base leading-7 text-muted-foreground">
            When buyers and farmer groups trade directly, fresh produce travels
            a shorter path from the field to your kitchen.
          </p>

          <ul className="mt-7 space-y-3">
            {trustPoints.map((point) => (
              <li
                key={point.title}
                className="group flex gap-3.5 rounded-xl px-1 py-1.5 transition-colors duration-200 hover:bg-secondary/35"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-primary shadow-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <CheckIcon className="size-4" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {point.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {point.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-11 px-5 text-base"
              )}
            >
              Explore Open Harvests
            </Link>
            <Link
              href="/about"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "h-11 px-5 text-base"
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
