# Grounded AI

Grounded AI is a 7-day engineering series that shows how a production-quality AI assistant evolves from a simple LLM call into a grounded RAG pipeline.

Day 1 proves the basic LLM loop. Day 2 adds curated prompt context. Day 3 introduces manual retrieval with hardcoded chunks so the model only reads a small relevant subset of website knowledge before answering.

## Published Days

| Day | Layer | Focus |
| --- | --- | --- |
| 1 | Simple LLM assistant | Basic chat UI plus one backend OpenAI call |
| 2 | Context injection | Curated website knowledge added directly to the prompt |
| 3 | Manual retrieval | Hardcoded chunks selected with simple lexical scoring |

## Branch Strategy

- `main` stays as the baseline branch.
- Each published day lives on its own branch.
- Day 1 work lives on `day-1-simple-llm`.
- Day 2 work lives on `day-2-context-injection`.
- Day 3 work lives on `day-3-manual-retrieval`.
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
- [Day 3: Manual Retrieval](docs/day-3.md)
