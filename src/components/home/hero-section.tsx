"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut", delay: 0.1 },
  },
};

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
      strokeWidth="2.2"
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

const trustHighlights = [
  "Verified farmer groups",
  "Secure SSLCommerz checkout",
  "Fresh after harvest",
] as const;

export function HeroSection() {
  const reduceMotion = useReducedMotion() === true;

  return (
    <section
      aria-labelledby="hero-heading"
      className="surface-home-hero relative overflow-hidden border-b border-border/80"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="hero-dot-grid absolute inset-0 opacity-55" />
        <div className="absolute -top-36 -left-28 size-[30rem] rounded-full border border-primary/10" />
        <div className="absolute -top-24 -left-14 size-[22rem] rounded-full border border-primary/[0.06]" />
        <div className="absolute top-1/2 -right-32 size-[30rem] -translate-y-1/2 rounded-full bg-brand-gold/15 blur-3xl" />
        <div className="absolute -bottom-40 left-[26%] h-72 w-[34rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -top-20 -right-24 hidden size-[32rem] rounded-full border border-brand-gold/20 lg:block" />
      </div>

      <motion.div
        variants={containerVariants}
        initial={reduceMotion ? false : "hidden"}
        animate="show"
        className="relative mx-auto grid w-full max-w-(--container-page) gap-10 px-4 pt-6 pb-14 sm:px-6 sm:pt-12 sm:pb-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:pt-16 lg:pb-24 xl:gap-16 xl:pt-20 xl:pb-28"
      >
        <div>
          <motion.p
            variants={itemVariants}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs"
          >
            <LeafIcon className="size-4 shrink-0" />
            Farm-to-home harvests
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
          </motion.p>

          <motion.h1
            variants={itemVariants}
            id="hero-heading"
            className="mt-6 font-heading text-4xl leading-[1.06] font-semibold tracking-tight text-foreground sm:text-5xl"
          >
            <span className="block">Pre-order the Harvest,</span>
            <span className="block text-primary">
              Straight From the Farmer
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-(--container-reading) text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:pr-20"
          >
            KrishiHaat connects city buyers with verified farmer groups selling
            their upcoming harvest before it is picked. Pre-order in kilograms,
            pay securely online, and receive fresh produce straight from the
            source.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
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
          </motion.div>

          <motion.ul
            variants={itemVariants}
            aria-label="KrishiHaat trust highlights"
            className="mt-7 flex flex-wrap gap-2.5"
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
          </motion.ul>
        </div>

        <motion.div
          variants={imageVariants}
          className="relative mx-auto w-full max-w-xl lg:mx-0 lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden translate-x-4 translate-y-4 rounded-[2rem] bg-secondary lg:block"
          />

          <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-sm">
            <Image
              src="/images/hero-basta.webp"
              alt="A farmer holding a woven basket filled with freshly harvested vegetables"
              width={1587}
              height={1058}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 46vw, (min-width: 640px) 90vw, 100vw"
              className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </div>

          <div className="mt-3 rounded-2xl border border-border/70 bg-background/85 p-4 shadow-lg shadow-primary/10 backdrop-blur-md sm:absolute sm:bottom-4 sm:left-4 sm:z-10 sm:mt-0 sm:w-60 lg:-left-30 lg:bottom-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10"
              >
                <LeafIcon className="size-4" />
              </span>
              <p className="text-[0.65rem] leading-none font-semibold tracking-[0.14em] text-primary uppercase whitespace-nowrap">
                Harvest pre-orders
              </p>
            </div>
            <p className="mt-3 font-heading text-base leading-snug font-semibold text-foreground">
              Reserve before harvest
            </p>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              Pre-order in kilograms and pay securely online with SSLCommerz.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
