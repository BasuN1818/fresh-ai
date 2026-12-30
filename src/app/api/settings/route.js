import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";

const defaultPrefs = {
  emailEnabled: true,
  inAppEnabled: true,
  jobAlerts: true,
  interviewReminders: true,
  applicationUpdates: true,
  resumeAnalysisAlerts: true,
  digestFrequency: "weekly",
  preferredLocations: "",
  preferredRoles: "",
  quietHours: "",
};

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const userId = String(user.userId);
    if (!isFirebaseConfigured()) {
      return NextResponse.json({ email: user.email, preferences: defaultPrefs, resume: null });
    }

    const db = getDb();
    const [prefSnap, userSnap, resumeSnap] = await Promise.all([
      db.collection("notificationPreferences").doc(userId).get(),
      db.collection("users").doc(userId).get(),
      db.collection("resumes").doc(userId).get(),
    ]);

    return NextResponse.json({
      name: userSnap.exists ? userSnap.data().name : "",
      email: user.email || "",
      preferences: prefSnap.exists ? { ...defaultPrefs, ...prefSnap.data() } : defaultPrefs,
      resume: resumeSnap.exists ? { fileName: resumeSnap.data().fileName } : null,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to load settings." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const userId = String(user.userId);
    const body = await request.json();
    const db = getDb();

    if (body.action === "update-preferences") {
      const prefs = {
        userId,
        emailEnabled: Boolean(body.preferences?.emailEnabled),
        inAppEnabled: Boolean(body.preferences?.inAppEnabled),
        jobAlerts: Boolean(body.preferences?.jobAlerts),
        interviewReminders: Boolean(body.preferences?.interviewReminders),
        applicationUpdates: Boolean(body.preferences?.applicationUpdates),
        resumeAnalysisAlerts: Boolean(body.preferences?.resumeAnalysisAlerts),
        digestFrequency: String(body.preferences?.digestFrequency || "weekly"),
        preferredLocations: String(body.preferences?.preferredLocations || ""),
        preferredRoles: String(body.preferences?.preferredRoles || ""),
        quietHours: String(body.preferences?.quietHours || ""),
        updatedAt: FieldValue.serverTimestamp(),
      };
      await db.collection("notificationPreferences").doc(userId).set(prefs, { merge: true });
      return NextResponse.json({ message: "Notification preferences updated." });
    }

    if (body.action === "update-account") {
      const name = String(body.name || "").trim();
      if (!name) {
        return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
      }
      await db.collection("users").doc(userId).set({ name }, { merge: true });
      return NextResponse.json({ message: "Account details updated." });
    }

    if (body.action === "change-password") {
      const { currentPassword, newPassword } = body;
      if (!currentPassword || !newPassword || newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      const userSnap = await db.collection("users").doc(userId).get();
      if (!userSnap.exists) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }
      const valid = await bcrypt.compare(currentPassword, userSnap.data().password);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await db.collection("users").doc(userId).update({ password: hashedPassword });
      return NextResponse.json({ message: "Password updated successfully." });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Update failed." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const userId = String(user.userId);
    const db = getDb();

    await Promise.all([
      db.collection("users").doc(userId).delete(),
      db.collection("careerProfiles").doc(userId).delete(),
      db.collection("resumes").doc(userId).delete(),
      db.collection("notificationPreferences").doc(userId).delete(),
      db.collection("careerRecommendations").doc(userId).delete(),
    ]);

    const cookieStore = await cookies();
    cookieStore.delete("freshai_token");

    return NextResponse.json({ message: "Account and associated profile data deleted." });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to delete account." }, { status: 500 });
  }
}
