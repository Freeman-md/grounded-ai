# Grounded AI

Grounded AI is a 7-day engineering series that shows how a production-quality AI assistant evolves from a simple LLM call into a grounded RAG pipeline.

Day 1 is intentionally small: a user sends a chat message, a Next.js backend route calls OpenAI, and the response is rendered in the UI. There is no retrieval, no embeddings, no vector database, and no hardcoded product or website knowledge.

## Architecture Progression

| Day | Layer | Focus |
| --- | --- | --- |
| 1 | Simple LLM assistant | Basic chat UI plus one backend OpenAI call |
| 2 | Product context | Add curated static context without retrieval |
| 3 | Document ingestion | Prepare source content for later retrieval |
| 4 | Embeddings | Convert content into searchable vectors |
| 5 | Vector search | Retrieve relevant chunks for a user question |
| 6 | Grounded generation | Answer with retrieved context and citations |
| 7 | Production hardening | Improve evaluation, observability, and failure handling |

## Branch Strategy

- `main` stays as the baseline branch.
- Each day is built on a dedicated branch.
- Day 1 work lives on `day-1-simple-llm`.
- Day branches are not merged into `main` until intentionally reviewed.

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file from the example and add your OpenAI API key:

```bash
cp .env.example .env.local
```

Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

```bash
OPENAI_API_KEY=
```

`OPENAI_API_KEY` is read only by the Next.js backend route. It is never exposed to client-side code.

## Documentation

- [Day 1: Simple LLM Assistant](docs/day-1.md)
