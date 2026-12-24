"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  useAuth,
  type AuthUser,
} from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { getRoleDashboardPath, ROLE_LABELS } from "@/lib/auth-roles";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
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
  isSigningOut: boolean;
  signOutError: string | null;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
};

function AccountMenu({
  user,
  idPrefix,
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
        disabled={isSigningOut}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary transition-shadow hover:ring-2 hover:ring-ring/40 disabled:pointer-events-none disabled:opacity-70",
          focusRing
        )}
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
          <UserIcon className="size-4" />
        )}
      </button>

      {isOpen && !isSigningOut ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account menu"
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-1.5 shadow-lg ring-1 ring-foreground/5"
        >
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name || "KrishiHaat user"}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-1.5 inline-flex h-5 items-center rounded-full border border-border bg-secondary px-2 text-[0.65rem] font-semibold tracking-wide text-secondary-foreground uppercase">
              {ROLE_LABELS[user.role]}
            </span>
          </div>

          <div role="separator" className="my-1 h-px bg-border" />

          <Link
            href={getRoleDashboardPath(user.role)}
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onNavigate?.();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
          >
            <DashboardIcon className="size-4 shrink-0" />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/dashboard/profile"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onNavigate?.();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
          >
            <UserIcon className="size-4 shrink-0" />
            <span>My Profile</span>
          </Link>

          <button
            type="button"
            role="menuitem"
            disabled={isSigningOut}
            onClick={handleSignOutClick}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
          >
            <SignOutIcon className="size-4 shrink-0" />
            <span>Sign Out</span>
          </button>

          {signOutError ? (
            <p
              role="alert"
              className="mx-1 mt-1.5 mb-1 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
            >
              {signOutError}
            </p>
          ) : null}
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
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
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
            <AccountMenu
              user={user}
              idPrefix="desktop"
              isSigningOut={isSigningOut}
              signOutError={signOutError}
              onSignOut={handleSignOut}
              onNavigate={closeMenu}
            />
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  focusRing,
                  "px-4"
                )}
              >
                Login
              </Link>
              <Link
                href="/sign-up"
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
            <AccountMenu
              user={user}
              idPrefix="mobile"
              isSigningOut={isSigningOut}
              signOutError={signOutError}
              onSignOut={handleSignOut}
              onNavigate={closeMenu}
            />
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
                href="/sign-in"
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
                href="/sign-up"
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
