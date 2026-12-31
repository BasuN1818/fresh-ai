import { GoogleGenAI } from "@google/genai";
import { callOllamaChat } from "./ollama";

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function isProductionEnv() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

function isLocalhostUrl(url) {
  if (!url) return true;
  return /localhost|127\.0\.0\.1|::1/i.test(url);
}

export function getActiveAIProvider() {
  const explicit = (process.env.AI_PROVIDER || "").toLowerCase().trim();
  const inProd = isProductionEnv();

  if (inProd) {
    if (
      explicit === "ollama" &&
      process.env.OLLAMA_BASE_URL &&
      !isLocalhostUrl(process.env.OLLAMA_BASE_URL)
    ) {
      return "ollama";
    }
    return "gemini";
  }

  if (explicit === "gemini") {
    return "gemini";
  }
  return "ollama";
}

function isTransientError(err) {
  const status = err?.status || err?.code;
  if ([429, 500, 502, 503, 504].includes(Number(status))) return true;
  const msg = String(err?.message || "");
  return /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|timed out|ECONNRESET/i.test(
    msg
  );
}

function getRetryDelayMs(err, attempt) {
  const retryAfter = err?.headers?.get?.("retry-after") || err?.retryAfter;
  if (retryAfter) {
    const secs = Number(retryAfter);
    if (!Number.isNaN(secs) && secs > 0) {
      return Math.min(secs * 1000, 8000);
    }
  }
  const base = 700 * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 350);
  return Math.min(base + jitter, 6000);
}

export async function withGeminiRetry(fn, { maxRetries = 3 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status || err?.code;
      // Never retry invalid requests or auth errors
      if ([400, 401, 403, 404].includes(Number(status)) || !isTransientError(err)) {
        break;
      }
      if (attempt < maxRetries) {
        const delay = getRetryDelayMs(err, attempt);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  const finalStatus = Number(lastErr?.status || lastErr?.code) || 500;
  if (finalStatus === 401 || finalStatus === 403) {
    const authErr = new Error("Invalid or unauthorized GEMINI_API_KEY.");
    authErr.status = 502;
    throw authErr;
  }
  if (finalStatus === 429) {
    const quotaErr = new Error(
      "AI service rate limit reached (429). Please wait a few seconds and retry."
    );
    quotaErr.status = 429;
    throw quotaErr;
  }
  if (finalStatus === 503 || /503|UNAVAILABLE|high demand/i.test(String(lastErr?.message || ""))) {
    const busyErr = new Error(
      "AI model is temporarily experiencing high demand (503). Please click Retry in a moment."
    );
    busyErr.status = 503;
    throw busyErr;
  }
  throw lastErr;
}

async function callGeminiChat({ messages, format, maxOutputTokens, temperature }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      "AI service is not configured: GEMINI_API_KEY is missing in production environment."
    );
    err.status = 503;
    throw err;
  }

  const systemMessages = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");

  const conversationContents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "") }],
    }));

  const ai = new GoogleGenAI({ apiKey });
  const config = {};
  if (systemMessages) {
    config.systemInstruction = systemMessages;
  }
  if (format === "json") {
    config.responseMimeType = "application/json";
  }
  if (maxOutputTokens) {
    config.maxOutputTokens = maxOutputTokens;
  }
  if (typeof temperature === "number") {
    config.temperature = temperature;
  }

  return withGeminiRetry(async () => {
    const response = await ai.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      contents: conversationContents,
      config,
    });
    return response?.text || "";
  });
}

export async function generateAIChat({ messages, format, maxOutputTokens, temperature }) {
  const provider = getActiveAIProvider();
  if (provider === "gemini") {
    return callGeminiChat({ messages, format, maxOutputTokens, temperature });
  }
  return callOllamaChat({ messages, format });
}
