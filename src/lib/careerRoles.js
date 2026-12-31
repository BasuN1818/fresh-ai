export const CUSTOM_ROLE_OPTION = "Other / Enter Custom Role";

export const CAREER_ROLE_CATEGORIES = [
  {
    category: "Software Development",
    roles: [
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "React Developer",
      "Next.js Developer",
      "Java Developer",
      "Python Developer",
      "Node.js Developer",
      "Mobile App Developer",
      "Software Engineer",
    ],
  },
  {
    category: "Cybersecurity",
    roles: [
      "Cybersecurity Analyst",
      "Security Engineer",
      "Ethical Hacker",
      "Penetration Tester",
      "SOC Analyst",
      "Network Security Engineer",
      "Application Security Engineer",
      "Cloud Security Engineer",
      "Digital Forensics Analyst",
      "Information Security Analyst",
    ],
  },
  {
    category: "AI & Data",
    roles: [
      "AI Engineer",
      "Machine Learning Engineer",
      "Generative AI Engineer",
      "Data Analyst",
      "Data Scientist",
      "Data Engineer",
      "Business Intelligence Analyst",
      "NLP Engineer",
    ],
  },
  {
    category: "Cloud & DevOps",
    roles: [
      "DevOps Engineer",
      "Cloud Engineer",
      "AWS Cloud Engineer",
      "Azure Cloud Engineer",
      "Google Cloud Engineer",
      "Site Reliability Engineer",
      "Cloud Architect",
    ],
  },
  {
    category: "Networking & IT",
    roles: [
      "Network Engineer",
      "System Administrator",
      "IT Support Engineer",
      "Database Administrator",
      "IT Security Specialist",
    ],
  },
  {
    category: "Design",
    roles: [
      "UI Designer",
      "UX Designer",
      "UI/UX Designer",
      "Product Designer",
      "Graphic Designer",
    ],
  },
  {
    category: "Other Career Paths",
    roles: [
      "Business Analyst",
      "Product Manager",
      "QA Engineer",
      "Automation Tester",
      "Technical Writer",
      "Digital Marketing Specialist",
    ],
  },
];

export const ALL_CAREER_ROLES = Array.from(
  new Set(CAREER_ROLE_CATEGORIES.flatMap((c) => c.roles))
);

export function isPredefinedRole(role) {
  return ALL_CAREER_ROLES.includes(role);
}
