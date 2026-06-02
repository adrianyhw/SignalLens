(function initScoring(root) {
  const INTENT_KEYWORDS = {
    quickScan: [
      "summary",
      "overview",
      "introduction",
      "key",
      "main",
      "guide",
      "conclusion",
      "important",
      "takeaway"
    ],
    balancedReview: [
      "shall",
      "must",
      "obligation",
      "except",
      "unless",
      "liability",
      "warranty",
      "clause",
      "agreement",
      "party",
      "effective date",
      "governing law"
    ],
    researchPrecision: [
      "abstract",
      "finding",
      "findings",
      "evidence",
      "doi",
      "citation",
      "citations",
      "references",
      "methodology",
      "statistical",
      "study",
      "data",
      "claim"
    ]
  };

  const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4"]);

  function countKeywordHits(text, intent) {
    const haystack = (text || "").toLowerCase();
    return INTENT_KEYWORDS[intent].reduce((count, keyword) => {
      return count + (haystack.includes(keyword) ? 1 : 0);
    }, 0);
  }

  function getLengthScore(text) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
    if (words === 0) return 0;
    if (words <= 12) return 0.6;
    if (words <= 90) return 1.4;
    if (words <= 180) return 1;
    return 0.5;
  }

  function getNumericScore(text) {
    return /\d+(\.\d+)?%?/.test(text || "") ? 0.7 : 0;
  }

  function scoreBlock(block, intent) {
    const text = block && block.text ? block.text : "";
    const tagName = (block && block.tagName ? block.tagName : "").toLowerCase();
    const keywordHits = countKeywordHits(text, intent);
    let score = getLengthScore(text) + keywordHits * 2;

    if (HEADING_TAGS.has(tagName)) score += 1.2;
    if (intent === "researchPrecision") score += getNumericScore(text);
    if (intent === "balancedReview" && /\b(shall|must|except|unless)\b/i.test(text)) score += 1.1;
    if (intent === "quickScan" && /\b(summary|overview|takeaway|main)\b/i.test(text)) score += 1.1;

    return Number(score.toFixed(3));
  }

  function rankBlocks(blocks, intent) {
    return (blocks || [])
      .map((block, index) => ({
        ...block,
        score: scoreBlock(block, intent),
        originalIndex: index
      }))
      .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);
  }

  function selectTopBlocks(blocks, intent, coveragePercent) {
    const ranked = rankBlocks(blocks, intent);
    if (ranked.length === 0) return [];

    const boundedCoverage = Math.max(5, Math.min(50, Number(coveragePercent) || 20));
    const targetCount = Math.max(1, Math.ceil(ranked.length * (boundedCoverage / 100)));
    return ranked.slice(0, targetCount);
  }

  const api = {
    scoreBlock,
    rankBlocks,
    selectTopBlocks
  };

  root.SignalLensScoring = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
