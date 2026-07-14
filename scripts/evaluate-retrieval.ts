import { config } from "dotenv";

import { evaluationCases } from "../src/data/evaluation-cases";

config({ path: ".env.local", quiet: true });

function requireEnvironmentVariable(name: string) {
  if (!process.env[name]) {
    throw new Error(`${name} is required in .env.local.`);
  }
}

async function evaluateRetrieval() {
  requireEnvironmentVariable("OPENAI_API_KEY");
  requireEnvironmentVariable("SUPABASE_URL");
  requireEnvironmentVariable("SUPABASE_SERVICE_ROLE_KEY");

  const { retrieveRelevantContext } = await import(
    "../src/lib/retrieve-context"
  );
  let checked = 0;
  let passed = 0;

  for (const evaluationCase of evaluationCases) {
    const chunks = await retrieveRelevantContext(evaluationCase.question);
    const retrievedIds = chunks.map((chunk) => chunk.id);
    const hasExpectedSources = Boolean(evaluationCase.expectedSourceIds?.length);
    const casePassed =
      !hasExpectedSources ||
      evaluationCase.expectedSourceIds!.some((id) => retrievedIds.includes(id));

    if (hasExpectedSources) {
      checked += 1;
      if (casePassed) {
        passed += 1;
      }
    }

    console.log(
      (hasExpectedSources ? (casePassed ? "PASS" : "FAIL") : "OBSERVED") +
        " " +
        evaluationCase.id
    );
    if (hasExpectedSources) {
      console.log(
        "Expected source: " + evaluationCase.expectedSourceIds!.join(", ")
      );
    } else {
      console.log(
        "No source assertion: evaluated as a safe-abstention case in the live pipeline."
      );
    }
    console.log("Retrieved: " + (retrievedIds.join(", ") || "none"));
  }

  console.log("\nRetrieval source checks: " + passed + "/" + checked + " passed");

  if (passed !== checked) {
    process.exitCode = 1;
  }
}

evaluateRetrieval().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Retrieval evaluation failed: ${message}`);
  process.exitCode = 1;
});
