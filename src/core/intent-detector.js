(function initIntentDetector(root) {
  const SIGNALS = {
    researchPrecision: [
      "abstract",
      "thesis",
      "dissertation",
      "doi",
      "references",
      "bibliography",
      "methodology",
      "findings",
      "journal",
      "citation",
      "arxiv",
      "pubmed",
      "ssrn",
      "statistical"
    ],
    balancedReview: [
      "agreement",
      "terms",
      "policy",
      "clause",
      "liability",
      "warranty",
      "governing law",
      "party",
      "effective date",
      "indemnity",
      "obligation",
      "shall",
      "except"
    ],
    quickScan: [
      "summary",
      "overview",
      "guide",
      "tips",
      "news",
      "blog",
      "faq",
      "introduction"
    ]
  };

  function normalizeInput(page) {
    const source = page || {};
    return [source.title, source.url, source.text]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  function countSignals(text, intent) {
    const signals = [];
    for (const signal of SIGNALS[intent]) {
      if (text.includes(signal)) {
        signals.push(signal);
      }
    }
    return signals;
  }

  function detectPageIntent(page) {
    const text = normalizeInput(page);
    const results = Object.keys(SIGNALS).map((intent) => {
      const signals = countSignals(text, intent);
      return {
        intent,
        signals,
        score: signals.length
      };
    });

    results.sort((a, b) => b.score - a.score);
    const best = results[0];

    if (!best || best.score < 2) {
      return {
        intent: "quickScan",
        confidence: 0.35,
        signals: best ? best.signals : []
      };
    }

    const confidence = Math.min(0.95, 0.35 + best.score * 0.08);
    return {
      intent: best.intent,
      confidence,
      signals: best.signals
    };
  }

  function getRecheckRecommendation(currentIntent, page) {
    const detected = detectPageIntent(page);
    const shouldPrompt =
      detected.confidence >= 0.7 &&
      detected.intent !== currentIntent;

    return {
      shouldPrompt,
      currentIntent,
      detectedIntent: detected.intent,
      confidence: detected.confidence,
      signals: detected.signals
    };
  }

  const api = {
    detectPageIntent,
    getRecheckRecommendation
  };

  root.SignalLensIntentDetector = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
