import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function HarvestBasketIllustration() {
  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-full max-w-xs"
    >
      <rect x="20" y="128" width="200" height="8" rx="4" fill="var(--secondary)" />
      <path
        d="M56 72h128l-14 54a12 12 0 0 1-11.7 9H81.7A12 12 0 0 1 70 126L56 72Z"
        fill="var(--accent)"
        stroke="var(--primary)"
        strokeWidth="4"
      />
      <path
        d="M70 88h100M76 104h88M82 120h76"
        stroke="var(--brand-gold)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M84 72c0-18 10-34 24-44M120 72c0-22 2-38 8-52M156 72c-2-18-8-32-18-42"
        stroke="var(--primary)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M108 28c-14-2-24-10-28-22 14 0 25 7 30 18M128 20c8-12 20-16 32-16-2 14-12 23-26 24"
        fill="var(--primary)"
      />
      <path
        d="M150 44c12-8 24-8 34-2-8 10-20 14-32 10"
        fill="var(--primary)"
        opacity="0.75"
      />
    </svg>
  );
}

type NotFoundContentProps = {
  title?: string;
  description?: string;
};

export function NotFoundContent({
  title = "We couldn't find that page",
  description = "The page you are looking for may have moved or no longer exists. Explore fresh harvests from verified farmer groups instead.",
}: NotFoundContentProps) {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto flex w-full max-w-(--container-page) flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8"
    >
      <p className="inline-flex items-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
        404 · Not Found
      </p>

      <div className="mt-8 w-full max-w-xs">
        <HarvestBasketIllustration />
      </div>

      <h1
        id="not-found-heading"
        className="mt-8 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
      >
        {title}
      </h1>

      <p className="mt-4 max-w-(--container-reading) text-base leading-7 text-muted-foreground">
        {description}
      </p>

      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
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
          href="/"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            focusRing,
            "h-11 w-full px-5 text-base sm:w-auto"
          )}
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
