
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { FieldValue } from "firebase-admin/firestore";
import mammoth from "mammoth";
import db from "@/lib/db";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const SYSTEM_PROMPT = `
You are Fresh AI, a friendly career assistant for freshers,
college students, and recent graduates.

Help with resumes, ATS, career paths, skills, technical and HR interviews,
job requirements, company information, learning resources, and uploaded files.

Use simple language, practical examples, and constructive feedback.
Ask one question at a time. Never invent job vacancies or promise employment.
`;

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

  return clean.length >  forty ? clean.slice(0, 40) + "..." : clean || "New Chat";
}

const forty = 40;

async function getOwnedChat(visitorId, chatId) {
  if (!validId(chatId)) return null;

  const ref = db.collection("chats").doc(chatId);
  const snap = await ref.get();

  if (!snap.exists || snap.data().visitorId !== visitorId) return null;

  return { ref, data: snap.data() };
}

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    const visitorId = params.get("visitorId");
    const action = params.get("action");
    const chatId = params.get("chatId");

    if (!validId(visitorId)) {
      return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
    }

    if (action === "chats") {
      const chatsRef = db.collection("chats");
      let snapshot = await chatsRef
        .where("visitorId", "==", visitorId)
        .get();

      // Preserve old messages by moving them into an initial conversation.
      if (snapshot.empty) {
        const legacy = await db.collection("messages")
          .where("visitorId", "==", visitorId)
          .get();

        const newChatId = crypto.randomUUID();
        const chatRef = chatsRef.doc(newChatId);
        const batch = db.batch();

        batch.set(chatRef, {
          visitorId,
          title: "Previous Chat",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        legacy.docs.forEach((doc) => {
          batch.update(doc.ref, { chatId: newChatId });
        });

        await batch.commit();

        snapshot = await chatsRef
          .where("visitorId", "==", visitorId)
          .get();
      }

      // A first-time visitor gets an empty conversation.
      if (snapshot.empty) {
        const newChatId = crypto.randomUUID();

        await chatsRef.doc(newChatId).set({
          visitorId,
          title: "New Chat",
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        snapshot = await chatsRef
          .where("visitorId", "==", visitorId)
          .get();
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

    const ownedChat = await getOwnedChat(visitorId, chatId);

    if (!ownedChat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    const snapshot = await db.collection("messages")
      .where("visitorId", "==", visitorId)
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
    return NextResponse.json({ error: "Could not load chats." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (request.headers.get("content-type")?.includes("application/json")) {
      const body = await request.json();
      const { action, visitorId } = body;

      if (action !== "create-chat" || !validId(visitorId)) {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
      }

      const chatId = crypto.randomUUID();

      await db.collection("chats").doc(chatId).set({
        visitorId,
        title: "New Chat",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({ chatId, title: "New Chat" });
    }

    const formData = await request.formData();
    const message = formData.get("message") || "";
    const visitorId = formData.get("visitorId");
    const chatId = formData.get("chatId");
    const file = formData.get("file");

    if (!validId(visitorId) || !validId(chatId)) {
      return NextResponse.json({ error: "Invalid visitor or chat ID." }, { status: 400 });
    }

    if (typeof message !== "string" || message.length > 5000) {
      return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    }

    const ownedChat = await getOwnedChat(visitorId, chatId);

    if (!ownedChat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    const hasMessage = message.trim().length > 0;
    const hasFile = file instanceof File && file.size > 0;

    if (!hasMessage && !hasFile) {
      return NextResponse.json({ error: "Enter a message or attach a file." }, { status: 400 });
    }

    if (hasFile && file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Maximum file size is 10 MB." }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing.");
    }

    let attachmentParts = [];
    let attachmentLabel = "";

    if (hasFile) {
      const filename = file.name || "attachment";
      const extension = filename.split(".").pop().toLowerCase();
      const buffer = Buffer.from(await file.arrayBuffer());

      if (["jpg", "jpeg", "png", "webp"].includes(extension)) {
        const mimeTypes = {
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          png: "image/png",
          webp: "image/webp",
        };

        attachmentParts.push({
          inlineData: {
            mimeType: mimeTypes[extension],
            data: buffer.toString("base64"),
          },
        });
      } else if (extension === "pdf") {
        attachmentParts.push({
          inlineData: {
            mimeType: "application/pdf",
            data: buffer.toString("base64"),
          },
        });
      } else if (extension === "docx") {
        const result = await mammoth.extractRawText({ buffer });
        attachmentParts.push({
          text: `Extracted text from ${filename}:\n${result.value}`,
        });
      } else if (extension === "txt") {
        attachmentParts.push({
          text: `Contents of ${filename}:\n${buffer.toString("utf8")}`,
        });
      } else {
        return NextResponse.json({
          error: "Unsupported file. Upload PDF, DOCX, TXT, JPG, PNG or WEBP.",
        }, { status: 400 });
      }

      attachmentLabel = `\n[Attached file: ${filename}]`;
    }

    const userContent =
      (hasMessage ? message.trim() : "Please analyze my attached file.") +
      attachmentLabel;

    const collection = db.collection("messages");

    await collection.add({
      visitorId,
      chatId,
      role: "user",
      content: userContent,
      createdAt: FieldValue.serverTimestamp(),
    });

    const snapshot = await collection
      .where("visitorId", "==", visitorId)
      .where("chatId", "==", chatId)
      .get();

    const previous = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-12);

    const history = previous.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    const lastUserMessage = [...history].reverse().find(
      (item) => item.role === "user"
    );

    if (lastUserMessage && attachmentParts.length) {
      lastUserMessage.parts.push(...attachmentParts);
    }

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      contents: history,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 1500,
      },
    });

    const answer = response.text || "Sorry, I could not create an answer. Try again.";

    await collection.add({
      visitorId,
      chatId,
      role: "assistant",
      content: answer,
      createdAt: FieldValue.serverTimestamp(),
    });

    const title = ownedChat.data.title === "New Chat"
      ? makeTitle(userContent)
      : ownedChat.data.title;

    await ownedChat.ref.update({
      title,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ answer, title });
  } catch (error) {
    console.error("Chat POST error:", error);
    return NextResponse.json(
      { error: "AI service is unavailable. Check the server logs." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { visitorId, chatId, title } = await request.json();

    if (!validId(visitorId) || !validId(chatId) ||
        typeof title !== "string" || !title.trim() || title.length > 60) {
      return NextResponse.json({ error: "Invalid chat details." }, { status: 400 });
    }

    const chat = await getOwnedChat(visitorId, chatId);

    if (!chat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    await chat.ref.update({
      title: title.trim(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Chat rename error:", error);
    return NextResponse.json({ error: "Could not rename chat." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { visitorId, chatId } = await request.json();

    if (!validId(visitorId) || !validId(chatId)) {
      return NextResponse.json({ error: "Invalid chat details." }, { status: 400 });
    }

    const chat = await getOwnedChat(visitorId, chatId);

    if (!chat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    const messages = await db.collection("messages")
      .where("visitorId", "==", visitorId)
      .where("chatId", "==", chatId)
      .get();

    // Delete in batches so large conversations are supported.
    for (let i = 0; i < messages.docs.length; i += 400) {
      const batch = db.batch();
      messages.docs.slice(i, i + 400).forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }

    await chat.ref.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Chat delete error:", error);
    return NextResponse.json(
      { error: "Could not delete chat." },
      { status: 500 }
    );
  }
}
