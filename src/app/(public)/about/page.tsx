import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About KrishiHaat | Farm-to-Home Harvest Pre-Orders",
  description:
    "Learn what KrishiHaat is, why we connect city buyers directly with verified farmer groups, how the platform works, and the benefits for buyers and farmers.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const trustHighlights = [
  "Verified farmer groups",
  "Secure SSLCommerz checkout",
  "Traceable harvest details",
] as const;

const purposePoints = [
  {
    title: "Shorter supply chain",
    description:
      "Harvests move directly from verified farmer groups to buyers, reducing the layers of middlemen between the field and the kitchen.",
  },
  {
    title: "Traceable harvests",
    description:
      "Every batch shows the crop, farm, operator, district and expected harvest date, so buyers know exactly where their food comes from.",
  },
  {
    title: "Fairer income for farmers",
    description:
      "Pre-orders give farmer groups confirmed demand and payment before harvest, helping them plan picking, packing and delivery with confidence.",
  },
] as const;

const platformSteps = [
  {
    number: "01",
    title: "Create an account",
    description:
      "Buyers register as Users. Farmer groups register as Operators and are verified by the KrishiHaat admin before posting harvests.",
  },
  {
    number: "02",
    title: "Operators list upcoming harvests",
    description:
      "Verified operators create harvest batches with the crop, district, harvest date, quantity, price per kg, minimum order and delivery charge.",
  },
  {
    number: "03",
    title: "Buyers pre-order in kilograms",
    description:
      "Buyers browse open batches, check the details and reserve the quantity they need before the harvest is picked.",
  },
  {
    number: "04",
    title: "Payment is completed securely",
    description:
      "Buyers pay online through SSLCommerz. Orders are confirmed once the payment is validated and the batch's available quantity is updated.",
  },
  {
    number: "05",
    title: "Harvest, dispatch and delivery",
    description:
      "After the harvest date, the operator dispatches the produce and marks it delivered, so buyers receive fresh food from the source.",
  },
] as const;

const buyerBenefits = [
  "Buy fresh produce directly from verified farmer groups.",
  "Compare crop, farm, district, harvest date and price before ordering.",
  "Choose the quantity you need, subject to each batch's minimum order.",
  "Pay securely online with SSLCommerz and track your order status.",
  "Know where your food is grown and when it will be harvested.",
] as const;

const farmerBenefits = [
  "Sell an upcoming harvest before it is picked, based on real demand.",
  "Reach city buyers directly instead of relying on several middlemen.",
  "Set your price per kg, minimum order and delivery charge per batch.",
  "See confirmed orders and buyer details for each harvest batch.",
  "Plan labour, packing and delivery around confirmed pre-orders.",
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

function SproutIcon({ className }: { className?: string }) {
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
      <path d="M12 21v-9" />
      <path d="M12 14c-3.8 0-6.5-2.4-6.5-6.5C9.3 7.5 12 9.9 12 14Z" />
      <path d="M12 11.5c0-3.6 2.5-6 6.5-6 0 3.6-2.5 6-6.5 6Z" />
    </svg>
  );
}

function UserPlusIcon({ className }: { className?: string }) {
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
      <circle cx="10" cy="8" r="3.5" />
      <path d="M4 20a6 6 0 0 1 9-5.2" />
      <path d="M18 8v6" />
      <path d="M15 11h6" />
    </svg>
  );
}

