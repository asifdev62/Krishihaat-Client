"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiClientError } from "@/lib/api-client";

export type DashboardResourceError = {
  title: string;
  message: string;
  status: number | null;
  requiresSignIn: boolean;
};

export type DashboardResourceState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: DashboardResourceError };

function mapDashboardResourceError(
  error: unknown,
  resourceLabel: string
): DashboardResourceError {
  const title = `Couldn't load your ${resourceLabel}`;

  if (error instanceof ApiClientError) {
    if (error.status === 401) {
      return {
        title: "Session expired",
        message: `Your session has expired. Please sign in again to view your ${resourceLabel}.`,
        status: 401,
        requiresSignIn: true,
      };
    }

    if (error.status === 403) {
      return {
        title: "Access denied",
        message: `You do not have permission to view this ${resourceLabel}.`,
        status: 403,
        requiresSignIn: false,
      };
    }

    if (error.status === 0) {
      return {
        title,
        message: error.message,
        status: 0,
        requiresSignIn: false,
      };
    }

    if (error.status >= 500) {
      return {
        title,
        message: `We couldn't load your ${resourceLabel} right now. Please try again in a moment.`,
        status: error.status,
        requiresSignIn: false,
      };
    }

    return {
      title,
      message:
        error.message ||
        `We couldn't load your ${resourceLabel} right now. Please try again.`,
      status: error.status,
      requiresSignIn: false,
    };
  }

  return {
    title,
    message: `We couldn't load your ${resourceLabel} right now. Please try again.`,
    status: null,
    requiresSignIn: false,
  };
}

export function useDashboardResource<T>(
  load: () => Promise<T>,
  resourceLabel: string
) {
  const [state, setState] = useState<DashboardResourceState<T>>({
    status: "loading",
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    load()
      .then((data) => {
        if (!cancelled) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            error: mapDashboardResourceError(error, resourceLabel),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [load, reloadKey, resourceLabel]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setReloadKey((key) => key + 1);
  }, []);

  return { state, retry };
}
