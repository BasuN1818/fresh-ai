import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { createSession } from "@/lib/auth";
import { getAdminAuth, getDb } from "@/lib/db";

export async function POST(request) {
  try {
    const body = await request.json();
    const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";

    if (!idToken) {
      return NextResponse.json(
        { error: "Firebase ID token is required." },
        { status: 400 }
      );
    }

    const adminAuth = await getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const email = (decoded.email || "").toLowerCase().trim();
    const displayName = (decoded.name || email.split("@")[0] || "FreshAI User").trim();

    if (!uid || !email) {
      return NextResponse.json(
        { error: "Verified Google account must include an email address." },
        { status: 400 }
      );
    }

    const db = getDb();
    const usersRef = db.collection("users");

    // Check by email first to link existing email/password accounts safely without duplicates
    const existingSnap = await usersRef
      .where("email", "==", email)
      .limit(1)
      .get();

    let userId;
    if (!existingSnap.empty) {
      const existingDoc = existingSnap.docs[0];
      userId = existingDoc.id;
      const existingData = existingDoc.data();
      if (!existingData.firebaseUid) {
        await existingDoc.ref.set(
          {
            firebaseUid: uid,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }
    } else {
      userId = uid;
      await usersRef.doc(uid).set({
        name: displayName,
        email,
        firebaseUid: uid,
        authProvider: "google",
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    await createSession({ _id: userId, email });

    return NextResponse.json({
      message: "Signed in with Google successfully!",
      user: { id: userId, email, name: displayName },
    });
  } catch (err) {
    console.error("Google Auth verification error:", err.message);
    if (err?.code === "auth/id-token-expired") {
      return NextResponse.json(
        { error: "Google session expired. Please sign in again." },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: "Google authentication failed. Please try again." },
      { status: 401 }
    );
  }
}
