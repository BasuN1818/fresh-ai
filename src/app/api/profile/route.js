import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";
import { callGeminiJson } from "@/lib/gemini";
import { parseResumeFile } from "@/lib/resumeParser";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (!isFirebaseConfigured()) {
      return NextResponse.json({ profile: null, email: user.email || "" });
    }

    const db = getDb();
    const snap = await db.collection("careerProfiles").doc(String(user.userId)).get();
    return NextResponse.json({
      profile: snap.exists ? snap.data() : null,
      email: user.email || "",
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Could not load profile." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const profileData = {
      userId: String(user.userId),
      fullName: String(body.fullName || "").trim(),
      email: String(body.email || user.email || "").trim(),
      phone: String(body.phone || "").trim(),
      education: String(body.education || "").trim(),
      degreeSpecialization: String(body.degreeSpecialization || "").trim(),
      graduationYear: String(body.graduationYear || "").trim(),
      technicalSkills: String(body.technicalSkills || "").trim(),
      programmingLanguages: String(body.programmingLanguages || "").trim(),
      frameworks: String(body.frameworks || "").trim(),
      tools: String(body.tools || "").trim(),
      projects: String(body.projects || "").trim(),
      internshipExperience: String(body.internshipExperience || "").trim(),
      workExperience: String(body.workExperience || "").trim(),
      certifications: String(body.certifications || "").trim(),
      preferredRoles: String(body.preferredRoles || "").trim(),
      preferredLocations: String(body.preferredLocations || "").trim(),
      workMode: String(body.workMode || "Any").trim(),
      expectedSalary: String(body.expectedSalary || "").trim(),
      careerInterests: String(body.careerInterests || "").trim(),
      experienceLevel: String(body.experienceLevel || "Fresher").trim(),
      resumeFileName: String(body.resumeFileName || "").trim(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (isFirebaseConfigured()) {
      const db = getDb();
      await db
        .collection("careerProfiles")
        .doc(String(user.userId))
        .set(profileData, { merge: true });
    }

    return NextResponse.json({ profile: profileData, message: "Career profile saved." });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to save profile." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const resumeFile = formData.get("resume");
    const parsed = await parseResumeFile(resumeFile);

    const prompt = `Extract structured career profile details from this resume.
Do NOT invent any field that is not present in the resume; leave missing fields as empty strings "".

Resume Content:
${parsed.text || "(See attached PDF document)"}

Return ONLY valid JSON with these exact keys:
{
  "fullName": string,
  "email": string,
  "phone": string,
  "education": string,
  "degreeSpecialization": string,
  "graduationYear": string,
  "technicalSkills": string,
  "programmingLanguages": string,
  "frameworks": string,
  "tools": string,
  "projects": string,
  "internshipExperience": string,
  "workExperience": string,
  "certifications": string
}`;

    const contents = parsed.pdfPart ? [parsed.pdfPart, prompt] : prompt;
    const extracted = await callGeminiJson({ contents });

    if (isFirebaseConfigured()) {
      try {
        const db = getDb();
        await db.collection("resumes").doc(String(user.userId)).set(
          {
            userId: String(user.userId),
            fileName: parsed.fileName,
            extracted,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      } catch (dbErr) {
        console.error("Resume metadata save warning:", dbErr.message);
      }
    }

    return NextResponse.json({
      extracted: {
        ...extracted,
        email: extracted.email || user.email || "",
        resumeFileName: parsed.fileName,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to extract resume." },
      { status: err.status || 500 }
    );
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (isFirebaseConfigured()) {
      const db = getDb();
      await db.collection("resumes").doc(String(user.userId)).delete();
      await db
        .collection("careerProfiles")
        .doc(String(user.userId))
        .set({ resumeFileName: "" }, { merge: true });
    }
    return NextResponse.json({ message: "Uploaded resume removed." });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to delete resume." }, { status: 500 });
  }
}
