import Link from "next/link";
import { cn } from "cn";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function ChatIcon({ className }: { className?: string }) {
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
      <path d="M21 12a8 8 0 0 1-8 8H5l-2 1 1-4.5A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h7" />
      <path d="M8.5 14.5h4" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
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
      <path d="m12 3 1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3Z" />
      <path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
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

export function AssistantCta() {
  return (
    <section
      aria-labelledby="home-assistant-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-5 py-6 text-primary-foreground shadow-xl shadow-primary/15 sm:px-8 sm:py-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full border-[22px] border-primary-foreground/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-brand-gold/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-1/3 text-brand-gold/50"
          >
            <SparkleIcon className="size-4" />
          </div>

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-background/10 text-background ring-1 ring-background/20"
              >
                <ChatIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                  AI Harvest Assistant
                </p>
                <h2
                  id="home-assistant-heading"
                  className="mt-1 font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-3xl"
                >
                  Not sure what to pre-order?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-primary-foreground/80">
                  Ask the assistant for harvest ideas based on season, budget or
                  family size. Sign in as a buyer to start chatting.
                </p>
              </div>
            </div>

            <Link
              href="/ai-assistant"
              className={cn(
                "inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-background px-5 text-sm font-semibold text-primary shadow-md shadow-black/10 transition-colors hover:bg-secondary lg:self-auto",
                focusRing
              )}
            >
              Ask Harvest Assistant
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
