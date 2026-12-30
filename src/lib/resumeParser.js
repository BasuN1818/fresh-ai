import mammoth from "mammoth";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function parseResumeFile(file) {
  if (!file || typeof file !== "object" || file.size === 0) {
    throw new Error("Please upload a valid resume file.");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Resume file must be under 5 MB.");
  }

  const name = (file.name || "").toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  if (name.endsWith(".txt")) {
    const text = buffer.toString("utf8").trim();
    if (!text) throw new Error("The uploaded TXT file is empty.");
    return { text: text.slice(0, 25000), pdfPart: null, fileName: file.name };
  }

  if (name.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    const text = (result.value || "").trim();
    if (!text) {
      throw new Error("Could not extract text from this DOCX file. Please try another file.");
    }
    return { text: text.slice(0, 25000), pdfPart: null, fileName: file.name };
  }

  if (name.endsWith(".doc")) {
    // Legacy binary .doc fallback: extract printable ASCII/UTF-8 runs
    const raw = buffer.toString("latin1").replace(/[^\x20-\x7E\r\n]+/g, " ");
    const cleaned = raw.replace(/\s+/g, " ").trim();
    if (cleaned.length < 80) {
      throw new Error(
        "Legacy binary .doc could not be parsed reliably. Please save as .docx or .pdf and re-upload."
      );
    }
    return { text: cleaned.slice(0, 25000), pdfPart: null, fileName: file.name };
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
      fileName: file.name,
    };
  }

  throw new Error("Unsupported file format. Please upload PDF, DOCX, DOC, or TXT.");
}
