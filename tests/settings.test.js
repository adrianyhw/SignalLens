const test = require("node:test");
const assert = require("node:assert/strict");

const {
  DEFAULT_SETTINGS,
  normalizeSiteKey,
  mergeSettings,
  getIntentForSite
} = require("../src/core/settings.js");

test("normalizes hostnames for per-site intent storage", () => {
  assert.equal(normalizeSiteKey("https://www.Example.com/path?q=1"), "example.com");
  assert.equal(normalizeSiteKey("subdomain.example.co.uk"), "subdomain.example.co.uk");
  assert.equal(normalizeSiteKey(""), "");
});

test("merges stored settings with defaults without dropping nested visual settings", () => {
  const merged = mergeSettings({
    globalDefaultIntent: "researchPrecision",
    visualSettings: {
      declutterStyle: "none"
    }
  });

  assert.equal(merged.globalDefaultIntent, "researchPrecision");
  assert.equal(merged.visualSettings.declutterStyle, "none");
  assert.equal(merged.visualSettings.coverage, DEFAULT_SETTINGS.visualSettings.coverage);
  assert.equal(merged.visualSettings.showBadgeRechecks, true);
});

test("uses remembered site intent before global default", () => {
  const settings = mergeSettings({
    globalDefaultIntent: "quickScan",
    siteIntents: {
      "example.com": "balancedReview"
    }
  });

  assert.equal(getIntentForSite(settings, "https://example.com/contracts"), "balancedReview");
  assert.equal(getIntentForSite(settings, "https://other.test/article"), "quickScan");
});
