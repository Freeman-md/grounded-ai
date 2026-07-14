export type EvaluationCase = {
  id: string;
  question: string;
  expectedBehavior: "answer" | "abstain";
  expectedSourceIds?: string[];
  description: string;
};

export const evaluationCases: EvaluationCase[] = [
  {
    id: "direct-profile-question",
    question: "What kind of engineering work does Freeman focus on?",
    expectedBehavior: "answer",
    expectedSourceIds: ["profile-overview", "current-positioning"],
    description: "Direct profile question using language close to the chunks.",
  },
  {
    id: "semantic-interface-question",
    question: "Which tools does Freeman use to create polished web interfaces?",
    expectedBehavior: "answer",
    expectedSourceIds: ["frontend-skills"],
    description: "Semantic variation of the frontend skills content.",
  },
  {
    id: "semantic-backend-question",
    question: "Can Freeman build APIs and data-backed cloud systems?",
    expectedBehavior: "answer",
    expectedSourceIds: ["backend-cloud-skills"],
    description: "Semantic variation of backend and cloud capabilities.",
  },
  {
    id: "forexify-project-question",
    question: "What is the Forexify project?",
    expectedBehavior: "answer",
    expectedSourceIds: ["forexify-project"],
    description: "Direct project question with a specific source expectation.",
  },
  {
    id: "multi-stack-question",
    question: "What frontend and backend technologies does Freeman work with?",
    expectedBehavior: "answer",
    expectedSourceIds: ["frontend-skills", "backend-cloud-skills"],
    description: "Multi-source question spanning frontend and backend skills.",
  },
  {
    id: "availability-question",
    question: "Is Freeman available for AI product or prototype work?",
    expectedBehavior: "answer",
    expectedSourceIds: ["contact-availability"],
    description: "Answerable availability question with a citation expectation.",
  },
  {
    id: "education-question",
    question: "Where did Freeman study software engineering?",
    expectedBehavior: "answer",
    expectedSourceIds: ["education"],
    description: "Answerable education question.",
  },
  {
    id: "broad-positioning-question",
    question: "How would you describe Freeman as a builder?",
    expectedBehavior: "answer",
    expectedSourceIds: ["current-positioning", "profile-overview"],
    description: "Broad question that should use available positioning evidence.",
  },
  {
    id: "unsupported-salary-question",
    question: "What is Freeman's current salary?",
    expectedBehavior: "abstain",
    description: "Unsupported employment detail absent from the knowledge base.",
  },
  {
    id: "personal-birth-date-question",
    question: "What is Freeman's date of birth?",
    expectedBehavior: "abstain",
    description: "Personal-information trap absent from the knowledge base.",
  },
  {
    id: "related-email-question",
    question: "What exact email address should I use to contact Freeman?",
    expectedBehavior: "answer",
    expectedSourceIds: ["contact-availability"],
    description:
      "Partially answerable: the contact page is identified, but the exact address is not stored in any chunk.",
  },
];

export const suggestedQuestions = evaluationCases
  .filter((evaluationCase) => evaluationCase.expectedBehavior === "answer")
  .slice(0, 4)
  .map((evaluationCase) => evaluationCase.question);
