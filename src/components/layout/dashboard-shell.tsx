"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { BrandLogo, BrandMark } from "./brand-logo";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type DashboardRole = "user" | "operator" | "admin";

type NavIconName =
  | "overview"
  | "orders"
  | "payments"
  | "batches"
  | "add"
  | "users"
  | "crops"
  | "transactions"
  | "profile"
  | "home"
  | "menu"
  | "close"
  | "sidebar";

type NavItem = {
  label: string;
  href: string;
  icon: NavIconName;
};

const ROLE_LABELS: Record<DashboardRole, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

const OVERVIEW_PATHS = new Set([
  "/dashboard/user",
  "/dashboard/operator",
  "/dashboard/admin",
]);

const ROLE_NAVIGATION: Record<DashboardRole, readonly NavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: "overview" },
    { label: "My Orders", href: "/dashboard/user/orders", icon: "orders" },
    {
      label: "Payment History",
      href: "/dashboard/user/payments",
      icon: "payments",
    },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: "overview" },
    {
      label: "Add Batch",
      href: "/dashboard/operator/add-batch",
      icon: "add",
    },
    {
      label: "My Batches",
      href: "/dashboard/operator/my-batches",
      icon: "batches",
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: "overview" },
    { label: "Crops", href: "/dashboard/admin/crops", icon: "crops" },
    { label: "Users", href: "/dashboard/admin/users", icon: "users" },
    { label: "Batches", href: "/dashboard/admin/batches", icon: "batches" },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: "transactions",
    },
  ],
};

const PROFILE_NAV_ITEM: NavItem = {
  label: "Profile",
  href: "/dashboard/profile",
  icon: "profile",
};

type DashboardUser = {
  name?: string | null;
  image?: string | null;
  role?: string | null;
};

function normalizeRole(value: unknown): DashboardRole {
  if (value === "operator" || value === "admin") {
    return value;
  }

  return "user";
}

function isActiveNav(pathname: string, href: string): boolean {
  if (OVERVIEW_PATHS.has(href)) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function DashboardIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  let content: ReactNode;

  switch (name) {
    case "overview":
      content = (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
      );
      break;
    case "orders":
      content = (
        <>
          <path d="M8 6h12" />
          <path d="M8 12h12" />
          <path d="M8 18h12" />
          <path d="M4 6h.01" />
          <path d="M4 12h.01" />
          <path d="M4 18h.01" />
        </>
      );
      break;
    case "payments":
      content = (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="M2.5 10h19" />
          <path d="M6.5 15h4" />
        </>
      );
      break;
    case "batches":
      content = (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </>
      );
      break;
    case "add":
      content = (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </>
      );
      break;
    case "users":
      content = (
        <>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
          <path d="M16 5.5a3.5 3.5 0 0 1 0 6.5" />
          <path d="M17.5 14.5a5.5 5.5 0 0 1 4 5.5" />
        </>
      );
      break;
    case "crops":
      content = (
        <>
          <path d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z" />
          <path d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3" />
        </>
      );
      break;
    case "transactions":
      content = (
        <>
          <path d="M4 7h14" />
          <path d="m15 4 3 3-3 3" />
          <path d="M20 17H6" />
          <path d="m9 14-3 3 3 3" />
        </>
      );
      break;
    case "profile":
      content = (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </>
      );
      break;
    case "home":
      content = (
        <>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-5.5h5V20" />
        </>
      );
      break;
    case "menu":
      content = (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      );
      break;
    case "close":
      content = (
        <>
          <path d="m6 6 12 12" />
          <path d="M18 6 6 18" />
        </>
      );
      break;
    case "sidebar":
      content = (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M9 4v16" />
          <path d="m15 9-3 3 3 3" />
        </>
      );
      break;
  }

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
      className={className ?? "size-5"}
    >
      {content}
    </svg>
  );
}

