"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { authClient, useSession } from "@/lib/auth-client";
import { normalizeUserRole, type UserRole } from "@/lib/auth-roles";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isVerified: boolean;
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  emailVerified: boolean;
};

type SignOutResult = Awaited<ReturnType<typeof authClient.signOut>>;

type AuthContextValue = {
  user: AuthUser | null;
  isPending: boolean;
  isAuthenticated: boolean;
  refetch: () => Promise<void>;
  signOut: () => Promise<SignOutResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toStringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function normalizeSessionUser(rawUser: unknown): AuthUser | null {
  if (!isRecord(rawUser) || typeof rawUser.id !== "string") {
    return null;
  }

  return {
    id: rawUser.id,
    name: typeof rawUser.name === "string" ? rawUser.name : "",
    email: typeof rawUser.email === "string" ? rawUser.email : "",
    image: typeof rawUser.image === "string" ? rawUser.image : null,
    role: normalizeUserRole(rawUser.role),
    isVerified: rawUser.isVerified === true,
    phone: toStringOrNull(rawUser.phone),
    district: toStringOrNull(rawUser.district),
    address: toStringOrNull(rawUser.address),
    farmName: toStringOrNull(rawUser.farmName),
    emailVerified: rawUser.emailVerified === true,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    data: session,
    isPending,
    refetch: refetchSession,
  } = useSession();

  const user = useMemo(
    () => normalizeSessionUser(session?.user),
    [session?.user]
  );

  const refetch = useCallback(async () => {
    await refetchSession();
  }, [refetchSession]);

  const signOut = useCallback(async () => {
    const result = await authClient.signOut();

    if (!result.error) {
      await refetchSession();
    }

    return result;
  }, [refetchSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isPending,
      isAuthenticated: Boolean(user),
      refetch,
      signOut,
    }),
    [isPending, refetch, signOut, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
