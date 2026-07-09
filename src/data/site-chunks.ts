export type SiteKnowledgeChunk = {
  id: string;
  title: string;
  category:
    | "profile"
    | "skills"
    | "project"
    | "experience"
    | "education"
    | "contact"
    | "positioning";
  url: string;
  keywords: string[];
  content: string;
};

export const siteKnowledgeChunks: SiteKnowledgeChunk[] = [
  {
    id: "profile-overview",
    title: "Freeman profile overview",
    category: "profile",
    url: "/about",
    keywords: ["freeman", "profile", "about", "engineer", "builder", "london"],
    content:
      "Freeman is a London-based engineer focused on AI products, frontend-heavy product engineering, and practical software delivery.",
  },
  {
    id: "current-positioning",
    title: "Current positioning",
    category: "positioning",
    url: "/about",
    keywords: ["positioning", "ai", "portfolio", "builder", "product engineer"],
    content:
      "The site positions Freeman as an AI-aware product engineer and builder who ships practical assistants, prototypes, and engineering experiments.",
  },
  {
    id: "frontend-skills",
    title: "Frontend skills",
    category: "skills",
    url: "/skills",
    keywords: [
      "frontend",
      "react",
      "next.js",
      "typescript",
      "vue",
      "nuxt",
      "tailwind",
      "ui",
    ],
    content:
      "Freeman works with TypeScript, React, Next.js, Vue, Nuxt, and Tailwind CSS to build responsive product interfaces and polished user experiences.",
  },
  {
    id: "backend-cloud-skills",
    title: "Backend and cloud skills",
    category: "skills",
    url: "/skills",
    keywords: [
      "backend",
      "node",
      "laravel",
      "aws",
      "postgresql",
      "mongodb",
      "firebase",
      "supabase",
      "cloud",
    ],
    content:
      "Freeman also works with Node.js, Laravel, AWS, PostgreSQL, MongoDB, Firebase, and Supabase for APIs, infrastructure, and data-backed product systems.",
  },
  {
    id: "grounded-ai-project",
    title: "Grounded AI",
    category: "project",
    url: "/projects/grounded-ai",
    keywords: ["grounded ai", "rag", "assistant", "series", "llm", "retrieval"],
    content:
      "Grounded AI is a step-by-step engineering series that evolves a simple assistant toward a grounded retrieval workflow while keeping each day minimal and understandable.",
  },
  {
    id: "forexify-project",
    title: "Forexify project",
    category: "project",
    url: "/projects/forexify",
    keywords: [
      "forexify",
      "aws",
      "charts",
      "data visualization",
      "serverless",
      "foreign exchange",
    ],
    content:
      "Forexify is a foreign-exchange data visualization project built with AWS services, serverless workflows, and real-time charting concepts.",
  },
  {
    id: "pay4me-experience",
    title: "Pay4Me experience",
    category: "experience",
    url: "/experience/pay4me",
    keywords: [
      "pay4me",
      "frontend developer",
      "payments",
      "vue",
      "react",
      "digitalocean",
    ],
    content:
      "At Pay4Me, Freeman worked on frontend product delivery for payment flows, responsive interfaces, performance improvements, and production-facing engineering work.",
  },
  {
    id: "scholarshq-experience",
    title: "ScholarsHQ experience",
    category: "experience",
    url: "/experience/scholarshq",
    keywords: [
      "scholarshq",
      "study abroad",
      "vue",
      "nuxt",
      "laravel",
      "dashboard",
    ],
    content:
      "At ScholarsHQ, Freeman helped build and maintain study-abroad product experiences, admin tooling, and customer-facing flows using Vue and Laravel-based systems.",
  },
  {
    id: "xclusive-designs-experience",
    title: "Xclusive Designs experience",
    category: "experience",
    url: "/experience/xclusive-designs",
    keywords: [
      "xclusive designs",
      "head of engineering",
      "leadership",
      "forexify",
      "ecommerce",
      "team",
    ],
    content:
      "At Xclusive Designs, Freeman led engineering work, coordinated delivery across teams, and shipped projects including Forexify and other product builds.",
  },
  {
    id: "education",
    title: "Education",
    category: "education",
    url: "/education",
    keywords: [
      "education",
      "middlesex university",
      "aptech",
      "software engineering",
    ],
    content:
      "Freeman studied software engineering through APTECH and Middlesex University, combining formal education with hands-on product work.",
  },
  {
    id: "contact-availability",
    title: "Contact and availability",
    category: "contact",
    url: "/contact",
    keywords: [
      "contact",
      "availability",
      "hire",
      "freelance",
      "collaboration",
      "open to work",
    ],
    content:
      "Freeman is open to relevant engineering, AI product, and prototype work. The site contact details are the right place for project discussions and collaboration.",
  },
  {
    id: "ai-assistant-projects",
    title: "AI assistant projects",
    category: "project",
    url: "/projects/ai-assistants",
    keywords: [
      "assistant",
      "ai assistant",
      "agent",
      "prototype",
      "llm apps",
      "workflow",
    ],
    content:
      "A recurring theme in Freeman's work is building AI assistant prototypes with a strong focus on practical UX, grounded behavior, and clean engineering structure.",
  },
];
