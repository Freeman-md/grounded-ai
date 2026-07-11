import "server-only";

const DEFAULT_MATCH_THRESHOLD = 0.35;
const DEFAULT_MATCH_COUNT = 4;

function parseThreshold(value: string | undefined) {
  if (!value?.trim()) {
    return DEFAULT_MATCH_THRESHOLD;
  }

  const threshold = Number(value);

  return Number.isFinite(threshold) && threshold >= 0 && threshold <= 1
    ? threshold
    : DEFAULT_MATCH_THRESHOLD;
}

function parseMatchCount(value: string | undefined) {
  if (!value || !/^\d+$/.test(value)) {
    return DEFAULT_MATCH_COUNT;
  }

  const count = Number(value);

  return Number.isSafeInteger(count) && count > 0 ? count : DEFAULT_MATCH_COUNT;
}

export function getRagConfig() {
  // Similarity guides retrieval; it is not a probability that an answer is true.
  return {
    matchThreshold: parseThreshold(process.env.RAG_MATCH_THRESHOLD),
    matchCount: parseMatchCount(process.env.RAG_MATCH_COUNT),
  };
}
