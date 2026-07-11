import type { SiteKnowledgeChunk } from "@/data/site-chunks";
import { createEmbedding } from "@/lib/embeddings";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export type RetrievedSiteChunk = SiteKnowledgeChunk & {
  score: number;
};

type MatchSiteChunkRow = SiteKnowledgeChunk & {
  similarity: number;
};

const DEFAULT_MATCH_THRESHOLD = 0.25;

export async function retrieveRelevantContext(
  question: string,
  limit = 4,
  threshold = DEFAULT_MATCH_THRESHOLD
) {
  const supabase = getSupabaseAdmin();
  const questionEmbedding = await createEmbedding(question);
  const { data, error } = await supabase.rpc("match_site_chunks", {
    query_embedding: questionEmbedding,
    match_threshold: threshold,
    match_count: limit,
  });

  if (error) {
    throw new Error(`Knowledge base search failed: ${error.message}`);
  }

  return ((data ?? []) as MatchSiteChunkRow[]).map(
    ({ similarity, ...chunk }) => ({
      ...chunk,
      score: similarity,
    })
  );
}
