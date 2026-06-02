# SignalLens MVP Extension Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a loadable Manifest V3 Chrome extension for SignalLens with local intent presets, page scoring, visual emphasis, popup controls, local settings, and badge recheck behavior.

**Architecture:** The MVP is dependency-free and build-free. Shared pure modules expose a small global namespace for content scripts and CommonJS exports for `node:test`; browser-only files wire those modules into MV3 background, popup, and content script behavior.

**Tech Stack:** Chrome Extension Manifest V3, vanilla JavaScript, CSS, HTML, Node `node:test`.

---

## File Structure

- Create `package.json`: test script and project metadata.
- Create `manifest.json`: MV3 extension definition.
- Create `src/core/settings.js`: defaults, site-key normalization, local settings merging.
- Create `src/core/intent-detector.js`: page-intent signal detection and recheck recommendation.
- Create `src/core/scoring.js`: intent-aware block scoring and top coverage selection.
- Create `src/content/content-script.css`: page highlight, outline, dimming, and disabled styles.
- Create `src/content/content-script.js`: DOM extraction, scoring, styling, mutation/URL re-analysis, background messaging.
- Create `src/background/service-worker.js`: badge state, popup/content message routing.
- Create `src/popup/popup.html`: popup markup.
- Create `src/popup/popup.css`: popup visual design.
- Create `src/popup/popup.js`: popup state, mode switching, recheck actions, active-tab commands.
- Create `tests/settings.test.js`: settings behavior.
- Create `tests/intent-detector.test.js`: page-intent detection behavior.
- Create `tests/scoring.test.js`: scoring and coverage behavior.
- Create `tests/manifest.test.js`: loadability and no-analytics guardrails.

## Task 1: Test Harness and Settings Core

**Files:**
- Create: `package.json`
- Create: `src/core/settings.js`
- Create: `tests/settings.test.js`

- [ ] Write failing tests for default settings, site-key normalization, merging, and per-site intent lookup.
- [ ] Run `node --test tests/settings.test.js` and verify it fails because `src/core/settings.js` does not exist.
- [ ] Implement `src/core/settings.js` with `DEFAULT_SETTINGS`, `normalizeSiteKey`, `mergeSettings`, and `getIntentForSite`.
- [ ] Run `node --test tests/settings.test.js` and verify it passes.

## Task 2: Intent Detection Core

**Files:**
- Create: `src/core/intent-detector.js`
- Create: `tests/intent-detector.test.js`

- [ ] Write failing tests for thesis/research pages recommending `researchPrecision`, legal pages recommending `balancedReview`, and weak pages returning no recheck.
- [ ] Run `node --test tests/intent-detector.test.js` and verify it fails because `src/core/intent-detector.js` does not exist.
- [ ] Implement conservative signal detection with `detectPageIntent` and `getRecheckRecommendation`.
- [ ] Run `node --test tests/intent-detector.test.js` and verify it passes.

## Task 3: Scoring Core

**Files:**
- Create: `src/core/scoring.js`
- Create: `tests/scoring.test.js`

- [ ] Write failing tests for Quick Scan prioritizing summaries/headings, Balanced Review prioritizing legal obligations/context, Research Precision prioritizing citations/statistics/claims, and coverage selection limiting selected blocks.
- [ ] Run `node --test tests/scoring.test.js` and verify it fails because `src/core/scoring.js` does not exist.
- [ ] Implement `scoreBlock`, `rankBlocks`, and `selectTopBlocks`.
- [ ] Run `node --test tests/scoring.test.js` and verify it passes.

## Task 4: Extension Shell

**Files:**
- Create: `manifest.json`
- Create: `src/background/service-worker.js`
- Create: `src/content/content-script.css`
- Create: `src/content/content-script.js`
- Create: `src/popup/popup.html`
- Create: `src/popup/popup.css`
- Create: `src/popup/popup.js`
- Create: `tests/manifest.test.js`

- [ ] Write failing manifest tests that require MV3, storage/scripting/activeTab permissions, popup/background/content script files to exist, and no analytics-like host permissions.
- [ ] Run `node --test tests/manifest.test.js` and verify it fails because `manifest.json` does not exist.
- [ ] Implement the MV3 shell and UI files.
- [ ] Run `node --test tests/manifest.test.js` and verify it passes.

## Task 5: Full Verification

**Files:**
- Modify as needed: all extension files.

- [ ] Run `node --test`.
- [ ] Run `git status -sb`.
- [ ] Confirm Chrome can load the project folder as an unpacked extension because `manifest.json` exists at the project root.
- [ ] Commit the implementation on the feature branch.

