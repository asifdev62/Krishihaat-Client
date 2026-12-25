import type { ReactNode } from "react";
import { cn } from "cn";
import { Card } from "@/components/ui/card";

type AuthShellProps = {
  children: ReactNode;
  size?: "md" | "lg";
};

type AuthHeaderProps = {
  title: string;
  description: string;
};

export function AuthBrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-[#173d2a] text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-primary/15",
        className
      )}
    >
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
          stroke="var(--primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-secondary/60 via-card to-card px-6 py-6 text-center sm:px-8 sm:py-7">
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute -top-6 -right-4 size-28 rotate-12 text-primary/[0.045]"
      >
        <path
          d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
          fill="currentColor"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -left-10 size-36 rounded-full border-[16px] border-primary/[0.035]"
      />

      <div className="relative flex items-center justify-center gap-2.5">
        <AuthBrandMark className="size-9" />
        <span className="font-heading text-2xl leading-none font-semibold tracking-tight text-foreground">
          KrishiHaat
        </span>
      </div>

      <h1 className="relative mt-4 font-heading text-2xl leading-tight font-semibold tracking-tight text-primary sm:text-3xl">
        {title}
      </h1>
      <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export function AuthShell({ children, size = "md" }: AuthShellProps) {
  return (
    <main className="relative isolate overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="surface-hero absolute inset-0" />
        <div className="absolute -top-24 -left-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 size-72 rounded-full bg-brand-gold/15 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/5" />
        <div className="absolute top-1/2 left-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/5" />
      </div>

      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <Card
          className={cn(
            "w-full gap-0 overflow-hidden rounded-3xl border border-border/80 bg-card/95 p-0 shadow-xl shadow-primary/10 ring-1 ring-foreground/5 backdrop-blur-sm",
            size === "lg" ? "max-w-xl" : "max-w-lg"
          )}
        >
          <div
            aria-hidden="true"
            className="h-1.5 w-full shrink-0 bg-gradient-to-r from-primary via-primary/75 to-brand-gold"
          />
          {children}
        </Card>
      </div>
    </main>
  );
}
