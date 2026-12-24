import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiClientError } from "@/lib/api-client";
import {
  AI_ASSISTANT_MAX_HISTORY_TOTAL_LENGTH,
  AI_ASSISTANT_MAX_MESSAGE_LENGTH,
  aiChatReducer,
  buildAssistantHistory,
  getAiAssistantAccessState,
  getAssistantMessageError,
  initialAiChatState,
  mapAiAssistantError,
  type AiChatMessage,
  type AiChatState,
} from "@/lib/ai-assistant";
import {
  askHarvestAssistant,
  normalizeAiAssistantResponse,
} from "@/lib/ai-assistant-api";

const originalFetch = globalThis.fetch;

type CapturedRequest = {
  url: string;
  method: string;
  authorization: string | null;
  contentType: string | null;
  body: unknown;
};

type ApiHandler = (
  request: CapturedRequest
) => Response | Promise<Response>;

let capturedRequests: CapturedRequest[] = [];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function installApiMock(handler: ApiHandler) {
  capturedRequests = [];

  globalThis.fetch = (async (
    input: string | URL | Request,
    init?: RequestInit
  ) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    if (url === "http://site.test/api/auth/token") {
      return jsonResponse({ token: "test-jwt" });
    }

    const headers = new Headers(init?.headers);
    const body =
      typeof init?.body === "string" && init.body.length > 0
        ? (JSON.parse(init.body) as unknown)
        : init?.body;

    const request: CapturedRequest = {
      url,
      method: init?.method ?? "GET",
      authorization: headers.get("authorization"),
      contentType: headers.get("content-type"),
      body,
    };

    capturedRequests.push(request);
    return handler(request);
  }) as typeof fetch;
}

