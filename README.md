# Grounded AI

Grounded AI is a 7-day engineering series that shows how a production-quality AI assistant evolves from a simple LLM call into a grounded RAG pipeline.

Day 1 is intentionally small: a user sends a chat message, a Next.js backend route calls OpenAI, and the response is rendered in the UI. There is no retrieval, no embeddings, no vector database, and no hardcoded product or website knowledge.

Future days stay locked until they are published. Once a day is released, its branch, notes, and summary will be added here.

## Architecture Progression

| Day | Layer | Focus |
| --- | --- | --- |
| 1 | Simple LLM assistant | Basic chat UI plus one backend OpenAI call |
| 2 | Mystery layer | Unlocks after Day 2 is published |
| 3 | Mystery layer | Unlocks after Day 3 is published |
| 4 | Mystery layer | Unlocks after Day 4 is published |
| 5 | Mystery layer | Unlocks after Day 5 is published |
| 6 | Mystery layer | Unlocks after Day 6 is published |
| 7 | Mystery layer | Unlocks after Day 7 is published |

## Branch Strategy

- `main` stays as the baseline branch.
- Each day is built on a dedicated branch.
- Day 1 work lives on `day-1-simple-llm`.
- Future day branches will be linked after their posts go live.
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
- Day 2: locked until published
- Day 3: locked until published
- Day 4: locked until published
- Day 5: locked until published
- Day 6: locked until published
- Day 7: locked until published
