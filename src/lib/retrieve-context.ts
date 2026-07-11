import type { SiteKnowledgeChunk } from "@/data/site-chunks";
import { createEmbedding } from "@/lib/embeddings";
import { getRagConfig } from "@/lib/rag-config";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export type RetrievedSiteChunk = SiteKnowledgeChunk & {
  score: number;
};

type MatchSiteChunkRow = SiteKnowledgeChunk & {
  similarity: number;
};

export async function retrieveRelevantContext(question: string) {
  const supabase = getSupabaseAdmin();
  const { matchCount, matchThreshold } = getRagConfig();
  const questionEmbedding = await createEmbedding(question);
  const { data, error } = await supabase.rpc("match_site_chunks", {
    query_embedding: questionEmbedding,
    match_threshold: matchThreshold,
    match_count: matchCount,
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
