# Day 6: Grounding Guardrails

## What Changed From Day 5

Day 5 stored website chunks and embeddings in Supabase, then sent retrieved context to the LLM. Day 6 adds a gate between retrieval and generation. The app now calls the LLM only when pgvector returns chunks above the configured retrieval threshold.

Grounded answers must include valid inline citations. The API returns only the sources that the answer actually cites.

## Why Retrieval Alone Is Not Enough

Retrieval can return text that is related to a question without proving it answers the question. Passing every match to an LLM invites unsupported answers. The evidence gate makes an explicit decision before generation: answer from sufficiently relevant context, or refuse predictably.

## Similarity Is Not Factual Certainty

A similarity score measures closeness between vectors. It does not prove that a statement is true, complete, or appropriate for the question. The threshold is a product and engineering decision that should eventually be tested using real questions. Day 6 adds a guardrail, not perfect certainty.

## What The Retrieval Threshold Does

`RAG_MATCH_THRESHOLD` is passed to the existing `match_site_chunks` Supabase RPC. Chunks below that semantic retrieval signal are not returned. `RAG_MATCH_COUNT` controls the maximum number of matching chunks used as context.

The defaults are `0.35` and `4`. Invalid values fall back safely. The threshold must be between 0 and 1; the count must be a positive integer.

## Why Weak Evidence Skips The LLM

When the database returns no chunks, the API returns this deterministic response without making an LLM call:

```json
{
  "answer": "I don’t know based on the available website information.",
  "status": "insufficient_context",
  "sources": []
}
```

This is cheaper, predictable, and avoids hoping that a model will correctly refuse an unsupported question.

## Numbered Source Context

Retrieved chunks are given stable, numbered blocks before they are sent to the LLM:

```text
[Source 1]
Title: ...
Category: ...
URL: ...
Content: ...
```

The same number is returned as `citation` to the frontend, so `[1]` in the answer maps directly to the displayed source card.

## Inline Citations And Validation

The model must place citations directly after factual statements using `[1]`, `[2]`, or `[1][2]`. The API extracts positive integer markers, rejects the answer if any marker refers to a source that was not retrieved, and rejects answers with no citations.

Only valid cited source numbers are kept, in their first-appearance order. If validation fails, the raw model output is discarded and the API returns:

```json
{
  "answer": "I found related information, but I could not verify a grounded answer from it.",
  "status": "insufficient_context",
  "sources": []
}
```

## Response Examples

A verified answer preserves inline markers and returns only its cited source cards:

```json
{
  "answer": "Freeman works with React and TypeScript. [1]",
  "status": "grounded",
  "sources": [
    {
      "citation": 1,
      "id": "frontend-skills",
      "title": "Frontend skills",
      "url": "/skills",
      "score": 0.71
    }
  ]
}
```

The score remains a retrieval signal, not a probability or proof that the answer is correct.

## Why Only Cited Sources Are Returned

The retrieval set can contain useful background that the final answer did not use. Returning only cited chunks keeps the source cards aligned with the inline evidence shown to the user.

## Complete Request Pipeline

```text
User question
      ↓
Query embedding
      ↓
Supabase vector search
      ↓
Evidence gate
   ↙         ↘
Weak          Relevant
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

## Environment Variables

```bash
RAG_MATCH_THRESHOLD=0.35
RAG_MATCH_COUNT=4
```

These values are read in server-only code. They guide retrieval and should not be represented to users as confidence or factual certainty.

## Files Created Or Changed

- `.env.example`
- `README.md`
- `docs/day-6.md`
- `package.json`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/lib/citations.ts`
- `src/lib/citations.test.ts`
- `src/lib/rag-config.ts`
- `src/lib/retrieve-context.ts`

No migration or seed-script change is needed. Day 6 uses the existing Day 5 `site_chunks` table and `match_site_chunks` RPC function.

## Current Limitations

- The retrieval threshold is a simple heuristic and has not been calibrated with an evaluation dataset.
- A valid citation proves only that the model referenced an available chunk, not that the wording is perfectly entailed by it.
- Website chunks are still maintained and seeded manually.
- There is no authentication, conversation persistence, hybrid search, reranking, automatic ingestion, evaluation platform, or observability infrastructure.

## How To Run Locally

Use the existing Day 5 Supabase migration and seed setup, then run:

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open `http://localhost:3000`.
