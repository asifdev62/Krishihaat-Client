import { cn } from "cn";

type BrandMarkProps = {
  className?: string;
  inverse?: boolean;
};

export function BrandMark({ className, inverse = false }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground",
        inverse &&
          "bg-primary-foreground text-primary shadow-sm ring-1 ring-primary-foreground/20",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="size-5"
      >
        <path
          d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
          fill="currentColor"
        />
        <path
          d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
          stroke={inverse ? "var(--primary-foreground)" : "var(--primary)"}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

type BrandLogoProps = {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  inverse?: boolean;
};

export function BrandLogo({
  className,
  markClassName,
  wordmarkClassName,
  inverse = false,
}: BrandLogoProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark inverse={inverse} className={markClassName} />
      <span
        className={cn(
          "font-heading text-2xl leading-none font-semibold tracking-tight",
          inverse ? "text-primary-foreground" : "text-foreground",
          wordmarkClassName
        )}
      >
        KrishiHaat
      </span>
    </span>
  );
}
