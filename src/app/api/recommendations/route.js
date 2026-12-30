import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";
import { callGeminiJson } from "@/lib/gemini";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (!isFirebaseConfigured()) {
      return NextResponse.json({ recommendations: null });
    }

    const db = getDb();
    const snap = await db
      .collection("careerRecommendations")
      .doc(String(user.userId))
      .get();
    return NextResponse.json({
      recommendations: snap.exists ? snap.data().data : null,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to load recommendations." }, { status: 500 });
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    let profile = null;
    if (isFirebaseConfigured()) {
      const db = getDb();
      const snap = await db.collection("careerProfiles").doc(String(user.userId)).get();
      if (snap.exists) profile = snap.data();
    }

    if (!profile || (!profile.technicalSkills && !profile.programmingLanguages && !profile.projects)) {
      return NextResponse.json(
        {
          error:
            "Please complete or upload your resume in My Career Profile first so AI can analyze your actual skills.",
        },
        { status: 400 }
      );
    }

    const prompt = `You are a senior career advisor for Indian freshers.
Analyze this candidate's actual saved career profile and recommend ONLY roles genuinely supported by their skills, education, projects, and interests. Do NOT recommend every role to every user.

Candidate Profile:
- Education: ${profile.education} (${profile.degreeSpecialization}, ${profile.graduationYear})
- Technical Skills: ${profile.technicalSkills}
- Programming Languages: ${profile.programmingLanguages}
- Frameworks: ${profile.frameworks}
- Tools: ${profile.tools}
- Projects: ${profile.projects}
- Internships: ${profile.internshipExperience}
- Work Experience: ${profile.workExperience}
- Certifications: ${profile.certifications}
- Preferred Roles: ${profile.preferredRoles}
- Preferred Locations: ${profile.preferredLocations}
- Career Interests: ${profile.careerInterests}

Rules:
- Clearly distinguish between roles the user is "qualifiedNow" vs "targetAfterUpskilling".
- Do NOT invent fake job vacancies, companies, salaries, or links.
- Return ONLY valid JSON with these exact keys:
{
  "qualifiedNow": [
    {
      "role": string,
      "suitabilityScore": number,
      "whyMatches": string,
      "existingSkills": [string],
      "missingSkills": [string],
      "learningRecommendations": [string],
      "suggestedProjects": [string],
      "careerGrowth": string
    }
  ],
  "targetAfterUpskilling": [
    {
      "role": string,
      "suitabilityScore": number,
      "whyMatches": string,
      "existingSkills": [string],
      "missingSkills": [string],
      "learningRecommendations": [string],
      "suggestedProjects": [string],
      "careerGrowth": string
    }
  ],
  "personalizedRoadmap": [string]
}`;

    const data = await callGeminiJson({ contents: prompt });

    if (isFirebaseConfigured()) {
      try {
        const db = getDb();
        await db.collection("careerRecommendations").doc(String(user.userId)).set({
          userId: String(user.userId),
          data,
          updatedAt: FieldValue.serverTimestamp(),
        });
      } catch (dbErr) {
        console.error("Failed to save career recommendations:", dbErr.message);
      }
    }

    return NextResponse.json({ recommendations: data });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to generate career recommendations." },
      { status: err.status || 500 }
    );
  }
}
