"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { AdminUserAvatar } from "@/components/admin/admin-user-avatar";
import {
  DashboardErrorPanel,
  DashboardListSkeleton,
  DashboardPageHeader,
  DashboardStatePanel,
} from "@/components/dashboard/dashboard-ui";
import { useDashboardResource } from "@/components/dashboard/use-dashboard-resource";
import { ConfirmActionDialog } from "@/components/operator/confirm-action-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminUsers, verifyOperator } from "@/lib/admin-api";
import {
  filterAdminUsersByRole,
  formatAdminDate,
  mapAdminActionError,
  type AdminUser,
  type AdminUserRoleFilter,
} from "@/lib/admin-dashboard";
import {
  buildSignInPath,
  ROLE_LABELS,
  type UserRole,
} from "@/lib/auth-roles";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const actionButtonClassName = cn("h-9 px-3 text-sm", focusRing);

const ROLE_FILTERS: ReadonlyArray<{
  value: AdminUserRoleFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "user", label: ROLE_LABELS.user },
  { value: "operator", label: ROLE_LABELS.operator },
  { value: "admin", label: ROLE_LABELS.admin },
];

type VerificationTarget = {
  user: AdminUser;
  nextIsVerified: boolean;
};

function roleBadgeClassName(role: UserRole): string {
  if (role === "admin") {
    return "border-primary/20 bg-primary text-primary-foreground";
  }

  if (role === "operator") {
    return "border-brand-gold/40 bg-brand-gold/20 text-brand-gold-foreground";
  }

  return "border-border bg-secondary text-secondary-foreground";
}

function getDisplayName(user: AdminUser): string {
  return user.name?.trim() || user.email?.trim() || "Unnamed user";
}

function getDisplayDistrict(user: AdminUser): string {
  return user.district?.trim() || "Not provided";
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
        roleBadgeClassName(role)
      )}
    >
      {ROLE_LABELS[role]}
    </Badge>
  );
}

function VerificationStatus({ user }: { user: AdminUser }) {
  if (user.role !== "operator") {
    return <span className="text-xs text-muted-foreground">Not applicable</span>;
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 px-2.5 text-[0.68rem] font-semibold tracking-[0.12em] uppercase",
        user.isVerified
          ? "border-success/30 bg-success/10 text-success"
          : "border-warning/30 bg-warning/10 text-warning"
      )}
    >
      {user.isVerified ? "Verified" : "Pending"}
    </Badge>
  );
}

