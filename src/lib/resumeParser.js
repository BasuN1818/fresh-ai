import mammoth from "mammoth";
import { GoogleGenAI } from "@google/genai";
import { withGeminiRetry } from "./ai";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export async function parseResumeFile(file) {
  if (!file || typeof file !== "object" || file.size === 0) {
    throw new Error("Please upload a valid resume or document file.");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Uploaded file must be under 5 MB.");
  }

  const name = (file.name || "").toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  if (name.endsWith(".txt")) {
    const text = buffer.toString("utf8").trim();
    if (!text) throw new Error("The uploaded TXT file is empty.");
    return { text: text.slice(0, 25000), pdfPart: null, imagePart: null, fileName: file.name };
  }

  if (name.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    const text = (result.value || "").trim();
    if (!text) {
      throw new Error("Could not extract text from this DOCX file. Please try another file.");
    }
    return { text: text.slice(0, 25000), pdfPart: null, imagePart: null, fileName: file.name };
  }

  if (name.endsWith(".doc")) {
    const raw = buffer.toString("latin1").replace(/[^\x20-\x7E\r\n]+/g, " ");
    const cleaned = raw.replace(/\s+/g, " ").trim();
    if (cleaned.length < 80) {
      throw new Error(
        "Legacy binary .doc could not be parsed reliably. Please save as .docx or .pdf and re-upload."
      );
    }
    return { text: cleaned.slice(0, 25000), pdfPart: null, imagePart: null, fileName: file.name };
  }

  if (name.endsWith(".pdf")) {
    return {
      text: "",
      pdfPart: {
        inlineData: {
          data: buffer.toString("base64"),
          mimeType: "application/pdf",
        },
      },
      imagePart: null,
      fileName: file.name,
    };
  }

  const imageExts = [".png", ".jpg", ".jpeg", ".webp"];
  const matchedImg = imageExts.find((ext) => name.endsWith(ext));
  if (matchedImg) {
    const mimeType = matchedImg === ".png" ? "image/png" : matchedImg === ".webp" ? "image/webp" : "image/jpeg";
    return {
      text: "",
      pdfPart: null,
      imagePart: {
        inlineData: {
          data: buffer.toString("base64"),
          mimeType,
        },
      },
      fileName: file.name,
    };
  }

  throw new Error("Unsupported file format. Please upload PDF, DOCX, DOC, TXT, or an image (PNG/JPG/WEBP).");
}

export async function extractDocumentTextForChat(file) {
  const parsed = await parseResumeFile(file);
  if (parsed.text) {
    return { text: parsed.text, fileName: parsed.fileName };
  }

  const mediaPart = parsed.pdfPart || parsed.imagePart;
  if (!mediaPart) {
    throw new Error("Could not extract readable content from the uploaded file.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "PDF and image extraction requires GEMINI_API_KEY to be configured on the server. Please upload a DOCX or TXT file, or configure GEMINI_API_KEY."
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const extracted = await withGeminiRetry(async () => {
    const response = await ai.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      contents: [
        mediaPart,
        "Extract ALL readable text from this document accurately (including multi-page sections, education, skills, projects, experience, certifications, achievements, and tables). If it is a scanned document, perform OCR. Return ONLY the extracted plain text. If the document is completely unreadable or blank, reply with: UNREADABLE_DOCUMENT",
      ],
    });
    return (response?.text || "").trim();
  });

  if (!extracted || extracted === "UNREADABLE_DOCUMENT" || extracted.length < 20) {
    throw new Error(
      "This PDF/image appears to be blank or unreadable. Please upload a clearer PDF, DOCX, or TXT file."
    );
  }

  return { text: extracted.slice(0, 25000), fileName: parsed.fileName };
}
