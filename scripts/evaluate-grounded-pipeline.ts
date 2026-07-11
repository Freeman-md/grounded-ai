import { config } from "dotenv";

import { evaluationCases } from "../src/data/evaluation-cases";

config({ path: ".env.local", quiet: true });

function requireEnvironmentVariable(name: string) {
  if (!process.env[name]) {
    throw new Error(`${name} is required in .env.local.`);
  }
}

async function evaluateGroundedPipeline() {
  requireEnvironmentVariable("OPENAI_API_KEY");
  requireEnvironmentVariable("SUPABASE_URL");
  requireEnvironmentVariable("SUPABASE_SERVICE_ROLE_KEY");

  const {
    INSUFFICIENT_CONTEXT_ANSWER,
    UNVERIFIED_ANSWER,
    runGroundedPipeline,
  } = await import("../src/lib/grounded-pipeline");
  let passed = 0;

  console.log(
    "Live evaluation: this sends requests to OpenAI and Supabase and may incur API usage costs.\n"
  );

  for (const evaluationCase of evaluationCases) {
    const result = await runGroundedPipeline(evaluationCase.question);
    let casePassed = result.status === evaluationCase.expectedStatus;

    if (result.status === "grounded") {
      const sourceIds = result.sources.map((source) => source.id);
      const citationsMatch = result.sources.every((source) =>
        result.answer.includes(`[${source.citation}]`)
      );
      const expectedSourceFound =
        !evaluationCase.expectedSourceIds?.length ||
        evaluationCase.expectedSourceIds.some((id) => sourceIds.includes(id));

      casePassed =
        casePassed &&
        result.answer.trim().length > 0 &&
        result.sources.length > 0 &&
        citationsMatch &&
        expectedSourceFound;
    } else {
      casePassed =
        casePassed &&
        result.sources.length === 0 &&
        [INSUFFICIENT_CONTEXT_ANSWER, UNVERIFIED_ANSWER].includes(result.answer);
    }

    if (casePassed) {
      passed += 1;
    }

    console.log(`${casePassed ? "PASS" : "FAIL"} ${evaluationCase.id}`);
    console.log(`Expected: ${evaluationCase.expectedStatus}`);
    console.log(`Actual: ${result.status}`);
    console.log(
      `Sources: ${result.sources.map((source) => source.id).join(", ") || "none"}`
    );
  }

  console.log(
    `\nLive pipeline evaluation: ${passed}/${evaluationCases.length} passed`
  );

  if (passed !== evaluationCases.length) {
    process.exitCode = 1;
  }
}

evaluateGroundedPipeline().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Live evaluation failed: ${message}`);
  process.exitCode = 1;
});
