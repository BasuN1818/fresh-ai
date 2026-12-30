import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { FieldValue } from "firebase-admin/firestore";
import db from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Enter your details and a password of at least 6 characters." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await db
      .collection("users")
      .where("email", "==", cleanEmail)
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = crypto.randomUUID();

    await db.collection("users").doc(userId).set({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      createdAt: FieldValue.serverTimestamp(),
    });

    await createSession({ _id: userId, email: cleanEmail });

    return NextResponse.json({ message: "Registration successful!" });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Could not register. Please try again." },
      { status: 500 }
    );
  }
}
