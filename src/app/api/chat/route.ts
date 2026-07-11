import {
  extractCitationNumbers,
  getUniqueValidCitationNumbers,
  hasOnlyAvailableCitations,
} from "@/lib/citations";
import { getOpenAIClient } from "@/lib/openai";
import { retrieveRelevantContext } from "@/lib/retrieve-context";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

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

const insufficientContextAnswer =
  "I don’t know based on the available website information.";
const unverifiedAnswer =
  "I found related information, but I could not verify a grounded answer from it.";

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const message = value as Partial<ChatMessage>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: unknown };
    const messages = Array.isArray(body.messages)
      ? body.messages.filter(isChatMessage).slice(-10)
      : [];

    if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
      return Response.json(
        { error: "Send at least one user message." },
        { status: 400 }
      );
    }

    const question = messages[messages.length - 1].content;
    const retrievedChunks = await retrieveRelevantContext(question);

    if (retrievedChunks.length === 0) {
      return Response.json({
        answer: insufficientContextAnswer,
        status: "insufficient_context",
        sources: [],
      });
    }

    const contextBlock = retrievedChunks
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

    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "OPENAI_API_KEY is not configured." },
        { status: 500 }
      );
    }

    const response = await getOpenAIClient().responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      instructions: systemPrompt,
      input: [
        {
          role: "user",
          content: `Website context:\n${contextBlock}`,
        },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
    });

    const citationNumbers = extractCitationNumbers(response.output_text);

    if (
      citationNumbers.length === 0 ||
      !hasOnlyAvailableCitations(citationNumbers, retrievedChunks.length)
    ) {
      return Response.json({
        answer: unverifiedAnswer,
        status: "insufficient_context",
        sources: [],
      });
    }

    const citedSources = getUniqueValidCitationNumbers(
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

    return Response.json({
      answer: response.output_text,
      status: "grounded",
      sources: citedSources,
    });
  } catch (error) {
    console.error("Chat request failed", error);

    return Response.json(
      { error: "The assistant could not respond. Please try again." },
      { status: 500 }
    );
  }
}
