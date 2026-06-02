(function initSignalLensContent() {
  const settingsApi = globalThis.SignalLensSettings;
  const scoringApi = globalThis.SignalLensScoring;
  const detectorApi = globalThis.SignalLensIntentDetector;

  const STORAGE_KEY = "signallensSettings";
  const HIGHLIGHT_CLASSES = [
    "signallens-highlight",
    "signallens-quick-scan",
    "signallens-balanced-review",
    "signallens-research-precision",
    "signallens-dim",
    "signallens-hidden"
  ];

  let lastUrl = location.href;
  let mutationTimer = null;
  let currentSettings = settingsApi.mergeSettings();

  function getChromeSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        resolve(settingsApi.mergeSettings(result[STORAGE_KEY]));
      });
    });
  }

  function setChromeSettings(settings) {
    return chrome.storage.local.set({ [STORAGE_KEY]: settings });
  }

  function getText(element) {
    return (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
  }

  function isVisible(element) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
  }

  function isNoise(element) {
    const token = [
      element.tagName,
      element.id,
      element.className,
      element.getAttribute("role"),
      element.getAttribute("aria-label")
    ].join(" ").toLowerCase();

    return /(nav|menu|footer|comment|cookie|banner|advert|ads|social|share|subscribe|sidebar)/.test(token);
  }

  function extractBlocks() {
    const selector = [
      "main h1",
      "main h2",
      "main h3",
      "main p",
      "main li",
      "main blockquote",
      "main td",
      "article h1",
      "article h2",
      "article h3",
      "article p",
      "article li",
      "article blockquote",
      "article td",
      "section h2",
      "section h3",
      "section p",
      "section li",
      "p",
      "li",
      "blockquote"
    ].join(",");

    const seen = new Set();
    return Array.from(document.querySelectorAll(selector))
      .filter((element) => {
        if (seen.has(element)) return false;
        seen.add(element);
        const text = getText(element);
        return text.length >= 30 && text.length <= 1800 && isVisible(element) && !isNoise(element);
      })
      .slice(0, 180)
      .map((element, index) => ({
        id: "block-" + index,
        element,
        text: getText(element),
        tagName: element.tagName.toLowerCase()
      }));
  }

  function clearStyles() {
    document.querySelectorAll(".signallens-highlight,.signallens-dim,.signallens-hidden").forEach((element) => {
      element.classList.remove(...HIGHLIGHT_CLASSES);
    });
  }

  function pageSnapshot() {
    const bodyText = (document.body && document.body.innerText ? document.body.innerText : "").slice(0, 8000);
    return {
      title: document.title,
      url: location.href,
      text: bodyText
    };
  }

  function applyFocus(blocks, selected, intent, settings) {
    const selectedElements = new Set(selected.map((block) => block.element));
    const declutterStyle = settings.visualSettings.declutterStyle;
    const intentClass = intent === "quickScan"
      ? "signallens-quick-scan"
      : intent === "researchPrecision"
        ? "signallens-research-precision"
        : "signallens-balanced-review";

    clearStyles();

    selected.forEach((block) => {
      block.element.classList.add("signallens-highlight", intentClass);
    });

    if (declutterStyle === "none") return;

    blocks.forEach((block) => {
      if (selectedElements.has(block.element)) return;
      if (declutterStyle === "collapse" && intent !== "balancedReview") {
        block.element.classList.add("signallens-hidden");
      } else {
        block.element.classList.add("signallens-dim");
      }
    });
  }

  async function analyzeAndApply() {
    currentSettings = await getChromeSettings();
    const siteKey = settingsApi.normalizeSiteKey(location.href);
    if (currentSettings.disabledSites[siteKey]) {
      clearStyles();
      return;
    }

    const intent = settingsApi.getIntentForSite(currentSettings, location.href);
    const blocks = extractBlocks();
    const selected = scoringApi.selectTopBlocks(blocks, intent, currentSettings.visualSettings.coverage);
    applyFocus(blocks, selected, intent, currentSettings);

    const recommendation = currentSettings.visualSettings.showBadgeRechecks
      ? detectorApi.getRecheckRecommendation(intent, pageSnapshot())
      : { shouldPrompt: false };

    chrome.runtime.sendMessage({
      type: "SIGNALLENS_PAGE_ANALYZED",
      intent,
      recommendation
    });
  }

  function scheduleAnalysis() {
    window.clearTimeout(mutationTimer);
    mutationTimer = window.setTimeout(analyzeAndApply, 350);
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === "SIGNALLENS_ANALYZE") {
      analyzeAndApply().then(() => sendResponse({ ok: true }));
      return true;
    }

    if (message.type === "SIGNALLENS_SET_INTENT") {
      getChromeSettings()
        .then((settings) => {
          const siteKey = settingsApi.normalizeSiteKey(location.href);
          const next = settingsApi.mergeSettings({
            ...settings,
            siteIntents: {
              ...settings.siteIntents,
              [siteKey]: message.intent
            }
          });
          return setChromeSettings(next).then(() => next);
        })
        .then(() => analyzeAndApply())
        .then(() => sendResponse({ ok: true }));
      return true;
    }

    if (message.type === "SIGNALLENS_DISABLE_PAGE") {
      getChromeSettings()
        .then((settings) => {
          const siteKey = settingsApi.normalizeSiteKey(location.href);
          const next = settingsApi.mergeSettings({
            ...settings,
            disabledSites: {
              ...settings.disabledSites,
              [siteKey]: true
            }
          });
          return setChromeSettings(next);
        })
        .then(() => {
          clearStyles();
          sendResponse({ ok: true });
        });
      return true;
    }

    if (message.type === "SIGNALLENS_GET_PAGE_STATE") {
      const siteKey = settingsApi.normalizeSiteKey(location.href);
      sendResponse({
        siteKey,
        url: location.href,
        title: document.title,
        intent: settingsApi.getIntentForSite(currentSettings, location.href),
        disabled: Boolean(currentSettings.disabledSites[siteKey])
      });
      return false;
    }

    return false;
  });

  const observer = new MutationObserver(scheduleAnalysis);
  observer.observe(document.documentElement, { childList: true, subtree: true });

  window.setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      scheduleAnalysis();
    }
  }, 1000);

  analyzeAndApply();
})();
