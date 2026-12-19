import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

type FeaturedCrop = {
  name: string;
  category: CropCategory;
  image: string;
  imageAlt: string;
};

const featuredCrops: FeaturedCrop[] = [
  {
    name: "Himsagar Mango",
    category: "Fruit",
    image: "/images/crops/himsagar-mango.jpg",
    imageAlt: "Ripe mango resting on light linen beside green palm leaves",
  },
  {
    name: "Lychee",
    category: "Fruit",
    image: "/images/crops/lychee.jpg",
    imageAlt: "Fresh red lychees clustered among green leaves",
  },
  {
    name: "Chinigura Rice",
    category: "Rice & Grain",
    image: "/images/crops/chinigura-rice.jpg",
    imageAlt: "Uncooked white rice in a speckled ceramic bowl",
  },
  {
    name: "Sundarbans Honey",
    category: "Honey & Dairy",
    image: "/images/crops/sundarbans-honey.jpg",
    imageAlt: "Golden honeycomb pieces in an open glass jar",
  },
];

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

export function FeaturedCrops() {
  return (
    <section
      aria-labelledby="featured-crops-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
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
              A look at the fruits, grains, and honey in the KrishiHaat master
              crop list.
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

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {featuredCrops.map((crop) => (
            <Card
              key={crop.name}
              className="h-full gap-0 overflow-hidden rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={crop.image}
                  alt={crop.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                <Badge
                  variant="secondary"
                  className="absolute top-3 left-3 h-6 border border-border/60 bg-background/90 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] text-primary uppercase shadow-sm backdrop-blur-sm"
                >
                  {crop.category}
                </Badge>
              </div>

              <CardContent className="flex flex-1 flex-col p-5">
                <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Crop
                </p>
                <CardTitle className="mt-1.5 font-heading text-xl leading-snug font-semibold tracking-tight text-primary">
                  {crop.name}
                </CardTitle>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
