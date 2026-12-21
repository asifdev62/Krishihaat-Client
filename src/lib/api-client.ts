import { env } from "@/lib/env";

export type ApiQueryValue = string | number | boolean | null | undefined;

export type ApiQueryParams = Record<string, ApiQueryValue>;

export type ApiRequestOptions = Omit<RequestInit, "body" | "headers"> & {
  body?: unknown;
  headers?: HeadersInit;
  query?: ApiQueryParams;
  /** Attach the current Better Auth JWT as a Bearer token. */
  auth?: boolean;
};

type ApiErrorOptions = {
  status: number;
  code?: string;
  payload?: unknown;
};

export class ApiClientError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly payload?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code;
    this.payload = options.payload;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    typeof body === "string" ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer
  );
}

function buildRequestUrl(path: string, query?: ApiQueryParams): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${env.apiUrl}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

async function readResponsePayload(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.toLowerCase().includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    const text = await response.text();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

function getDefaultErrorMessage(status: number): string {
  if (status === 401) {
    return "Authentication is required.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return "The requested resource was not found.";
  }

  if (status >= 500) {
    return "The server encountered an error. Please try again.";
  }

  return "The request could not be completed.";
}

async function getAuthToken(): Promise<string | null> {
  const { authClient } = await import("@/lib/auth-client");

  try {
    const result = await authClient.token();

    if (result.error || !result.data?.token) {
      return null;
    }

    return result.data.token;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    auth = false,
    body,
    headers,
    query,
    method = "GET",
    ...requestInit
  } = options;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }

  if (auth && !requestHeaders.has("Authorization")) {
    const token = await getAuthToken();

    if (!token) {
      throw new ApiClientError("Authentication is required. Please sign in.", {
        status: 401,
        code: "AUTH_REQUIRED",
      });
    }

    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (isRawBody(body)) {
      requestBody = body;
    } else {
      if (!requestHeaders.has("Content-Type")) {
        requestHeaders.set("Content-Type", "application/json");
      }

      requestBody = JSON.stringify(body);
    }
  }

  let response: Response;

  try {
    response = await fetch(buildRequestUrl(path, query), {
      ...requestInit,
      method,
      headers: requestHeaders,
      body: requestBody,
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the server. Please check your connection and try again.",
      {
        status: 0,
        code: "NETWORK_ERROR",
      }
    );
  }

  const payload = await readResponsePayload(response);

  if (!response.ok) {
    const message =
      isRecord(payload) &&
      typeof payload.message === "string" &&
      payload.message.trim().length > 0
        ? payload.message
        : getDefaultErrorMessage(response.status);
    const code =
      isRecord(payload) && typeof payload.code === "string"
        ? payload.code
        : undefined;

    throw new ApiClientError(message, {
      status: response.status,
      code,
      payload,
    });
  }

  return payload as T;
}

type MethodOptions = Omit<ApiRequestOptions, "method" | "body">;

export const apiClient = {
  request: apiRequest,
  get<T>(path: string, options?: MethodOptions): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "GET" });
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: MethodOptions
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "POST", body });
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: MethodOptions
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "PATCH", body });
  },
  put<T>(path: string, body?: unknown, options?: MethodOptions): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "PUT", body });
  },
  delete<T>(path: string, options?: MethodOptions): Promise<T> {
    return apiRequest<T>(path, { ...options, method: "DELETE" });
  },
};
