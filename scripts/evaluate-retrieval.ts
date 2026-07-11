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
  let passed = 0;

  for (const evaluationCase of evaluationCases) {
    const chunks = await retrieveRelevantContext(evaluationCase.question);
    const retrievedIds = chunks.map((chunk) => chunk.id);
    const actualStatus =
      chunks.length > 0 ? "grounded" : "insufficient_context";
    const expectedSourceFound =
      evaluationCase.expectedStatus !== "grounded" ||
      !evaluationCase.expectedSourceIds?.length ||
      evaluationCase.expectedSourceIds.some((id) => retrievedIds.includes(id));
    const casePassed =
      actualStatus === evaluationCase.expectedStatus && expectedSourceFound;

    if (casePassed) {
      passed += 1;
    }

    console.log(`${casePassed ? "PASS" : "FAIL"} ${evaluationCase.id}`);
    console.log(`Expected: ${evaluationCase.expectedStatus}`);
    console.log(`Retrieved: ${retrievedIds.join(", ") || "none"}`);
  }

  console.log(
    `\nRetrieval evaluation: ${passed}/${evaluationCases.length} passed`
  );

  if (passed !== evaluationCases.length) {
    process.exitCode = 1;
  }
}

evaluateRetrieval().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Retrieval evaluation failed: ${message}`);
  process.exitCode = 1;
});
