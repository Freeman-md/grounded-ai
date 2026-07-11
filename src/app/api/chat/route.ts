import { runGroundedPipeline } from "@/lib/grounded-pipeline";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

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
    const result = await runGroundedPipeline(question);

    return Response.json(result);
  } catch (error) {
    console.error("Chat request failed", error);

    return Response.json(
      { error: "The assistant could not respond. Please try again." },
      { status: 500 }
    );
  }
}
