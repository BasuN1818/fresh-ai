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
    // Never use localhost Ollama in production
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

async function callGeminiChat({ messages, format }) {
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

  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      contents: conversationContents,
      config,
    });
    return response?.text || "";
  } catch (err) {
    const status = err?.status || 500;
    if (status === 401 || status === 403) {
      const authErr = new Error("Invalid or unauthorized GEMINI_API_KEY.");
      authErr.status = 502;
      throw authErr;
    }
    if (status === 429) {
      const quotaErr = new Error("Gemini API quota exceeded. Please try again shortly.");
      quotaErr.status = 429;
      throw quotaErr;
    }
    throw new Error(err?.message || "Gemini AI request failed.");
  }
}

export async function generateAIChat({ messages, format }) {
  const provider = getActiveAIProvider();
  if (provider === "gemini") {
    return callGeminiChat({ messages, format });
  }
  return callOllamaChat({ messages, format });
}
