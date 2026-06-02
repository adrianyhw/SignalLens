const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

test("manifest is loadable as a Manifest V3 Chrome extension", () => {
  const manifest = readJson("manifest.json");

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.name, "SignalLens");
  assert.equal(manifest.action.default_popup, "src/popup/popup.html");
  assert.equal(manifest.background.service_worker, "src/background/service-worker.js");
});

test("manifest requests only local-first MVP permissions", () => {
  const manifest = readJson("manifest.json");

  assert.deepEqual(manifest.permissions.sort(), ["activeTab", "scripting", "storage"].sort());
  assert.equal(manifest.host_permissions, undefined);
});

test("all manifest entry files exist", () => {
  const manifest = readJson("manifest.json");
  const files = [
    manifest.action.default_popup,
    manifest.background.service_worker,
    ...manifest.content_scripts[0].js,
    ...manifest.content_scripts[0].css
  ];

  for (const file of files) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} should exist`);
  }
});

test("extension source does not include analytics or telemetry endpoints", () => {
  const searchableFiles = [
    "manifest.json",
    "src/background/service-worker.js",
    "src/content/content-script.js",
    "src/popup/popup.js"
  ];

  const joined = searchableFiles
    .map((file) => fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), "utf8") : "")
    .join("\n")
    .toLowerCase();

  assert.equal(joined.includes("analytics"), false);
  assert.equal(joined.includes("telemetry"), false);
  assert.equal(joined.includes("fetch("), false);
});
