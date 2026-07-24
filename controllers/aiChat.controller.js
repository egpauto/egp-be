/**
 * AI Chat Controller — EGP Tender Automation
 *
 * POST /api/v1/ai-chat          — Send a message (SSE streaming)
 * GET  /api/v1/ai-chat/sessions — Get user's chat session list
 * GET  /api/v1/ai-chat/sessions/:id — Get a single session with messages
 * DELETE /api/v1/ai-chat/sessions/:id — Delete a session
 */

const {
  chat,
  getSessions,
  getSession,
  deleteSession,
  isDailyLimitReached,
  getDailyUsageCount,
  chatGuest,
  moderateInput,
} = require("../services/aiChat.service");

// POST /api/v1/ai-chat
// Streams the AI response token-by-token via Server-Sent Events (SSE)
exports.sendMessage = async (req, res) => {
  try {
    const { userId, email, role } = req.user;
    const { message, sessionId } = req.body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "message field is required and cannot be empty",
      });
    }

    // Check daily message limit (20 messages per user per day)
    const limitReached = role !== "admin" && (await isDailyLimitReached(userId));
    if (limitReached) {
      return res.status(429).json({
        success: false,
        message: "আপনি আজকের জন্য আপনার ২০টি মেসেজের লিমিট শেষ করেছেন। অনুগ্রহ করে আগামীকাল আবার চেষ্টা করুন।"
      });
    }

    // Sanitize: truncate to 1000 characters to prevent abuse
    const sanitizedMessage = message.trim().substring(0, 1000);

    // ── SSE Headers ────────────────────────────────────────────────────────
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // Disable nginx buffering
    res.flushHeaders();

    let savedSessionId = null;
    let savedTitle = null;

    // ── Lifecycle: abort the upstream OpenAI call on client disconnect or
    //    timeout. Prevents token waste on abandoned streams and hung sockets.
    const abortController = new AbortController();
    const AI_TIMEOUT_MS = 60_000;
    const aiTimeout = setTimeout(
      () => abortController.abort(new Error("ai_timeout")),
      AI_TIMEOUT_MS
    );
    const onClientClose = () => abortController.abort(new Error("client_disconnected"));
    req.on("close", onClientClose);

    // ── Stream chunks + structured tool data to client ─────────────────────
    const onChunk = (chunk) => {
      // Send each token chunk as an SSE data event (guarded so an
      // aborted/closed socket doesn't throw inside the stream loop)
      if (!res.destroyed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`);
      }
    };
    // Structured tool-result events let the frontend render deterministic
    // widgets (tables / stat cards) from the source of truth, alongside prose.
    const onData = (tool, data) => {
      if (!res.destroyed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: "data", tool, data })}\n\n`);
      }
    };

    let result;
    try {
      result = await chat(userId, email, sanitizedMessage, sessionId || null, {
        onChunk,
        onData,
        signal: abortController.signal,
      });
    } finally {
      clearTimeout(aiTimeout);
      req.off("close", onClientClose);
    }

    savedSessionId = result.sessionId;
    savedTitle = result.title;

    // ── Send done event with metadata ──────────────────────────────────────
    if (!res.destroyed && !res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          type: "done",
          sessionId: savedSessionId,
          title: savedTitle,
        })}\n\n`
      );
      res.end();
    }
  } catch (error) {
    const aborted =
      error?.name === "AbortError" ||
      /abort|timeout|disconnect|client_disconnected/i.test(error?.message || "");

    // Abort on client-disconnect/timeout is expected — log softly, not as an error.
    if (aborted) {
      console.warn("[AI Chat] request aborted:", error?.message || error?.name);
    } else {
      console.error("[AI Chat] sendMessage error:", error);
    }

    // If we already started streaming, send an error event (guarded)
    if (res.headersSent && !res.destroyed && !res.writableEnded) {
      try {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            message:
              process.env.OPENAI_API_KEY
                ? "AI service temporarily unavailable. Please try again."
                : "OpenAI API key is not configured. Please contact your administrator.",
          })}\n\n`
        );
      } catch (_) {
        /* socket already closed */
      }
      if (!res.writableEnded) res.end();
      return;
    }

    if (!res.headersSent && !res.destroyed) {
      res.status(500).json({
        success: false,
        message: error.message?.includes("OPENAI_API_KEY")
          ? "AI service is not configured yet. The API key is pending."
          : "AI service error. Please try again later.",
      });
    }
  }
};

