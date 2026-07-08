import { getOpenAIClient } from "@/lib/openai";
import { formatSiteKnowledge } from "@/data/site-knowledge";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const systemPrompt = `
You are a concise, helpful portfolio assistant.

Use the provided website knowledge when the user asks about the site, its owner, projects, experience, or availability.
If the answer is not in the provided knowledge, say that clearly instead of guessing.
Do not pretend to know facts that were not provided.

Website knowledge:
${formatSiteKnowledge()}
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

    const response = await getOpenAIClient().responses.create({
      model: "gpt-5.4-mini",
      instructions: systemPrompt,
      input: messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    });

    return Response.json({ message: response.output_text });
  } catch (error) {
    console.error("Chat request failed", error);

    return Response.json(
      { error: "The assistant could not respond. Please try again." },
      { status: 500 }
    );
  }
}
