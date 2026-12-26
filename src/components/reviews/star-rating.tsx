import { cn } from "cn";

function StarIcon({
  filled,
  className,
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" />
    </svg>
  );
}

type StarRatingProps = {
  value: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showValue?: boolean;
};

const starSizeClasses = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
} as const;

export function StarRating({
  value,
  count,
  size = "sm",
  className,
  showValue = false,
}: StarRatingProps) {
  const rounded = Math.round(Math.max(0, Math.min(5, value)));

  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Rated ${value.toFixed(1)} out of 5${
        typeof count === "number" ? ` from ${count} reviews` : ""
      }`}
    >
      <span className="inline-flex items-center gap-0.5 text-brand-gold">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            filled={star <= rounded}
            className={starSizeClasses[size]}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-xs font-semibold text-foreground">
          {value.toFixed(1)}
        </span>
      ) : null}
      {typeof count === "number" ? (
        <span className="text-xs text-muted-foreground">({count})</span>
      ) : null}
    </span>
  );
}
