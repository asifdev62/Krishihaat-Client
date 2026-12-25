export const USER_ROLES = ["user", "operator", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export const AUTH_REDIRECT_PARAM = "redirect";

const REDIRECT_BASE_URL = "https://krishihaat.local";

export function isUserRole(value: unknown): value is UserRole {
  return value === "user" || value === "operator" || value === "admin";
}

export function normalizeUserRole(value: unknown): UserRole {
  return isUserRole(value) ? value : "user";
}

export function getRoleDashboardPath(role: UserRole): string {
  return ROLE_DASHBOARD_PATHS[role];
}

export function getSafeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, REDIRECT_BASE_URL);

    if (parsed.origin !== REDIRECT_BASE_URL) {
      return fallback;
    }

    const pathname = parsed.pathname;

    // Never redirect back into an auth page after login or registration.
    if (
      pathname === "/login" ||
      pathname.startsWith("/login/") ||
      pathname === "/register" ||
      pathname.startsWith("/register/") ||
      pathname === "/sign-in" ||
      pathname.startsWith("/sign-in/") ||
      pathname === "/sign-up" ||
      pathname.startsWith("/sign-up/")
    ) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

function buildAuthPath(basePath: string, redirectPath?: string): string {
  const safeRedirect = getSafeRedirectPath(redirectPath, "");

  if (!safeRedirect) {
    return basePath;
  }

  const searchParams = new URLSearchParams({
    [AUTH_REDIRECT_PARAM]: safeRedirect,
  });

  return `${basePath}?${searchParams.toString()}`;
}

export function buildSignInPath(redirectPath?: string): string {
  return buildAuthPath("/login", redirectPath);
}

export function buildSignUpPath(redirectPath?: string): string {
  return buildAuthPath("/register", redirectPath);
}

export function getRedirectParamFromSearchParams(
  params: Record<string, string | string[] | undefined>
): string {
  const redirectParam = params[AUTH_REDIRECT_PARAM];
  const redirectValue = Array.isArray(redirectParam)
    ? redirectParam[0]
    : redirectParam;

  return getSafeRedirectPath(redirectValue, "");
}

export function getPostAuthRedirectPath(
  user: { role: UserRole },
  redirectValue?: unknown
): string {
  const safeRedirect = getSafeRedirectPath(redirectValue, "");
  return safeRedirect || getRoleDashboardPath(user.role);
}
