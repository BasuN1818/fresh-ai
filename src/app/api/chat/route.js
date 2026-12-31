import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateAIChat } from "@/lib/ai";
import { extractDocumentTextForChat } from "@/lib/resumeParser";
import { fetchPublicUrlSafely } from "@/lib/urlFetcher";
import { buildFeatureGuidanceContext } from "@/lib/featureRouter";

const BASE_SYSTEM_PROMPT = `
You are FreshAI's Career Assistant for Indian freshers, college students, and job seekers.

STRICT CAREER GUARD:
- Handle ONLY: job search, job recommendations, career planning, resume creation & ATS analysis, interview preparation, technical interview questions, programming/project/skills development, portfolio improvement, job applications, and FreshAI platform features.
- If the user asks about unrelated topics (cooking, entertainment, politics, personal chit-chat, etc.), reply ONLY with:
  "I'm FreshAI's Career Assistant. I can help you with job recommendations, resumes, interviews, career planning and professional development. Let's focus on your career goals!"

FRESHAI PLATFORM FEATURES (Use ONLY these exact clickable markdown links when guiding users):
- [Overview](/dashboard)
- [AI Career Chat](/dashboard?tab=chat)
- [AI Interview Practice](/dashboard/interview) (Real-time voice & video mock interview with AI feedback & scoring)
- [ATS Resume Builder & Analyzer](/dashboard/resume) (Build ATS-ready resumes, export PDF, and run weighted ATS analysis against job descriptions)
- [My Career Profile](/dashboard/profile) (Upload resume to auto-fill profile & save career preferences)
- [Career Recommendations](/dashboard/recommendations) (AI role suitability & personalized learning roadmap)
- [Job Recommendations & Tracker](/dashboard/job-recommendations) (Verified remote job feed, saved jobs & application tracker)
- [Skill Gap Analyzer](/dashboard/skill-gap) (Analyze resume & portfolio URL against target roles)
- [Notifications](/dashboard/notifications)
- [Settings](/dashboard/settings)

INTELLIGENT JOB RECOMMENDATION WORKFLOW:
1. When the user asks for job recommendations:
   - Check the "SAVED CANDIDATE PROFILE / RESUME" and conversation history first.
   - If sufficient career info (skills/resume + preferred role + experience level) is MISSING, do NOT give generic job recommendations. Conversationally ask for the missing details ONE question at a time (e.g., resume PDF/DOCX, preferred role, experience level, preferred location/remote, key skills, optional portfolio/GitHub URL). Never ask for info already provided!
   - Once you have sufficient info, first present a clear structured Career Profile Summary (technical skills, languages, frameworks, projects, education, experience level, strengths & gaps—never inventing qualifications).
   - Then recommend jobs ONLY from the "VERIFIED LIVE JOB FEED" provided in context (ranked as Strong match, Possible match, or Skill-building opportunity, with Job title, Company, Location, Experience, Required skills, Why it matches, Missing skills, and Application link). Never invent companies, salaries, or links. If no verified feed is available, say so honestly and suggest search criteria plus [Job Recommendations](/dashboard/job-recommendations).

STYLE:
- Ask one useful question at a time. Be concise, practical, and professional.
`.trim();

function validId(id) {
  return typeof id === "string" && /^[a-f0-9-]{36}$/i.test(id);
}

function timestampValue(timestamp) {
  return timestamp?.toMillis?.() || 0;
}

function makeTitle(message) {
  const clean = (message || "New Chat")
    .replace(/\[Attached.*?\]/g, "")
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
  return { status: error?.status || 500, message: msg || fallbackMessage };
}

async function getOwnedChat(userId, chatId) {
  if (!validId(chatId)) return null;
  const ref = db.collection("chats").doc(chatId);
  const snap = await ref.get();
  if (!snap.exists || snap.data().userId !== userId) return null;
  return { ref, data: snap.data() };
}

