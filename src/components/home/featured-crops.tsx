import { connection } from "next/server";
import Link from "next/link";
import { cn } from "cn";
import { CropThumbnail } from "@/components/admin/crop-thumbnail";
import { RetryButton } from "@/components/ui/retry-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { ApiClientError } from "@/lib/api-client";
import { getActiveCrops, type CropOption } from "@/lib/crops-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const FEATURED_CROPS_SKELETON_COUNT = 4;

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

function SectionHeading() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase sm:text-xs">
          <LeafIcon className="size-4 shrink-0" />
          KrishiHaat crop list
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-brand-gold"
          />
        </p>

        <h2
          id="featured-crops-heading"
          className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl"
        >
          Featured Crops
        </h2>

        <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
          Active crops from the KrishiHaat master catalogue, updated
          automatically when an administrator adds or activates a crop.
        </p>
      </div>

      <Link
        href="/batches"
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          focusRing,
          "h-11 w-full shrink-0 px-5 text-base sm:w-auto"
        )}
      >
        Browse All Harvests
      </Link>
    </div>
  );
}

function ArrowIcon({ className }: { className?: string }) {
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

function CropCard({ crop }: { crop: CropOption }) {
  const category = crop.category || "Crop";
  const categoryHref =
    crop.category && crop.category.trim().length > 0
      ? `/batches?category=${encodeURIComponent(crop.category)}`
      : "/batches";

  return (
    <Link
      href={categoryHref}
      aria-label={`Explore ${crop.name} harvests${
        crop.category ? ` in ${crop.category}` : ""
      }`}
      className={cn("group block h-full rounded-2xl", focusRing)}
    >
      <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/25 group-hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <CropThumbnail
            image={crop.image}
            className="size-full rounded-none transition-transform duration-500 group-hover:scale-105"
          />
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 h-6 border border-border/60 bg-background/90 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur-sm"
          >
            {category}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Crop
          </p>
          <CardTitle className="mt-1.5 font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
            {crop.name}
          </CardTitle>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            {crop.season ? `Season: ${crop.season}` : "Season: Not specified"}
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-primary">
            Explore harvests
            <ArrowIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}

export function FeaturedCropsSkeleton() {
  return (
    <section
      aria-label="Loading active crops"
      aria-busy="true"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <SectionHeading />
        <div
          aria-hidden="true"
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
        >
          {Array.from({ length: FEATURED_CROPS_SKELETON_COUNT }, (_, index) => (
            <Card
              key={index}
              className="h-full gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card p-0 ring-0"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="h-3 w-12 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-6 w-4/5 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
        <span className="sr-only">Loading active crops...</span>
      </div>
    </section>
  );
}

export async function FeaturedCrops() {
  await connection();

  let crops: CropOption[] = [];
  let errorMessage: string | null = null;

  try {
    crops = await getActiveCrops();
  } catch (error) {
    errorMessage =
      error instanceof ApiClientError
        ? error.message
        : "We couldn't load the crop catalogue right now. Please try again shortly.";
  }

  return (
    <section
      aria-labelledby="featured-crops-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <SectionHeading />

        {errorMessage ? (
          <div
            role="alert"
            className="mt-10 rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-8 text-center sm:px-8"
          >
            <h3 className="font-heading text-xl font-semibold text-foreground">
              We couldn&apos;t load the crop catalogue
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
              {errorMessage}
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <RetryButton />
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-10 px-4"
                )}
              >
                Browse All Harvests
              </Link>
            </div>
          </div>
        ) : crops.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-card px-5 py-12 text-center shadow-sm sm:px-8">
            <span
              aria-hidden="true"
              className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary"
            >
              <LeafIcon className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              No active crops in the catalogue yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Crops added and activated by an administrator will appear here
              automatically.
            </p>
            <div className="mt-5 flex justify-center">
              <Link
                href="/batches"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-10 px-4"
                )}
              >
                Browse All Harvests
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p
              role="status"
              aria-live="polite"
              className="mt-8 flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground"
            >
              <span className="inline-flex h-6 items-center rounded-full border border-border bg-card px-2.5 text-xs font-semibold text-primary shadow-xs">
                {crops.length}
              </span>
              <span>
                active {crops.length === 1 ? "crop" : "crops"} available from
                the catalogue.
              </span>
            </p>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {crops.map((crop) => (
                <CropCard key={crop._id} crop={crop} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