export function AdminUsersView() {
  const router = useRouter();
  const pathname = usePathname();
  const { state, retry, refresh, isRefreshing } = useDashboardResource(
    getAdminUsers,
    "users"
  );
  const [roleFilter, setRoleFilter] = useState<AdminUserRoleFilter>("all");
  const [verificationTarget, setVerificationTarget] =
    useState<VerificationTarget | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(
    null
  );
  const pendingRef = useRef(false);

  async function handleVerificationConfirm() {
    const target = verificationTarget;

    if (!target || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setIsUpdating(true);
    setVerificationError(null);

    try {
      const updated = await verifyOperator(
        target.user._id,
        target.nextIsVerified
      );
      const displayName = getDisplayName(updated);

      toast.success(
        target.nextIsVerified
          ? `"${displayName}" was verified as an operator.`
          : `Operator verification was removed from "${displayName}".`
      );
      setVerificationTarget(null);
      refresh();
    } catch (error) {
      const mapped = mapAdminActionError(
        error,
        "We couldn't update this operator verification right now. Please try again."
      );

      if (mapped.requiresSignIn) {
        toast.error(mapped.message, { id: "admin-session-expired" });
        setVerificationTarget(null);
        router.replace(buildSignInPath(pathname || "/dashboard/admin/users"));
        return;
      }

      setVerificationError(mapped.message);
      toast.error(mapped.message);
    } finally {
      pendingRef.current = false;
      setIsUpdating(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageHeader
        title="Manage Users"
        description="Review every KrishiHaat account, filter by role and manage operator verification access."
      />

      {state.status === "loading" ? (
        <DashboardListSkeleton label="Loading users..." rows={4} />
      ) : null}

      {state.status === "error" ? (
        <DashboardErrorPanel
          error={state.error}
          onRetry={retry}
          signInRedirect="/dashboard/admin/users"
        />
      ) : null}

      {state.status === "success" ? (
        <UsersContent
          users={state.data}
          activeFilter={roleFilter}
          onFilterChange={setRoleFilter}
          isRefreshing={isRefreshing}
          onRequestVerification={(user) => {
            setVerificationError(null);
            setVerificationTarget({
              user,
              nextIsVerified: !user.isVerified,
            });
          }}
        />
      ) : null}

      <ConfirmActionDialog
        open={verificationTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setVerificationTarget(null);
            setVerificationError(null);
          }
        }}
        title={
          verificationTarget?.nextIsVerified
            ? "Verify this operator?"
            : "Unverify this operator?"
        }
        description={
          verificationTarget
            ? verificationTarget.nextIsVerified
              ? `"${getDisplayName(verificationTarget.user)}" will be able to create and manage harvest batches immediately after verification.`
              : `"${getDisplayName(verificationTarget.user)}" will lose access to batch management until verified again. Existing batches will remain intact.`
            : ""
        }
        confirmLabel={
          verificationTarget?.nextIsVerified
            ? "Verify Operator"
            : "Unverify Operator"
        }
        tone={verificationTarget?.nextIsVerified ? "default" : "destructive"}
        isPending={isUpdating}
        error={verificationError}
        onConfirm={handleVerificationConfirm}
      />
    </div>
  );
}

function UsersContent({
  users,
  activeFilter,
  onFilterChange,
  isRefreshing,
  onRequestVerification,
}: {
  users: AdminUser[];
  activeFilter: AdminUserRoleFilter;
  onFilterChange: (filter: AdminUserRoleFilter) => void;
  isRefreshing: boolean;
  onRequestVerification: (user: AdminUser) => void;
}) {
  if (users.length === 0) {
    return (
      <DashboardStatePanel
        title="No users found"
        description="Registered buyers, operators and admins will appear here once accounts are created."
      />
    );
  }

  const filteredUsers = filterAdminUsersByRole(users, activeFilter);
  const activeFilterLabel =
    ROLE_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "selected";

  const verificationAction = (user: AdminUser) => {
    if (user.role !== "operator") {
      return <span className="text-xs text-muted-foreground">-</span>;
    }

    return (
      <Button
        type="button"
        variant={user.isVerified ? "destructive" : "default"}
        size="lg"
        onClick={() => onRequestVerification(user)}
        aria-label={`${user.isVerified ? "Unverify" : "Verify"} ${getDisplayName(user)}`}
        className={actionButtonClassName}
      >
        {user.isVerified ? "Unverify" : "Verify Operator"}
      </Button>
    );
  };

  return (
    <>
      <section aria-label="User filters" className="space-y-3">
        <div
          role="group"
          aria-label="Filter users by role"
          className="flex flex-wrap gap-2"
        >
          {ROLE_FILTERS.map((filter) => {
            const count = filterAdminUsersByRole(users, filter.value).length;
            const isActive = filter.value === activeFilter;

            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange(filter.value)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  focusRing
                )}
              >
                <span>{filter.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold",
                    isActive
                      ? "bg-primary-foreground/15 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          Showing {filteredUsers.length} of {users.length}{" "}
          {users.length === 1 ? "user" : "users"}
          {isRefreshing ? " - Refreshing users..." : ""}
        </p>
      </section>

      {filteredUsers.length === 0 ? (
        <DashboardStatePanel
          title={`No ${activeFilterLabel.toLowerCase()} users`}
          description={`There are no accounts with the ${activeFilterLabel} role right now.`}
          action={
            <Button
              type="button"
              size="lg"
              onClick={() => onFilterChange("all")}
              className={cn("h-10 px-5 text-sm", focusRing)}
            >
              Show all users
            </Button>
          }
        />
      ) : (
        <>
          <section
            aria-label="Users table"
            className="card-surface hidden overflow-hidden rounded-[1.5rem] border border-border/80 shadow-md shadow-primary/5 lg:block"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[66rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  All KrishiHaat user accounts with role, joined date and
                  operator verification status
                </caption>
                <thead className="bg-muted/50 text-[0.68rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      User
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Role
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      District
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Joined
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Operator verification
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-t border-border/80 align-middle transition-colors hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <AdminUserAvatar
                            image={user.image}
                            name={getDisplayName(user)}
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">
                              {getDisplayName(user)}
                            </p>
                            <p className="mt-0.5 text-xs break-all text-muted-foreground">
                              {user.email || "Email unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-muted-foreground">
                          {getDisplayDistrict(user)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm whitespace-nowrap text-muted-foreground">
                        {formatAdminDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <VerificationStatus user={user} />
                      </td>
                      <td className="px-5 py-4">
                        {verificationAction(user)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="Users list" className="lg:hidden">
            <ul className="space-y-4">
              {filteredUsers.map((user) => (
                <li key={user._id}>
                  <article className="card-surface rounded-2xl border border-border/80 p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <AdminUserAvatar
                        image={user.image}
                        name={getDisplayName(user)}
                        className="size-12"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="font-heading text-lg leading-snug font-semibold tracking-tight text-primary">
                          {getDisplayName(user)}
                        </h2>
                        <p className="mt-0.5 text-sm break-all text-muted-foreground">
                          {user.email || "Email unavailable"}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <RoleBadge role={user.role} />
                          <VerificationStatus user={user} />
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-muted/35 p-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                          District
                        </dt>
                        <dd className="mt-1 text-foreground">
                          {getDisplayDistrict(user)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                          Joined
                        </dt>
                        <dd className="mt-1 text-foreground">
                          {formatAdminDate(user.createdAt)}
                        </dd>
                      </div>
                    </dl>

                    {user.role === "operator" ? (
                      <div className="mt-4">{verificationAction(user)}</div>
                    ) : null}
                  </article>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
