import "server-only";

import {
  extractCitationNumbers,
  getUniqueValidCitationNumbers,
  hasOnlyAvailableCitations,
} from "@/lib/citations";
import { getOpenAIClient } from "@/lib/openai";
import {
  retrieveRelevantContext,
  type RetrievedSiteChunk,
} from "@/lib/retrieve-context";

export type GroundedSource = {
  citation: number;
  id: string;
  title: string;
  url: string;
  score: number;
};

export type GroundedPipelineResult =
  | {
      status: "grounded";
      answer: string;
      sources: GroundedSource[];
    }
  | {
      status: "insufficient_context";
      answer: string;
      sources: [];
    };

type PipelineDependencies = {
  retrieveContext: (question: string) => Promise<RetrievedSiteChunk[]>;
  generateAnswer: (question: string, context: string) => Promise<string>;
};

export const INSUFFICIENT_CONTEXT_ANSWER =
  "I don’t know based on the available website information.";
export const UNVERIFIED_ANSWER =
  "I found related information, but I could not verify a grounded answer from it.";

const systemPrompt = `
You are a concise, factual portfolio assistant.

You must answer using only the provided website context.
Keep answers concise and factual.
Every factual statement must have one or more source markers immediately after it, such as [1] or [1][2].
Use only source numbers provided in the website context. Never invent source numbers or use outside knowledge.
Do not print a bibliography.
If the supplied context does not answer the question, say that you do not know based on the provided website context.
Do not invent personal information, employers, projects, dates, technologies, skills, or achievements.
`.trim();

function normalizeQuestion(question: string) {
  return question.trim().replace(/\s+/g, " ");
}

function buildNumberedContext(chunks: RetrievedSiteChunk[]) {
  return chunks
    .map((chunk, index) =>
      [
        `[Source ${index + 1}]`,
        `Title: ${chunk.title}`,
        `Category: ${chunk.category}`,
        `URL: ${chunk.url}`,
        `Content: ${chunk.content}`,
      ].join("\n")
    )
    .join("\n\n");
}

async function generateAnswer(question: string, context: string) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  try {
    const response = await getOpenAIClient().responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      instructions: systemPrompt,
      input: `Website context:\n${context}\n\nQuestion:\n${question}`,
    });

    return response.output_text;
  } catch (error) {
    throw new Error("Grounded answer generation failed.", { cause: error });
  }
}

const defaultDependencies: PipelineDependencies = {
  retrieveContext: retrieveRelevantContext,
  generateAnswer,
};

export async function runGroundedPipeline(
  question: string,
  dependencies: PipelineDependencies = defaultDependencies
): Promise<GroundedPipelineResult> {
  const normalizedQuestion = normalizeQuestion(question);

  if (!normalizedQuestion) {
    return {
      answer: INSUFFICIENT_CONTEXT_ANSWER,
      status: "insufficient_context",
      sources: [],
    };
  }

  const retrievedChunks = await dependencies.retrieveContext(normalizedQuestion);

  if (retrievedChunks.length === 0) {
    return {
      answer: INSUFFICIENT_CONTEXT_ANSWER,
      status: "insufficient_context",
      sources: [],
    };
  }

  const context = buildNumberedContext(retrievedChunks);
  const answer = await dependencies.generateAnswer(normalizedQuestion, context);
  const citationNumbers = extractCitationNumbers(answer);

  if (
    citationNumbers.length === 0 ||
    !hasOnlyAvailableCitations(citationNumbers, retrievedChunks.length)
  ) {
    return {
      answer: UNVERIFIED_ANSWER,
      status: "insufficient_context",
      sources: [],
    };
  }

  const sources = getUniqueValidCitationNumbers(
    citationNumbers,
    retrievedChunks.length
  ).map((citation) => {
    const chunk = retrievedChunks[citation - 1];

    return {
      citation,
      id: chunk.id,
      title: chunk.title,
      url: chunk.url,
      score: chunk.score,
    };
  });

  return {
    answer,
    status: "grounded",
    sources,
  };
}
