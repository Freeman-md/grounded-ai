# Grounded AI

Grounded AI is a 7-day engineering series that shows how a production-quality AI assistant evolves from a simple LLM call into a grounded RAG pipeline.

Day 1 is intentionally small: a user sends a chat message, a Next.js backend route calls OpenAI, and the response is rendered in the UI. Day 2 adds a small amount of curated site knowledge directly into the prompt. There is still no retrieval, no embeddings, and no vector database.

## Published Days

| Day | Layer | Focus |
| --- | --- | --- |
| 1 | Simple LLM assistant | Basic chat UI plus one backend OpenAI call |
| 2 | Context injection | Curated website knowledge added directly to the prompt |

## Branch Strategy

- `main` stays as the baseline branch.
- Each published day lives on its own branch.
- Day 1 work lives on `day-1-simple-llm`.
- Day 2 work lives on `day-2-context-injection`.
- Day branches are merged into `main` only when intentionally reviewed.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment Variables

```bash
OPENAI_API_KEY=
```

`OPENAI_API_KEY` is read only by the Next.js backend route.

## Documentation

- [Day 1: Simple LLM Assistant](docs/day-1.md)
- [Day 2: Context Injection](docs/day-2.md)
