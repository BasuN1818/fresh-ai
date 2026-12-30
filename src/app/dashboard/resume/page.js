"use client";

import DashboardShell from "@/components/DashboardShell";
import ResumePanel from "../components/ResumePanel";

export default function ResumePage() {
  return (
    <DashboardShell
      title="Resume Builder & ATS Analyzer"
      subtitle="Create a clean, ATS-friendly fresher resume with live preview"
    >
      <ResumePanel />
    </DashboardShell>
  );
}
