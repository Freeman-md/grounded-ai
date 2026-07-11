import { getOpenAIClient } from "@/lib/openai";
import { retrieveRelevantContext } from "@/lib/retrieve-context";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const systemPrompt = `
You are a concise, factual portfolio assistant.

You must answer using only the provided website context.
If the retrieved context does not contain the answer, say that you do not know based on the provided website context.
Do not invent personal details, employers, projects, dates, skills, technologies, or achievements.
Keep answers short and factual.
`.trim();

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
  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { error: "OPENAI_API_KEY is not configured." },
      { status: 500 }
    );
  }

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
    const retrievedChunks = await retrieveRelevantContext(question, 4);
    const contextBlock =
      retrievedChunks.length > 0
        ? retrievedChunks
            .map((chunk, index) =>
              [
                `[Source ${index + 1}]`,
                `Title: ${chunk.title}`,
                `Category: ${chunk.category}`,
                `URL: ${chunk.url}`,
                `Content: ${chunk.content}`,
              ].join("\n")
            )
            .join("\n\n")
        : "No relevant website context was retrieved.";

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

    return Response.json({
      answer: response.output_text,
      sources: retrievedChunks.map((chunk) => ({
        id: chunk.id,
        title: chunk.title,
        url: chunk.url,
        score: chunk.score,
      })),
    });
  } catch (error) {
    console.error("Chat request failed", error);

    return Response.json(
      { error: "The assistant could not respond. Please try again." },
      { status: 500 }
    );
  }
}
