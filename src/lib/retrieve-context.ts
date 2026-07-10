import { siteKnowledgeChunks, type SiteKnowledgeChunk } from "@/data/site-chunks";
import { cosineSimilarity } from "@/lib/cosine-similarity";
import { createEmbedding } from "@/lib/embeddings";

export type RetrievedSiteChunk = SiteKnowledgeChunk & {
  score: number;
};

const MIN_SIMILARITY = 0.25;
const chunkEmbeddingCache = new Map<string, Promise<number[]>>();

function toSearchableText(chunk: SiteKnowledgeChunk) {
  return [
    `Title: ${chunk.title}`,
    `Category: ${chunk.category}`,
    `Keywords: ${chunk.keywords.join(", ")}`,
    `Content: ${chunk.content}`,
  ].join("\n");
}

function getChunkEmbedding(chunk: SiteKnowledgeChunk) {
  const cached = chunkEmbeddingCache.get(chunk.id);

  if (cached) {
    return cached;
  }

  const embeddingPromise = createEmbedding(toSearchableText(chunk));
  chunkEmbeddingCache.set(chunk.id, embeddingPromise);

  return embeddingPromise;
}

export async function retrieveRelevantContext(question: string, limit = 4) {
  const questionEmbedding = await createEmbedding(question);
  const scoredChunks = await Promise.all(
    siteKnowledgeChunks.map(async (chunk) => {
      const chunkEmbedding = await getChunkEmbedding(chunk);

      return {
        ...chunk,
        score: cosineSimilarity(questionEmbedding, chunkEmbedding),
      };
    })
  );

  const rankedChunks = scoredChunks
    .filter((chunk) => chunk.score > 0)
    .sort((left, right) => right.score - left.score);

  if (!rankedChunks[0] || rankedChunks[0].score < MIN_SIMILARITY) {
    return [];
  }

  return rankedChunks.slice(0, limit);
}
