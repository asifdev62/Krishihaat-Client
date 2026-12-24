"use client";

import Link from "next/link";
import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { cn } from "cn";
import { AuthGuardLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AI_ASSISTANT_MAX_MESSAGE_LENGTH,
  aiChatReducer,
  buildAssistantHistory,
  getAiAssistantAccessState,
  getAssistantMessageError,
  initialAiChatState,
  mapAiAssistantError,
  type AiChatMessage,
} from "@/lib/ai-assistant";
import {
  askHarvestAssistant,
  type AiAssistantRequestBody,
} from "@/lib/ai-assistant-api";
import {
  buildSignInPath,
  buildSignUpPath,
  getRoleDashboardPath,
} from "@/lib/auth-roles";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const suggestedPrompts = [
  {
    prompt: "I need 10 kg of good mango in Dhaka this month",
    label: "Find mangoes in Dhaka",
    meta: "Crop · quantity · district · timing",
    icon: SearchIcon,
  },
  {
    prompt: "Which open harvest batches are available now?",
    label: "Browse live harvests",
    meta: "See what is open with stock",
    icon: SproutIcon,
  },
  {
    prompt: "How should I store rice after delivery?",
    label: "Get storage guidance",
    meta: "Practical post-delivery tips",
    icon: BookIcon,
  },
] as const;

const assistantHighlights = [
  {
    title: "Live harvest data",
    description: "Recommendations use open batches with stock available.",
    icon: SproutIcon,
  },
  {
    title: "No surprise orders",
    description: "The assistant guides you, but never places orders or payments.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Private to this tab",
    description: "Chat history stays in this browser tab and is not saved.",
    icon: ChatIcon,
  },
] as const;

let messageSequence = 0;

function createMessageId(role: AiChatMessage["role"]): string {
  messageSequence += 1;
  return `${role}-${Date.now()}-${messageSequence}`;
}

function LeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
        fill="currentColor"
      />
      <path
        d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
        stroke="var(--secondary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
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
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6-5.6-1.9L10.1 9 12 3.5Z" />
      <path d="M19 16.5v3" />
      <path d="M17.5 18h3" />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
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
      <path d="m21 3-9.5 18-2.2-6.8L2.5 12 21 3Z" />
      <path d="M9.3 14.2 21 3" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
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
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function SproutIcon({ className }: { className?: string }) {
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
      <path d="M12 21v-9" />
      <path d="M12 14c-3.8 0-6.5-2.4-6.5-6.5C9.3 7.5 12 9.9 12 14Z" />
      <path d="M12 11.5c0-3.6 2.5-6 6.5-6 0 3.6-2.5 6-6.5 6Z" />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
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
      <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15.5H7a2.5 2.5 0 0 0-2.5 2.5V5.5Z" />
      <path d="M4.5 19.5A2.5 2.5 0 0 1 7 17h12.5" />
      <path d="M8.5 7.5h6" />
      <path d="M8.5 11h4" />
    </svg>
  );
}

function ShieldCheckIcon({ className }: { className?: string }) {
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
      <path d="M12 3 5 6v5c0 4.4 2.9 7.7 7 10 4.1-2.3 7-5.6 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function ChatIcon({ className }: { className?: string }) {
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
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.2-.7L4 20l1.5-4.2A7.5 7.5 0 1 1 20 11.5Z" />
      <path d="M8.5 10.5h.01" />
      <path d="M12 10.5h.01" />
      <path d="M15.5 10.5h.01" />
    </svg>
  );
}

function ArrowUpRightIcon({ className }: { className?: string }) {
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
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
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
      <path d="M12 3.5 21 20H3L12 3.5Z" />
      <path d="M12 9v5" />
      <path d="M12 17.5h.01" />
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
      className={className}
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

function AssistantAvatar({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#2f7650] text-primary-foreground shadow-md shadow-primary/20 ring-1 ring-primary/20",
        compact ? "size-9" : "size-10"
      )}
    >
      <LeafIcon className={compact ? "size-4" : "size-5"} />
      <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full border border-card bg-brand-gold text-brand-gold-foreground shadow-xs">
        <SparkleIcon className="size-2.5" />
      </span>
    </span>
  );
}

function TypingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3"
    >
      <AssistantAvatar compact />
      <div className="rounded-2xl rounded-tl-md border border-border/80 bg-card px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <SparkleIcon className="size-3.5 text-brand-gold" />
          <span>Searching live harvests</span>
          <span aria-hidden="true" className="flex items-center gap-1 pl-1">
            <span className="size-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:-0.2s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:-0.1s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary/70" />
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
          Checking open batches, prices, and harvest dates...
        </p>
      </div>
    </div>
  );
}

function ChatMessageBubble({ message }: { message: AiChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 sm:gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {isUser ? (
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground shadow-xs"
        >
          <UserIcon className="size-4" />
        </span>
      ) : (
        <AssistantAvatar compact />
      )}

      <div
        className={cn(
          "max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[78%]",
          isUser
            ? "rounded-tr-md bg-gradient-to-br from-primary to-[#2b6b48] text-primary-foreground shadow-primary/20"
            : "rounded-tl-md border border-border/80 bg-card text-card-foreground"
        )}
      >
        <p className="sr-only">{isUser ? "You said" : "Harvest Assistant said"}</p>
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    </div>
  );
}

function WelcomeMessage({
  onSuggestion,
  disabled,
}: {
  onSuggestion: (prompt: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 sm:gap-3">
        <AssistantAvatar />
        <div className="max-w-2xl rounded-2xl rounded-tl-md border border-border/80 bg-card p-4 shadow-sm sm:p-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-secondary/80 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.14em] text-primary uppercase">
            <SparkleIcon className="size-3 text-brand-gold" />
            Your harvest concierge
          </p>
          <p className="mt-3 text-sm leading-6 text-card-foreground">
            Assalamu Alaikum! I&apos;m the Harvest Assistant. Tell me the crop,
            quantity, district, and timing you have in mind, and I&apos;ll match
            it with live KrishiHaat harvests.
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            I can recommend open batches and share practical storage tips, but
            I can&apos;t place orders or take payments for you.
          </p>
        </div>
      </div>

      <div className="pl-0 sm:pl-12">
        <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Quick start
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestedPrompts.map((item) => (
            <button
              key={item.prompt}
              type="button"
              disabled={disabled}
              onClick={() => onSuggestion(item.prompt)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/85 px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-secondary/50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60",
                focusRing
              )}
            >
              <item.icon className="size-3.5 text-primary" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SignInPrompt() {
  return (
    <main className="surface-hero relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 size-72 rounded-full bg-secondary/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -right-20 size-72 rounded-full bg-brand-gold/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-[0_24px_70px_-34px_rgba(31,81,55,0.4)]">
          <div className="h-1 bg-gradient-to-r from-primary via-brand-gold to-secondary" />
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span
              aria-hidden="true"
              className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[#2f7650] text-primary-foreground shadow-lg shadow-primary/20"
            >
              <SparkleIcon className="size-8" />
            </span>
            <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              AI Harvest Assistant
            </p>
            <h1 className="mt-2 font-heading text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
              Ask before you pre-order
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Sign in with a buyer account to compare open harvest batches,
              check quantities and districts, and get practical storage advice
              from the KrishiHaat Harvest Assistant.
            </p>

            <div className="mx-auto mt-6 grid max-w-xl gap-2 sm:grid-cols-3">
              {assistantHighlights.map((highlight) => (
                <div
                  key={highlight.title}
                  className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5 text-left text-xs font-medium text-muted-foreground"
                >
                  <highlight.icon className="size-4 shrink-0 text-primary" />
                  {highlight.title}
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={buildSignInPath("/ai-assistant")}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  focusRing,
                  "h-11 px-5 text-base"
                )}
              >
                Sign in to continue
              </Link>
              <Link
                href={buildSignUpPath("/ai-assistant")}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  focusRing,
                  "h-11 px-5 text-base"
                )}
              >
                Register as a buyer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function BuyerOnlyMessage({ role }: { role: "operator" | "admin" }) {
  return (
    <main className="surface-hero relative overflow-hidden border-b border-border">
      <div className="relative mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card p-6 text-center shadow-lg shadow-primary/10 sm:p-10">
          <span
            aria-hidden="true"
            className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground"
          >
            <SparkleIcon className="size-7" />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Buyer-only feature
          </p>
          <h1 className="mt-2 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl">
            The Harvest Assistant is for buyer accounts
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            You&apos;re signed in as {role === "admin" ? "an admin" : "an operator"}.
            The AI assistant helps buyers discover open harvest batches, so it is
            only available to buyer accounts.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={getRoleDashboardPath(role)}
              className={cn(
                buttonVariants({ size: "lg" }),
                focusRing,
                "h-11 px-5 text-base"
              )}
            >
              Go to my dashboard
            </Link>
            <Link
              href="/batches"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                focusRing,
                "h-11 px-5 text-base"
              )}
            >
              Browse harvests
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function BuyerChat() {
  const [state, dispatch] = useReducer(aiChatReducer, initialAiChatState);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastRequestRef = useRef<AiAssistantRequestBody | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [state.messages, state.isLoading, state.error]);

  async function submitMessage(
    rawMessage: string,
    options: { retry?: boolean } = {}
  ) {
    if (state.isLoading) {
      return;
    }

    const trimmedMessage = rawMessage.trim();
    const validationError = getAssistantMessageError(trimmedMessage);

    if (validationError) {
      setInputError(validationError);
      return;
    }

    const requestBody: AiAssistantRequestBody =
      options.retry && lastRequestRef.current
        ? lastRequestRef.current
        : {
            message: trimmedMessage,
            history: buildAssistantHistory(state.messages),
          };

    lastRequestRef.current = requestBody;
    setInputError(null);

    if (options.retry) {
      dispatch({ type: "retry_started" });
    } else {
      dispatch({
        type: "send_started",
        message: {
          id: createMessageId("user"),
          role: "user",
          content: trimmedMessage,
        },
      });
      setInput("");
    }

    try {
      const result = await askHarvestAssistant(requestBody);

      dispatch({
        type: "reply_received",
        message: {
          id: createMessageId("assistant"),
          role: "assistant",
          content: result.reply,
        },
      });
      lastRequestRef.current = null;
    } catch (error) {
      dispatch({
        type: "request_failed",
        error: mapAiAssistantError(error),
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(input);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (!state.isLoading && input.trim().length > 0) {
        void submitMessage(input);
      }
    }
  }

  function handleSuggestion(prompt: string) {
    if (state.isLoading) {
      return;
    }

    setInputError(null);
    setInput(prompt);
  }

  const retryLastMessage = () => {
    if (lastRequestRef.current) {
      void submitMessage(lastRequestRef.current.message, { retry: true });
    }
  };

  return (
    <main className="relative overflow-hidden">
      <section className="surface-hero relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 size-80 rounded-full bg-secondary/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 -right-20 size-72 rounded-full bg-brand-gold/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle_at_1px_1px,var(--primary)_1px,transparent_0)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 pb-10 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-center lg:gap-12 lg:px-8 lg:pt-14 lg:pb-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/85 px-3.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.16em] text-primary uppercase shadow-xs backdrop-blur-sm sm:text-xs">
              <SparkleIcon className="size-4 text-brand-gold" />
              AI Harvest Assistant
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand-gold"
              />
            </p>

            <h1 className="mt-5 max-w-2xl font-heading text-4xl leading-[1.06] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
              Ask before you{" "}
              <span className="relative inline-block text-primary">
                pre-order
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-gradient-to-r from-brand-gold via-brand-gold/60 to-transparent"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Your friendly guide to live KrishiHaat harvest batches. Ask about
              a crop, quantity, district, budget, or harvest date and get
              grounded recommendations before you order.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "Live batch data",
                "Gemini-powered",
                "Buyer-focused",
              ].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/75 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm"
                >
                  <CheckIcon className="size-3 text-primary" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-[1.75rem] bg-secondary/80"
            />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-border/80 bg-card/90 p-5 shadow-xl shadow-primary/10 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <AssistantAvatar />
                <div>
                  <p className="font-heading text-base font-semibold text-foreground">
                    Harvest intelligence
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Grounded in open KrishiHaat batches
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-primary/10 bg-secondary/55 p-3">
                  <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-primary uppercase">
                    Powered by
                  </p>
                  <p className="mt-1 font-heading text-lg font-semibold text-foreground">
                    Gemini
                  </p>
                </div>
                <div className="rounded-2xl border border-brand-gold/20 bg-accent/60 p-3">
                  <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-primary uppercase">
                    Built for
                  </p>
                  <p className="mt-1 font-heading text-lg font-semibold text-foreground">
                    Buyers
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-2xl border border-border/70 bg-background/65 px-3 py-2.5 text-xs text-muted-foreground">
                <SproutIcon className="size-4 shrink-0 text-primary" />
                Recommendations stay tied to real stock, price, and harvest
                dates.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="relative flex min-h-[36rem] flex-col overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-[0_28px_80px_-36px_rgba(31,81,55,0.45)]">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-primary via-brand-gold to-secondary"
            />

            <div className="flex items-center justify-between gap-3 border-b border-border/80 bg-card/95 px-4 py-4 pt-5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <AssistantAvatar />
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-lg font-semibold text-foreground sm:text-xl">
                    Harvest Assistant
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">
                    Live batch guidance · buyer chat
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[0.68rem] font-semibold text-success">
                <span
                  aria-hidden="true"
                  className="size-1.5 animate-pulse rounded-full bg-success"
                />
                Online
              </span>
            </div>

            <div
              aria-label="Conversation with Harvest Assistant"
              className="relative flex-1 space-y-5 overflow-y-auto bg-gradient-to-b from-muted/45 via-background to-muted/25 p-4 sm:p-6"
              style={{ maxHeight: "36rem" }}
            >
              {state.messages.length === 0 ? (
                <WelcomeMessage
                  onSuggestion={handleSuggestion}
                  disabled={state.isLoading}
                />
              ) : null}

              {state.messages.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))}

              {state.isLoading ? <TypingIndicator /> : null}

              {state.error ? (
                <div
                  role="alert"
                  className="flex gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive shadow-xs"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-destructive/10"
                  >
                    <AlertIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{state.error.title}</p>
                    <p className="mt-1 leading-6">{state.error.message}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {state.error.retryable ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={retryLastMessage}
                          disabled={state.isLoading}
                          className={cn(focusRing, "bg-background")}
                        >
                          Try again
                        </Button>
                      ) : null}
                      {state.error.requiresSignIn ? (
                        <Link
                          href={buildSignInPath("/ai-assistant")}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                            focusRing,
                            "bg-background"
                          )}
                        >
                          Sign in again
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-border/80 bg-card p-3.5 sm:p-5"
            >
              <label htmlFor="ai-assistant-message" className="sr-only">
                Message the Harvest Assistant
              </label>
              <div className="rounded-2xl border border-input bg-background/80 p-2.5 shadow-inner transition-all focus-within:border-primary/45 focus-within:ring-4 focus-within:ring-primary/10">
                <textarea
                  id="ai-assistant-message"
                  name="message"
                  rows={2}
                  maxLength={AI_ASSISTANT_MAX_MESSAGE_LENGTH}
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value);
                    if (inputError) {
                      setInputError(null);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={state.isLoading}
                  aria-invalid={Boolean(inputError) || undefined}
                  aria-describedby={
                    inputError ? "ai-assistant-message-error" : undefined
                  }
                  placeholder="Ask about a crop, quantity, district, or harvest date..."
                  className="min-h-14 w-full resize-none bg-transparent px-1.5 py-1 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-1 pt-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[0.68rem] text-muted-foreground">
                    <span className="hidden items-center gap-1 sm:inline-flex">
                      <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[0.62rem] font-semibold text-foreground shadow-xs">
                        Enter
                      </kbd>
                      to send
                    </span>
                    <span className="hidden text-border sm:inline">•</span>
                    <span className="hidden items-center gap-1 sm:inline-flex">
                      <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[0.62rem] font-semibold text-foreground shadow-xs">
                        Shift + Enter
                      </kbd>
                      new line
                    </span>
                    <span className="tabular-nums">
                      {input.length}/{AI_ASSISTANT_MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={state.isLoading || input.trim().length === 0}
                    className={cn(
                      focusRing,
                      "h-10 rounded-xl px-4 shadow-md shadow-primary/20"
                    )}
                  >
                    {state.isLoading ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                        />
                        Thinking...
                      </>
                    ) : (
                      <>
                        <SendIcon className="size-4" />
                        Send message
                      </>
                    )}
                  </Button>
                </div>
              </div>
              {inputError ? (
                <p
                  id="ai-assistant-message-error"
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 px-1 text-xs font-medium text-destructive"
                >
                  <AlertIcon className="size-3.5 shrink-0" />
                  {inputError}
                </p>
              ) : null}
            </form>
          </div>

          <aside className="flex flex-col gap-4">
            <div className="rounded-[1.5rem] border border-border/80 bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary"
                >
                  <SparkleIcon className="size-4.5" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-semibold text-foreground">
                    Try asking
                  </h2>
                  <p className="text-[0.68rem] text-muted-foreground">
                    Tap a prompt to fill the composer
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {suggestedPrompts.map((item) => {
                  const PromptIcon = item.icon;

                  return (
                    <button
                      key={item.prompt}
                      type="button"
                      disabled={state.isLoading}
                      onClick={() => handleSuggestion(item.prompt)}
                      className={cn(
                        "group flex w-full items-start gap-3 rounded-2xl border border-border/80 bg-background/65 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:bg-secondary/40 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60",
                        focusRing
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-card text-primary shadow-xs transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                      >
                        <PromptIcon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-foreground">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[0.68rem] leading-4 text-muted-foreground">
                          {item.meta}
                        </span>
                      </span>
                      <ArrowUpRightIcon className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[1.5rem] border border-primary/20 bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/15">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-brand-gold/25 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-12 size-40 rounded-full bg-secondary/15 blur-2xl"
              />

              <div className="relative flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/10 text-brand-gold"
                >
                  <ShieldCheckIcon className="size-4.5" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-semibold">
                    Good to know
                  </h2>
                  <p className="text-[0.68rem] text-primary-foreground/65">
                    Helpful guardrails built in
                  </p>
                </div>
              </div>

              <ul className="relative mt-4 space-y-3.5">
                {assistantHighlights.map((highlight) => {
                  const HighlightIcon = highlight.icon;

                  return (
                    <li
                      key={highlight.title}
                      className="flex items-start gap-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10 text-brand-gold"
                      >
                        <HighlightIcon className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold">
                          {highlight.title}
                        </p>
                        <p className="mt-0.5 text-[0.68rem] leading-5 text-primary-foreground/70">
                          {highlight.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-gold/30 bg-accent/55 p-4">
              <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-primary uppercase">
                Better matches
              </p>
              <p className="mt-1.5 text-xs leading-5 text-accent-foreground/80">
                Mention the crop, quantity, district, and when you need it for
                the most useful batch recommendations.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export function AiAssistantChat() {
  const { user, isPending } = useAuth();
  const accessState = getAiAssistantAccessState({ isPending, user });

  if (accessState === "loading") {
    return <AuthGuardLoading label="Checking your access to the Harvest Assistant..." />;
  }

  if (accessState === "sign-in") {
    return <SignInPrompt />;
  }

  if (accessState === "buyer-only" && user) {
    return <BuyerOnlyMessage role={user.role === "admin" ? "admin" : "operator"} />;
  }

  return <BuyerChat />;
}
