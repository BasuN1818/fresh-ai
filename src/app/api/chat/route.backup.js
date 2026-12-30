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

Your responsibilities:
1. Help users create and improve resumes.
2. Explain ATS resume formatting.
3. Suggest suitable career paths and skills.
4. Help users prepare for technical and HR interviews.
5. Ask mock interview questions and evaluate answers.
6. Explain job requirements and company information.
7. Recommend learning resources.
8. Analyze uploaded resumes, documents and images.

Rules:
- Use simple, friendly language.
- Give practical examples.
- Ask one question at a time.
- Never invent job vacancies or company information.
- Clearly explain when information needs verification.
- Give constructive and encouraging feedback.
- Never promise that a user will get a job.
- When analyzing resumes, identify strengths and areas to improve.
`;

function validVisitorId(id) {
  return typeof id === "string" && /^[a-f0-9-]{36}$/i.test(id);
}

function timestampValue(timestamp) {
  return timestamp?.toMillis?.() || 0;
}

export async function GET(request) {
  try {
    const visitorId = new URL(request.url).searchParams.get("visitorId");

    if (!validVisitorId(visitorId)) {
      return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
    }

    const snapshot = await db
      .collection("messages")
      .where("visitorId", "==", visitorId)
      .get();

    const messages = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-100)
      .map(({ role, content }) => ({ role, content }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("History error:", error);
    return NextResponse.json(
      { error: "Could not load chat history." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();

    const message = formData.get("message") || "";
    const visitorId = formData.get("visitorId");
    const file = formData.get("file");

    if (!validVisitorId(visitorId)) {
      return NextResponse.json({ error: "Invalid visitor ID." }, { status: 400 });
    }

    if (typeof message !== "string" || message.length > 5000) {
      return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    }

    const hasMessage = message.trim().length > 0;
    const hasFile = file instanceof File && file.size > 0;

    if (!hasMessage && !hasFile) {
      return NextResponse.json(
        { error: "Enter a message or attach a file." },
        { status: 400 }
      );
    }

    if (hasFile && file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File is too large. Maximum file size is 10 MB." },
        { status: 400 }
      );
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
        return NextResponse.json(
          { error: "Unsupported file. Upload PDF, DOCX, TXT, JPG, PNG or WEBP." },
          { status: 400 }
        );
      }

      attachmentLabel = `\n[Attached file: ${filename}]`;
    }

    const userContent =
      (hasMessage ? message.trim() : "Please analyze my attached file.") +
      attachmentLabel;

    const collection = db.collection("messages");

    await collection.add({
      visitorId,
      role: "user",
      content: userContent,
      createdAt: FieldValue.serverTimestamp(),
    });

    const snapshot = await collection
      .where("visitorId", "==", visitorId)
      .get();

    const previous = snapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-12);

    const history = previous.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    // Add the actual attachment to the current user's message.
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

    const answer =
      response.text || "Sorry, I could not create an answer. Try again.";

    await collection.add({
      visitorId,
      role: "assistant",
      content: answer,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Chat error:", error);

    return NextResponse.json(
      { error: "AI service is unavailable. Check the server logs." },
      { status: 500 }
    );
  }
}
