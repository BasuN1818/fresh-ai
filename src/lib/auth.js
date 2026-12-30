import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("JWT_SECRET is not configured on the server.");
    err.status = 503;
    throw err;
  }
  return secret;
}

export async function createSession(user) {
  const token = jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );

  const cookieStore = await cookies();

  cookieStore.set("freshai_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("freshai_token")?.value;

  if (!token) return null;

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}