function UserAvatar({
  image,
  name,
}: {
  image?: string | null;
  name?: string | null;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(image && failedImageUrl !== image);
  const initial = name?.trim().charAt(0).toUpperCase();

  return (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-sm font-semibold text-primary">
      {showImage ? (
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
        <span aria-hidden="true">{initial}</span>
      ) : (
        <DashboardIcon name="profile" className="size-4" />
      )}
    </span>
  );
}

function roleBadgeClassName(role: DashboardRole): string {
  if (role === "admin") {
    return "border-primary/20 bg-primary text-primary-foreground";
  }

  if (role === "operator") {
    return "border-brand-gold/40 bg-brand-gold/20 text-brand-gold-foreground";
  }

  return "border-border bg-secondary text-secondary-foreground";
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const user = session?.user as DashboardUser | undefined;
  const role = normalizeRole(user?.role);
  const roleLabel = ROLE_LABELS[role];
  const navItems = [...ROLE_NAVIGATION[role], PROFILE_NAV_ITEM];

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <>
      <a
        href="#dashboard-main-content"
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg",
          focusRing
        )}
      >
        Skip to dashboard content
      </a>

      <div className="min-h-dvh bg-muted/40 lg:flex">
        {isMobileMenuOpen ? (
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-[2px] lg:hidden"
          />
        ) : null}

        <aside
          id="dashboard-sidebar"
          aria-label="Dashboard navigation"
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-card transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
            isMobileMenuOpen
              ? "translate-x-0 shadow-xl lg:shadow-none"
              : "-translate-x-full",
            isSidebarCollapsed ? "lg:w-20" : "lg:w-72"
          )}
        >
          <div
            className={cn(
              "flex h-16 shrink-0 items-center border-b border-border px-4",
              isSidebarCollapsed
                ? "justify-between gap-3 lg:justify-center lg:px-2"
                : "justify-between gap-3"
            )}
          >
            <Link
              href="/"
              aria-label="KrishiHaat home"
              onClick={closeMobileMenu}
              className={cn("flex shrink-0 rounded-lg", focusRing)}
            >
              {isSidebarCollapsed ? (
                <>
                  <BrandMark className="hidden lg:flex" />
                  <span className="lg:hidden">
                    <BrandLogo />
                  </span>
                </>
              ) : (
                <BrandLogo />
              )}
            </Link>

            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close dashboard navigation"
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden",
                focusRing
              )}
            >
              <DashboardIcon name="close" className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p
              className={cn(
                "px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase",
                isSidebarCollapsed && "lg:sr-only"
              )}
            >
              {roleLabel} dashboard
            </p>

            <nav aria-label={`${roleLabel} dashboard`}>
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const isActive = isActiveNav(pathname, item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={isSidebarCollapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        onClick={closeMobileMenu}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          isSidebarCollapsed && "lg:justify-center lg:px-2",
                          isActive
                            ? "bg-secondary text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          focusRing
                        )}
                      >
                        <DashboardIcon
                          name={item.icon}
                          className="size-5 shrink-0"
                        />
                        <span
                          className={cn(
                            "truncate",
                            isSidebarCollapsed && "lg:sr-only"
                          )}
                        >
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div
            className={cn(
              "border-t border-border p-4",
              isSidebarCollapsed && "lg:px-2"
            )}
          >
            <Link
              href="/"
              onClick={closeMobileMenu}
              title={isSidebarCollapsed ? "Back to Home" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isSidebarCollapsed && "lg:justify-center lg:px-2",
                focusRing
              )}
            >
              <DashboardIcon name="home" className="size-5 shrink-0" />
              <span className={cn(isSidebarCollapsed && "lg:sr-only")}>
                Back to Home
              </span>
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Open dashboard navigation"
              aria-controls="dashboard-sidebar"
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(true)}
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden",
                focusRing
              )}
            >
              <DashboardIcon name="menu" className="size-5" />
            </button>

            <button
              type="button"
              aria-label={
                isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              aria-controls="dashboard-sidebar"
              aria-expanded={!isSidebarCollapsed}
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
              className={cn(
                "hidden size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted lg:inline-flex",
                focusRing
              )}
            >
              <DashboardIcon name="sidebar" className="size-5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                Dashboard
              </p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {user ? `${roleLabel} workspace` : "KrishiHaat workspace"}
              </p>
            </div>

            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "shrink-0 text-muted-foreground hover:text-foreground",
                focusRing
              )}
            >
              <DashboardIcon name="home" className="size-4" />
              <span className="hidden md:inline">Back to Home</span>
            </Link>

            {isPending ? (
              <div
                aria-label="Loading account"
                className="flex items-center gap-2.5 border-l border-border pl-3"
              >
                <span className="size-9 animate-pulse rounded-full bg-muted" />
                <span className="hidden space-y-1.5 sm:block">
                  <span className="block h-3 w-20 animate-pulse rounded bg-muted" />
                  <span className="block h-2.5 w-12 animate-pulse rounded bg-muted" />
                </span>
              </div>
            ) : user ? (
              <div className="flex min-w-0 items-center gap-2.5 border-l border-border pl-3">
                <UserAvatar image={user.image} name={user.name} />
                <div className="min-w-0">
                  <p className="max-w-24 truncate text-sm font-semibold text-foreground sm:max-w-48">
                    {user.name?.trim() || "KrishiHaat user"}
                  </p>
                  <span
                    className={cn(
                      "mt-0.5 inline-flex h-5 items-center rounded-full border px-2 text-[0.65rem] font-semibold tracking-wide uppercase",
                      roleBadgeClassName(role)
                    )}
                  >
                    {roleLabel}
                  </span>
                </div>
              </div>
            ) : (
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "shrink-0",
                  focusRing
                )}
              >
                Sign in
              </Link>
            )}
          </header>

          <main
            id="dashboard-main-content"
            className="flex-1 p-4 sm:p-6 lg:p-8"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
