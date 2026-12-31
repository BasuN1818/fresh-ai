import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { isFirebaseConfigured, getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { callGeminiJson } from "@/lib/gemini";
import { parseResumeFile } from "@/lib/resumeParser";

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

async function fetchPortfolioSafely(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid portfolio URL format.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Portfolio URL must use http or https.");
  }

  if (isPrivateOrLocalHost(parsed.hostname)) {
    throw new Error("Access to localhost or private network addresses is blocked.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "manual",
      headers: { "User-Agent": "FreshAI-Portfolio-Analyzer/1.0" },
    });

    if (res.status >= 300 && res.status < 400) {
      throw new Error("Redirects are blocked for security. Please enter the final URL.");
    }

    if (!res.ok) {
      throw new Error(`Could not fetch portfolio (HTTP ${res.status}).`);
    }

    const html = await res.text();
    const limited = html.slice(0, 150000);
    const textOnly = limited
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return textOnly.slice(0, 12000);
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to run skill gap analysis." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const targetRole = String(formData.get("targetRole") || "").trim();
    const portfolioUrl = String(formData.get("portfolioUrl") || "").trim();
    const skillsText = String(formData.get("skillsText") || "").trim();
    const resumeFile = formData.get("resume");

    if (!targetRole || targetRole === "Other / Enter Custom Role") {
      return NextResponse.json({ error: "Please enter a valid target job role." }, { status: 400 });
    }

    let resumeText = "";
    let pdfPart = null;

    if (resumeFile && typeof resumeFile === "object" && resumeFile.size > 0) {
      const parsed = await parseResumeFile(resumeFile);
      resumeText = parsed.text;
      pdfPart = parsed.pdfPart;
    }

    let portfolioText = "";
    let portfolioWarning = "";
    if (portfolioUrl) {
      try {
        portfolioText = await fetchPortfolioSafely(portfolioUrl);
      } catch (err) {
        portfolioWarning = err.message;
      }
    }

    if (!resumeText && !pdfPart && !portfolioText && !skillsText) {
      return NextResponse.json(
        {
          error:
            portfolioWarning ||
            "Please upload a resume, provide an accessible portfolio URL, or paste your skills.",
        },
        { status: 400 }
      );
    }

    const prompt = `You are a senior career analyst for Indian freshers.
Analyze the candidate's material for the target role: "${targetRole}".

Resume text:
${resumeText || "(None provided as text; see attached PDF if present)"}

Portfolio content:
${portfolioText || "(None provided)"}

Candidate's pasted skills/goals:
${skillsText || "(None provided)"}

Rules:
- Evaluate strictly against the actual industry skills required for "${targetRole}" (do NOT default to generic web-developer skills when evaluating Cybersecurity, AI/Data, Cloud, Networking, Design, or custom roles).
- Do NOT invent qualifications, projects, certifications, or experience.
- Clearly distinguish between skills explicitly demonstrated in projects/experience vs merely listed vs unverified.
- Return valid JSON with these exact keys:
  - "estimatedScore" (number 0-100, AI-generated estimate)
  - "atsReadabilityReview" (string)
  - "demonstratedSkills" (array of strings)
  - "mentionedSkills" (array of strings)
  - "unverifiedSkills" (array of strings)
  - "matchedSkills" (array of strings)
  - "missingSkills" (array of strings)
  - "weakSkills" (array of strings)
  - "projectObservations" (array of strings)
  - "missingSections" (array of strings)
  - "portfolioSuggestions" (array of strings)
  - "learningRoadmap" (array of strings)
  - "recommendedProjects" (array of strings)
  - "nextSteps" (array of strings)`;

    const contents = pdfPart ? [pdfPart, prompt] : prompt;
    const analysis = await callGeminiJson({ contents });

    if (isFirebaseConfigured()) {
      try {
        const db = getDb();
        await db.collection("skillGapAnalyses").add({
          userId: String(user.userId),
          targetRole,
          portfolioUrl: portfolioUrl || null,
          analysis,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch (dbErr) {
        console.error("Failed to save skill gap analysis:", dbErr.message);
      }
    }

    return NextResponse.json({
      analysis,
      portfolioWarning: portfolioWarning || null,
    });
  } catch (err) {
    console.error("Skill Gap API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to analyze resume/portfolio." },
      { status: 500 }
    );
  }
}
