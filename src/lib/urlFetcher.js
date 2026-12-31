function isPrivateOrLocalHost(hostname) {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "::1" ||
    lower.endsWith(".local")
  ) {
    return true;
  }
  const parts = lower.split(".").map(Number);
  if (parts.length === 4 && parts.every((n) => !Number.isNaN(n))) {
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  }
  return false;
}

export async function fetchPublicUrlSafely(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: "Invalid URL format." };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { ok: false, reason: "Only http/https URLs are allowed." };
  }

  if (isPrivateOrLocalHost(parsed.hostname)) {
    return { ok: false, reason: "Private or localhost URLs are blocked." };
  }

  if (parsed.hostname.includes("linkedin.com")) {
    return {
      ok: false,
      reason:
        "LinkedIn profiles cannot be scraped automatically. Please export your LinkedIn profile as PDF or paste your details here.",
    };
  }

  // Handle public GitHub profile URLs cleanly via GitHub public API
  if (parsed.hostname === "github.com" || parsed.hostname === "www.github.com") {
    const username = parsed.pathname.split("/").filter(Boolean)[0];
    if (username) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 5000);
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            signal: controller.signal,
            headers: { "User-Agent": "FreshAI-Career-Assistant" },
          }),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8`,
            {
              signal: controller.signal,
              headers: { "User-Agent": "FreshAI-Career-Assistant" },
            }
          ),
        ]);
        clearTimeout(t);

        if (userRes.ok) {
          const u = await userRes.json();
          const repos = reposRes.ok ? await reposRes.json() : [];
          const repoSummary = Array.isArray(repos)
            ? repos
                .map(
                  (r) =>
                    `- ${r.name} (${r.language || "N/A"}): ${r.description || "No description"}`
                )
                .join("\n")
            : "";
          return {
            ok: true,
            url: rawUrl,
            content: `GitHub Profile (${u.login}): Bio: ${u.bio || "N/A"}, Public Repos: ${u.public_repos}\nTop Repositories:\n${repoSummary}`,
          };
        }
      } catch {
        return { ok: false, reason: "Could not fetch public GitHub profile." };
      }
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "manual",
      headers: { "User-Agent": "FreshAI-Career-Assistant/1.0" },
    });

    if (res.status >= 300 && res.status < 400) {
      return {
        ok: false,
        reason: "Redirects are blocked for security. Please share the direct URL.",
      };
    }

    if (!res.ok) {
      return { ok: false, reason: `Website returned HTTP ${res.status}.` };
    }

    const html = await res.text();
    const textOnly = html
      .slice(0, 150000)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return { ok: true, url: rawUrl, content: textOnly.slice(0, 10000) };
  } catch {
    return {
      ok: false,
      reason: "Could not reach that URL. Please paste your project/portfolio text directly.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
