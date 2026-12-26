"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import {
  formatNotificationTime,
  getNotificationHref,
  type AppNotification,
} from "@/lib/notifications";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const POLL_INTERVAL_MS = 60_000;

function BellIcon({ className }: { className?: string }) {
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
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21a2 2 0 0 0 4 0" />
    </svg>
  );
}

type NotificationBellProps = {
  idPrefix: string;
  className?: string;
};

export function NotificationBell({ idPrefix, className }: NotificationBellProps) {
  const { user, isPending } = useAuth();

  if (isPending || !user) {
    return null;
  }

  return (
    <NotificationBellPanel
      key={user.id}
      idPrefix={idPrefix}
      className={className}
    />
  );
}

function NotificationBellPanel({ idPrefix, className }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = `${idPrefix}-notifications-panel`;

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const data = await getNotifications();
        if (cancelled) {
          return;
        }
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        setLoadError(null);
      } catch {
        // Keep the last known notifications when a background poll fails.
      }
    }

    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;

    async function refreshOnOpen() {
      try {
        const data = await getNotifications();
        if (cancelled) {
          return;
        }
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        setLoadError(null);
      } catch {
        if (!cancelled) {
          setLoadError("Unable to load notifications right now.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void refreshOnOpen();

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelled = true;
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleToggle() {
    if (!isOpen) {
      setIsLoading(true);
      setLoadError(null);
    }
    setIsOpen((open) => !open);
  }

  async function handleNotificationClick(notification: AppNotification) {
    setIsOpen(false);

    if (notification.readAt !== null) {
      return;
    }

    setNotifications((current) =>
      current.map((item) =>
        item._id === notification._id
          ? { ...item, readAt: new Date().toISOString() }
          : item
      )
    );
    setUnreadCount((current) => Math.max(0, current - 1));

    try {
      await markNotificationRead(notification._id);
    } catch {
      // The next poll or panel open refreshes the authoritative read state.
    }
  }

  async function handleMarkAllRead() {
    if (isMarkingAll || unreadCount === 0) {
      return;
    }

    setIsMarkingAll(true);
    try {
      await markAllNotificationsRead();
      const now = new Date().toISOString();
      setNotifications((current) =>
        current.map((item) => ({ ...item, readAt: item.readAt ?? now }))
      );
      setUnreadCount(0);
    } catch {
      toast.error("Unable to mark notifications as read.");
    } finally {
      setIsMarkingAll(false);
    }
  }

  return (
    <div ref={containerRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={panelId}
        title="Notifications"
        onClick={handleToggle}
        className={cn(
          "relative inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary/30 hover:bg-secondary/60",
          isOpen && "border-primary/35 bg-secondary/70",
          focusRing
        )}
      >
        <BellIcon className="size-[1.15rem]" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-destructive px-1 text-[0.6rem] leading-none font-bold text-white"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className="absolute top-full right-0 z-50 mt-2.5 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xl shadow-foreground/10 ring-1 ring-foreground/5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-gradient-to-br from-secondary/70 via-card to-accent/35 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Notifications
              </p>
              <p className="text-xs text-muted-foreground">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "You're all caught up"}
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={isMarkingAll}
                onClick={handleMarkAllRead}
                className={cn(
                  "rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-secondary disabled:opacity-60",
                  focusRing
                )}
              >
                {isMarkingAll ? "Marking..." : "Mark all read"}
              </button>
            ) : null}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading && notifications.length === 0 ? (
              <div className="space-y-3 p-4" aria-label="Loading notifications">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="space-y-2">
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : loadError && notifications.length === 0 ? (
              <p
                role="alert"
                className="px-4 py-6 text-center text-sm text-muted-foreground"
              >
                {loadError}
              </p>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Order updates and payment alerts will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {notifications.map((notification) => (
                  <li key={notification._id}>
                    <Link
                      href={getNotificationHref(notification)}
                      onClick={() => void handleNotificationClick(notification)}
                      className={cn(
                        "flex gap-3 px-4 py-3 transition-colors hover:bg-muted/45 focus-visible:bg-muted/45 focus-visible:outline-none",
                        notification.readAt === null && "bg-secondary/25"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          notification.readAt === null
                            ? "bg-primary"
                            : "bg-transparent"
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">
                          {notification.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                          {notification.message}
                        </span>
                        <span className="mt-1 block text-[0.65rem] font-medium text-muted-foreground/80">
                          {formatNotificationTime(notification.createdAt)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