async function fetchVerifiedJobsForChat(searchQuery) {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 5000);
    const url = searchQuery
      ? `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(searchQuery)}&limit=8`
      : "https://remotive.com/api/remote-jobs?category=software-dev&limit=8";
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    clearTimeout(t);
    if (!res.ok) return null;
    const json = await res.json();
    const jobs = (json.jobs || []).slice(0, 8).map((j) => ({
      title: j.title,
      company: j.company_name,
      location: j.candidate_required_location || "Remote",
      jobType: j.job_type || "Full-time",
      skills: (j.tags || []).slice(0, 6).join(", "),
      url: j.url,
      listedAt: j.publication_date,
    }));
    return jobs;
  } catch {
    return null;
  }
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
    console.error("Chat GET error:", error.message);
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

    // 1. Extract uploaded document (PDF, DOCX, DOC, TXT, image)
    let fileContext = "";
    if (file && typeof file === "object" && file.size > 0) {
      const extracted = await extractDocumentTextForChat(file);
      fileContext = `\n\n[Uploaded Document (${extracted.fileName})]:\n${extracted.text.slice(0, 14000)}`;

      // Persist extracted resume text securely under userId for future turns
      await db.collection("resumes").doc(userId).set(
        {
          userId,
          fileName: extracted.fileName,
          rawText: extracted.text.slice(0, 20000),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    // 2. Safely fetch any public portfolio/GitHub URLs mentioned in message
    let urlContext = "";
    const urlMatches = message.match(/https?:\/\/[^\s)]+/gi) || [];
    for (const rawUrl of urlMatches.slice(0, 2)) {
      const fetched = await fetchPublicUrlSafely(rawUrl);
      if (fetched.ok) {
        urlContext += `\n\n[Fetched Public URL (${fetched.url})]:\n${fetched.content}`;
      } else {
        urlContext += `\n\n[URL Access Note (${rawUrl})]: ${fetched.reason}`;
      }
    }

    // 3. Load authenticated user's saved profile & resume for memory across turns
    const [profileSnap, resumeSnap] = await Promise.all([
      db.collection("careerProfiles").doc(userId).get(),
      db.collection("resumes").doc(userId).get(),
    ]);

    let candidateContext = "";
    if (profileSnap.exists) {
      const p = profileSnap.data();
      candidateContext += `\nSAVED CAREER PROFILE:\nName: ${p.fullName || "N/A"}, Education: ${p.education || "N/A"} (${p.degreeSpecialization || ""}), Skills: ${p.technicalSkills || p.programmingLanguages || "N/A"}, Frameworks: ${p.frameworks || "N/A"}, Preferred Roles: ${p.preferredRoles || "N/A"}, Location: ${p.preferredLocations || "N/A"} (${p.workMode || "Any"}), Experience: ${p.experienceLevel || "Fresher"}`;
    }
    if (!fileContext && resumeSnap.exists && resumeSnap.data().rawText) {
      candidateContext += `\nPREVIOUSLY UPLOADED RESUME (${resumeSnap.data().fileName || "Resume"}):\n${resumeSnap.data().rawText.slice(0, 6000)}`;
    }

    // 4. Live job research when user asks for job recommendations
    let liveJobsContext = "";
    if (/\b(job|jobs|vacancy|vacancies|internship|internships|hiring|apply|recommend)\b/i.test(message)) {
      const roleHint =
        profileSnap.exists && profileSnap.data().preferredRoles
          ? profileSnap.data().preferredRoles.split(",")[0].trim()
          : "";
      const liveJobs = await fetchVerifiedJobsForChat(roleHint);
      if (liveJobs && liveJobs.length > 0) {
        liveJobsContext = `\nVERIFIED LIVE JOB FEED (Remotive Remote Jobs — ONLY recommend from this list if matching, never invent jobs):\n${liveJobs
          .map(
            (j, idx) =>
              `${idx + 1}. ${j.title} | Company: ${j.company} | Location: ${j.location} | Type: ${j.jobType} | Skills: ${j.skills} | Link: ${j.url}`
          )
          .join("\n")}`;
      } else {
        liveJobsContext =
          "\nVERIFIED LIVE JOB FEED: Currently unavailable. Tell the user honestly and suggest search criteria plus [Job Recommendations](/dashboard/job-recommendations).";
      }
    }

    const userContent = `${message}${fileContext}${urlContext}`.trim();

    const historySnap = await db
      .collection("messages")
      .where("userId", "==", userId)
      .where("chatId", "==", chatId)
      .get();

    const historyMessages = historySnap.docs
      .map((doc) => doc.data())
      .sort((a, b) => timestampValue(a.createdAt) - timestampValue(b.createdAt))
      .slice(-12)
      .map((m) => ({
        role: m.role === "model" ? "assistant" : "user",
        content: m.content,
      }));

    const featureContext = buildFeatureGuidanceContext(message);

    const fullSystemPrompt = [
      BASE_SYSTEM_PROMPT,
      featureContext,
      candidateContext,
      liveJobsContext,
    ]
      .filter(Boolean)
      .join("\n\n");

    const reply = await generateAIChat({
      messages: [
        { role: "system", content: fullSystemPrompt },
        ...historyMessages,
        { role: "user", content: userContent },
      ],
    });

    await db.collection("messages").add({
      userId,
      chatId,
      role: "user",
      content: message + (file?.name ? `\n[Attached: ${file.name}]` : ""),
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
      ownedChat.data.title === "New Chat" ? makeTitle(message || file?.name) : ownedChat.data.title;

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
    console.error("Chat POST error:", error.message);
    const formatted = formatFirestoreError(error, "AI service is unavailable.");
    return NextResponse.json({ error: formatted.message }, { status: formatted.status });
  }
}
