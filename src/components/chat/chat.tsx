"use client";

import { FormEvent, useMemo, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Ask me a question. I can reason from the conversation, but I do not have your product or website knowledge yet.",
  },
];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canSubmit = useMemo(
    () => input.trim().length > 0 && !isLoading,
    [input, isLoading]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = input.trim();

    if (!content || isLoading) {
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages
            .filter((message) => message.id !== "welcome")
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      const assistantContent = data.message;

      if (!response.ok || typeof assistantContent !== "string") {
        throw new Error(data.error ?? "The assistant could not respond.");
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: assistantContent,
        },
      ]);
    } catch (chatError) {
      setError(
        chatError instanceof Error
          ? chatError.message
          : "The assistant could not respond."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6 flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          Grounded AI / Day 1
        </p>
        <h1 className="text-3xl font-semibold tracking-normal">
          Simple LLM Assistant
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          A minimal chat layer powered by one backend OpenAI call.
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col rounded-lg border bg-card">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {messages.map((message) => (
            <article
              key={message.id}
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm leading-6",
                message.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              )}
            >
              {message.content}
            </article>
          ))}

          {isLoading ? (
            <article className="flex max-w-[85%] items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              <LoaderCircle data-icon="inline-start" className="animate-spin" />
              Thinking
            </article>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-t p-4">
          {error ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Textarea
              aria-label="Message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask a question..."
              className="max-h-40 min-h-20 resize-none"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={!canSubmit}
              className="sm:self-end"
              size="lg"
            >
              <Send data-icon="inline-start" />
              Send
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
