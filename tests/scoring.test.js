const test = require("node:test");
const assert = require("node:assert/strict");

const {
  scoreBlock,
  rankBlocks,
  selectTopBlocks
} = require("../src/core/scoring.js");

test("quick scan prioritizes summaries and overview-style blocks", () => {
  const summary = { id: "summary", text: "Summary overview: this guide explains the main idea in a short introduction.", tagName: "p" };
  const detail = { id: "detail", text: "A routine paragraph with background comments and unrelated supporting details.", tagName: "p" };

  assert.ok(scoreBlock(summary, "quickScan") > scoreBlock(detail, "quickScan"));
});

test("balanced review prioritizes legal obligations and exceptions", () => {
  const clause = { id: "clause", text: "The party shall comply with each obligation except where liability is limited by this clause.", tagName: "p" };
  const general = { id: "general", text: "This page introduces the service and gives a friendly overview.", tagName: "p" };

  assert.ok(scoreBlock(clause, "balancedReview") > scoreBlock(general, "balancedReview"));
});

test("research precision prioritizes evidence, citations, and findings", () => {
  const evidence = { id: "evidence", text: "The findings show a 42% improvement with DOI references, citations, and statistical evidence.", tagName: "p" };
  const overview = { id: "overview", text: "This article provides a short overview of the topic for readers.", tagName: "p" };

  assert.ok(scoreBlock(evidence, "researchPrecision") > scoreBlock(overview, "researchPrecision"));
});

test("rankBlocks returns highest scoring blocks first", () => {
  const blocks = [
    { id: "ordinary", text: "ordinary background text", tagName: "p" },
    { id: "claim", text: "Abstract findings with DOI references and statistical evidence.", tagName: "p" }
  ];

  const ranked = rankBlocks(blocks, "researchPrecision");
  assert.equal(ranked[0].id, "claim");
  assert.ok(ranked[0].score > ranked[1].score);
});

test("selectTopBlocks respects approximate coverage limits", () => {
  const blocks = [
    { id: "a", text: "Abstract findings DOI citations statistical evidence methodology.", tagName: "p" },
    { id: "b", text: "More findings references bibliography and quoted evidence.", tagName: "p" },
    { id: "c", text: "Ordinary background text with low value.", tagName: "p" },
    { id: "d", text: "Another ordinary background paragraph.", tagName: "p" }
  ];

  const selected = selectTopBlocks(blocks, "researchPrecision", 25);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].id, "a");
});
