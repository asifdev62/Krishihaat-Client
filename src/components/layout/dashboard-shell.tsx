"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { ROLE_LABELS, type UserRole } from "@/lib/auth-roles";
import { BrandLogo, BrandMark } from "./brand-logo";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const sidebarFocusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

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

const OVERVIEW_PATHS = new Set([
  "/dashboard/user",
  "/dashboard/operator",
  "/dashboard/admin",
]);

const ROLE_NAVIGATION: Record<UserRole, readonly NavItem[]> = {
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
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/15 bg-gradient-to-br from-secondary via-secondary to-accent font-heading text-base font-semibold text-primary shadow-xs ring-2 ring-card">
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

function roleBadgeClassName(role: UserRole): string {
  if (role === "admin") {
    return "border-primary/25 bg-primary text-primary-foreground shadow-xs";
  }

  if (role === "operator") {
    return "border-brand-gold/45 bg-brand-gold/20 text-brand-gold-foreground";
  }

  return "border-primary/15 bg-secondary/85 text-primary";
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isPending } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const role: UserRole = user?.role ?? "user";
  const roleLabel = ROLE_LABELS[role];
  const navItems = [...ROLE_NAVIGATION[role], PROFILE_NAV_ITEM];
  const activeNavItem = navItems.find((item) =>
    isActiveNav(pathname, item.href)
  );
  const activeLabel = activeNavItem?.label ?? "Dashboard";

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

      <div className="surface-dashboard min-h-dvh lg:flex">
        {isMobileMenuOpen ? (
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-40 bg-primary/35 backdrop-blur-sm lg:hidden"
          />
        ) : null}

        <aside
          id="dashboard-sidebar"
          aria-label="Dashboard navigation"
          className={cn(
            "dashboard-sidebar-surface fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 text-primary-foreground shadow-xl transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 lg:shadow-lg lg:shadow-primary/10",
            isMobileMenuOpen
              ? "translate-x-0 shadow-2xl lg:shadow-lg"
              : "-translate-x-full",
            isSidebarCollapsed ? "lg:w-20" : "lg:w-72"
          )}
        >
          <div
            className={cn(
              "flex h-[4.25rem] shrink-0 items-center border-b border-white/10 px-4",
              isSidebarCollapsed
                ? "justify-between gap-3 lg:justify-center lg:px-2"
                : "justify-between gap-3"
            )}
          >
            <Link
              href="/"
              aria-label="KrishiHaat home"
              onClick={closeMobileMenu}
              className={cn("flex shrink-0 rounded-xl", sidebarFocusRing)}
            >
              {isSidebarCollapsed ? (
                <>
                  <BrandMark inverse className="hidden lg:flex" />
                  <span className="lg:hidden">
                    <BrandLogo inverse />
                  </span>
                </>
              ) : (
                <BrandLogo inverse />
              )}
            </Link>

            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close dashboard navigation"
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-primary-foreground/70 transition-colors hover:bg-white/10 hover:text-primary-foreground lg:hidden",
                sidebarFocusRing
              )}
            >
              <DashboardIcon name="close" className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-5">
            <p
              className={cn(
                "mb-3 flex items-center gap-2 px-3 text-[0.63rem] font-semibold tracking-[0.18em] text-primary-foreground/50 uppercase",
                isSidebarCollapsed && "lg:justify-center lg:px-0"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold",
                  isSidebarCollapsed && "lg:block"
                )}
              />
              <span className={cn(isSidebarCollapsed && "lg:sr-only")}>
                {roleLabel} workspace
              </span>
            </p>

            <nav aria-label={`${roleLabel} dashboard`}>
              <ul className="space-y-1.5">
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
                          "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                          isSidebarCollapsed && "lg:justify-center lg:px-2",
                          isActive
                            ? "bg-primary-foreground text-primary shadow-lg shadow-black/10"
                            : "text-primary-foreground/75 hover:bg-white/10 hover:text-primary-foreground",
                          sidebarFocusRing
                        )}
                      >
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-gold"
                          />
                        ) : null}
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-200",
                            isActive
                              ? "bg-secondary text-primary"
                              : "bg-white/[0.07] text-primary-foreground/75 group-hover:bg-white/[0.12] group-hover:text-primary-foreground"
                          )}
                        >
                          <DashboardIcon
                            name={item.icon}
                            className="size-[1.1rem]"
                          />
                        </span>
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
              "border-t border-white/10 p-3",
              isSidebarCollapsed && "lg:px-2"
            )}
          >
            <Link
              href="/"
              onClick={closeMobileMenu}
              title={isSidebarCollapsed ? "Back to Home" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm font-medium text-primary-foreground/80 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-primary-foreground",
                isSidebarCollapsed && "lg:justify-center lg:px-2",
                sidebarFocusRing
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-primary-foreground/80 transition-colors group-hover:bg-white/[0.12] group-hover:text-primary-foreground">
                <DashboardIcon name="home" className="size-4" />
              </span>
              <span className={cn(isSidebarCollapsed && "lg:sr-only")}>
                Back to Home
              </span>
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[4.25rem] items-center gap-3 border-b border-border/70 bg-background/80 px-4 shadow-xs backdrop-blur-xl sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Open dashboard navigation"
              aria-controls="dashboard-sidebar"
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(true)}
              className={cn(
                "inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground shadow-xs transition-colors hover:border-primary/20 hover:bg-secondary/60 lg:hidden",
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
                "hidden size-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground shadow-xs transition-colors hover:border-primary/20 hover:bg-secondary/60 lg:inline-flex",
                focusRing
              )}
            >
              <DashboardIcon name="sidebar" className="size-5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="hidden truncate text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase sm:block">
                KrishiHaat · {roleLabel} workspace
              </p>
              <p className="truncate font-heading text-lg leading-tight font-semibold tracking-tight text-primary">
                {activeLabel}
              </p>
            </div>

            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "shrink-0 rounded-xl text-muted-foreground hover:bg-card hover:text-primary",
                focusRing
              )}
            >
              <DashboardIcon name="home" className="size-4" />
              <span className="hidden md:inline">Back to Home</span>
            </Link>

            {!isPending && user ? (
              <NotificationBell idPrefix="dashboard" />
            ) : null}

            {isPending ? (
              <div
                aria-label="Loading account"
                className="ml-1 flex items-center gap-3 rounded-2xl border border-border/60 bg-card/55 p-1.5 sm:pr-3"
              >
                <span className="size-10 animate-pulse rounded-full bg-muted" />
                <span className="hidden space-y-1.5 sm:block">
                  <span className="block h-3 w-20 animate-pulse rounded bg-muted" />
                  <span className="block h-2.5 w-12 animate-pulse rounded bg-muted" />
                </span>
              </div>
            ) : user ? (
              <Link
                href="/dashboard/profile"
                aria-label="Open your profile"
                className={cn(
                  "group ml-1 flex min-w-0 shrink-0 items-center gap-3 rounded-2xl border border-border/70 bg-card/65 p-1.5 shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card hover:shadow-md sm:pr-3",
                  focusRing
                )}
              >
                <UserAvatar image={user.image} name={user.name} />
                <span className="hidden min-w-0 flex-col items-start justify-center gap-1 sm:flex">
                  <span className="block max-w-24 truncate text-sm leading-none font-semibold tracking-tight text-foreground md:max-w-40">
                    {user.name?.trim() || "KrishiHaat user"}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-[1.125rem] shrink-0 items-center gap-1 rounded-full border px-1.5 text-[0.55rem] leading-none font-bold tracking-[0.12em] uppercase",
                      roleBadgeClassName(role)
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-1 rounded-full bg-current opacity-70"
                    />
                    {roleLabel}
                  </span>
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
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
            className="flex-1 p-4 sm:p-6 lg:p-8 xl:p-10"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
