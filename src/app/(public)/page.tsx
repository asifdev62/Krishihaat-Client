import type { Metadata } from "next";
import { Suspense } from "react";
import {
  FeaturedCrops,
  FeaturedCropsSkeleton,
} from "@/components/home/featured-crops";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import {
  LatestBatches,
  LatestBatchesSkeleton,
} from "@/components/home/latest-batches";
import { WhyBuyDirect } from "@/components/home/why-buy-direct";

export const metadata: Metadata = {
  title: "KrishiHaat | Pre-order Fresh Harvests Direct From Farmers",
  description:
    "Pre-order this season's harvest straight from verified farmer groups across Bangladesh. Browse open harvest batches and reserve in kilograms.",
};

export default function Home() {
  return (
    <main>
      <HeroSection />
      <Suspense fallback={<LatestBatchesSkeleton />}>
        <LatestBatches />
      </Suspense>
      <HowItWorks />
      <WhyBuyDirect />
      <Suspense fallback={<FeaturedCropsSkeleton />}>
        <FeaturedCrops />
      </Suspense>
    </main>
  );
}
