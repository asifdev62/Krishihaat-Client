import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function FarmSceneIllustration() {
  return (
    <svg
      viewBox="0 0 420 280"
      fill="none"
      role="img"
      aria-label="A harvest basket resting in a farm field"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="not-found-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3e9d2" />
          <stop offset="100%" stopColor="#fdfbf4" />
        </linearGradient>
        <linearGradient id="not-found-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dfe9dd" />
          <stop offset="100%" stopColor="#e4ece3" />
        </linearGradient>
      </defs>

      <rect width="420" height="280" rx="28" fill="url(#not-found-sky)" />

      <circle cx="326" cy="64" r="38" fill="var(--brand-gold)" opacity="0.16" />
      <circle cx="326" cy="64" r="24" fill="var(--brand-gold)" opacity="0.45" />

      <path
        d="M46 62c8-14 28-16 38-4 8-8 24-6 28 4 12 0 20 6 20 14H44c-6-4-4-12 2-14Z"
        fill="var(--card)"
        opacity="0.85"
      />
      <path
        d="M262 40c6-10 20-11 27-3 6-6 17-4 20 3 9 0 15 5 15 10h-69c-4-3-2-9 7-10Z"
        fill="var(--card)"
        opacity="0.7"
      />

      <path
        d="M0 186c62-40 128-46 196-22 64 22 142 14 224-22v138H0V186Z"
        fill="url(#not-found-hill)"
      />
      <path
        d="M0 218c80-28 154-24 222-4 72 21 132 18 198-8v74H0v-62Z"
        fill="var(--primary)"
        opacity="0.14"
      />
      <path
        d="M18 258c76-12 146-10 212 2M198 272c64-10 122-8 190 2"
        stroke="var(--primary)"
        strokeOpacity="0.25"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <g>
        <path
          d="M58 156 96 128l38 28"
          fill="var(--accent)"
          stroke="var(--primary)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="66"
          y="156"
          width="60"
          height="40"
          rx="4"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="3"
        />
        <rect
          x="87"
          y="170"
          width="18"
          height="26"
          rx="2"
          fill="var(--brand-gold)"
          opacity="0.75"
        />
        <path
          d="M126 168c14-2 22 2 26 10"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>

      <g className="animate-float-soft">
        <path
          d="M166 150c4-44 92-44 96 0"
          stroke="var(--primary)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M140 148h148l-18 76a15 15 0 0 1-14.8 12.6h-82.4A15 15 0 0 1 158 224l-18-76Z"
          fill="var(--accent)"
          stroke="var(--primary)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M152 170h124M158 191h112M164 212h100"
          stroke="var(--brand-gold)"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.85"
        />

        <circle
          cx="182"
          cy="142"
          r="19"
          fill="var(--brand-gold)"
          stroke="var(--primary)"
          strokeWidth="3"
        />
        <path
          d="M176 124c2-6 7-10 13-11"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <circle
          cx="224"
          cy="134"
          r="22"
          fill="#d9653b"
          stroke="var(--primary)"
          strokeWidth="3"
        />
        <path
          d="M224 112c-2-8-8-12-14-14 2 8 6 13 14 14Z"
          fill="var(--primary)"
        />

        <circle
          cx="264"
          cy="144"
          r="18"
          fill="var(--success)"
          stroke="var(--primary)"
          strokeWidth="3"
        />
        <path
          d="M252 138c6-4 12-4 18 0"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M266 126c2-7 7-11 13-13-1 7-5 11-13 13Z"
          fill="var(--primary)"
        />
      </g>

      <path
        className="animate-float-delayed"
        d="M108 94c10-12 24-15 36-13-4 12-14 23-30 23-3 0-5-5-6-10Z"
        fill="var(--primary)"
        opacity="0.65"
      />
      <path
        className="animate-float-soft"
        d="M344 152c10-10 22-12 32-10-4 10-14 18-28 18-2 0-4-4-4-8Z"
        fill="var(--brand-gold)"
        opacity="0.85"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="size-4"
    >
      <path
        d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
        fill="currentColor"
      />
      <path
        d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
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
      className="surface-hero relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="hero-dot-grid absolute inset-0 opacity-60" />
        <div className="absolute -top-24 left-[6%] size-72 rounded-full bg-secondary/80 blur-3xl" />
        <div className="absolute top-8 right-[4%] size-80 rounded-full bg-accent/80 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-40 w-[42rem] max-w-full -translate-x-1/2 rounded-[100%] bg-primary/5 blur-2xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-(--container-page) items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 lg:px-8 lg:py-24">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-card/80 px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur-sm sm:text-xs">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-brand-gold"
            />
            404 · Page not found
          </p>

          <h1
            id="not-found-heading"
            className="mt-6 font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-primary sm:text-5xl"
          >
            {title}
          </h1>

          <p className="mx-auto mt-4 max-w-(--container-reading) text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:mx-0">
            {description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                focusRing,
                "h-11 w-full px-5 text-base sm:w-auto"
              )}
            >
              Back to Home
            </Link>
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "h-11 w-full px-5 text-base sm:w-auto"
              )}
            >
              Browse Harvests
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-primary">
                <SparkIcon />
              </span>
              Farm-fresh harvests
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand-gold" />
              Verified farmer groups
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success" />
              Secure pre-orders
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/85 p-5 shadow-xl shadow-primary/10 backdrop-blur-sm sm:p-7">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 -right-5 select-none font-heading text-[9rem] leading-none font-semibold text-primary/[0.06] sm:text-[11rem]"
            >
              404
            </span>

            <div className="relative">
              <FarmSceneIllustration />
            </div>

            <div className="relative mt-5 grid grid-cols-3 divide-x divide-border/70 rounded-2xl border border-border/70 bg-background/70 py-3 text-center shadow-xs">
              <div className="px-2">
                <p className="font-heading text-lg leading-none font-semibold text-primary">
                  404
                </p>
                <p className="mt-1.5 text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Lost page
                </p>
              </div>
              <div className="px-2">
                <p className="font-heading text-lg leading-none font-semibold text-primary">
                  100%
                </p>
                <p className="mt-1.5 text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Fresh farms
                </p>
              </div>
              <div className="px-2">
                <p className="font-heading text-lg leading-none font-semibold text-primary">
                  24/7
                </p>
                <p className="mt-1.5 text-[0.62rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Open harvests
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
