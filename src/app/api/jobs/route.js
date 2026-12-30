import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getCurrentUser } from "@/lib/auth";
import { getDb, isFirebaseConfigured } from "@/lib/db";

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const userId = String(user.userId);
    const params = new URL(request.url).searchParams;
    const roleQuery = (params.get("role") || "").trim();

    let savedJobs = [];
    let applications = [];

    if (isFirebaseConfigured()) {
      const db = getDb();
      const [savedSnap, appSnap] = await Promise.all([
        db.collection("savedJobs").where("userId", "==", userId).get(),
        db.collection("jobApplications").where("userId", "==", userId).get(),
      ]);
      savedJobs = savedSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      applications = appSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }

    // Fetch verified live remote jobs from Remotive public API (no fake listings)
    let liveJobs = [];
    let feedMessage = "";
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 5000);
      const url = roleQuery
        ? `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(roleQuery)}&limit=15`
        : "https://remotive.com/api/remote-jobs?category=software-dev&limit=15";
      const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
      clearTimeout(t);

      if (res.ok) {
        const json = await res.json();
        liveJobs = (json.jobs || []).map((j) => ({
          id: String(j.id),
          title: j.title,
          company: j.company_name,
          location: j.candidate_required_location || "Remote",
          jobType: j.job_type || "Full-time",
          salary: j.salary || "Not disclosed",
          skills: (j.tags || []).slice(0, 6),
          listedAt: j.publication_date,
          applyUrl: j.url,
          source: "Remotive (Verified Public Feed)",
        }));
      } else {
        feedMessage = "Live job feed returned an error. Showing saved jobs only.";
      }
    } catch {
      feedMessage =
        "Live job feed is currently unreachable. Connect your network or check back shortly—no fake listings are shown.";
    }

    return NextResponse.json({ liveJobs, savedJobs, applications, feedMessage });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to load jobs." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    if (!isFirebaseConfigured()) {
      return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
    }

    const body = await request.json();
    const { action, job, status = "Applied" } = body;
    const userId = String(user.userId);
    const db = getDb();

    if (action === "save" && job?.id) {
      const docId = `${userId}_${job.id}`;
      await db.collection("savedJobs").doc(docId).set({
        userId,
        jobId: String(job.id),
        title: job.title,
        company: job.company,
        location: job.location,
        applyUrl: job.applyUrl,
        savedAt: FieldValue.serverTimestamp(),
      });
      return NextResponse.json({ message: "Job saved." });
    }

    if (action === "apply" && job?.id) {
      const docId = `${userId}_${job.id}`;
      await db.collection("jobApplications").doc(docId).set({
        userId,
        jobId: String(job.id),
        title: job.title,
        company: job.company,
        location: job.location,
        applyUrl: job.applyUrl,
        status,
        appliedAt: FieldValue.serverTimestamp(),
      });
      return NextResponse.json({ message: "Application tracked." });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Job action failed." }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getCurrentUser();
    if (!user?.userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const { docId, collectionName } = await request.json();
    if (!docId || !["savedJobs", "jobApplications"].includes(collectionName)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const db = getDb();
    const ref = db.collection(collectionName).doc(docId);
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
