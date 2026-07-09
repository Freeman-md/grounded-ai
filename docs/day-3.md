# Day 3: Manual Retrieval

## What Changed From Day 2

Day 2 sent one hardcoded website knowledge block to the model every time. Day 3 replaces that with small hardcoded chunks and a retrieval function that selects only the most relevant chunks for each question.

## Why Context Injection Stops Scaling

Sending the entire knowledge block works for a tiny demo, but it gets worse as the site grows:

- prompts become noisy
- irrelevant information crowds out relevant facts
- maintenance gets harder

At some point the model should not read everything. It should read the most relevant information.

## Why Retrieval Exists

Retrieval is the step that decides what the model should see before it answers. Day 3 keeps that idea as simple as possible by using hand-written chunks and transparent scoring rules.

## How Hardcoded Chunk Retrieval Works

The app stores portfolio knowledge as short chunks with ids, titles, categories, keywords, urls, and content. A retrieval function tokenizes the user's question, removes common stop words, expands a few obvious portfolio terms, scores each chunk, and returns the top matches.

## Architecture Diagram

```text
User question
    |
    v
Manual retrieval function
    |
    | score chunks by keyword, title, and content matches
    v
Top matching hardcoded chunks
    |
    | build context block
    v
OpenAI Responses API
    |
    | answer + retrieved sources
    v
Chat UI
```

## What The Retrieval Function Scores

- keyword matches: highest weight
- title matches: medium weight
- content matches: low weight
- small query expansion map: helps obvious portfolio terms map to related chunk vocabulary

## What Sources Are Returned

The API now returns the assistant answer plus a small source list containing:

- `id`
- `title`
- `url`
- `score`

The frontend shows those retrieved sources under the assistant message when any are returned.

## What This Improves

- The model reads less irrelevant context.
- The retrieval step is now visible in the product.
- The grounding flow is easier to reason about than a single growing prompt blob.

## What It Still Cannot Solve

- It depends on exact or near-exact word overlap.
- It breaks down when questions use meaning without matching words.
- It does not scale cleanly to larger knowledge bases.
- It still uses hardcoded data and hand-built rules.

## Why This Is Still Not Embeddings

No vectors are created. No similarity search model is used. The retrieval step is just deterministic string-based scoring over hardcoded chunks.

## Why This Is Still Not Vector Search

There is no vector database, no nearest-neighbor lookup, and no semantic matching infrastructure. This is manual retrieval, not modern RAG retrieval.

## Files Changed

- `README.md`
- `docs/day-3.md`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/data/site-chunks.ts`
- `src/lib/retrieve-context.ts`

## How To Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.
