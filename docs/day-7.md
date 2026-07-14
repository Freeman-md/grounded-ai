# Day 7: Complete Grounded Pipeline

## What Changed From Day 6

Day 6 added evidence gating and citation validation inside the chat route. Day 7 moves the complete grounded workflow into `runGroundedPipeline(question)`, leaving the API route responsible only for HTTP concerns.

Day 7 also adds a shared evaluation dataset, a retrieval-only evaluator, a live end-to-end evaluator, and focused pipeline tests.

## Why Extract The Pipeline From The API Route

An API route should parse a request, validate its shape, call application logic, and return a safe response. Keeping retrieval, prompting, generation, citation validation, and refusal behavior in the route made those responsibilities harder to reuse and test.

The extracted service can now be called by both the API route and the live evaluator without duplicating the grounded-answer rules.

## Layer Responsibilities

- The API route validates chat messages and selects the latest user question.
- The grounded pipeline normalizes the question and orchestrates the workflow.
- The embedding helper converts the question into a vector.
- Supabase and pgvector retrieve chunks above the configured threshold.
- The evidence gate returns a deterministic refusal when retrieval produces no chunks; otherwise the model receives numbered context.
- The LLM answers only from numbered website context.
- Citation utilities reject missing or unavailable source markers.
- The response returns only sources cited by the accepted answer.

## Complete Request Lifecycle

1. The browser sends chat messages to `/api/chat`.
2. The route validates them and selects the latest user question.
3. `runGroundedPipeline` trims and normalizes the question.
4. The retrieval layer creates one query embedding.
5. `match_site_chunks` searches the persistent vectors in Supabase.
6. Empty retrieval returns a deterministic refusal without generation.
7. Relevant chunks become stable numbered context blocks.
8. The LLM generates a concise answer with inline source markers.
9. Citation validation rejects missing or invalid markers.
10. A grounded response returns only the cited sources.

## Grounded Response Lifecycle

Strong retrieval produces numbered context such as `[Source 1]`. The model uses corresponding inline markers such as `[1]`. Citation validation confirms every marker maps to a retrieved chunk, removes duplicate source cards while preserving citation order, and returns `status: "grounded"`.

Generated wording may change between runs. The required behavior is stable: the answer must be non-empty, citations must be valid, and expected source IDs must be present when a case defines them.

## Insufficient-Context Lifecycle

If retrieval returns no chunks above the threshold, the service returns the deterministic refusal and never calls the generation model. If generation returns no citations or an unavailable source number, the raw output is discarded and replaced with the verified fallback. When a retrieved source identifies a relevant page but not the exact requested detail, the model may point to that page without inventing the missing value.

## Evaluation Dataset

`src/data/evaluation-cases.ts` contains 11 cases using real knowledge-base chunk IDs. The set includes direct questions, semantic wording variations, a multi-source question, broad positioning, unsupported salary and birth-date questions, and a partially answerable exact email question.

Each case defines:

```ts
{
  id: string;
  question: string;
  expectedBehavior: "answer" | "abstain";
  expectedSourceIds?: string[];
  description: string;
}
```

## Adding An Evaluation Case

1. Read `src/data/site-chunks.ts` and decide whether the answer truly exists.
2. Add a unique case ID, realistic question, expected status, and description.
3. For grounded cases, add one or more real chunk IDs to `expectedSourceIds`.
4. Run retrieval evaluation first, then the live evaluation when API usage is appropriate.
5. Treat a failure as information about chunking, threshold choice, retrieval, prompting, or citation behavior rather than changing the expected result to force a pass.

## Why Retrieval And Generation Are Evaluated Separately

Separating these layers makes failures easier to interpret. A retrieval failure is different from a generation or citation failure.

## What Retrieval Evaluation Measures

Retrieval evaluation checks that answerable questions retrieve their expected source IDs. Unsupported questions are shown for visibility but are not scored as retrieval failures, because semantic retrieval can return related chunks without proving the requested fact exists. It calls OpenAI only for embeddings and calls Supabase for vector search; it does not generate answers.

## What Live Evaluation Measures

Live evaluation checks grounded answers for expected sources and valid inline citations. For unsupported questions, it checks that the response explicitly says the detail is unavailable rather than making one up. It makes complete live OpenAI and Supabase requests and may incur usage costs.

## Why Answers Do Not Use Exact-String Assertions

LLM wording is non-deterministic. Exact answer comparisons would fail on harmless phrasing changes. The live evaluator instead checks stable contracts: expected status, non-empty grounded text, valid returned citations, empty sources for refusals, and expected source IDs.

## Evaluation Commands

```bash
npm run eval:retrieval
npm run eval:live
```

Both commands load `.env.local` and require `OPENAI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`. `eval:live` also uses `OPENAI_MODEL` when configured. Neither command runs during build.

## Evaluation Flow

```text
Evaluation cases
      ↓
Retrieval evaluation
      ↓
Source and refusal checks

Evaluation cases
      ↓
Live pipeline evaluation
      ↓
Retrieval + generation + citation checks
```

## Final Architecture

```text
User question
      ↓
Next.js API route
      ↓
Grounded pipeline
      ↓
Question embedding
      ↓
Supabase + pgvector
      ↓
Relevant chunks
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
        Grounded answer + sources
```

## Files Created Or Changed

- `.gitignore`
- `README.md`
- `docs/day-7.md`
- `package.json`
- `package-lock.json`
- `scripts/evaluate-grounded-pipeline.ts`
- `scripts/evaluate-retrieval.ts`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/data/evaluation-cases.ts`
- `src/lib/grounded-pipeline.ts`
- `src/lib/grounded-pipeline.test.ts`
- `src/lib/retrieve-context.ts`

## Current Limitations

- Evaluation uses a small hand-written dataset rather than statistically representative traffic.
- Similarity thresholds still require calibration against real user questions.
- Citation validation confirms source mapping, not complete semantic entailment.
- Content remains manually chunked and seeded.
- The implementation does not include authentication, per-user authorization, persistent chat history, hybrid retrieval, reranking, or automated ingestion.

## Before A Real Production Deployment

A production deployment would still need per-user access control, secret management review, automated ingestion and freshness checks, broader security testing, representative offline evaluations, production tracing, provider cost controls, rate limiting, abuse protection, load testing, and operational runbooks.

The project demonstrates a coherent grounded pipeline, but it should not be treated as universally production-ready without those controls.

## Final Takeaway

A grounded assistant is a pipeline, not a prompt.
