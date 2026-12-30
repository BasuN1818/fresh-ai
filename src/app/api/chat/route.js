import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import mammoth from "mammoth";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { callOllamaChat } from "@/lib/ollama";

const SYSTEM_PROMPT = `
You are FreshAI, a friendly career assistant for Indian freshers,
college students, and recent graduates.

Help ONLY with resumes, ATS, career paths, skills, portfolios, technical and HR interviews,
job requirements, placement preparation, and uploaded career documents.
If a user asks unrelated questions, politely explain that FreshAI is strictly a career and job assistant.

Use simple language, practical examples, and constructive feedback.
Never invent job vacancies or promise employment.
`.trim();

function validId(id) {
  return typeof id === "string" && /^[a-f0-9-]{36}$/i.test(id);
}

function timestampValue(timestamp) {
  return timestamp?.toMillis?.() || 0;
}

function makeTitle(message) {
  const clean = (message || "New Chat")
    .replace(/\[Attached file:.*?\]/g, "")
    .trim();
  return clean.length > 40 ? clean.slice(0, 40) + "..." : clean || "New Chat";
}

function formatFirestoreError(error, fallbackMessage) {
  const msg = error?.message || "";
  if (error?.code === 7 || msg.includes("PERMISSION_DENIED")) {
    return {
      status: 503,
      message:
        "Cloud Firestore API is disabled or not initialized for project fresh-ai-758a0. Enable Cloud Firestore API in Google Cloud / Firebase Console.",
    };
  }
  return { status: 500, message: msg || fallbackMessage };
}

async function getOwnedChat(userId, chatId) {
  if (!validId(chatId)) return null;
  const ref = db.collection("chats").doc(chatId);
  const snap = await ref.get();
  if (!snap.exists || snap.data().userId !== userId) return null;
  return { ref, data: snap.data() };
}

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to access your chats." },
        { status: 401 }
      );
    }
    const userId = String(user.userId);

    const params = new URL(request.url).searchParams;
    const action = params.get("action");
    const chatId = params.get("chatId");

    if (action === "chats") {
      const chatsRef = db.collection("chats");
      let snapshot = await chatsRef.where("userId", "==", userId).get();

      if (snapshot.empty) {
        const newChatId = crypto.randomUUID();
        await chatsRef.doc(newChatId).set({
          userId,
          title: "New Chat",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        snapshot = await chatsRef.where("userId", "==", userId).get();
      }

      const chats = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          title: doc.data().title || "New Chat",
          updatedAt: timestampValue(doc.data().updatedAt),
        }))
        .sort((a, b) => b.updatedAt - a.updatedAt);

      return NextResponse.json({ chats });
    }

    if (!validId(chatId)) {
      return NextResponse.json({ error: "Invalid chat ID." }, { status: 400 });
    }

    const ownedChat = await getOwnedChat(userId, chatId);
    if (!ownedChat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    const snapshot = await db
      .collection("messages")
      .where("userId", "==", userId)
      .where("chatId", "==", chatId)
      .get();

    const messages = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-100)
      .map(({ role, content }) => ({ role, content }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Chat GET error:", error);
    const formatted = formatFirestoreError(error, "Could not load chats.");
    return NextResponse.json({ error: formatted.message }, { status: formatted.status });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to continue." },
        { status: 401 }
      );
    }
    const userId = String(user.userId);
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await request.json();
      const { action, chatId, title } = body;

      if (action === "create-chat") {
        const newChatId = crypto.randomUUID();
        await db.collection("chats").doc(newChatId).set({
          userId,
          title: "New Chat",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        return NextResponse.json({
          chat: { id: newChatId, title: "New Chat", updatedAt: Date.now() },
        });
      }

      if (action === "rename-chat") {
        if (!validId(chatId) || typeof title !== "string" || !title.trim()) {
          return NextResponse.json({ error: "Invalid chat title." }, { status: 400 });
        }
        const chat = await getOwnedChat(userId, chatId);
        if (!chat) {
          return NextResponse.json({ error: "Chat not found." }, { status: 404 });
        }
        const cleanTitle = title.trim().slice(0, 60);
        await chat.ref.update({
          title: cleanTitle,
          updatedAt: FieldValue.serverTimestamp(),
        });
        return NextResponse.json({ title: cleanTitle });
      }

      if (action === "delete-chat") {
        if (!validId(chatId)) {
          return NextResponse.json({ error: "Invalid chat ID." }, { status: 400 });
        }
        const chat = await getOwnedChat(userId, chatId);
        if (!chat) {
          return NextResponse.json({ error: "Chat not found." }, { status: 404 });
        }
        const messages = await db
          .collection("messages")
          .where("userId", "==", userId)
          .where("chatId", "==", chatId)
          .get();

        for (let i = 0; i < messages.docs.length; i += 400) {
          const batch = db.batch();
          messages.docs.slice(i, i + 400).forEach((doc) => batch.delete(doc.ref));
          await batch.commit();
        }
        await chat.ref.delete();
        return NextResponse.json({ success: true });
      }

      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    // Multipart form-data message send
    const formData = await request.formData();
    let chatId = String(formData.get("chatId") || "");
    const message = String(formData.get("message") || "").trim();
    const file = formData.get("file");

    if (!message && (!file || typeof file !== "object" || file.size === 0)) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    let ownedChat = validId(chatId) ? await getOwnedChat(userId, chatId) : null;
    if (!ownedChat) {
      chatId = crypto.randomUUID();
      await db.collection("chats").doc(chatId).set({
        userId,
        title: "New Chat",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      ownedChat = await getOwnedChat(userId, chatId);
    }

    let fileContext = "";
    if (file && typeof file === "object" && file.size > 0) {
      const name = (file.name || "").toLowerCase();
      const buffer = Buffer.from(await file.arrayBuffer());
      if (name.endsWith(".txt")) {
        fileContext = `\n\n[Attached TXT (${file.name})]:\n${buffer.toString("utf8").slice(0, 12000)}`;
      } else if (name.endsWith(".docx")) {
        const extracted = await mammoth.extractRawText({ buffer });
        fileContext = `\n\n[Attached DOCX (${file.name})]:\n${(extracted.value || "").slice(0, 12000)}`;
      } else {
        fileContext = `\n\n[Attached file: ${file.name}]`;
      }
    }

    const userContent = `${message}${fileContext}`.trim();

    const historySnap = await db
      .collection("messages")
      .where("userId", "==", userId)
      .where("chatId", "==", chatId)
      .get();

    const historyMessages = historySnap.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-10)
      .map((m) => ({
        role: m.role === "model" ? "assistant" : "user",
        content: m.content,
      }));

    const reply = await callOllamaChat({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...historyMessages,
        { role: "user", content: userContent },
      ],
    });

    await db.collection("messages").add({
      userId,
      chatId,
      role: "user",
      content: userContent,
      createdAt: FieldValue.serverTimestamp(),
    });

    await db.collection("messages").add({
      userId,
      chatId,
      role: "model",
      content: reply,
      createdAt: FieldValue.serverTimestamp(),
    });

    const title =
      ownedChat.data.title === "New Chat" ? makeTitle(message) : ownedChat.data.title;

    await ownedChat.ref.update({
      title,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      reply,
      chatId,
      chat: { id: chatId, title, updatedAt: Date.now() },
    });
  } catch (error) {
    console.error("Chat POST error:", error);
    const formatted = formatFirestoreError(error, "AI service is unavailable.");
    return NextResponse.json({ error: formatted.message }, { status: formatted.status });
  }
}
