"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/brand-logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import {
  useAuth,
  type AuthUser,
} from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { getRoleDashboardPath, ROLE_LABELS } from "@/lib/auth-roles";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "Harvest Calendar", href: "/harvest-calendar" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "About", href: "/about" },
] as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className="size-5"
    >
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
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
      className={className ?? "size-4"}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ChevronDownIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn(
        "transition-transform duration-200",
        open && "rotate-180",
        className
      )}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function DashboardIcon({ className }: { className?: string }) {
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
      className={className ?? "size-4"}
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function SignOutIcon({ className }: { className?: string }) {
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
      className={className ?? "size-4"}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}

type AccountMenuProps = {
  user: AuthUser;
  idPrefix: string;
  compact?: boolean;
  isSigningOut: boolean;
  signOutError: string | null;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
};

function AccountMenu({
  user,
  idPrefix,
  compact = false,
  isSigningOut,
  signOutError,
  onSignOut,
  onNavigate,
}: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = `${idPrefix}-account-menu`;

  const showImage = Boolean(user.image && failedImageUrl !== user.image);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const firstItem = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)'
    );
    firstItem?.focus();

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function getEnabledMenuItems(): HTMLElement[] {
    if (!menuRef.current) {
      return [];
    }

    return Array.from(
      menuRef.current.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)'
      )
    );
  }

  function closeMenuAndFocusTrigger() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeMenuAndFocusTrigger();
    }
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenuAndFocusTrigger();
      return;
    }

    if (event.key === "Tab") {
      setIsOpen(false);
      return;
    }

    const items = getEnabledMenuItems();

    if (items.length === 0) {
      return;
    }

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  function handleSignOutClick() {
    setIsOpen(false);
    void onSignOut();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={isSigningOut ? "Signing out" : "Account menu"}
        title="Open account menu"
        disabled={isSigningOut}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "group inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full border border-border bg-card text-left shadow-sm transition-all duration-200 hover:border-primary/30 hover:bg-secondary/60 hover:shadow-md active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70",
          compact ? "gap-1.5 px-1.5" : "gap-2.5 px-1.5 pr-2.5",
          isOpen &&
            "border-primary/35 bg-secondary/70 shadow-md ring-2 ring-primary/15",
          focusRing
        )}
      >
        <span
          aria-hidden="true"
          className="relative inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-primary ring-1 ring-primary/10"
        >
          {isSigningOut ? (
            <LoadingSpinner />
          ) : showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image ?? ""}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setFailedImageUrl(user.image ?? null)}
              className="size-full object-cover"
            />
          ) : (
            <UserIcon className="size-3.5" />
          )}
        </span>

        {!compact ? (
          <span className="flex min-w-0 flex-col">
            <span className="max-w-32 truncate text-sm leading-tight font-semibold text-foreground">
              {user.name || "KrishiHaat user"}
            </span>
            <span className="mt-0.5 text-[0.625rem] leading-none font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {ROLE_LABELS[user.role]}
            </span>
          </span>
        ) : null}

        <ChevronDownIcon
          open={isOpen}
          className={cn(
            "shrink-0 text-muted-foreground transition-colors group-hover:text-primary",
            compact ? "size-3.5" : "size-4"
          )}
        />
      </button>

      {isOpen && !isSigningOut ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account menu"
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-50 mt-2.5 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xl shadow-foreground/10 ring-1 ring-foreground/5"
        >
          <div className="border-b border-border/70 bg-gradient-to-br from-secondary/80 via-card to-accent/45 px-4 py-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-card text-primary shadow-sm ring-1 ring-primary/10"
              >
                {showImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image ?? ""}
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => setFailedImageUrl(user.image ?? null)}
                    className="size-full object-cover"
                  />
                ) : (
                  <UserIcon className="size-5" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name || "KrishiHaat user"}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <span className="mt-3 inline-flex h-5 items-center gap-1.5 rounded-full border border-primary/15 bg-card/80 px-2.5 text-[0.65rem] font-semibold tracking-[0.08em] text-primary uppercase shadow-xs">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              {ROLE_LABELS[user.role]}
            </span>
          </div>

          <div className="space-y-1 p-2">
            <Link
              href={getRoleDashboardPath(user.role)}
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onNavigate?.();
              }}
              className="group/item flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary/70 hover:text-primary focus-visible:bg-secondary/70 focus-visible:text-primary focus-visible:outline-none"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-primary shadow-xs transition-colors group-hover/item:border-primary/20 group-hover/item:bg-secondary">
                <DashboardIcon className="size-4 shrink-0" />
              </span>
              <span className="flex-1">Dashboard</span>
              <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-primary" />
            </Link>

            <Link
              href="/dashboard/profile"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onNavigate?.();
              }}
              className="group/item flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary/70 hover:text-primary focus-visible:bg-secondary/70 focus-visible:text-primary focus-visible:outline-none"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-primary shadow-xs transition-colors group-hover/item:border-primary/20 group-hover/item:bg-secondary">
                <UserIcon className="size-4 shrink-0" />
              </span>
              <span className="flex-1">My Profile</span>
              <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-primary" />
            </Link>

            <div
              role="separator"
              className="mx-2 my-1.5 h-px bg-border/70"
            />

            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              onClick={handleSignOutClick}
              className="group/item flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:bg-destructive/10 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-destructive/20 bg-destructive/5 text-destructive transition-colors group-hover/item:border-destructive/30 group-hover/item:bg-destructive/10">
                <SignOutIcon className="size-4 shrink-0" />
              </span>
              <span>Sign Out</span>
            </button>

            {signOutError ? (
              <p
                role="alert"
                className="mx-1 mt-1.5 mb-1 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
              >
                {signOutError}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {signOutError && !isOpen ? (
        <p
          role="alert"
          className="absolute top-full right-0 z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-destructive/30 bg-background px-3 py-2 text-xs leading-5 text-destructive shadow-lg"
        >
          {signOutError}
        </p>
      ) : null}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  async function handleSignOut() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    setSignOutError(null);

    try {
      const { error } = await signOut();

      if (error) {
        const message =
          error.message || "Unable to sign out. Please try again.";
        setSignOutError(message);
        toast.error(message);
        return;
      }

      toast.success("Signed out successfully.");
      closeMenu();
      router.push("/");
      router.refresh();
    } catch {
      const message = "Unable to sign out. Please try again.";
      setSignOutError(message);
      toast.error(message);
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 shadow-xs backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-(--container-page) items-center gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <Link
          href="/"
          className={cn(
            "flex shrink-0 items-center gap-2.5 justify-self-start rounded-lg",
            focusRing
          )}
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 lg:flex lg:justify-self-center"
        >
          {navItems.map((item) => {
            const active = isActiveRoute(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                  focusRing,
                  active
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative hidden items-center gap-1.5 lg:flex lg:justify-self-end">
          {isPending ? (
            <span
              role="status"
              aria-label="Loading account"
              className="size-9 animate-pulse rounded-full bg-muted"
            />
          ) : user ? (
            <>
              <NotificationBell idPrefix="desktop" />
              <AccountMenu
                user={user}
                idPrefix="desktop"
                isSigningOut={isSigningOut}
                signOutError={signOutError}
                onSignOut={handleSignOut}
                onNavigate={closeMenu}
              />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  focusRing,
                  "px-4"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "px-4"
                )}
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          {isPending ? (
            <span
              role="status"
              aria-label="Loading account"
              className="size-9 animate-pulse rounded-full bg-muted"
            />
          ) : user ? (
            <>
              <NotificationBell idPrefix="mobile" />
              <AccountMenu
                user={user}
                idPrefix="mobile"
                compact
                isSigningOut={isSigningOut}
                signOutError={signOutError}
                onSignOut={handleSignOut}
                onNavigate={closeMenu}
              />
            </>
          ) : null}

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setIsMenuOpen((open) => !open)}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden",
              focusRing
            )}
          >
            <MenuIcon open={isMenuOpen} />
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        hidden={!isMenuOpen}
        className="border-t border-border bg-background lg:hidden"
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex w-full max-w-(--container-page) flex-col gap-1 px-4 pt-3 pb-5 sm:px-6"
        >
          {navItems.map((item) => {
            const active = isActiveRoute(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMenu}
                className={cn(
                  "inline-flex h-11 items-center rounded-lg px-3.5 text-base font-medium transition-colors",
                  focusRing,
                  active
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}

          {isPending ? (
            <div
              role="status"
              aria-label="Loading account"
              className="mt-3 border-t border-border pt-4"
            >
              <div
                aria-hidden="true"
                className="h-11 w-full animate-pulse rounded-lg bg-muted"
              />
            </div>
          ) : !user ? (
            <div className="mt-3 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
              <Link
                href="/login"
                onClick={closeMenu}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-11 w-full px-4 text-base"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  focusRing,
                  "h-11 w-full px-4 text-base"
                )}
              >
                Register
              </Link>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
