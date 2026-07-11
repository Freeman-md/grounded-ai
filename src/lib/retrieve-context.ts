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
  let questionEmbedding: number[];

  try {
    questionEmbedding = await createEmbedding(question);
  } catch (error) {
    throw new Error("Question embedding failed.", { cause: error });
  }

  const { data, error } = await supabase.rpc("match_site_chunks", {
    query_embedding: questionEmbedding,
    match_threshold: matchThreshold,
    match_count: matchCount,
  });

  if (error) {
    throw new Error("Knowledge base search failed.", { cause: error });
  }

  return ((data ?? []) as MatchSiteChunkRow[]).map(
    ({ similarity, ...chunk }) => ({
      ...chunk,
      score: similarity,
    })
  );
}
