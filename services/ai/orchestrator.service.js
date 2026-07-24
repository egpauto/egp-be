/**
 * AI chat orchestrator.
 *
 * Owns chat() and chatGuest(): session handling, RAG context composition (via
 * context.service), OpenAI streaming, and the admin tool-call / two-pass
 * synthesis loop. Admin operational data is fetched on demand via the read
 * tools — no broad admin context is injected into the prompt.
 */

const AIChatSession = require("../../models/AIChatSession");
const {
  ADMIN_READ_TOOLS,
  ADMIN_READ_TOOL_NAMES,
  executeAdminReadTool,
  formatAdminToolResult,
} = require("./tools");
const {
  ADMIN_ACTION_PROPOSAL_TOOLS,
  ADMIN_ACTION_TOOL_NAMES,
  proposeAdminAction,
  confirmAdminAction,
  parseConfirmationMessage,
  formatProposal,
  formatExecutionResult,
} = require("./adminActions.service");
const { composeSystemPrompt } = require("./prompt.service");
const {
  buildDynamicStats,
  buildUserContext,
  buildDynamicQueryContext,
  buildSpecificTenderContext,
} = require("./context.service");

// ── OpenAI client (lazy) ─────────────────────────────────────────────────────
let openaiClient = null;
const getOpenAIClient = () => {
  if (!openaiClient) {
    const { OpenAI } = require("openai");
    if (!process.env.OPENAI_API_KEY) {
      throw new Error(
        "OPENAI_API_KEY is not set in environment variables. " +
        "Please add it to your .env file."
      );
    }
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

/**
 * Lightweight moderation gate for the public guest endpoint. Fails OPEN on API
 * error so a moderation outage never breaks the guest flow.
 */
const moderateInput = async (input) => {
  try {
    const openai = getOpenAIClient();
    const res = await openai.moderations.create({ input });
    return !res?.results?.[0]?.flagged;
  } catch (err) {
    console.error("[moderation] unavailable, failing open:", err.message);
    return true;
  }
};

const MAX_HISTORY_MESSAGES = 10; // past turns sent to OpenAI
const MAX_STORED_MESSAGES = 50;  // cap stored chat history to bound DB document growth
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const ADMIN_TOOLS = [...ADMIN_READ_TOOLS, ...ADMIN_ACTION_PROPOSAL_TOOLS];

const logUsage = (label, meta, usage, model) => {
  if (!usage) return;
  console.log(
    `[ai-usage] ${label} | ${meta} | model=${model} | ` +
      `prompt=${usage.prompt_tokens} completion=${usage.completion_tokens} total=${usage.total_tokens}`
  );
};

// ── Tool-call assembly / dispatch helpers ────────────────────────────────────
const appendToolCallDelta = (toolCalls, deltaCalls = []) => {
  for (const deltaCall of deltaCalls) {
    const index = deltaCall.index ?? 0;
    const current = toolCalls.get(index) || {
      id: deltaCall.id || `admin_tool_${index}`,
      type: "function",
      function: { name: "", arguments: "" },
    };
    if (deltaCall.id) current.id = deltaCall.id;
    if (deltaCall.function?.name) current.function.name += deltaCall.function.name;
    if (deltaCall.function?.arguments) current.function.arguments += deltaCall.function.arguments;
    toolCalls.set(index, current);
  }
};

const executeAdminToolsForSynthesis = async (toolCalls, actor, message, onData) => {
  const language = /[ঀ-৿]/.test(message) ? "bn" : "en";
  const calls = [...toolCalls.values()];
  const executions = [];
  let actionProposalCreated = false;

  for (const call of calls) {
    const name = call.function?.name;
    if (ADMIN_READ_TOOL_NAMES.has(name)) {
      const result = await executeAdminReadTool(name, call.function.arguments || "{}", { role: actor.role });
      // Stream the tool's raw result to the client as a structured `data` event
      // (source of truth) so the frontend can render deterministic widgets.
      if (result.ok && onData) onData(name, result.data);
      executions.push({ call, kind: "read", result, formatted: formatAdminToolResult(name, result, language) });
    } else if (ADMIN_ACTION_TOOL_NAMES.has(name)) {
      if (actionProposalCreated) {
        const result = { ok: false, error: "only_one_action_proposal_allowed" };
        executions.push({ call, kind: "action", result, formatted: language === "bn" ? "একবারে শুধু একটি পরিবর্তনের proposal করা যায়।" : "Only one change can be proposed at a time." });
        continue;
      }
      const result = await proposeAdminAction(name, call.function.arguments || "{}", actor);
      executions.push({ call, kind: "action", result, formatted: formatProposal(result, language) });
      actionProposalCreated = result.ok;
    } else {
      const result = { ok: false, error: "unknown_tool" };
      executions.push({ call, kind: "unknown", result, formatted: language === "bn" ? "অনুমোদিত tool নির্বাচন করা হয়নি।" : "No approved tool was selected." });
    }
  }

  return {
    executions,
    hasAction: executions.some((item) => item.kind === "action"),
    formattedReply: executions.map((item) => item.formatted).join("\n\n") || (language === "bn" ? "অনুমোদিত tool নির্বাচন করা হয়নি।" : "No approved tool was selected."),
  };
};

const buildToolResultMessages = (execution) =>
  execution.executions.map(({ call, result }) => ({
    role: "tool",
    tool_call_id: call.id,
    content: JSON.stringify(result),
  }));

const normalizeAssistantToolMessage = (toolCalls, content = "") => ({
  role: "assistant",
  content: content || null,
  tool_calls: [...toolCalls.values()].map((call) => ({
    id: call.id,
    type: "function",
    function: {
      name: call.function?.name || "",
      arguments: call.function?.arguments || "{}",
    },
  })),
});

// ── chat() ───────────────────────────────────────────────────────────────────
const chat = async (userId, email, message, sessionId = null, { onChunk = null, onData = null, signal = null } = {}) => {
  const openai = getOpenAIClient();

  // 1. Load or create session
  let session;
  if (sessionId) {
    session = await AIChatSession.findOne({ _id: sessionId, userId: Number(userId) });
    if (!session) session = new AIChatSession({ userId: Number(userId), email });
  } else {
    session = new AIChatSession({ userId: Number(userId), email });
  }

  // 2. Append user message (first user message becomes the title)
  session.messages.push({ role: "user", content: message });
  if (session.messages.filter((m) => m.role === "user").length === 1) {
    session.title = message.substring(0, 60) + (message.length > 60 ? "..." : "");
  }

  // 3. Windowed conversation history
  const historyMessages = session.messages
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content }));

  // 4-7. RAG context (shared builders; admin has no injected operational block)
  const [dynamicStatsPrompt, userCtx, dynamicQueryContext, specificTenderContext] = await Promise.all([
    buildDynamicStats({ includeUserMetrics: true }),
    buildUserContext(email),
    buildDynamicQueryContext(message),
    buildSpecificTenderContext(message),
  ]);
  const userDoc = userCtx.user;
  const userSpecificContext = userCtx.context;

  const isAdmin = userDoc && userDoc.role === "admin";

  // Short-circuit: an admin typing a CONFIRM code never reaches the model.
  const confirmation = isAdmin ? parseConfirmationMessage(message) : null;
  if (confirmation) {
    const previousUserMessage = [...session.messages]
      .slice(0, -1)
      .reverse()
      .find((item) => item.role === "user")?.content;
    const language = /[ঀ-৿]/.test(previousUserMessage || "") ? "bn" : "en";
    const result = await confirmAdminAction({
      ...confirmation,
      actor: { userId: Number(userId), email, role: userDoc.role },
    });
    const confirmationReply = formatExecutionResult(result, language);
    if (onChunk) onChunk(confirmationReply);
    session.messages.push({ role: "assistant", content: confirmationReply });
    if (session.messages.length > MAX_STORED_MESSAGES) {
      session.messages.splice(0, session.messages.length - MAX_STORED_MESSAGES);
    }
    await session.save();
    return { sessionId: session._id.toString(), reply: confirmationReply, title: session.title };
  }

  const fullSystemPrompt = composeSystemPrompt({
    dynamicStatsPrompt,
    userSpecificContext,
    dynamicQueryContext,
    specificTenderContext,
    isAdmin,
  });

  const openaiMessages = [{ role: "system", content: fullSystemPrompt }, ...historyMessages];

  // 8. Call OpenAI (streaming + admin tool-call / synthesis)
  let fullReply = "";

  if (onChunk) {
    const toolCalls = new Map();
    const stream = await openai.chat.completions.create(
      {
        model: MODEL,
        messages: openaiMessages,
        stream: true,
        max_tokens: 1200,
        temperature: 0.2,
        stream_options: { include_usage: true },
        ...(isAdmin ? { tools: ADMIN_TOOLS, tool_choice: "auto" } : {}),
      },
      signal ? { signal } : undefined
    );

    let lastUsage = null;
    for await (const chunk of stream) {
      if (chunk.usage) lastUsage = chunk.usage;
      const delta = chunk.choices[0]?.delta;
      const textDelta = delta?.content || "";
      if (textDelta) {
        fullReply += textDelta;
        // Admin output is buffered until we know whether tool calls need a
        // synthesized second completion. Non-admin chat keeps true streaming.
        if (!isAdmin) onChunk(textDelta);
      }
      appendToolCallDelta(toolCalls, delta?.tool_calls);
    }
    logUsage("chat", `user=${userId} email=${email} role=${userDoc?.role || "user"}`, lastUsage, MODEL);

    if (isAdmin && toolCalls.size > 0) {
      const preliminaryReply = fullReply;
      const execution = await executeAdminToolsForSynthesis(toolCalls, { userId, email, role: userDoc.role }, message, onData);

      if (execution.hasAction) {
        fullReply = execution.formattedReply;
        onChunk(fullReply);
      } else {
        fullReply = "";
        const synthesisMessages = [
          ...openaiMessages,
          normalizeAssistantToolMessage(toolCalls, preliminaryReply),
          ...buildToolResultMessages(execution),
        ];
        const synthesisStream = await openai.chat.completions.create(
          {
            model: MODEL,
            messages: synthesisMessages,
            stream: true,
            max_tokens: 1600,
            temperature: 0.1,
            stream_options: { include_usage: true },
          },
          signal ? { signal } : undefined
        );

        let synthesisUsage = null;
        for await (const chunk of synthesisStream) {
          if (chunk.usage) synthesisUsage = chunk.usage;
          const textDelta = chunk.choices[0]?.delta?.content || "";
          if (textDelta) {
            fullReply += textDelta;
            onChunk(textDelta);
          }
        }
        logUsage("chat-synthesis", `user=${userId} email=${email} role=${userDoc.role}`, synthesisUsage, MODEL);
        if (!fullReply) {
          fullReply = execution.formattedReply;
          onChunk(fullReply);
        }
      }
    } else if (isAdmin && fullReply) {
      onChunk(fullReply);
    }
  } else {
    const completion = await openai.chat.completions.create(
      {
        model: MODEL,
        messages: openaiMessages,
        max_tokens: 1200,
        temperature: 0.2,
        ...(isAdmin ? { tools: ADMIN_TOOLS, tool_choice: "auto" } : {}),
      },
      signal ? { signal } : undefined
    );
    const firstMessage = completion.choices[0]?.message;
    fullReply = firstMessage?.content || "";
    logUsage("chat", `user=${userId} email=${email} role=${userDoc?.role || "user"}`, completion.usage, MODEL);

    if (isAdmin && firstMessage?.tool_calls?.length) {
      const toolCalls = new Map(firstMessage.tool_calls.map((call, index) => [index, call]));
      const execution = await executeAdminToolsForSynthesis(toolCalls, { userId, email, role: userDoc.role }, message, onData);

      if (execution.hasAction) {
        fullReply = execution.formattedReply;
      } else {
        const synthesis = await openai.chat.completions.create(
          {
            model: MODEL,
            messages: [
              ...openaiMessages,
              normalizeAssistantToolMessage(toolCalls, fullReply),
              ...buildToolResultMessages(execution),
            ],
            max_tokens: 1600,
            temperature: 0.1,
          },
          signal ? { signal } : undefined
        );
        fullReply = synthesis.choices[0]?.message?.content || execution.formattedReply;
        logUsage("chat-synthesis", `user=${userId} email=${email} role=${userDoc.role}`, synthesis.usage, MODEL);
      }
    } else if (!fullReply) {
      fullReply = "Sorry, I cannot reply right now.";
    }
  }

  // 9. Save assistant reply (capped)
  session.messages.push({ role: "assistant", content: fullReply });
  if (session.messages.length > MAX_STORED_MESSAGES) {
    session.messages.splice(0, session.messages.length - MAX_STORED_MESSAGES);
  }
  session.updatedAt = new Date();
  await session.save();

  return { sessionId: session._id.toString(), reply: fullReply, title: session.title };
};

