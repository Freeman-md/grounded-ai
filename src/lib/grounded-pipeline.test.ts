import assert from "node:assert/strict";
import test from "node:test";

import {
  INSUFFICIENT_CONTEXT_ANSWER,
  UNVERIFIED_ANSWER,
  runGroundedPipeline,
} from "./grounded-pipeline";
import type { RetrievedSiteChunk } from "./retrieve-context";

const chunks: RetrievedSiteChunk[] = [
  {
    id: "frontend-skills",
    title: "Frontend skills",
    category: "skills",
    url: "/skills",
    keywords: ["react", "typescript"],
    content: "Freeman works with React and TypeScript.",
    score: 0.8,
  },
  {
    id: "backend-cloud-skills",
    title: "Backend and cloud skills",
    category: "skills",
    url: "/skills",
    keywords: ["node", "postgresql"],
    content: "Freeman works with Node.js and PostgreSQL.",
    score: 0.7,
  },
];

test("weak evidence returns a deterministic refusal without generation", async () => {
  let generationCalls = 0;
  const result = await runGroundedPipeline("unknown detail", {
    retrieveContext: async () => [],
    generateAnswer: async () => {
      generationCalls += 1;
      return "Should not run.";
    },
  });

  assert.equal(generationCalls, 0);
  assert.deepEqual(result, {
    answer: INSUFFICIENT_CONTEXT_ANSWER,
    status: "insufficient_context",
    sources: [],
  });
});

test("normalizes the question before retrieval", async () => {
  let retrievedQuestion = "";

  await runGroundedPipeline("  Which   tools does Freeman use?  ", {
    retrieveContext: async (question) => {
      retrievedQuestion = question;
      return [];
    },
    generateAnswer: async () => "Should not run.",
  });

  assert.equal(retrievedQuestion, "Which tools does Freeman use?");
});

test("returns only cited sources in citation order", async () => {
  const result = await runGroundedPipeline("Which technologies?", {
    retrieveContext: async () => chunks,
    generateAnswer: async () => "Backend [2] and frontend [1] skills.",
  });

  assert.equal(result.status, "grounded");

  if (result.status === "grounded") {
    assert.deepEqual(
      result.sources.map((source) => source.id),
      ["backend-cloud-skills", "frontend-skills"]
    );
  }
});

test("rejects generated answers without citations", async () => {
  const result = await runGroundedPipeline("Which technologies?", {
    retrieveContext: async () => chunks,
    generateAnswer: async () => "Freeman works with React.",
  });

  assert.deepEqual(result, {
    answer: UNVERIFIED_ANSWER,
    status: "insufficient_context",
    sources: [],
  });
});

test("rejects generated answers with unavailable citations", async () => {
  const result = await runGroundedPipeline("Which technologies?", {
    retrieveContext: async () => chunks,
    generateAnswer: async () => "Freeman works with React. [3]",
  });

  assert.deepEqual(result, {
    answer: UNVERIFIED_ANSWER,
    status: "insufficient_context",
    sources: [],
  });
});
