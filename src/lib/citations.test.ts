import assert from "node:assert/strict";
import test from "node:test";

import {
  extractCitationNumbers,
  getUniqueValidCitationNumbers,
  hasOnlyAvailableCitations,
} from "./citations";

test("extracts one valid citation", () => {
  assert.deepEqual(extractCitationNumbers("Freeman builds products. [1]"), [1]);
});

test("extracts several citations in answer order", () => {
  assert.deepEqual(extractCitationNumbers("Uses React. [2][1]"), [2, 1]);
});

test("keeps unique valid citations in first-appearance order", () => {
  const citations = extractCitationNumbers("Supported. [2][1][2]");

  assert.deepEqual(getUniqueValidCitationNumbers(citations, 2), [2, 1]);
});

test("rejects an unavailable citation number", () => {
  assert.equal(hasOnlyAvailableCitations([1, 3], 2), false);
});

test("handles answers without citations", () => {
  assert.deepEqual(extractCitationNumbers("No source marker here."), []);
});

test("does not treat ordinary brackets as citations", () => {
  assert.deepEqual(extractCitationNumbers("[note] [] [0] [1.5]"), []);
});
