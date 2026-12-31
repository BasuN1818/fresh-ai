export const FRESHAI_FEATURES = [
  {
    id: "resume_builder",
    name: "Resume Builder",
    route: "/dashboard/resume",
    summary: "Step-by-step fresher resume builder with live preview, templates, and PDF/print export.",
    steps: [
      "Open [Resume Builder](/dashboard/resume).",
      "Fill in Personal & Links, Summary & Education, Skills & Projects, and Experience.",
      "Choose ATS Classic or Modern Clean template and click Export / Print PDF.",
    ],
    patterns: [
      /\b(make|build|create|write|generate|draft|design)\b.*\b(resume|resme|reusme|cv)\b/i,
      /\b(resume|cv)\s*(builder|maker|creator|template)\b/i,
      /\bdownload\b.*\b(resume|cv|pdf)\b/i,
    ],
  },
  {
    id: "ats_analyzer",
    name: "ATS Resume Analyzer",
    route: "/dashboard/resume",
    summary: "Weighted ATS match analysis comparing your resume against a job description with keyword evidence.",
    steps: [
      "Open [ATS Resume Analyzer](/dashboard/resume) and switch to the ATS Resume Analyzer tab.",
      "Upload your PDF, DOCX, DOC, or TXT resume.",
      "Enter the job title/description and click Analyze Resume Against Job.",
    ],
    patterns: [
      /\b(ats|applicant tracking)\b/i,
      /\b(check|test|scan|score|analy[sz]e|review|improve|fix)\b.*\b(resume|resme|cv)\b/i,
      /\b(resume|cv)\s*(score|check|review|audit|analyzer)\b/i,
    ],
  },
  {
    id: "interview_practice",
    name: "AI Interview Practice",
    route: "/dashboard/interview",
    summary: "Real-time voice & video mock interview with AI feedback, follow-up questions, and scoring.",
    steps: [
      "Open [AI Interview Practice](/dashboard/interview).",
      "Select your target job role, difficulty, and interview type (HR, Technical, Behavioral, Mixed).",
      "Click Start Interview, allow camera/mic access, and answer questions aloud or via text.",
    ],
    patterns: [
      /\b(interviews?|intervew|interviw|mock|hr questions?|technical round|crack.*interviews?|prepare.*interviews?)\b/i,
      /\binterview\s*(me|practice|prep|preparation|simulator)\b/i,
    ],
  },
  {
    id: "skill_gap",
    name: "Skill Gap Analyzer",
    route: "/dashboard/skill-gap",
    summary: "Compares your uploaded resume and optional portfolio URL against a target fresher role.",
    steps: [
      "Open [Skill Gap Analyzer](/dashboard/skill-gap).",
      "Select your target role and upload your resume (or paste your portfolio URL/skills).",
      "Click Run AI Skill Gap Analysis to view matched skills, missing skills, and a learning roadmap.",
    ],
    patterns: [
      /\b(skill\s*gap|missing\s*skills?|what\s*skills?.*(need|missing|learn)|skills?\s*assessment|analy[sz]e.*skills?)\b/i,
      /\bskil\s*gap\b/i,
    ],
  },
  {
    id: "career_profile",
    name: "My Career Profile",
    route: "/dashboard/profile",
    summary: "Upload a resume to auto-extract and edit your education, skills, projects, and job preferences.",
    steps: [
      "Open [My Career Profile](/dashboard/profile).",
      "Click Upload Resume to auto-fill your details, or edit the fields manually.",
      "Click Save Career Profile to store it for personalized recommendations.",
    ],
    patterns: [
      /\b(career\s*profile|my\s*profile|update\s*profile|edit\s*profile|improve.*profile|complete.*profile|profil)\b/i,
    ],
  },
  {
    id: "career_recommendations",
    name: "Career Recommendations",
    route: "/dashboard/recommendations",
    summary: "AI career advisor that suggests suitable fresher roles (Qualified Now vs Target After Upskilling).",
    steps: [
      "Save your details in [My Career Profile](/dashboard/profile) first.",
      "Open [Career Recommendations](/dashboard/recommendations) and click Generate Recommendations.",
      "Review suitability scores, missing skills, and suggested projects.",
    ],
    patterns: [
      /\b(which\s*(role|career)|career\s*(path|option|recommendation|guidance|advice)|suitable\s*role|what\s*role\s*suits)\b/i,
    ],
  },
  {
    id: "job_recommendations",
    name: "Job Recommendations & Tracker",
    route: "/dashboard/job-recommendations",
    summary: "Browse verified remote job listings, save jobs, and track your application status.",
    steps: [
      "Open [Job Recommendations & Tracker](/dashboard/job-recommendations).",
      "Search by role/skill or filter by location.",
      "Save jobs, click Track to log applications, or click Apply to open the verified listing.",
    ],
    patterns: [
      /\b(find|search|show|recommend|get|looking\s*for)\b.*\b(job|jobs|intern|internship|opening|vacancy|vacancies)\b/i,
      /\b(saved\s*jobs?|application\s*tracker|track\s*application|job\s*suggestions?)\b/i,
    ],
  },
  {
    id: "notifications",
    name: "Notifications",
    route: "/dashboard/notifications",
    summary: "In-app notification centre and email alerts for career updates.",
    steps: [
      "Open [Notifications](/dashboard/notifications) (or click the bell icon in the top bar).",
      "Filter by All, Unread, Jobs, Interviews, Resume, or Account.",
      "Mark alerts as read, delete old alerts, or send a test notification.",
    ],
    patterns: [
      /\b(notification|notifications|notif|alert|alerts|unread\s*messages?)\b/i,
    ],
  },
  {
    id: "settings",
    name: "Settings",
    route: "/dashboard/settings",
    summary: "Manage account details, uploaded resume removal, email/notification preferences, password, and account deletion.",
    steps: [
      "Open [Settings](/dashboard/settings).",
      "Update your name, email/digest preferences, or password.",
      "Use Resume Management or Delete My Account if needed.",
    ],
    patterns: [
      /\b(setting|settings|seting|change\s*password|reset\s*password|email\s*preferences?|delete\s*(my\s*)?account|privacy)\b/i,
    ],
  },
  {
    id: "overview",
    name: "Dashboard Overview",
    route: "/dashboard",
    summary: "Your main student workspace showing profile completion, resume status, and quick actions.",
    steps: [
      "Open [Dashboard Overview](/dashboard) to view your progress summary and recent conversations.",
    ],
    patterns: [
      /\b(dashboard\s*overview|home\s*dashboard|main\s*dashboard)\b/i,
    ],
  },
  {
    id: "auth",
    name: "Login & Registration",
    route: "/login",
    summary: "Sign in or create a FreshAI account using Email/Password or Google.",
    steps: [
      "Visit [Login](/login) or [Register](/register).",
      "Sign in with your email/password or click Continue with Google.",
    ],
    patterns: [
      /\b(how\s*to\s*(log\s*in|sign\s*in|register|sign\s*up)|login\s*page|register\s*page|create\s*account)\b/i,
    ],
  },
];

export function detectFeatureIntent(message) {
  const text = String(message || "").trim();
  if (!text) return [];

  const matches = [];
  for (const feat of FRESHAI_FEATURES) {
    if (feat.patterns.some((rx) => rx.test(text))) {
      matches.push(feat);
    }
  }
  return matches;
}

export function buildFeatureGuidanceContext(message) {
  const matched = detectFeatureIntent(message);
  if (matched.length === 0) return "";

  const lines = matched.map(
    (f) =>
      `- Feature: ${f.name} | Exact Markdown Link: [${f.name}](${f.route})\n  Description: ${f.summary}\n  Steps: ${f.steps.join(" ")}`
  );

  return `MATCHED FRESHAI FEATURES FOR THIS MESSAGE (Include the exact clickable Markdown link(s) below, explain what the feature does, and give clear step-by-step instructions. If the user can also do it directly here in chat, offer that too):\n${lines.join("\n")}`;
}
