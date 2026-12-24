import { ApiClientError } from "@/lib/api-client";
import type { UserRole } from "@/lib/auth-roles";

export const AI_ASSISTANT_MAX_MESSAGE_LENGTH = 1_000;
export const AI_ASSISTANT_HISTORY_LIMIT = 10;
export const AI_ASSISTANT_MAX_HISTORY_ITEM_LENGTH = 2_000;
export const AI_ASSISTANT_MAX_HISTORY_TOTAL_LENGTH = 6_000;

const AI_CONFIGURATION_ERROR_CODES = new Set([
  "AI_MISSING_API_KEY",
  "AI_CONFIGURATION_ERROR",
]);

export type AiChatRole = "user" | "assistant";

export type AiChatMessage = {
  id: string;
  role: AiChatRole;
  content: string;
};

export type AiAssistantHistoryItem = {
  role: AiChatRole;
  content: string;
};

export type AiAccessState = "loading" | "sign-in" | "buyer-only" | "chat";

export type AiAssistantErrorInfo = {
  title: string;
  message: string;
  retryable: boolean;
  requiresSignIn: boolean;
};

export type AiChatState = {
  messages: AiChatMessage[];
  isLoading: boolean;
  error: AiAssistantErrorInfo | null;
};

export type AiChatAction =
  | { type: "send_started"; message: AiChatMessage }
  | { type: "retry_started" }
  | { type: "reply_received"; message: AiChatMessage }
  | { type: "request_failed"; error: AiAssistantErrorInfo };

export const initialAiChatState: AiChatState = {
  messages: [],
  isLoading: false,
  error: null,
};

export function getAiAssistantAccessState({
  isPending,
  user,
}: {
  isPending: boolean;
  user: { role: UserRole } | null;
}): AiAccessState {
  if (isPending) {
    return "loading";
  }

  if (!user) {
    return "sign-in";
  }

  if (user.role !== "user") {
    return "buyer-only";
  }

  return "chat";
}

export function getAssistantMessageError(value: string): string | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Type a question about KrishiHaat harvests first.";
  }

  if (trimmed.length > AI_ASSISTANT_MAX_MESSAGE_LENGTH) {
    return `Keep your message to ${AI_ASSISTANT_MAX_MESSAGE_LENGTH.toLocaleString("en-US")} characters or fewer.`;
  }

  return null;
}

export function buildAssistantHistory(
  messages: readonly AiChatMessage[]
): AiAssistantHistoryItem[] {
  const recentMessages = messages.slice(-AI_ASSISTANT_HISTORY_LIMIT);
  const selected: AiAssistantHistoryItem[] = [];
  let totalLength = 0;

  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const message = recentMessages[index];
    const trimmedContent = message.content.trim();

    if (!trimmedContent) {
      continue;
    }

    const content =
      trimmedContent.length > AI_ASSISTANT_MAX_HISTORY_ITEM_LENGTH
        ? trimmedContent.slice(0, AI_ASSISTANT_MAX_HISTORY_ITEM_LENGTH)
        : trimmedContent;

    if (totalLength + content.length > AI_ASSISTANT_MAX_HISTORY_TOTAL_LENGTH) {
      const remaining = AI_ASSISTANT_MAX_HISTORY_TOTAL_LENGTH - totalLength;

      if (remaining > 0) {
        selected.unshift({
          role: message.role,
          content: content.slice(-remaining),
        });
      }

      break;
    }

    selected.unshift({ role: message.role, content });
    totalLength += content.length;
  }

  return selected;
}

export function aiChatReducer(
  state: AiChatState,
  action: AiChatAction
): AiChatState {
  switch (action.type) {
    case "send_started":
      return {
        messages: [...state.messages, action.message],
        isLoading: true,
        error: null,
      };

    case "retry_started":
      return {
        messages: state.messages,
        isLoading: true,
        error: null,
      };

    case "reply_received":
      return {
        messages: [...state.messages, action.message],
        isLoading: false,
        error: null,
      };

    case "request_failed":
      return {
        messages: state.messages,
        isLoading: false,
        error: action.error,
      };

    default:
      return state;
  }
}

export function mapAiAssistantError(error: unknown): AiAssistantErrorInfo {
  if (error instanceof ApiClientError) {
    if (error.status === 0) {
      return {
        title: "Connection problem",
        message:
          "We couldn't reach the Harvest Assistant. Check your connection and try again.",
        retryable: true,
        requiresSignIn: false,
      };
    }

    if (error.status === 401) {
      return {
        title: "Please sign in again",
        message:
          "Your session has expired. Sign in again to continue chatting with the Harvest Assistant.",
        retryable: false,
        requiresSignIn: true,
      };
    }

    if (error.status === 403) {
      return {
        title: "Buyer accounts only",
        message:
          "The Harvest Assistant is available to buyer accounts only.",
        retryable: false,
        requiresSignIn: false,
      };
    }

    if (error.status === 429) {
      return {
        title: "Please wait a moment",
        message:
          "The Harvest Assistant is receiving too many requests right now. Please wait a moment and try again — this can happen when the Gemini free-tier limit is reached.",
        retryable: true,
        requiresSignIn: false,
      };
    }

    if (error.status === 400) {
      return {
        title: "Check your message",
        message:
          error.message ||
          "Your message couldn't be processed. Please shorten it and try again.",
        retryable: false,
        requiresSignIn: false,
      };
    }

    if (error.status >= 500) {
      if (error.code && AI_CONFIGURATION_ERROR_CODES.has(error.code)) {
        return {
          title: "Assistant not configured",
          message:
            error.message ||
            "The Harvest Assistant is not configured right now. Please try again later.",
          retryable: false,
          requiresSignIn: false,
        };
      }

      return {
        title: "Assistant temporarily unavailable",
        message:
          "The Harvest Assistant is temporarily unavailable right now. Please try again in a moment.",
        retryable: true,
        requiresSignIn: false,
      };
    }

    return {
      title: "Couldn't get a reply",
      message:
        error.message ||
        "The Harvest Assistant couldn't answer that request. Please try again.",
      retryable: true,
      requiresSignIn: false,
    };
  }

  return {
    title: "Couldn't get a reply",
    message:
      "The Harvest Assistant couldn't answer that request. Please try again.",
    retryable: true,
    requiresSignIn: false,
  };
}
