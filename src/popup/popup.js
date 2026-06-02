(function initSignalLensPopup() {
  const STORAGE_KEY = "signallensSettings";
  const settingsApi = globalThis.SignalLensSettings;
  const intentLabels = {
    quickScan: "Quick Scan",
    balancedReview: "Balanced Review",
    researchPrecision: "Research Precision"
  };

  const elements = {
    siteLabel: document.getElementById("siteLabel"),
    statusPill: document.getElementById("statusPill"),
    recheckCard: document.getElementById("recheckCard"),
    recheckText: document.getElementById("recheckText"),
    switchModeButton: document.getElementById("switchModeButton"),
    keepModeButton: document.getElementById("keepModeButton"),
    modeButtons: Array.from(document.querySelectorAll(".mode-button")),
    coverageRange: document.getElementById("coverageRange"),
    coverageValue: document.getElementById("coverageValue"),
    declutterSelect: document.getElementById("declutterSelect"),
    badgeToggle: document.getElementById("badgeToggle"),
    reanalyzeButton: document.getElementById("reanalyzeButton"),
    disableButton: document.getElementById("disableButton")
  };

  let activeTab = null;
  let settings = settingsApi.mergeSettings();
  let pageState = null;
  let recheck = null;

  function chromeGet(keys) {
    return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
  }

  function chromeSet(value) {
    return chrome.storage.local.set(value);
  }

  function queryActiveTab() {
    return chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => tabs[0]);
  }

  function sendToTab(message) {
    if (!activeTab || !activeTab.id) return Promise.resolve(null);
    return chrome.tabs.sendMessage(activeTab.id, message).catch(() => null);
  }

  function sendRuntime(message) {
    return chrome.runtime.sendMessage(message).catch(() => null);
  }

  function render() {
    const siteKey = pageState ? pageState.siteKey : settingsApi.normalizeSiteKey(activeTab && activeTab.url);
    const activeIntent = pageState ? pageState.intent : settingsApi.getIntentForSite(settings, activeTab && activeTab.url);

    elements.siteLabel.textContent = siteKey || "Current page";
    elements.statusPill.textContent = intentLabels[activeIntent] || "Ready";

    elements.modeButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.intent === activeIntent);
    });

    elements.coverageRange.value = settings.visualSettings.coverage;
    elements.coverageValue.textContent = settings.visualSettings.coverage + "%";
    elements.declutterSelect.value = settings.visualSettings.declutterStyle;
    elements.badgeToggle.checked = settings.visualSettings.showBadgeRechecks;

    if (recheck && recheck.shouldPrompt) {
      elements.recheckText.textContent = `This page looks better suited to ${intentLabels[recheck.detectedIntent]}. Switch for this site?`;
      elements.switchModeButton.dataset.intent = recheck.detectedIntent;
      elements.recheckCard.classList.remove("hidden");
    } else {
      elements.recheckCard.classList.add("hidden");
    }
  }

  async function loadState() {
    activeTab = await queryActiveTab();
    const result = await chromeGet([STORAGE_KEY]);
    settings = settingsApi.mergeSettings(result[STORAGE_KEY]);
    pageState = await sendToTab({ type: "SIGNALLENS_GET_PAGE_STATE" });
    const recheckResult = await sendRuntime({ type: "SIGNALLENS_GET_RECHECK", tabId: activeTab && activeTab.id });
    recheck = recheckResult ? recheckResult.recommendation : null;
    render();
  }

  async function saveSettings(nextSettings) {
    settings = settingsApi.mergeSettings(nextSettings);
    await chromeSet({ [STORAGE_KEY]: settings });
  }

  async function setIntent(intent) {
    await sendToTab({ type: "SIGNALLENS_SET_INTENT", intent });
    await sendRuntime({ type: "SIGNALLENS_CLEAR_RECHECK", tabId: activeTab.id });
    await sendRuntime({ type: "SIGNALLENS_SET_MODE_BADGE", tabId: activeTab.id, intent });
    await loadState();
  }

  elements.modeButtons.forEach((button) => {
    button.addEventListener("click", () => setIntent(button.dataset.intent));
  });

  elements.coverageRange.addEventListener("input", async () => {
    elements.coverageValue.textContent = elements.coverageRange.value + "%";
  });

  elements.coverageRange.addEventListener("change", async () => {
    await saveSettings({
      ...settings,
      visualSettings: {
        ...settings.visualSettings,
        coverage: Number(elements.coverageRange.value)
      }
    });
    await sendToTab({ type: "SIGNALLENS_ANALYZE" });
    await loadState();
  });

  elements.declutterSelect.addEventListener("change", async () => {
    await saveSettings({
      ...settings,
      visualSettings: {
        ...settings.visualSettings,
        declutterStyle: elements.declutterSelect.value
      }
    });
    await sendToTab({ type: "SIGNALLENS_ANALYZE" });
    await loadState();
  });

  elements.badgeToggle.addEventListener("change", async () => {
    await saveSettings({
      ...settings,
      visualSettings: {
        ...settings.visualSettings,
        showBadgeRechecks: elements.badgeToggle.checked
      }
    });
    await sendToTab({ type: "SIGNALLENS_ANALYZE" });
    await loadState();
  });

  elements.switchModeButton.addEventListener("click", () => {
    const intent = elements.switchModeButton.dataset.intent;
    if (intent) setIntent(intent);
  });

  elements.keepModeButton.addEventListener("click", async () => {
    await sendRuntime({ type: "SIGNALLENS_CLEAR_RECHECK", tabId: activeTab.id });
    recheck = null;
    render();
  });

  elements.reanalyzeButton.addEventListener("click", async () => {
    await sendToTab({ type: "SIGNALLENS_ANALYZE" });
    await loadState();
  });

  elements.disableButton.addEventListener("click", async () => {
    await sendToTab({ type: "SIGNALLENS_DISABLE_PAGE" });
    elements.statusPill.textContent = "Disabled";
  });

  loadState();
})();
