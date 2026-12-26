import Link from "next/link";
import { cn } from "cn";
import { CROP_CATEGORIES } from "@/lib/batches";
import { BrandLogo } from "./brand-logo";

const footerFocusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#143524]";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "Harvest Calendar", href: "/harvest-calendar" },
  { label: "AI Harvest Assistant", href: "/ai-assistant" },
  { label: "About", href: "/about" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
] as const;

const cropCategories = CROP_CATEGORIES.slice(0, 6);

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

function MailIcon({ className }: { className?: string }) {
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
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4.5 7 7.5 6 7.5-6" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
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
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h2a1 1 0 0 1 .98.8l.7 3.5a1 1 0 0 1-.28.94L8.4 9.74a15 15 0 0 0 5.86 5.86l1.5-1.5a1 1 0 0 1 .94-.28l3.5.7a1 1 0 0 1 .8.98v2a1.5 1.5 0 0 1-1.5 1.5C10.2 19 5 13.8 5 4.5Z" />
    </svg>
  );
}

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
      <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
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

function FooterHeading({ children }: { children: string }) {
  return (
    <h2 className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-gold" />
      {children}
    </h2>
  );
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer-surface relative mt-auto overflow-hidden text-primary-foreground">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-28 size-80 rounded-full bg-brand-gold/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-(--container-page) px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_1fr_1.15fr] lg:gap-10">
          <div>
            <Link
              href="/"
              aria-label="KrishiHaat home"
              className={cn("inline-flex rounded-xl", footerFocusRing)}
            >
              <BrandLogo inverse />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-primary-foreground/70">
              Pre-order fresh harvests directly from verified farmer groups.
              Know where your food grows and pay securely online.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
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
                      "inline-flex size-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-primary-foreground/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-gold/50 hover:bg-brand-gold/15 hover:text-primary-foreground",
                      footerFocusRing
                    )}
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label="Footer quick links">
            <FooterHeading>Quick links</FooterHeading>
            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "group inline-flex items-center gap-2 rounded-sm text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground",
                      footerFocusRing
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-brand-gold transition-all duration-200 group-hover:w-3"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Crop categories">
            <FooterHeading>Crops</FooterHeading>
            <ul className="mt-5 space-y-3">
              {cropCategories.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    className={cn(
                      "group inline-flex items-center gap-2 rounded-sm text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground",
                      footerFocusRing
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-brand-gold transition-all duration-200 group-hover:w-3"
                    />
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <FooterHeading>Contact</FooterHeading>
            <address className="mt-5 space-y-3 text-sm leading-6 text-primary-foreground/70 not-italic">
              <p>
                <a
                  href="mailto:hello@krishihaat.com"
                  className={cn(
                    "group inline-flex items-start gap-3 rounded-lg transition-colors hover:text-primary-foreground",
                    footerFocusRing
                  )}
                >
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-brand-gold transition-colors group-hover:border-brand-gold/40 group-hover:bg-brand-gold/15">
                    <MailIcon className="size-4" />
                  </span>
                  <span className="pt-1">hello@krishihaat.com</span>
                </a>
              </p>
              <p>
                <a
                  href="tel:+8801700000000"
                  className={cn(
                    "group inline-flex items-start gap-3 rounded-lg transition-colors hover:text-primary-foreground",
                    footerFocusRing
                  )}
                >
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-brand-gold transition-colors group-hover:border-brand-gold/40 group-hover:bg-brand-gold/15">
                    <PhoneIcon className="size-4" />
                  </span>
                  <span className="pt-1">+880 1700-000000</span>
                </a>
              </p>
              <p className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-brand-gold">
                  <PinIcon className="size-4" />
                </span>
                <span className="pt-1">Dhaka, Bangladesh</span>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs leading-5 text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} KrishiHaat. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-brand-gold/80"
            />
            Farm-to-home harvest pre-orders across Bangladesh.
          </p>
        </div>
      </div>
    </footer>
  );
}
