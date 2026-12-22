import Link from "next/link";
import { cn } from "cn";
import {
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { buttonVariants } from "@/components/ui/button";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export type AdminBlockedLink = {
  href: string;
  label: string;
};

/**
 * Honest blocked state for admin screens whose required backend contracts are
 * not present. It never calls or invents a missing endpoint.
 */
export function AdminBlockedView({
  title,
  description,
  titleText,
  blockerDescription,
  links,
}: {
  title: string;
  description: string;
  titleText: string;
  blockerDescription: string;
  links: AdminBlockedLink[];
}) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader title={title} description={description} />
      <DashboardStatePanel
        tone="error"
        title={titleText}
        description={blockerDescription}
        action={
          <>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-10 w-full px-5 text-sm sm:w-auto"
                )}
              >
                {link.label}
              </Link>
            ))}
          </>
        }
      />
    </div>
  );
}
