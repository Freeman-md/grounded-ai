# Day 5: Vector Database

## What Changed From Day 4

Day 4 generated chunk embeddings and cached them in the Next.js server process. Day 5 stores the website chunks and their embeddings in Supabase. The application now embeds only the user question, then asks PostgreSQL to find the nearest stored chunks through a Supabase RPC call.

The chat flow and `answer` plus `sources` API response stay the same.

## Why In-Memory Embeddings Are Limited

An in-memory cache disappears when the server restarts. Each server instance also owns a separate cache, so deployments can repeatedly regenerate the same embeddings. This is workable for a demonstration, but it is not a persistent knowledge layer.

## What pgvector Does

pgvector is a PostgreSQL extension for storing vectors and comparing them with vector distance operators. It lets Supabase keep normal chunk fields and embedding vectors in one table, then run similarity search in the database.

## What `site_chunks` Stores

Each row contains:

- the chunk `id`, title, category, URL, keywords, and content
- the embedding generated from that searchable text
- creation and update timestamps

Row Level Security is enabled, and there are no public access policies. The server-only service-role client performs seeding and retrieval.

## Why The Vector Dimension Is 1536

Day 5 continues using `text-embedding-3-small`, which returns 1536 dimensions by default. The `embedding` column and the RPC query parameter therefore use `extensions.vector(1536)`. A configured replacement model must produce the same dimensions, and the chunks must be reseeded with that same model.

## How The Seed Script Works

`scripts/seed-site-chunks.ts` loads `.env.local`, validates the required credentials, and imports the existing hardcoded chunks from `src/data/site-chunks.ts`.

It builds the same searchable text used on Day 4:

```text
Title: ...
Category: ...
Keywords: ...
Content: ...
```

The script sends all chunk texts to the embeddings API in one batch, then upserts the rows into `site_chunks` using `id` as the conflict key. Running it again updates existing chunks instead of creating duplicates.

## How `match_site_chunks` Works

The PostgreSQL function accepts a query embedding, similarity threshold, and result count. It compares the query vector with every stored chunk vector, filters weak matches, orders the remaining rows from nearest to farthest, and returns the requested number of chunks.

The Next.js server calls this function through `supabase.rpc("match_site_chunks", ...)`.

## Why Cosine Similarity Is Now In PostgreSQL

The `<=>` pgvector operator calculates cosine distance. The function converts distance to similarity with `1 - distance`, then returns that value as the source score. Application code no longer downloads every embedding or calculates cosine similarity itself.

## Complete Request Pipeline

```text
Website chunks
      ↓
Seed script
      ↓
OpenAI embeddings
      ↓
Supabase site_chunks table
      ↓
User question
      ↓
Query embedding
      ↓
match_site_chunks RPC
      ↓
Relevant chunks
      ↓
LLM
      ↓
Grounded answer
```

## Why The LLM Is Not The Knowledge Store

The embedding model converts text into vectors. Supabase stores and searches those vectors. The LLM receives only the relevant retrieved text for the current question and uses it to produce an answer.

## What Persistence Improves

- Chunk embeddings survive application restarts and deployments.
- Multiple server instances search the same knowledge base.
- Runtime retrieval needs one query embedding instead of regenerating every chunk embedding.
- Seeding is repeatable when the source content changes.

## Current Limitations

- The source chunks are still maintained manually in code.
- The migration and seed must be run explicitly for each Supabase project.
- There is no vector index because the dataset is intentionally tiny.
- There is no authentication, conversation history, hybrid search, reranking, or automatic ingestion.
- Retrieval quality still depends on the chunks, embedding model, and threshold.

## Migration Instructions

Create a Supabase project, then apply `supabase/migrations/20260711090255_create_site_chunks.sql` in either of these ways.

Use the Supabase SQL Editor and run the migration file contents, or link the local repository and push migrations:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

## Seed Instructions

Add the Project URL and service-role key to `.env.local`, then run:

```bash
npm run seed
```

The service-role key bypasses RLS and must remain server-only. Never expose it in browser code or commit it to Git.

## Files Created Or Changed

- `.env.example`
- `README.md`
- `docs/day-5.md`
- `package.json`
- `package-lock.json`
- `scripts/seed-site-chunks.ts`
- `src/app/api/chat/route.ts`
- `src/components/chat/chat.tsx`
- `src/lib/retrieve-context.ts`
- `src/lib/supabase/server.ts`
- `supabase/migrations/20260711090255_create_site_chunks.sql`

Day 5 also removes `src/lib/cosine-similarity.ts` because similarity search now runs in PostgreSQL.

## How To Run Locally

```bash
npm install
cp .env.example .env.local
npx supabase link --project-ref <project-ref>
npx supabase db push
npm run seed
npm run dev
```

Open `http://localhost:3000`.
