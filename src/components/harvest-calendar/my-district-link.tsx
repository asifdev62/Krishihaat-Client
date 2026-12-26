"use client";

import Link from "next/link";
import { cn } from "cn";
import { useAuth } from "@/components/providers/auth-provider";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function PinIcon({ className }: { className?: string }) {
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
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.75" />
    </svg>
  );
}

type MyDistrictLinkProps = {
  month: string;
  districts: readonly string[];
  activeDistrict: string;
};

export function MyDistrictLink({
  month,
  districts,
  activeDistrict,
}: MyDistrictLinkProps) {
  const { user, isPending } = useAuth();

  if (isPending || !user?.district) {
    return null;
  }

  const district = user.district;
  const isAvailable = districts.includes(district);
  const isActive = activeDistrict === district;
  const monthHref = `/harvest-calendar?month=${encodeURIComponent(month)}`;
  const districtHref = `${monthHref}&district=${encodeURIComponent(district)}`;

  if (!isAvailable) {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border bg-muted/40 px-3 text-xs font-medium text-muted-foreground">
        <PinIcon className="size-3.5" />
        No {district} harvests this month
      </span>
    );
  }

  return (
    <Link
      href={isActive ? monthHref : districtHref}
      aria-current={isActive ? "true" : undefined}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
        isActive
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/25 bg-card text-primary hover:bg-secondary",
        focusRing
      )}
    >
      <PinIcon className="size-3.5" />
      {isActive ? `${district} · my district` : `My district: ${district}`}
    </Link>
  );
}
