"use client";

import { FormEvent, useState } from "react";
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
      "Ask me about the site. I have a small amount of curated context, and I will say when something is not covered.",
  },
];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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
    <section className="mx-auto flex min-h-svh w-full max-w-4xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-7 grid gap-5 border-b pb-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Grounded AI / Day 2
          </p>
          <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-5xl font-semibold leading-[0.9] tracking-normal text-foreground sm:text-6xl">
            Context Injection
          </h1>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            The same assistant, now guided by a small amount of curated site knowledge.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm">
          <span className="size-2 rounded-full bg-primary" />
          No retrieval yet
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card shadow-xl shadow-foreground/5">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-medium">Assistant</p>
          <p className="text-xs text-muted-foreground">Prompt context only</p>
        </div>

        <div className="flex min-h-[420px] flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
          {messages.map((message) => (
            <article
              key={message.id}
              className={cn(
                "max-w-[85%] rounded-lg px-4 py-3 text-sm leading-6 shadow-sm",
                message.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "border bg-background text-foreground"
              )}
            >
              {message.content}
            </article>
          ))}

          {isLoading ? (
            <article className="flex max-w-[85%] items-center gap-2 rounded-lg border bg-background px-4 py-3 text-sm text-muted-foreground shadow-sm">
              <LoaderCircle data-icon="inline-start" className="animate-spin" />
              Thinking
            </article>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 border-t bg-muted/40 p-4"
        >
          {error ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Textarea
              aria-label="Message"
              value={input}
              onInput={(event) => setInput(event.currentTarget.value)}
              onKeyUp={(event) => setInput(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask a question..."
              className="max-h-40 min-h-20 resize-none bg-card"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading}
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
