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

test("allows grounded partial help without inventing an exact email", async () => {
  const result = await runGroundedPipeline(
    "What exact email address should I use to contact Freeman?",
    {
      retrieveContext: async () => [
        {
          ...chunks[0],
          id: "contact-availability",
          title: "Contact and availability",
          category: "contact",
          content:
            "The site contact details are the right place for project discussions.",
        },
      ],
      generateAnswer: async () =>
        "The contact page is the right place to find contact details, but the exact email is not included here. [1]",
    }
  );

  assert.equal(result.status, "grounded");
  if (result.status === "grounded") {
    assert.deepEqual(result.sources.map((source) => source.id), [
      "contact-availability",
    ]);
  }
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
