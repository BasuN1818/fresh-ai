"use client";

import DashboardShell from "@/components/DashboardShell";
import InterviewPanel from "../components/InterviewPanel";

export default function InterviewPage() {
  return (
    <DashboardShell
      title="AI Live Interview & Prep"
      subtitle="Practice structured HR and technical rounds or preview the live interview UI"
    >
      <InterviewPanel />
    </DashboardShell>
  );
}
