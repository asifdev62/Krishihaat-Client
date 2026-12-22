"use client";

import { useState } from "react";
import { cn } from "cn";

export function AdminUserAvatar({
  image,
  name,
  className,
}: {
  image?: string | null;
  name?: string | null;
  className?: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(image && failedImageUrl !== image);
  const initial = name?.trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-sm font-semibold text-primary",
        className
      )}
    >
      {showImage ? (
        // User photos are arbitrary remote URLs supplied by the backend.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image ?? ""}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailedImageUrl(image ?? null)}
          className="size-full object-cover"
        />
      ) : initial ? (
        <span>{initial}</span>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </svg>
      )}
    </span>
  );
}