function createChatMessage(
  role: AiChatMessage["role"],
  content: string,
  id = `${role}-id`
): AiChatMessage {
  return { id, role, content };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("getAiAssistantAccessState handles loading, signed-out, non-buyer and buyer states", () => {
  assert.equal(
    getAiAssistantAccessState({ isPending: true, user: null }),
    "loading"
  );
  assert.equal(
    getAiAssistantAccessState({ isPending: false, user: null }),
    "sign-in"
  );
  assert.equal(
    getAiAssistantAccessState({
      isPending: false,
      user: { role: "operator" },
    }),
    "buyer-only"
  );
  assert.equal(
    getAiAssistantAccessState({
      isPending: false,
      user: { role: "admin" },
    }),
    "buyer-only"
  );
  assert.equal(
    getAiAssistantAccessState({
      isPending: false,
      user: { role: "user" },
    }),
    "chat"
  );
});

test("getAssistantMessageError validates empty, whitespace and overlong messages", () => {
  assert.match(getAssistantMessageError("") ?? "", /Type a question/i);
  assert.match(getAssistantMessageError("   ") ?? "", /Type a question/i);
  assert.match(
    getAssistantMessageError("x".repeat(AI_ASSISTANT_MAX_MESSAGE_LENGTH + 1)) ??
      "",
    /characters or fewer/i
  );
  assert.equal(
    getAssistantMessageError(
      `  ${"x".repeat(AI_ASSISTANT_MAX_MESSAGE_LENGTH)}  `
    ),
    null
  );
  assert.equal(getAssistantMessageError("Which mango batches are open?"), null);
});

test("buildAssistantHistory keeps recent messages, caps item length and respects total budget", () => {
  const manyMessages = Array.from({ length: 12 }, (_, index) =>
    createChatMessage(index % 2 === 0 ? "user" : "assistant", `message-${index}`, `id-${index}`)
  );

  const recentHistory = buildAssistantHistory(manyMessages);
  assert.equal(recentHistory.length, 10);
  assert.deepEqual(
    recentHistory.map((item) => item.content),
    Array.from({ length: 10 }, (_, index) => `message-${index + 2}`)
  );

  const longMessage = createChatMessage("assistant", "a".repeat(2_500));
  const truncated = buildAssistantHistory([longMessage]);
  assert.equal(truncated.length, 1);
  assert.equal(truncated[0]?.content.length, 2_000);

  const budgetMessages = [
    createChatMessage("user", "1".repeat(2_000), "m1"),
    createChatMessage("user", "2".repeat(2_000), "m2"),
    createChatMessage("user", "3".repeat(2_000), "m3"),
    createChatMessage("user", "4".repeat(2_000), "m4"),
  ];
  const budgetHistory = buildAssistantHistory(budgetMessages);
  assert.equal(budgetHistory.length, 3);
  assert.equal(
    budgetHistory.reduce((total, item) => total + item.content.length, 0),
    AI_ASSISTANT_MAX_HISTORY_TOTAL_LENGTH
  );
  assert.equal(budgetHistory[2]?.content, "4".repeat(2_000));
});

test("aiChatReducer models submission, loading, reply and error transitions", () => {
  const userMessage = createChatMessage("user", "Any mango batches?", "user-1");
  const loadingState = aiChatReducer(initialAiChatState, {
    type: "send_started",
    message: userMessage,
  });

  assert.equal(loadingState.isLoading, true);
  assert.equal(loadingState.error, null);
  assert.deepEqual(loadingState.messages, [userMessage]);

  const replyState = aiChatReducer(loadingState, {
    type: "reply_received",
    message: createChatMessage("assistant", "Try this batch.", "assistant-1"),
  });
  assert.equal(replyState.isLoading, false);
  assert.equal(replyState.messages.length, 2);
  assert.equal(replyState.messages[1]?.role, "assistant");

  const failedState = aiChatReducer(loadingState, {
    type: "request_failed",
    error: {
      title: "Please wait a moment",
      message: "Too many requests.",
      retryable: true,
      requiresSignIn: false,
    },
  });
  assert.equal(failedState.isLoading, false);
  assert.equal(failedState.error?.retryable, true);
  assert.equal(failedState.messages.length, 1);

  const retryState = aiChatReducer(failedState, { type: "retry_started" });
  assert.equal(retryState.isLoading, true);
  assert.equal(retryState.error, null);
  assert.equal(retryState.messages.length, 1);
});

test("mapAiAssistantError maps auth, role, rate-limit, validation, network and server failures", () => {
  const rateLimit = mapAiAssistantError(
    new ApiClientError("Too many requests", {
      status: 429,
      code: "AI_PROVIDER_RATE_LIMITED",
    })
  );
  assert.equal(rateLimit.retryable, true);
  assert.match(rateLimit.message, /free-tier|too many requests/i);

  const unauthorized = mapAiAssistantError(
    new ApiClientError("Authentication required", { status: 401 })
  );
  assert.equal(unauthorized.requiresSignIn, true);
  assert.equal(unauthorized.retryable, false);

  const forbidden = mapAiAssistantError(
    new ApiClientError("Forbidden", { status: 403 })
  );
  assert.equal(forbidden.retryable, false);
  assert.match(forbidden.message, /buyer accounts only/i);

  const network = mapAiAssistantError(
    new ApiClientError("Network failed", { status: 0 })
  );
  assert.equal(network.retryable, true);
  assert.match(network.message, /reach the Harvest Assistant/i);

  const validation = mapAiAssistantError(
    new ApiClientError("Message cannot exceed 1000 characters.", {
      status: 400,
      code: "AI_INVALID_INPUT",
    })
  );
  assert.equal(validation.message, "Message cannot exceed 1000 characters.");
  assert.equal(validation.retryable, false);

  const server = mapAiAssistantError(
    new ApiClientError("Internal server error.", { status: 503 })
  );
  assert.equal(server.retryable, true);
  assert.match(server.message, /temporarily unavailable/i);

  const missingKey = mapAiAssistantError(
    new ApiClientError(
      "The AI assistant is not configured right now. Please try again later.",
      { status: 503, code: "AI_MISSING_API_KEY" }
    )
  );
  assert.equal(missingKey.title, "Assistant not configured");
  assert.equal(missingKey.retryable, false);
  assert.match(missingKey.message, /not configured right now/i);

  const configurationError = mapAiAssistantError(
    new ApiClientError(
      "The AI assistant is not configured correctly right now. Please try again later.",
      { status: 503, code: "AI_CONFIGURATION_ERROR" }
    )
  );
  assert.equal(configurationError.title, "Assistant not configured");
  assert.equal(configurationError.retryable, false);
  assert.match(configurationError.message, /not configured correctly/i);

  const unknown = mapAiAssistantError(new Error("Unexpected"));
  assert.equal(unknown.retryable, true);
  assert.match(unknown.message, /couldn't answer/i);
});

test("askHarvestAssistant submits the message and client history only to the KrishiHaat backend", async () => {
  installApiMock((request) => {
    assert.equal(request.url, "http://api.test/api/ai/assistant");
    assert.equal(request.method, "POST");
    assert.equal(request.authorization, "Bearer test-jwt");
    assert.equal(request.contentType, "application/json");
    assert.deepEqual(request.body, {
      message: "I need 10 kg of mango in Dhaka",
      history: [
        { role: "user", content: "Hello" },
        { role: "assistant", content: "How can I help?" },
      ],
    });

    return jsonResponse({
      success: true,
      message: "Assistant reply generated successfully.",
      data: {
        reply: "  Try the Rajshahi Himsagar Mango batch.  ",
        batchCount: 2,
      },
    });
  });

  const result = await askHarvestAssistant({
    message: "I need 10 kg of mango in Dhaka",
    history: [
      { role: "user", content: "Hello" },
      { role: "assistant", content: "How can I help?" },
    ],
  });

  assert.deepEqual(result, {
    reply: "Try the Rajshahi Himsagar Mango batch.",
    batchCount: 2,
  });
  assert.equal(capturedRequests.length, 1);
  assert.equal(capturedRequests[0]?.url.includes("generativelanguage"), false);
  assert.equal(capturedRequests[0]?.url.includes("gemini"), false);
});

test("askHarvestAssistant surfaces backend rate-limit errors and rejects malformed replies", async () => {
  installApiMock(() =>
    jsonResponse(
      {
        success: false,
        code: "AI_PROVIDER_RATE_LIMITED",
        message: "The AI assistant is receiving too many requests right now.",
      },
      429
    )
  );

  await assert.rejects(
    () =>
      askHarvestAssistant({
        message: "Any mango?",
        history: [],
      }),
    (error: unknown) => {
      assert.ok(error instanceof ApiClientError);
      assert.equal(error.status, 429);
      assert.equal(error.code, "AI_PROVIDER_RATE_LIMITED");
      return true;
    }
  );
  assert.equal(capturedRequests.length, 1);

  assert.throws(
    () => normalizeAiAssistantResponse({ success: true, data: { reply: "  " } }),
    (error: unknown) => {
      assert.ok(error instanceof ApiClientError);
      assert.equal(error.status, 500);
      assert.equal(error.code, "EMPTY_AI_RESPONSE");
      return true;
    }
  );

  assert.throws(
    () => normalizeAiAssistantResponse({ success: true, data: "unexpected" }),
    (error: unknown) => {
      assert.ok(error instanceof ApiClientError);
      assert.equal(error.status, 500);
      assert.equal(error.code, "INVALID_AI_RESPONSE");
      return true;
    }
  );
});

test("initial chat state starts empty with no loading or error", () => {
  const state: AiChatState = initialAiChatState;
  assert.deepEqual(state, { messages: [], isLoading: false, error: null });
});
