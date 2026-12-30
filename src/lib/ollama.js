const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3.5:4b";

let lastVerifiedAt = 0;
const VERIFY_TTL_MS = 60_000;

export async function ensureOllamaModel() {
  if (
    (process.env.NODE_ENV === "production" || process.env.VERCEL === "1") &&
    /localhost|127\.0\.0\.1|::1/i.test(OLLAMA_BASE_URL)
  ) {
    throw new Error("Localhost Ollama cannot be used in production.");
  }

  const now = Date.now();
  if (now - lastVerifiedAt < VERIFY_TTL_MS) {
    return;
  }

  let res;
  try {
    res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: "GET",
      cache: "no-store",
    });
  } catch {
    throw new Error(
      `Cannot connect to Ollama at ${OLLAMA_BASE_URL}. Please ensure Ollama is running.`
    );
  }

  if (!res.ok) {
    throw new Error(`Ollama health check failed (HTTP ${res.status}).`);
  }

  const data = await res.json();
  const models = (data.models || []).map((m) => m.name);
  const hasModel = models.some(
    (name) => name === OLLAMA_MODEL || name.startsWith(`${OLLAMA_MODEL}:`)
  );

  if (!hasModel) {
    throw new Error(
      `Ollama model "${OLLAMA_MODEL}" is not installed. Run: ollama pull ${OLLAMA_MODEL}`
    );
  }

  lastVerifiedAt = now;
}

export async function callOllamaChat({ messages, format }) {
  await ensureOllamaModel();

  const body = {
    model: OLLAMA_MODEL,
    messages,
    stream: false,
    keep_alive: "10m",
    think: false,
  };

  if (format === "json") {
    body.format = "json";
  }

  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Ollama chat error (${res.status}): ${errText || "Unknown error"}`);
  }

  const data = await res.json();
  return data?.message?.content || "";
}
