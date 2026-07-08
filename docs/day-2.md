# Day 2: Context Injection

## What Changed From Day 1

Day 2 keeps the same chat flow from Day 1, but adds a small curated knowledge file for the site. The backend now includes that knowledge in the assistant prompt before calling OpenAI.

## Why This Layer Exists

Day 1 proved that a model can reason, but not that it knows your website. Day 2 fixes that by deciding what information the model sees at runtime.

This is the first grounding step:

1. Keep the app simple.
2. Add useful website context.
3. Improve answer quality for site-specific questions.

## How The Knowledge Is Added

A short knowledge object lives in `src/data/site-knowledge.ts`. The `/api/chat` route formats that knowledge into plain text and injects it into the system prompt before sending the conversation to OpenAI.

## Architecture Diagram

```text
Browser chat UI
    |
    | POST /api/chat
    v
Next.js route handler
    |
    | system prompt
    | + curated site knowledge
    | + user messages
    v
OpenAI Responses API
    |
    | assistant text
    v
Browser chat UI
```

## What This Approach Improves

- The assistant can answer basic portfolio or website questions more reliably.
- The model has explicit context about the site owner, work, and availability.
- The grounding logic is still small enough to read in one file.

## What It Still Cannot Solve

- It cannot scale cleanly when the site grows large.
- It cannot search documents or pages.
- It cannot selectively retrieve only relevant facts.
- It cannot provide citations or source-level grounding.
- It cannot answer facts that are missing from the curated knowledge.

## Why This Is Still Not RAG

This approach improves answers by hardcoding context into the prompt. Nothing is retrieved dynamically. There is no indexing, no embeddings, no chunking, and no vector database.

Prompt engineering is not just wording. It is also choosing what information the model is allowed to see.

## What Comes Next

The next step is to move beyond a single hardcoded knowledge block toward something that can grow with the site without turning the prompt into a dumping ground.

## Files Changed

- `README.md`
- `docs/day-2.md`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/data/site-knowledge.ts`

## How To Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.
