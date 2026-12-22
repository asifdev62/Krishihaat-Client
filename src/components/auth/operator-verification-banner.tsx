"use client";

import { useAuth } from "@/components/providers/auth-provider";

export function OperatorVerificationBanner() {
  const { user } = useAuth();

  if (!user || user.role !== "operator" || user.isVerified) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 flex gap-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-4 text-warning sm:px-5"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="mt-0.5 size-5 shrink-0"
      >
        <path d="M12 3 2.5 19.5h19L12 3Z" />
        <path d="M12 9v4.5" />
        <path d="M12 16.5h.01" />
      </svg>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-foreground">
          Operator verification pending
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Your account is waiting for admin verification. You can create
          batches after you are verified. Batch creation and management are
          unavailable until an admin verifies your account.
        </p>
      </div>
    </div>
  );
}
