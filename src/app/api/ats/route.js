import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";
import { callGeminiJson } from "@/lib/gemini";
import { parseResumeFile } from "@/lib/resumeParser";

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to run ATS resume analysis." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const resumeFile = formData.get("resume");
    const jobDescription = String(formData.get("jobDescription") || "").trim();
    const jobTitle = String(formData.get("jobTitle") || "").trim();
    const companyName = String(formData.get("companyName") || "").trim();
    const targetRole = String(formData.get("targetRole") || "").trim();

    if (!jobDescription && !jobTitle && !targetRole) {
      return NextResponse.json(
        { error: "Please provide a job description or target job title to run ATS analysis." },
        { status: 400 }
      );
    }

    const parsed = await parseResumeFile(resumeFile);

    const prompt = `You are a strict, transparent ATS & Resume Analyst for Indian freshers and software/tech candidates.
Analyze the uploaded resume against the following job details:
- Target Role / Title: ${jobTitle || targetRole || "Not specified"}
- Company: ${companyName || "Not specified"}
- Job Description:
${jobDescription || "(No full job description pasted; evaluate against standard requirements for " + (jobTitle || targetRole) + ")"}

Resume Content:
${parsed.text || "(See attached PDF document)"}

STRICT RULES:
1. Do NOT invent skills, projects, experience, certifications, or education not present in the resume.
2. Do NOT recommend adding a missing skill unless the candidate actually has it; for missing skills, recommend learning them.
3. For every matched or missing item, cite brief evidence from the resume.
4. Calculate a transparent weighted score using:
   - Required skills (35%)
   - Preferred skills (15%)
   - Experience relevance (20%)
   - Project relevance (15%)
   - Education & qualifications (10%)
   - ATS readability (5%)
   Explain that this is an AI-generated estimate, not an official employer ATS score.

Return ONLY valid JSON with these exact keys:
{
  "overallScore": number,
  "scoreBreakdown": {
    "requiredSkills": number,
    "preferredSkills": number,
    "experienceRelevance": number,
    "projectRelevance": number,
    "educationMatch": number,
    "atsReadability": number
  },
  "skillsMatchPercentage": number,
  "technicalKeywordMatch": string,
  "educationMatch": string,
  "experienceRelevance": string,
  "projectRelevance": string,
  "matchedKeywords": [{"keyword": string, "evidence": string}],
  "missingRequiredSkills": [{"skill": string, "recommendation": string}],
  "missingPreferredSkills": [{"skill": string, "recommendation": string}],
  "importantMissingKeywords": [string],
  "formattingProblems": [string],
  "atsReadabilityIssues": [string],
  "whatIsGood": [string],
  "improvementSuggestions": [string],
  "bulletPointSuggestions": [{"original": string, "improved": string}],
  "learningPriorities": [string]
}`;

    const contents = parsed.pdfPart ? [parsed.pdfPart, prompt] : prompt;
    const analysis = await callGeminiJson({ contents });

    if (isFirebaseConfigured()) {
      try {
        const db = getDb();
        await db.collection("atsAnalyses").add({
          userId: String(user.userId),
          fileName: parsed.fileName,
          jobTitle: jobTitle || targetRole,
          companyName: companyName || null,
          analysis,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch (dbErr) {
        console.error("Failed to save ATS analysis:", dbErr.message);
      }
    }

    return NextResponse.json({ analysis, fileName: parsed.fileName });
  } catch (err) {
    console.error("ATS API error:", err.message);
    return NextResponse.json(
      { error: err.message || "Failed to analyze resume." },
      { status: err.status || 500 }
    );
  }
}
