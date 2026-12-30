import { GoogleGenAI } from "@google/genai";

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function extractJsonObject(text) {
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return {};
      }
    }
    return {};
  }
}

export async function callGeminiJson({ contents, model = DEFAULT_GEMINI_MODEL, timeoutMs = 45000 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY is not configured on the server.");
    err.status = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      const err = new Error("Gemini API request timed out. Please try again.");
      err.status = 504;
      reject(err);
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents,
        config: { responseMimeType: "application/json" },
      }),
      timeoutPromise,
    ]);

    const rawText = response?.text || "";
    const parsed = extractJsonObject(rawText);
    if (!parsed || Object.keys(parsed).length === 0) {
      throw new Error("Gemini returned an empty or malformed JSON response.");
    }
    return parsed;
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
    throw err;
  }
}
