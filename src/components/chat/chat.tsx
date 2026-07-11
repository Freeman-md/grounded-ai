"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { suggestedQuestions } from "@/data/evaluation-cases";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status?: "grounded" | "insufficient_context";
  sources?: {
    citation: number;
    id: string;
    score: number;
    title: string;
    url: string;
  }[];
};

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Ask me about the site. I answer only when relevant website evidence is available, and grounded answers include their sources.",
  },
];

function getSafeSourceHref(url: string) {
  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }

  try {
    const parsedUrl = new URL(url);

    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:"
      ? parsedUrl.toString()
      : null;
  } catch {
    return null;
  }
}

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
        answer?: string;
        error?: string;
        status?: "grounded" | "insufficient_context";
        sources?: {
          citation: number;
          id: string;
          score: number;
          title: string;
          url: string;
        }[];
      };

      const assistantContent = data.answer;

      if (!response.ok || typeof assistantContent !== "string") {
        throw new Error(data.error ?? "The assistant could not respond.");
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: assistantContent,
          status: data.status,
          sources: data.sources ?? [],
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
            Grounded AI / Day 7
          </p>
          <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-5xl font-semibold leading-[0.9] tracking-normal text-foreground sm:text-6xl">
            Complete Grounded Pipeline
          </h1>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            A complete retrieval, evidence-gating, generation and citation pipeline for grounded answers.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm">
          <span className="size-2 rounded-full bg-primary" />
          Complete pipeline
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card shadow-xl shadow-foreground/5">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-medium">Assistant</p>
          <p className="text-xs text-muted-foreground">Grounded responses</p>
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
              <div>{message.content}</div>
              {message.role === "assistant" && message.status ? (
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  {message.status === "grounded"
                    ? "Grounded answer"
                    : "Not enough evidence"}
                </p>
              ) : null}
              {message.role === "assistant" && message.sources?.length ? (
                <div className="mt-3 border-t pt-3">
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Sources used in this answer
                  </p>
                  <div className="flex flex-col gap-2">
                    {message.sources.map((source) => {
                      const href = getSafeSourceHref(source.url);

                      return (
                        <div
                          key={source.id}
                          className="rounded-md border bg-background/70 px-3 py-2 text-xs text-muted-foreground"
                        >
                          <div className="font-medium text-foreground">
                            [{source.citation}] {source.title}
                          </div>
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="underline-offset-4 hover:text-foreground hover:underline"
                            >
                              {source.url}
                            </a>
                          ) : (
                            <div>{source.url}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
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
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Try one of these, or ask your own question.
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question) => (
                <Button
                  key={question}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-auto max-w-full whitespace-normal py-1.5 text-left"
                  disabled={isLoading}
                  onClick={() => setInput(question)}
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>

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
