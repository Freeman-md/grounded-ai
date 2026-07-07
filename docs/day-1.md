# Day 1: Simple LLM Assistant

## What We Built

Day 1 builds the smallest useful assistant layer:

- A Next.js app with TypeScript and Tailwind CSS.
- shadcn/ui setup with a minimal chat interface.
- A client-side chat component for user input, loading state, and error display.
- A `/api/chat` backend route.
- An OpenAI SDK client that reads `OPENAI_API_KEY` from server-side environment variables.

## Why This Layer Exists

This layer proves the basic product loop before adding grounding:

1. A user asks a question.
2. The browser sends the message to the backend.
3. The backend calls an LLM.
4. The UI renders the assistant response.

It is the foundation that later days will extend with context, retrieval, and production safeguards.

## What An LLM Can Do At This Stage

At this stage, the assistant can:

- Answer general questions from the model's training and reasoning.
- Help brainstorm, explain concepts, and transform text.
- Use the current chat history as immediate conversation context.
- Admit when product-specific information was not provided.

## What It Cannot Do Yet

This is not RAG yet. Without extra context, the assistant cannot reliably:

- Answer questions about your specific website or product.
- Quote private docs or source files.
- Retrieve current database records.
- Search indexed documents.
- Cite grounded sources.

An LLM is a reasoning engine, not a database. It needs supplied context or retrieval before it can answer reliably about private or specific knowledge.

## Architecture Diagram

```text
Browser chat UI
    |
    | POST /api/chat
    v
Next.js route handler
    |
    | OpenAI SDK with server-side OPENAI_API_KEY
    v
OpenAI Responses API
    |
    | assistant text
    v
Browser chat UI
```

## Files Changed

- `.env.example`
- `AGENTS.md`
- `README.md`
- `components.json`
- `package.json`
- `package-lock.json`
- `src/app/api/chat/route.ts`
- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/components/chat/chat.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/textarea.tsx`
- `src/lib/openai.ts`
- `src/lib/utils.ts`

## How To Run Locally

Install dependencies:

```bash
npm install
```

Create a local environment file and add your API key:

```bash
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## What Comes Next On Day 2

Day 2 adds a small amount of curated product or website context. The assistant will still not use embeddings or a vector database, but it will begin answering from explicitly supplied information instead of relying only on the base model.
