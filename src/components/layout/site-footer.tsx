import Link from "next/link";
import { cn } from "cn";
import { BrandLogo } from "./brand-logo";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "About", href: "/about" },
  { label: "Sign In", href: "/sign-in" },
] as const;

const cropCategories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M14.25 8.25h2.25V5.1c-.39-.05-1.71-.16-3.24-.16-3.2 0-5.39 1.97-5.39 5.59v2.67H5.25v3.52h2.62V24h4.1v-7.28h3.25l.52-3.52h-3.77v-2.33c0-1.02.28-1.72 2.28-1.72Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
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
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

const socialLinks = [
  { label: "KrishiHaat on X", href: "https://x.com", icon: XIcon },
  {
    label: "KrishiHaat on Facebook",
    href: "https://www.facebook.com",
    icon: FacebookIcon,
  },
  {
    label: "KrishiHaat on Instagram",
    href: "https://www.instagram.com",
    icon: InstagramIcon,
  },
] as const;

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1fr_1.2fr] lg:gap-8">
          <div>
            <Link
              href="/"
              aria-label="KrishiHaat home"
              className={cn("inline-flex rounded-lg", focusRing)}
            >
              <BrandLogo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Pre-order fresh harvests directly from verified farmer groups.
              Know where your food grows and pay securely online.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-primary/30 hover:bg-secondary hover:text-primary",
                      focusRing
                    )}
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label="Footer quick links">
            <h2 className="text-sm font-semibold text-foreground">
              Quick links
            </h2>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "rounded-sm text-sm text-muted-foreground transition-colors hover:text-primary",
                      focusRing
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Crop categories">
            <h2 className="text-sm font-semibold text-foreground">Crops</h2>
            <ul className="mt-4 space-y-2.5">
              {cropCategories.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    className={cn(
                      "rounded-sm text-sm text-muted-foreground transition-colors hover:text-primary",
                      focusRing
                    )}
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold text-foreground">Contact</h2>
            <address className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground not-italic">
              <p>
                <a
                  href="mailto:hello@krishihaat.com"
                  className={cn(
                    "rounded-sm transition-colors hover:text-primary",
                    focusRing
                  )}
                >
                  hello@krishihaat.com
                </a>
              </p>
              <p>
                <a
                  href="tel:+8801700000000"
                  className={cn(
                    "rounded-sm transition-colors hover:text-primary",
                    focusRing
                  )}
                >
                  +880 1700-000000
                </a>
              </p>
              <p>Dhaka, Bangladesh</p>
            </address>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} KrishiHaat. All rights reserved.</p>
          <p>Farm-to-home harvest pre-orders across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
