import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";
import { sendCareerEmail, isEmailConfigured } from "@/lib/email";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (!isFirebaseConfigured()) {
      return NextResponse.json({
        notifications: [],
        unreadCount: 0,
        emailConfigured: isEmailConfigured(),
      });
    }

    const db = getDb();
    const snap = await db
      .collection("notifications")
      .where("userId", "==", String(user.userId))
      .get();

    const notifications = snap.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: d.data().createdAt?.toMillis?.() || 0,
      }))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    const unreadCount = notifications.filter((n) => !n.read).length;

    return NextResponse.json({
      notifications,
      unreadCount,
      emailConfigured: isEmailConfigured(),
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to load notifications." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const userId = String(user.userId);
    const title = String(body.title || "FreshAI Career Update").trim();
    const description = String(body.description || "").trim();
    const category = String(body.category || "Account").trim();
    const link = String(body.link || "/dashboard").trim();
    const sendEmailFlag = Boolean(body.sendEmail);

    const db = getDb();
    const ref = await db.collection("notifications").add({
      userId,
      title,
      description,
      category,
      link,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    let emailResult = null;
    if (sendEmailFlag && user.email) {
      // Check user email preferences
      const prefSnap = await db.collection("notificationPreferences").doc(userId).get();
      const prefs = prefSnap.exists ? prefSnap.data() : { emailEnabled: true };

      if (prefs.emailEnabled !== false) {
        emailResult = await sendCareerEmail({
          to: user.email,
          subject: `FreshAI: ${title}`,
          html: `<div style="font-family:sans-serif;padding:20px;background:#07111F;color:#F8FAFC;">
            <h2 style="color:#22D3EE;">${title}</h2>
            <p>${description}</p>
            <p style="color:#94A3B8;font-size:12px;">Category: ${category}</p>
          </div>`,
        });
      } else {
        emailResult = { sent: false, reason: "Email notifications are disabled in your preferences." };
      }
    }

    return NextResponse.json({ id: ref.id, emailResult });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to create notification." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const userId = String(user.userId);
    const { action, id } = await request.json();
    const db = getDb();

    if (action === "mark-all-read") {
      const snap = await db
        .collection("notifications")
        .where("userId", "==", userId)
        .where("read", "==", false)
        .get();
      const batch = db.batch();
      snap.docs.forEach((doc) => batch.update(doc.ref, { read: true }));
      await batch.commit();
      return NextResponse.json({ success: true });
    }

    if (action === "mark-read" && id) {
      const ref = db.collection("notifications").doc(id);
      const snap = await ref.get();
      if (!snap.exists || snap.data().userId !== userId) {
        return NextResponse.json({ error: "Not found." }, { status: 404 });
      }
      await ref.update({ read: true });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Update failed." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Notification ID is required." }, { status: 400 });
    }
    const db = getDb();
    const ref = db.collection("notifications").doc(id);
    const snap = await ref.get();
    if (!snap.exists || snap.data().userId !== String(user.userId)) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    await ref.delete();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Delete failed." }, { status: 500 });
  }
}
