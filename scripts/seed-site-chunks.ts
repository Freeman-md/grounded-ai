import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import OpenAI from "openai";

import { siteKnowledgeChunks } from "../src/data/site-chunks";

config({ path: ".env.local", quiet: true });

function requireEnvironmentVariable(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required in .env.local.`);
  }

  return value;
}

function toSearchableText(chunk: (typeof siteKnowledgeChunks)[number]) {
  return [
    `Title: ${chunk.title}`,
    `Category: ${chunk.category}`,
    `Keywords: ${chunk.keywords.join(", ")}`,
    `Content: ${chunk.content}`,
  ].join("\n");
}

async function seedSiteChunks() {
  const openAIKey = requireEnvironmentVariable("OPENAI_API_KEY");
  const supabaseUrl = requireEnvironmentVariable("SUPABASE_URL");
  const serviceRoleKey = requireEnvironmentVariable(
    "SUPABASE_SERVICE_ROLE_KEY"
  );
  const embeddingModel =
    process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

  const openai = new OpenAI({ apiKey: openAIKey });
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  const embeddingResponse = await openai.embeddings.create({
    model: embeddingModel,
    input: siteKnowledgeChunks.map(toSearchableText),
  });

  if (embeddingResponse.data.length !== siteKnowledgeChunks.length) {
    throw new Error("OpenAI returned an unexpected number of embeddings.");
  }

  const updatedAt = new Date().toISOString();
  const records = siteKnowledgeChunks.map((chunk, index) => {
    const embedding = embeddingResponse.data[index]?.embedding;

    if (!embedding) {
      throw new Error(`No embedding was returned for chunk ${chunk.id}.`);
    }

    return {
      ...chunk,
      embedding,
      updated_at: updatedAt,
    };
  });

  const { data, error } = await supabase
    .from("site_chunks")
    .upsert(records, { onConflict: "id" })
    .select("id");

  if (error) {
    throw new Error(`Failed to store site chunks: ${error.message}`);
  }

  console.log(`Embedded ${records.length} chunks.`);
  console.log(`Stored ${data.length} chunks.`);
  console.log(`Embedding model: ${embeddingModel}`);
}

seedSiteChunks().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Seed failed: ${message}`);
  process.exitCode = 1;
});