// GET /api/v1/ai-chat/sessions
exports.listSessions = async (req, res) => {
  try {
    const { userId } = req.user;
    const sessions = await getSessions(userId);
    res.status(200).json({
      success: true,
      data: sessions,
      message: "Sessions retrieved successfully",
    });
  } catch (error) {
    console.error("[AI Chat] listSessions error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/v1/ai-chat/sessions/:id
exports.getOneSession = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const session = await getSession(userId, id);
    if (!session) {
      return res
        .status(404)
        .json({ success: false, message: "Session not found" });
    }
    res.status(200).json({
      success: true,
      data: session,
      message: "Session retrieved successfully",
    });
  } catch (error) {
    console.error("[AI Chat] getOneSession error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/v1/ai-chat/sessions/:id
exports.removeSession = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    await deleteSession(userId, id);
    res.status(200).json({
      success: true,
      message: "Session deleted successfully",
    });
  } catch (error) {
    console.error("[AI Chat] removeSession error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/v1/ai-chat/usage
exports.getUsageLimit = async (req, res) => {
  try {
    const { userId, role } = req.user;
    const count = await getDailyUsageCount(userId);
    const unlimited = role === "admin";
    res.status(200).json({
      success: true,
      count,
      limit: unlimited ? null : 20,
      unlimited,
      message: "Daily usage count retrieved successfully",
    });
  } catch (error) {
    console.error("[AI Chat] getUsageLimit error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/v1/ai-chat/guest
exports.sendGuestMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "message field is required and cannot be empty",
      });
    }

    const sanitizedMessage = message.trim().substring(0, 500); // 500 chars limit for guests

    // Moderate public guest input (abuse / inappropriate content gate).
    const safeForGuest = await moderateInput(sanitizedMessage);
    if (!safeForGuest) {
      return res.status(400).json({
        success: false,
        message: "আপনার বার্তাটি গ্রহণযোগ্য নয়। অনুগ্রহ করে উপযুক্ত ভাষায় প্রশ্ন করুন।",
      });
    }

    // SSE Headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    // Abort upstream call on client disconnect / timeout
    const abortController = new AbortController();
    const aiTimeout = setTimeout(
      () => abortController.abort(new Error("ai_timeout")),
      60_000
    );
    const onClientClose = () => abortController.abort(new Error("client_disconnected"));
    req.on("close", onClientClose);

    try {
      await chatGuest(sanitizedMessage, {
        onChunk: (chunk) => {
          if (!res.destroyed && !res.writableEnded) {
            res.write(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`);
          }
        },
        signal: abortController.signal,
      });

      if (!res.destroyed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        res.end();
      }
    } finally {
      clearTimeout(aiTimeout);
      req.off("close", onClientClose);
    }
  } catch (error) {
    const aborted =
      error?.name === "AbortError" ||
      /abort|timeout|disconnect|client_disconnected/i.test(error?.message || "");
    if (aborted) {
      console.warn("[AI Chat] guest request aborted:", error?.message || error?.name);
    } else {
      console.error("[AI Chat] sendGuestMessage error:", error);
    }
    if (!res.destroyed && !res.writableEnded) {
      try {
        res.write(`data: ${JSON.stringify({ type: "error", message: error.message })}\n\n`);
      } catch (_) {
        /* socket already closed */
      }
      if (!res.writableEnded) res.end();
    }
  }
};
