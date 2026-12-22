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

function BenefitList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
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
    <main>
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid w-full max-w-(--container-page) gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              <LeafIcon className="size-4 shrink-0" />
              About KrishiHaat
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>

            <h1 className="mt-5 font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-foreground sm:text-5xl">
              Connecting city buyers with the farmers who grow their food
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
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
                  "h-11 w-full px-5 text-base sm:w-auto"
                )}
              >
                Sell Your Harvest
              </Link>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-[2rem] bg-secondary lg:block"
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-border bg-muted shadow-sm">
              <Image
                src="/images/farming.jpg"
                alt="A red tractor working through a lush vegetable field during harvest under a clear sky"
                width={736}
                height={736}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 46vw, (min-width: 640px) 90vw, 100vw"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="what-is-krishihaat-heading"
        className="border-b border-border bg-background"
      >
        <div className="mx-auto grid w-full max-w-(--container-page) gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              What is KrishiHaat?
            </p>

            <h2
              id="what-is-krishihaat-heading"
              className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              A simpler path from the harvest to your home
            </h2>

            <div className="mt-4 space-y-4 text-base leading-7 text-muted-foreground">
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
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-[2rem] bg-secondary lg:block"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-sm">
              <Image
                src="/images/about.jpg"
                alt="Rows of fresh vegetables and fruit trees at a thriving farm"
                width={736}
                height={1298}
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="h-64 w-full object-cover sm:h-80 lg:h-96"
              />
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
            <p className="inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              Our purpose
            </p>
            <h2
              id="purpose-heading"
              className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              Connecting buyers directly with farmers
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Everything on KrishiHaat is built around one idea: a shorter,
              fairer and more transparent path from the field to the buyer.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
            {purposePoints.map((point) => (
              <article
                key={point.title}
                className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary"
                >
                  <LeafIcon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl leading-snug font-semibold tracking-tight text-foreground">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {point.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="platform-steps-heading"
        className="border-b border-border bg-background"
      >
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              How it works
            </p>
            <h2
              id="platform-steps-heading"
              className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              How the KrishiHaat platform works
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              From registration to delivery, every step is designed to keep
              buyers and farmer groups on the same page.
            </p>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            {platformSteps.map((step) => (
              <li key={step.number} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-xl bg-secondary font-heading text-base font-semibold text-primary"
                  >
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-heading text-lg leading-snug font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="benefits-heading"
        className="border-b border-border bg-muted/40"
      >
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
              Shared value
            </p>
            <h2
              id="benefits-heading"
              className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
            >
              Benefits for buyers and farmers
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              A direct pre-order model works best when both sides of the
              harvest benefit.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <article className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                For buyers
              </p>
              <h3 className="mt-2 font-heading text-2xl leading-snug font-semibold tracking-tight text-primary">
                Fresh food with a clear origin
              </h3>
              <BenefitList items={buyerBenefits} />
            </article>

            <article className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-7">
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                For farmers
              </p>
              <h3 className="mt-2 font-heading text-2xl leading-snug font-semibold tracking-tight text-primary">
                Sell before the harvest is picked
              </h3>
              <BenefitList items={farmerBenefits} />
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-cta-heading" className="bg-background">
        <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="about-cta-heading"
                className="font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl"
              >
                Ready to reserve this season&apos;s harvest?
              </h2>
              <p className="mt-2 text-base leading-7 text-muted-foreground">
                Browse open harvest batches from verified farmer groups, or
                register your farm group to start selling upcoming harvests.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:shrink-0">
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
                  "h-11 px-5 text-base"
                )}
              >
                Create an Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
