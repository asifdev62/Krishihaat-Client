"use client";

import { useState } from "react";
import { cn } from "cn";

export function BatchThumbnail({
  image,
  className,
}: {
  image: string;
  className?: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(image && failedImageUrl !== image);

  if (showImage) {
    return (
      // Batch images are arbitrary remote URLs supplied by the backend.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailedImageUrl(image)}
        className={cn("shrink-0 rounded-xl object-cover", className)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-muted px-2 text-center text-[0.6rem] leading-tight text-muted-foreground",
        className
      )}
    >
      No image
    </div>
  );
}
