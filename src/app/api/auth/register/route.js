
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json(
        { error: "Enter your details and a password of at least 8 characters." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("freshai");

    const existing = await db.collection("users").findOne({
      email: email.toLowerCase().trim(),
    });

    if (existing) {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      createdAt: new Date(),
    };

    const result = await db.collection("users").insertOne(user);

    await createSession({
      _id: result.insertedId,
      email: user.email,
    });

    return NextResponse.json({ message: "Registration successful!" });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Could not register. Please try again." },
      { status: 500 }
    );
  }
}
