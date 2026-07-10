import { getOpenAIClient } from "@/lib/openai";

export const EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";

export async function createEmbedding(input: string) {
  const response = await getOpenAIClient().embeddings.create({
    model: EMBEDDING_MODEL,
    input,
  });

  const embedding = response.data[0]?.embedding;

  if (!embedding) {
    throw new Error("Failed to create embedding.");
  }

  return embedding;
}
