const MODE_LABELS = {
  quickScan: "Scan",
  balancedReview: "Review",
  researchPrecision: "Research"
};

const recheckByTab = new Map();

function setBadge(tabId, recommendation) {
  if (!tabId) return;

  if (recommendation && recommendation.shouldPrompt) {
    chrome.action.setBadgeText({ tabId, text: "?" });
    chrome.action.setBadgeBackgroundColor({ tabId, color: "#2563eb" });
    recheckByTab.set(tabId, recommendation);
    return;
  }

  chrome.action.setBadgeText({ tabId, text: "" });
  recheckByTab.delete(tabId);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab && sender.tab.id;

  if (message.type === "SIGNALLENS_PAGE_ANALYZED") {
    setBadge(tabId, message.recommendation);
    sendResponse({ ok: true });
    return false;
  }

  if (message.type === "SIGNALLENS_GET_RECHECK") {
    sendResponse({ recommendation: recheckByTab.get(message.tabId) || null });
    return false;
  }

  if (message.type === "SIGNALLENS_CLEAR_RECHECK") {
    setBadge(message.tabId, null);
    sendResponse({ ok: true });
    return false;
  }

  if (message.type === "SIGNALLENS_SET_MODE_BADGE") {
    const text = MODE_LABELS[message.intent] || "";
    chrome.action.setBadgeText({ tabId: message.tabId, text });
    chrome.action.setBadgeBackgroundColor({ tabId: message.tabId, color: "#0f766e" });
    sendResponse({ ok: true });
    return false;
  }

  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  recheckByTab.delete(tabId);
});
