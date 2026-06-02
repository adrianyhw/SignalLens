(function initSettings(root) {
  const INTENTS = {
    QUICK_SCAN: "quickScan",
    BALANCED_REVIEW: "balancedReview",
    RESEARCH_PRECISION: "researchPrecision"
  };

  const DEFAULT_SETTINGS = {
    globalDefaultIntent: INTENTS.QUICK_SCAN,
    siteIntents: {},
    disabledSites: {},
    visualSettings: {
      coverage: 20,
      highlightStyle: "soft",
      declutterStyle: "dim",
      showBadgeRechecks: true
    }
  };

  function normalizeSiteKey(input) {
    if (!input || typeof input !== "string") return "";

    let value = input.trim().toLowerCase();
    if (!value) return "";

    try {
      if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
        value = "https://" + value;
      }
      const url = new URL(value);
      return url.hostname.replace(/^www\./, "");
    } catch (_error) {
      return value.replace(/^www\./, "").split("/")[0];
    }
  }

  function mergeSettings(stored) {
    const source = stored && typeof stored === "object" ? stored : {};
    return {
      ...DEFAULT_SETTINGS,
      ...source,
      siteIntents: {
        ...DEFAULT_SETTINGS.siteIntents,
        ...(source.siteIntents || {})
      },
      disabledSites: {
        ...DEFAULT_SETTINGS.disabledSites,
        ...(source.disabledSites || {})
      },
      visualSettings: {
        ...DEFAULT_SETTINGS.visualSettings,
        ...(source.visualSettings || {})
      }
    };
  }

  function getIntentForSite(settings, urlOrHost) {
    const merged = mergeSettings(settings);
    const siteKey = normalizeSiteKey(urlOrHost);
    return merged.siteIntents[siteKey] || merged.globalDefaultIntent;
  }

  const api = {
    INTENTS,
    DEFAULT_SETTINGS,
    normalizeSiteKey,
    mergeSettings,
    getIntentForSite
  };

  root.SignalLensSettings = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
