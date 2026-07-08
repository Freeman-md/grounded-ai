export const siteKnowledge = {
  owner: {
    name: "Freeman",
    role: "AI engineer and product-focused software builder",
    summary:
      "Freeman builds practical AI products, prototypes, and engineering systems with a focus on shipping clean, production-minded work.",
  },
  focus: {
    specialties: [
      "LLM application development",
      "agent workflows",
      "frontend product engineering",
      "rapid product prototyping",
    ],
    currentTheme:
      "The site showcases grounded AI experiments, engineering write-ups, and hands-on product work.",
  },
  featuredProjects: [
    {
      name: "Grounded AI",
      description:
        "A 7-day engineering series that evolves a basic assistant into a grounded RAG system step by step.",
    },
    {
      name: "AI assistant prototypes",
      description:
        "Small, production-oriented assistant experiments focused on practical UX and system design.",
    },
  ],
  availability: {
    status: "Open to relevant engineering, AI product, and prototype work.",
    contact:
      "Use the contact details provided on the site for project discussions or collaboration.",
  },
} as const;

export function formatSiteKnowledge() {
  return [
    `Site owner: ${siteKnowledge.owner.name}`,
    `Role: ${siteKnowledge.owner.role}`,
    `Summary: ${siteKnowledge.owner.summary}`,
    `Specialties: ${siteKnowledge.focus.specialties.join(", ")}`,
    `Site focus: ${siteKnowledge.focus.currentTheme}`,
    "Featured projects:",
    ...siteKnowledge.featuredProjects.map(
      (project) => `- ${project.name}: ${project.description}`
    ),
    `Availability: ${siteKnowledge.availability.status}`,
    `Contact: ${siteKnowledge.availability.contact}`,
  ].join("\n");
}
