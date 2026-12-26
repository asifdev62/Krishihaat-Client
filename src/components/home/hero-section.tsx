"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { CROP_CATEGORIES, buildBatchesHref } from "@/lib/batches";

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

function SearchIcon({ className }: { className?: string }) {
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
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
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

const trustHighlights = [
  "Verified farmer groups",
  "Secure SSLCommerz checkout",
  "Fresh after harvest",
] as const;

type HeroSectionProps = {
  statsSlot?: ReactNode;
};

export function HeroSection({ statsSlot }: HeroSectionProps) {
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
        className="relative mx-auto grid w-full max-w-(--container-page) gap-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-center lg:gap-12 lg:px-8 lg:pt-14 lg:pb-20 xl:gap-14 xl:pt-16 xl:pb-24"
      >
        <div>
          <motion.p
            variants={itemVariants}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/90 px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur-sm sm:text-xs"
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
            className="mt-5 font-heading text-4xl leading-[1.06] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem]"
          >
            <span className="block">Pre-order the Harvest,</span>
            <span className="block text-primary">
              Straight From the Farmer
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-4 max-w-(--container-reading) text-base leading-7 text-muted-foreground sm:text-[1.05rem] sm:leading-8 lg:pr-10"
          >
            KrishiHaat connects city buyers with verified farmer groups selling
            their upcoming harvest before it is picked. Pre-order in kilograms,
            pay securely online, and receive fresh produce straight from the
            source.
          </motion.p>

          <motion.div variants={itemVariants} className="mt-6 max-w-xl">
            <form
              action="/batches"
              method="get"
              role="search"
              className="flex flex-col gap-2 rounded-2xl border border-border/90 bg-card/90 p-2 shadow-lg shadow-primary/[0.07] backdrop-blur-md transition-shadow focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/20 sm:flex-row sm:items-center"
            >
              <div className="relative min-w-0 flex-1">
                <label htmlFor="hero-harvest-search" className="sr-only">
                  Search harvests
                </label>
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="hero-harvest-search"
                  name="search"
                  type="search"
                  maxLength={100}
                  placeholder="Search crop, farm or district..."
                  className="h-11 w-full rounded-xl bg-transparent pr-3 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
                />
              </div>
              <button
                type="submit"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-11 shrink-0 rounded-xl px-5 text-sm font-semibold shadow-md shadow-primary/20"
                )}
              >
                Search Harvests
              </button>
            </form>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Browse
              </span>
              {CROP_CATEGORIES.map((category) => (
                <Link
                  key={category}
                  href={buildBatchesHref({ category })}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border border-border/80 bg-card/80 px-3 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-secondary hover:text-primary",
                    focusRing
                  )}
                >
                  {category}
                </Link>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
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
              <ArrowRightIcon className="size-4" />
            </Link>
          </motion.div>

          <motion.ul
            variants={itemVariants}
            aria-label="KrishiHaat trust highlights"
            className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted-foreground"
          >
            {trustHighlights.map((highlight) => (
              <li key={highlight} className="inline-flex items-center gap-1.5">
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

          <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-muted shadow-lg shadow-primary/10">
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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary/25 via-transparent to-brand-gold/10"
            />
          </div>

          {statsSlot}

          <div className="mt-3 rounded-2xl border border-border/70 bg-background/90 p-3.5 shadow-lg shadow-primary/10 backdrop-blur-md sm:absolute sm:bottom-4 sm:left-4 sm:z-10 sm:mt-0 sm:w-56 lg:-left-5 lg:bottom-5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10"
              >
                <LeafIcon className="size-4" />
              </span>
              <p className="text-[0.62rem] leading-none font-semibold tracking-[0.14em] text-primary uppercase whitespace-nowrap">
                Harvest pre-orders
              </p>
            </div>
            <p className="mt-2.5 font-heading text-base leading-snug font-semibold text-foreground">
              Reserve before harvest
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Pre-order in kilograms and pay securely online with SSLCommerz.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
