const test = require("node:test");
const assert = require("node:assert/strict");

const {
  detectPageIntent,
  getRecheckRecommendation
} = require("../src/core/intent-detector.js");

test("detects research and thesis pages conservatively", () => {
  const result = detectPageIntent({
    title: "Dissertation: Machine Learning in Legal Reasoning",
    url: "https://university.edu/thesis/ml-legal-reasoning",
    text: "Abstract This thesis presents findings with methodology, references, DOI, citations, bibliography, and statistical results."
  });

  assert.equal(result.intent, "researchPrecision");
  assert.ok(result.confidence >= 0.7);
  assert.ok(result.signals.includes("thesis"));
});

test("detects legal pages as balanced review", () => {
  const result = detectPageIntent({
    title: "Service Agreement and Limitation of Liability",
    url: "https://example.com/legal/terms",
    text: "This agreement includes governing law, warranty, liability, clause, party, effective date, and indemnity obligations."
  });

  assert.equal(result.intent, "balancedReview");
  assert.ok(result.confidence >= 0.7);
});

test("does not recommend recheck when current intent already matches", () => {
  const recommendation = getRecheckRecommendation("researchPrecision", {
    title: "Academic Paper",
    url: "https://example.edu/paper",
    text: "Abstract references bibliography DOI methodology findings"
  });

  assert.equal(recommendation.shouldPrompt, false);
});

test("does not recommend recheck on weak general pages", () => {
  const recommendation = getRecheckRecommendation("quickScan", {
    title: "Team update",
    url: "https://example.com/blog/update",
    text: "A short update with a few paragraphs about ordinary team news."
  });

  assert.equal(recommendation.shouldPrompt, false);
  assert.equal(recommendation.detectedIntent, "quickScan");
});
