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
  "I need 10 kg of good mango in Dhaka this month",
  "Which open harvest batches are available now?",
  "How should I store rice after delivery?",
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

function TypingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
      >
        <LeafIcon className="size-4" />
      </span>
      <div className="rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span>Harvest Assistant is thinking</span>
          <span aria-hidden="true" className="flex items-center gap-1">
            <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-primary" />
          </span>
        </div>
      </div>
    </div>
  );
}

function ChatMessageBubble({ message }: { message: AiChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex items-start gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {!isUser ? (
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
        >
          <LeafIcon className="size-4" />
        </span>
      ) : null}

      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[78%]",
          isUser
            ? "rounded-tr-md bg-primary text-primary-foreground"
            : "rounded-tl-md border border-border bg-card text-card-foreground"
        )}
      >
        <p className="sr-only">{isUser ? "You said" : "Harvest Assistant said"}</p>
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    </div>
  );
}

function WelcomeMessage() {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
      >
        <LeafIcon className="size-4" />
      </span>
      <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 text-sm leading-6 text-card-foreground shadow-sm sm:max-w-[78%]">
        <p>
          Assalamu Alaikum! I&apos;m the Harvest Assistant. Ask me about open
          KrishiHaat harvest batches, pre-ordering, storage, or seasonal farm
          produce.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          I can recommend live batches from KrishiHaat, but I can&apos;t place
          orders or take payments.
        </p>
      </div>
    </div>
  );
}

function SignInPrompt() {
  return (
    <main className="surface-hero min-h-[70vh] border-b border-border">
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
          <span
            aria-hidden="true"
            className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"
          >
            <SparkleIcon className="size-7" />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            AI Harvest Assistant
          </p>
          <h1 className="mt-2 font-heading text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl">
            Sign in to chat with the Harvest Assistant
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            The Harvest Assistant is available to signed-in buyer accounts.
            Sign in to ask about live harvest batches, pre-ordering, storage, and
            seasonal buying.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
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
    </main>
  );
}

function BuyerOnlyMessage({ role }: { role: "operator" | "admin" }) {
  return (
    <main className="surface-hero min-h-[70vh] border-b border-border">
      <div className="mx-auto w-full max-w-(--container-page) px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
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
    <main>
      <section className="surface-hero relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-secondary/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 -right-16 size-64 rounded-full bg-brand-gold/15 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-(--container-page) px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8 lg:pt-14">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              <SparkleIcon className="size-3.5" />
              AI Harvest Assistant
            </p>
            <h1 className="mt-4 font-heading text-4xl leading-tight font-semibold tracking-tight text-primary sm:text-5xl">
              Ask before you pre-order
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Find open KrishiHaat harvest batches that fit your quantity,
              district, and budget. Recommendations use live batch data from
              KrishiHaat and never place an order for you.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-(--container-page) px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="flex min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
                >
                  <LeafIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-lg font-semibold text-foreground">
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
                  className="size-1.5 rounded-full bg-success"
                />
                Online
              </span>
            </div>

            <div
              aria-label="Conversation with Harvest Assistant"
              className="flex-1 space-y-4 overflow-y-auto bg-muted/25 p-4 sm:p-5"
              style={{ maxHeight: "30rem" }}
            >
              {state.messages.length === 0 ? <WelcomeMessage /> : null}

              {state.messages.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))}

              {state.isLoading ? <TypingIndicator /> : null}

              {state.error ? (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
                >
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
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-border bg-card p-3 sm:p-4"
            >
              <label htmlFor="ai-assistant-message" className="sr-only">
                Message the Harvest Assistant
              </label>
              <div className="rounded-xl border border-input bg-background/80 p-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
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
                  className="min-h-12 w-full resize-none bg-transparent px-1.5 py-1 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
                />
                <div className="mt-1 flex items-center justify-between gap-3 px-1.5">
                  <span
                    className={cn(
                      "text-[0.68rem] text-muted-foreground",
                      inputError && "text-destructive"
                    )}
                  >
                    {inputError ?? "Press Enter to send · Shift + Enter for a new line"}
                  </span>
                  <span className="shrink-0 text-[0.68rem] text-muted-foreground">
                    {input.length}/{AI_ASSISTANT_MAX_MESSAGE_LENGTH}
                  </span>
                </div>
              </div>
              {inputError ? (
                <p
                  id="ai-assistant-message-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-destructive"
                >
                  {inputError}
                </p>
              ) : null}
              <div className="mt-3 flex items-center justify-end">
                <Button
                  type="submit"
                  size="lg"
                  disabled={state.isLoading || input.trim().length === 0}
                  className={cn(focusRing, "h-10 px-4")}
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
            </form>
          </div>

          <aside className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Try asking
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={state.isLoading}
                    onClick={() => handleSuggestion(prompt)}
                    className={cn(
                      "rounded-xl border border-border bg-background/70 px-3 py-2.5 text-left text-xs leading-5 text-foreground transition-colors hover:border-primary/30 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60",
                      focusRing
                    )}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-secondary/60 p-4 text-xs leading-5 text-secondary-foreground">
              <p className="font-semibold">Good to know</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4">
                <li>Recommendations use live open batches with stock available.</li>
                <li>The assistant never places orders or payments for you.</li>
                <li>Chat history stays in this browser tab and is not saved.</li>
              </ul>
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