// ── chatGuest() ──────────────────────────────────────────────────────────────
const chatGuest = async (message, { onChunk = null, signal = null } = {}) => {
  const openai = getOpenAIClient();

  const [dynamicStatsPrompt, dynamicQueryContext, specificTenderContext] = await Promise.all([
    buildDynamicStats({ includeUserMetrics: false }),
    buildDynamicQueryContext(message),
    buildSpecificTenderContext(message),
  ]);

  const guestContext = `

## CURRENT GUEST CONTEXT (UNAUTHENTICATED)
- The user is currently browsing as a GUEST (not logged in).
- They do NOT have a wallet, list of active job orders, or selected districts.
- If they ask about their personal account details, politely instruct them to sign up or log in. E.g. say "Ami apnar balance ba order er details bolte parbo na karon apni login korenni. Dayakore login ba register korun."
`;

  const fullSystemPrompt = composeSystemPrompt({
    dynamicStatsPrompt,
    userSpecificContext: guestContext,
    dynamicQueryContext,
    specificTenderContext,
    isAdmin: false,
  });

  const openaiMessages = [
    { role: "system", content: fullSystemPrompt },
    { role: "user", content: message },
  ];

  let fullReply = "";

  if (onChunk) {
    const stream = await openai.chat.completions.create(
      {
        model: MODEL,
        messages: openaiMessages,
        stream: true,
        max_tokens: 800,
        temperature: 0.2,
        stream_options: { include_usage: true },
      },
      signal ? { signal } : undefined
    );

    let lastUsage = null;
    for await (const chunk of stream) {
      if (chunk.usage) lastUsage = chunk.usage;
      const delta = chunk.choices[0]?.delta?.content || "";
      if (delta) {
        fullReply += delta;
        onChunk(delta);
      }
    }
    logUsage("guest", "role=guest", lastUsage, MODEL);
  } else {
    const completion = await openai.chat.completions.create(
      {
        model: MODEL,
        messages: openaiMessages,
        max_tokens: 800,
        temperature: 0.2,
      },
      signal ? { signal } : undefined
    );
    fullReply = completion.choices[0]?.message?.content || "";
    logUsage("guest", "role=guest", completion.usage, MODEL);
  }

  return fullReply;
};

module.exports = { chat, chatGuest, moderateInput, getOpenAIClient };
