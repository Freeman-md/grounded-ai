# Day 4: Semantic Retrieval

## What Changed From Day 3

Day 3 retrieved chunks by matching words. Day 4 keeps the same hardcoded chunk set, but retrieves those chunks with embeddings and cosine similarity instead of simple keyword scoring.

## Why Keyword Matching Breaks Down

Keyword matching works only when the question uses the same words as the stored content. That breaks down quickly when users ask with different wording, shorthand, or related concepts.

## What Embeddings Are In Plain English

Embeddings turn text into numbers that capture meaning. Instead of only checking whether two texts share the same words, the app can compare whether they are about similar ideas.

## What Semantic Similarity Means

Semantic similarity is a score for how closely two pieces of text mean the same thing. In Day 4, the app compares the meaning of the user's question to the meaning of each site chunk.

## How Cosine Similarity Is Used

The app embeds:

- the user question
- each chunk's searchable text

Then it compares those vectors with cosine similarity, sorts by score, and returns the top matches as retrieved context.

## Why This Is Still In-Memory

Chunk embeddings are cached in a module-level in-memory map during the current server process. That keeps the implementation small and avoids recomputing every chunk embedding on every request.

## Why This Is Still Not A Vector Database

The embeddings are not stored in a persistent retrieval system. There is no indexed vector store, no external retrieval service, and no database-backed search layer yet.

## Architecture Diagram

```text
User question
    |
    v
Embed question
    |
    v
Embed hardcoded site chunks
    |
    | cached in memory for the current server process
    v
Cosine similarity scoring
    |
    v
Top matching chunks
    |
    v
OpenAI Responses API
    |
    | answer + semantic source matches
    v
Chat UI
```

## What This Improves

- Retrieval can now match by meaning, not just repeated words.
- Related phrasing has a better chance of finding the right chunk.
- The app takes one step closer to a more realistic grounded assistant pipeline.

## What It Still Cannot Solve

- Embeddings are still recomputed after a server restart.
- There is no persistent vector storage yet.
- Retrieval still depends on a small hardcoded chunk set.
- The system does not yet scale to larger or changing datasets.

## Files Changed

- `.env.example`
- `README.md`
- `docs/day-4.md`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/lib/cosine-similarity.ts`
- `src/lib/embeddings.ts`
- `src/lib/retrieve-context.ts`

## How To Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.