function ClipboardIcon({ className }: { className?: string }) {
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
      <rect x="5" y="4" width="14" height="17" rx="2.5" />
      <path d="M9 4.5h6v3H9z" />
      <path d="M9 11h6" />
      <path d="M9 15h4" />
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

const platformStepIcons = [
  UserPlusIcon,
  ClipboardIcon,
  BasketIcon,
  ShieldCheckIcon,
  TruckIcon,
] as const;

function BenefitList({
  items,
  tone = "light",
}: {
  items: readonly string[];
  tone?: "light" | "dark";
}) {
  return (
    <ul className="mt-6 space-y-3.5">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "flex gap-3 text-sm leading-6",
            tone === "dark"
              ? "text-primary-foreground/80"
              : "text-muted-foreground"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
              tone === "dark"
                ? "bg-brand-gold/15 text-brand-gold ring-1 ring-brand-gold/20"
                : "bg-secondary text-primary"
            )}
          >
            <CheckIcon className="size-3" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <main className="overflow-hidden">
      <section
        aria-labelledby="about-hero-heading"
        className="surface-page-hero relative overflow-hidden border-b border-border/80"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="hero-dot-grid absolute inset-0 opacity-45" />
          <div className="absolute -top-36 -left-28 size-[30rem] rounded-full border border-primary/10" />
          <div className="absolute -top-20 -left-12 size-[22rem] rounded-full border border-primary/[0.06]" />
          <div className="absolute top-1/2 -right-24 size-[28rem] -translate-y-1/2 rounded-full bg-brand-gold/12 blur-3xl" />
          <div className="absolute -bottom-44 left-[30%] h-72 w-[32rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -top-20 -right-24 hidden size-[30rem] rounded-full border border-brand-gold/20 lg:block" />
        </div>

        <div className="relative mx-auto grid w-full max-w-(--container-page) gap-12 px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-8 lg:pt-16 lg:pb-24"
        >
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs sm:text-xs">
              <LeafIcon className="size-4 shrink-0" />
              About KrishiHaat
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>

            <h1
              id="about-hero-heading"
              className="mt-6 max-w-xl font-heading text-4xl leading-[1.06] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]"
            >
              Connecting city buyers with the{" "}
              <span className="text-primary">
                farmers who grow their food
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              KrishiHaat is a farm-to-home harvest pre-order platform where
              verified farmer groups sell upcoming harvests directly to buyers.
              Reserve in kilograms before the harvest is picked, pay securely
              online, and receive fresh produce with a clear story behind it.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-11 w-full px-5 text-base sm:w-auto"
                )}
              >
                Browse Harvests
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-11 w-full border-border/80 bg-card/80 px-5 text-base backdrop-blur-sm sm:w-auto"
                )}
              >
                Sell Your Harvest
              </Link>
            </div>

            <ul
              aria-label="KrishiHaat trust highlights"
              className="mt-8 flex flex-wrap gap-2.5"
            >
              {trustHighlights.map((highlight) => (
                <li
                  key={highlight}
                  className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
                  >
                    <CheckIcon className="size-2.5" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mx-0 lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-3 hidden rotate-2 rounded-[2.5rem] bg-gradient-to-br from-secondary via-secondary/75 to-accent lg:block"
            />
            <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-xl shadow-primary/10">
              <Image
                src="/images/farming.jpg"
                alt="A red tractor working through a lush vegetable field during harvest under a clear sky"
                width={736}
                height={736}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 46vw, (min-width: 640px) 90vw, 100vw"
                className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/25 via-transparent to-transparent"
              />
            </div>

            <div className="relative mt-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card/95 p-4 shadow-xl shadow-primary/10 backdrop-blur-md sm:absolute sm:bottom-5 sm:left-5 sm:mt-0 sm:w-64">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10"
              >
                <LeafIcon className="size-5" />
              </span>
              <div>
                <p className="text-[0.62rem] leading-none font-semibold tracking-[0.14em] text-primary uppercase">
                  Direct from the source
                </p>
                <p className="mt-2 text-sm leading-5 font-semibold text-foreground">
                  Reserve before harvest
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="what-is-krishihaat-heading"
        className="border-b border-border bg-background"
      >
        <div className="mx-auto grid w-full max-w-(--container-page) gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div className="relative order-2 lg:order-1">
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden -translate-x-4 translate-y-4 rounded-[2rem] bg-secondary lg:block"
            />
            <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-xl shadow-primary/10">
              <Image
                src="/images/about.jpg"
                alt="Rows of fresh vegetables and fruit trees at a thriving farm"
                width={736}
                height={1298}
                sizes="(min-width: 1024px) 44vw, 100vw"
                className="h-72 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] sm:h-96 lg:h-[30rem]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"
              />
            </div>

            <div className="relative mt-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card/95 p-4 shadow-xl shadow-primary/10 backdrop-blur-md sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 sm:w-64">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold-foreground ring-1 ring-brand-gold/20"
              >
                <SproutIcon className="size-5" />
              </span>
              <div>
                <p className="text-[0.62rem] leading-none font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Farm to home
                </p>
                <p className="mt-2 text-sm leading-5 font-semibold text-foreground">
                  A shorter, clearer journey
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
              What is KrishiHaat?
            </p>

            <h2
              id="what-is-krishihaat-heading"
              className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              A simpler path from the harvest to your home
            </h2>

            <div className="mt-5 space-y-4 text-base leading-7 text-muted-foreground">
              <p>
                In Bangladesh, fresh produce often passes through several
                middlemen before it reaches a city buyer. Farmers receive a
                lower price, buyers pay more, and it is hard to know where the
                food actually came from.
              </p>
              <p>
                KrishiHaat changes that by letting verified farmer groups list
                upcoming harvest batches and letting buyers pre-order directly.
                The farmer knows the demand before harvest, and the buyer knows
                the farm, district and harvest date before paying.
              </p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card/80 p-4 shadow-xs">
                <p className="text-sm font-semibold text-foreground">
                  Farmers plan with confidence
                </p>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  Confirmed pre-orders help farmer groups plan picking, packing
                  and delivery around real demand.
                </p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-card/80 p-4 shadow-xs">
                <p className="text-sm font-semibold text-foreground">
                  Buyers order with clarity
                </p>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  Every batch shows the crop, farm, district and harvest date
                  before a buyer reserves.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="purpose-heading"
        className="border-b border-border bg-muted/40"
      >
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              <LeafIcon className="size-4 shrink-0" />
              Our purpose
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>
            <h2
              id="purpose-heading"
              className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              Connecting buyers directly with farmers
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Everything on KrishiHaat is built around one idea: a shorter,
              fairer and more transparent path from the field to the buyer.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
            {purposePoints.map((point, index) => (
              <article
                key={point.title}
                className="card-surface group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-md"
              >
                <div
                  aria-hidden="true"
                  className="accent-rule pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-50 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-5 right-5 font-heading text-4xl leading-none font-semibold text-primary/10"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary shadow-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <LeafIcon className="size-6" />
                </span>
                <h3 className="mt-5 font-heading text-xl leading-snug font-semibold tracking-tight text-foreground">
                  {point.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                  {point.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="platform-steps-heading"
        className="relative overflow-hidden border-b border-border bg-background"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-20 size-80 rounded-full bg-secondary/50 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
            <div className="lg:self-start">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-brand-gold"
                />
                How it works
              </p>
              <h2
                id="platform-steps-heading"
                className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
              >
                How the KrishiHaat platform works
              </h2>
              <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
                From registration to delivery, every step is designed to keep
                buyers and farmer groups on the same page.
              </p>

              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-primary/15 bg-card/75 p-4 shadow-xs backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"
                >
                  <LeafIcon className="size-5" />
                </span>
                <div>
                  <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-primary uppercase">
                    A clear 5-step journey
                  </p>
                  <p className="mt-1.5 text-sm leading-5 font-semibold text-foreground">
                    From verified farm group to your home
                  </p>
                </div>
              </div>
            </div>

            <ol>
              {platformSteps.map((step, index) => {
                const StepIcon = platformStepIcons[index];

                return (
                  <li
                    key={step.number}
                    className="group relative flex gap-5 pb-9 last:pb-0 sm:gap-6"
                  >
                    {index < platformSteps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-12 bottom-0 left-6 w-px bg-gradient-to-b from-primary/35 via-brand-gold/55 to-border"
                      />
                    ) : null}

                    <div className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-card text-primary shadow-md shadow-primary/10 ring-4 ring-background transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-brand-gold/45 group-hover:bg-primary group-hover:text-primary-foreground">
                      <StepIcon className="size-5" />
                    </div>

                    <div className="min-w-0 pt-0.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-heading text-sm font-semibold text-brand-gold">
                          Step {step.number}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px flex-1 bg-gradient-to-r from-brand-gold/40 to-transparent"
                        />
                      </div>
                      <h3 className="mt-1.5 font-heading text-xl leading-snug font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="benefits-heading"
        className="surface-about-benefits border-b border-white/10 text-primary-foreground"
      >
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-brand-gold uppercase backdrop-blur-sm sm:text-xs">
              <LeafIcon className="size-4 shrink-0" />
              Shared value
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>
            <h2
              id="benefits-heading"
              className="mt-5 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary-foreground sm:text-4xl"
            >
              Benefits for buyers and farmers
            </h2>
            <p className="mt-3 text-base leading-7 text-primary-foreground/70">
              A direct pre-order model works best when both sides of the harvest
              benefit.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <article className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-brand-gold/10 blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-brand-gold/25 bg-brand-gold/10 text-brand-gold"
                  >
                    <BasketIcon className="size-5" />
                  </span>
                  <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                    For buyers
                  </p>
                </div>
                <h3 className="mt-4 font-heading text-2xl leading-snug font-semibold tracking-tight text-primary-foreground">
                  Fresh food with a clear origin
                </h3>
                <BenefitList items={buyerBenefits} tone="dark" />
              </div>
            </article>

            <article className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-secondary/10 blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-brand-gold/25 bg-brand-gold/10 text-brand-gold"
                  >
                    <SproutIcon className="size-5" />
                  </span>
                  <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                    For farmers
                  </p>
                </div>
                <h3 className="mt-4 font-heading text-2xl leading-snug font-semibold tracking-tight text-primary-foreground">
                  Sell before the harvest is picked
                </h3>
                <BenefitList items={farmerBenefits} tone="dark" />
              </div>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-cta-heading" className="bg-background">
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="about-cta-surface relative overflow-hidden rounded-[2rem] border border-primary/15 p-7 shadow-xl shadow-primary/10 sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 size-52 rounded-full border-[18px] border-primary/5"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 size-56 rounded-full bg-brand-gold/10 blur-3xl"
            />

            <div className="relative grid gap-8 lg:grid-cols-[1.15fr_auto] lg:items-center">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-[0.65rem] font-semibold tracking-[0.16em] text-primary uppercase backdrop-blur-sm">
                  <LeafIcon className="size-4 shrink-0" />
                  Start with KrishiHaat
                </p>
                <h2
                  id="about-cta-heading"
                  className="mt-4 font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl"
                >
                  Ready to reserve this season&apos;s harvest?
                </h2>
                <p className="mt-2.5 text-base leading-7 text-muted-foreground">
                  Browse open harvest batches from verified farmer groups, or
                  register your farm group to start selling upcoming harvests.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:shrink-0 lg:flex-col xl:flex-row">
                <Link
                  href="/batches"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    focusRing,
                    "h-11 px-5 text-base"
                  )}
                >
                  Browse Harvests
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    focusRing,
                    "h-11 border-border/80 bg-card/80 px-5 text-base backdrop-blur-sm"
                  )}
                >
                  Create an Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
