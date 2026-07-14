# Grounded AI

Grounded AI is a 7-day engineering series that shows how a production-quality AI assistant evolves from a simple LLM call into a grounded RAG pipeline.

Day 1 proves the basic LLM loop. Day 2 adds curated prompt context. Day 3 introduces manual retrieval with hardcoded chunks. Day 4 replaces word matching with embeddings. Day 5 moves the chunks and embeddings into Supabase so retrieval persists across server restarts. Day 6 adds evidence gating and citations. Day 7 brings the complete workflow behind one service and adds repeatable evaluation.

## Published Days

| Day | Layer | Focus |
| --- | --- | --- |
| 1 | Simple LLM assistant | Basic chat UI plus one backend OpenAI call |
| 2 | Context injection | Curated website knowledge added directly to the prompt |
| 3 | Manual retrieval | Hardcoded chunks selected with simple lexical scoring |
| 4 | Semantic retrieval | Embedding-based chunk matching with in-memory similarity scoring |
| 5 | Vector database | Persistent embeddings and similarity search with Supabase and pgvector |
| 6 | Grounding guardrails | Evidence gating, deterministic refusal and cited answers |
| 7 | Complete grounded pipeline | End-to-end orchestration and repeatable evaluation |

## Branch Strategy

- `main` stays as the baseline branch.
- Each published day lives on its own branch.
- Day 1 work lives on `day-1-simple-llm`.
- Day 2 work lives on `day-2-context-injection`.
- Day 3 work lives on `day-3-manual-retrieval`.
- Day 4 work lives on `day-4-semantic-retrieval`.
- Day 5 work lives on `day-5-vector-database`.
- Day 6 work lives on `day-6-grounding-guardrails`.
- Day 7 work lives on `day-7-complete-pipeline`.
- Day branches are merged into `main` only when intentionally reviewed.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure `.env.local`

```bash
cp .env.example .env.local
```

Add your OpenAI and Supabase credentials:

```bash
OPENAI_API_KEY=
OPENAI_MODEL=
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RAG_MATCH_THRESHOLD=0.35
RAG_MATCH_COUNT=4
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Never prefix it with `NEXT_PUBLIC_`, expose it in client code, or commit it to Git.

### 3. Apply The Supabase Migration

Either paste the SQL from `supabase/migrations/20260711090255_create_site_chunks.sql` into the Supabase SQL Editor, or use the CLI with a linked project:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

### 4. Seed The Chunks

Run this after the migration has been applied:

```bash
npm run seed
```

The seed command embeds the source chunks and upserts them by `id`, so it is safe to run again after content changes.

### 5. Run The App

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

All environment variables are read only by server-side code. `OPENAI_MODEL` is optional, and `OPENAI_EMBEDDING_MODEL` defaults to `text-embedding-3-small`.

`RAG_MATCH_THRESHOLD` is the minimum vector similarity retrieval signal, while `RAG_MATCH_COUNT` is the maximum number of chunks to retrieve. Similarity is not a probability that an answer is correct. The values are product and engineering settings that should be tested with real questions.

## Answer Statuses

- `grounded`: the response uses retrieved website context and every returned citation was validated. It can include a concise, sourced pointer when the exact detail is not present.
- `insufficient_context`: retrieval returned no chunks, or the model response lacked valid citations. The assistant returns a safe response and no sources.

When retrieval returns no chunks, the app skips the LLM entirely. Day 7 requires no new database migration; keep using the Day 5 Supabase migration and seed workflow.

## Evaluation

```bash
npm run eval:retrieval
npm run eval:live
```

`eval:retrieval` performs OpenAI embedding and Supabase requests, checks that answerable questions retrieve their expected sources, and skips answer generation. Unsupported questions are observed there but checked for safe abstention by `eval:live`. Both commands require valid `.env.local` values. Live evaluations may incur API usage costs, and generated wording may vary even when the required behavior remains stable.

## Complete Architecture

```text
User question
      ↓
Next.js API route
      ↓
Grounded pipeline service
      ↓
Question embedding
      ↓
Supabase + pgvector retrieval
      ↓
Evidence gate
   ↙         ↘
Weak          Strong
evidence      evidence
   ↓             ↓
Safe refusal   Numbered context
                 ↓
                LLM
                 ↓
          Citation validation
                 ↓
        Grounded answer + cited sources
```

## What This Project Demonstrates

- A layered progression from a basic LLM call to persistent semantic retrieval.
- Server-only OpenAI and Supabase access.
- An explicit evidence gate before generation.
- Deterministic refusal when retrieval is too weak.
- Numbered context, inline citation validation, and cited-source filtering.
- A reusable grounded pipeline shared by the API and live evaluator.
- Separate retrieval and end-to-end evaluation workflows.

This is an educational production-quality progression, not a claim that the application is universally production-ready.

## What This Project Does Not Yet Include

- Authentication or per-user permissions.
- Persistent conversation history.
- Automatic content ingestion or content freshness monitoring.
- Hybrid retrieval or reranking.
- Production tracing and observability.
- Large-scale load testing.
- A comprehensive security review.

## Documentation

- [Day 1: Simple LLM Assistant](docs/day-1.md)
- [Day 2: Context Injection](docs/day-2.md)
- [Day 3: Manual Retrieval](docs/day-3.md)
- [Day 4: Semantic Retrieval](docs/day-4.md)
- [Day 5: Vector Database](docs/day-5.md)
- [Day 6: Grounding Guardrails](docs/day-6.md)
- [Day 7: Complete Grounded Pipeline](docs/day-7.md)
