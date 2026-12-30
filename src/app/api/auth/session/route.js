import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ authenticated: false, user: null });
    }
    return NextResponse.json({
      authenticated: true,
      user: { userId: user.userId, email: user.email || "" },
    });
  } catch {
    return NextResponse.json({ authenticated: false, user: null });
  }
}
