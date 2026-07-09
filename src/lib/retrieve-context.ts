import { siteKnowledgeChunks, type SiteKnowledgeChunk } from "@/data/site-chunks";

export type RetrievedSiteChunk = SiteKnowledgeChunk & {
  score: number;
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "do",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "our",
  "the",
  "to",
  "what",
  "who",
  "with",
  "you",
  "your",
]);

const QUERY_EXPANSIONS: Record<string, string[]> = {
  ai: ["assistant", "agent", "llm"],
  aws: ["cloud", "serverless"],
  background: ["profile", "about", "experience"],
  career: ["experience", "positioning"],
  contact: ["availability", "hire", "collaboration"],
  frontend: ["react", "next.js", "vue", "ui"],
  hire: ["availability", "contact"],
  portfolio: ["projects", "work", "profile"],
  project: ["projects", "work"],
  projects: ["work", "portfolio"],
  skills: ["frontend", "backend", "cloud"],
};

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s./-]/g, " ");
}

function tokenize(value: string) {
  const normalized = normalizeText(value);
  const parts = normalized.split(/\s+/).filter(Boolean);

  return parts.filter((part) => !STOP_WORDS.has(part));
}

function expandTerms(tokens: string[]) {
  const expanded = new Set(tokens);

  for (const token of tokens) {
    for (const synonym of QUERY_EXPANSIONS[token] ?? []) {
      expanded.add(synonym);
    }
  }

  return [...expanded];
}

function scoreChunk(chunk: SiteKnowledgeChunk, terms: string[]) {
  const title = normalizeText(chunk.title);
  const content = normalizeText(chunk.content);
  const keywordSet = new Set(chunk.keywords.map((keyword) => normalizeText(keyword)));

  let score = 0;

  for (const term of terms) {
    if (keywordSet.has(term)) {
      score += 6;
      continue;
    }

    if (chunk.keywords.some((keyword) => normalizeText(keyword).includes(term))) {
      score += 4;
    }

    if (title.includes(term)) {
      score += 3;
    }

    if (content.includes(term)) {
      score += 1;
    }
  }

  return score;
}

export function retrieveRelevantContext(question: string, limit = 4) {
  const tokens = tokenize(question);
  const terms = expandTerms(tokens);

  return siteKnowledgeChunks
    .map((chunk) => ({
      ...chunk,
      score: scoreChunk(chunk, terms),
    }))
    .filter((chunk) => chunk.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
