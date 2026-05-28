# SignalLens Design Specification

Date: 2026-05-28

## Product Summary

SignalLens is a free, privacy-first Chrome extension that helps users read faster by applying an 80/20 focus lens to webpages. It identifies the most important content on a page, visually emphasizes those sections, and softens or minimizes lower-value material so users can understand the page more quickly.

The extension is intent-first. Users choose a reading intention, and SignalLens adapts its relevance model and visual treatment to that purpose:

- Quick Scan: for students and general work, optimized for fast orientation before deeper reading.
- Balanced Review: for lawyers, compliance work, operations, and detail-sensitive reading where context must remain visible.
- Research Precision: for researchers and knowledge workers, optimized for claims, evidence, statistics, definitions, citations, quotes, and named entities.

SignalLens starts as a free MVP with no login and no extension-side analytics tracking. User preferences are stored locally in Chrome storage.

## Goals

- Help users identify the highest-value 20% of readable content on a webpage.
- Preserve trust by avoiding over-aggressive hiding, especially in detail-sensitive contexts.
- Let users switch reading intention quickly from the extension popup.
- Remember user intent per website by default.
- Recheck the user via toolbar badge and popup when the page strongly signals a different intent.
- Work on common browsing contexts: articles, blogs, documentation, search result pages, academic pages, news pages, and long-form reference material.
- React to dynamic page changes without noticeably slowing browsing.

## Non-Goals

- No account system in the MVP.
- No paid tier in the MVP.
- No analytics collection from the extension.
- No server-side page processing in the MVP.
- No collection, upload, or storage of page text, URLs, browsing history, titles, or user reading behavior.
- No claim that the highlighted content replaces careful reading in legal, academic, medical, financial, or compliance contexts.

## Core User Flow

1. User installs SignalLens from the Chrome Web Store.
2. User opens the popup and chooses an intention: Quick Scan, Balanced Review, or Research Precision.
3. SignalLens remembers the selected intent for the current website.
4. The content script analyzes the visible page and finds candidate readable content blocks.
5. The scoring engine ranks blocks by relevance to the selected intent.
6. Top-ranked content is highlighted or outlined.
7. Lower-ranked content is dimmed or optionally collapsed depending on the selected mode.
8. If a later page strongly signals a different intent, the toolbar badge updates.
9. Opening the popup shows a recheck prompt, such as "This page looks like a thesis or research source. Switch to Research Precision for this site?"
10. User can switch mode, keep current mode, or adjust visual emphasis settings.

## Reading Intents

### Quick Scan

Purpose: Give the user a fast preview of what the content is about.

Best for:

- Students
- General office work
- News and blogs
- First-pass reading
- Deciding whether a page deserves deeper attention

Default behavior:

- Coverage target: 15%
- Declutter level: high
- Emphasis style: warm highlight
- Priority signals: headings, summaries, topic sentences, repeated concepts, conclusion-like paragraphs, numbered lists, definitions, and short high-information blocks.

### Balanced Review

Purpose: Highlight the key parts while keeping surrounding context available.

Best for:

- Lawyers
- Compliance review
- Contracts and policies
- Detail-sensitive professional reading
- Operational documents

Default behavior:

- Coverage target: 30%
- Declutter level: low
- Emphasis style: balanced highlight with gentle dimming
- Priority signals: obligations, exceptions, conditions, definitions, dates, named parties, amounts, key clauses, negations, section headings, and context around highlighted sections.

### Research Precision

Purpose: Surface evidence and knowledge-dense content for close analysis.

Best for:

- Academic papers
- Thesis pages
- Research repositories
- Technical documentation
- Evidence-heavy articles

Default behavior:

- Coverage target: 20%
- Declutter level: medium
- Emphasis style: outline or precise highlight
- Priority signals: claims, citations, statistics, methodology language, findings, definitions, quoted material, named entities, keywords, tables, figures, abstracts, and conclusions.

## Page Intent Recheck

SignalLens remembers the user's selected intent per website by default. This memory reduces friction and prevents the extension from repeatedly asking the same question.

When a page strongly signals a different intent, SignalLens does not automatically switch. Instead, it updates the toolbar badge and asks inside the popup.

Examples:

- User usually uses Quick Scan on a university domain, but the current page looks like a thesis. SignalLens shows a toolbar badge and asks whether to switch to Research Precision.
- User usually uses Research Precision on a legal database, but the current page looks like a contract or policy. SignalLens asks whether to switch to Balanced Review.

Detection signals for recheck:

- Academic markers: abstract, thesis, dissertation, DOI, references, bibliography, journal, arXiv, PubMed, SSRN, PDF metadata, citation density.
- Legal markers: agreement, terms, policy, clause, liability, warranty, governing law, party names, effective date, section numbering.
- General scan markers: news article layout, blog structure, short paragraphs, FAQ blocks, listicles, summaries, search results.

The recheck threshold must be conservative. False positives are more annoying than missed prompts because user trust depends on the extension staying quiet unless it has a clear reason.

## Relevance Algorithm

The MVP uses local, deterministic content scoring. It does not require a remote AI service.

### Content Extraction

The content script identifies readable regions by scanning the DOM for content-like elements:

- `article`
- `main`
- headings
- paragraphs
- lists
- tables
- blockquotes
- section containers
- documentation content panes

It ignores or downranks likely non-essential regions:

- navigation
- menus
- ads
- cookie banners
- footers
- social widgets
- comment sections
- repeated sidebars
- hidden or invisible content

### Block Scoring

Each candidate block receives a weighted score from signals such as:

- text length within useful bounds
- heading proximity
- keyword density for the active intent
- position in content hierarchy
- semantic tags
- repeated terms across the page
- sentence shape, such as definitions, conclusions, obligations, or findings
- numerical density for statistics and evidence
- named entity density
- citation or reference patterns
- emphasis already present on the page, such as bold text or list placement

The scoring engine normalizes scores per page, then selects content until it reaches the target coverage percentage for the active intent.

### Confidence Handling

When confidence is high, SignalLens applies normal emphasis.

When confidence is medium, SignalLens applies gentler emphasis and avoids collapsing content.

When confidence is low, SignalLens shows a subtle "low confidence" state in the popup and uses minimal dimming. The user can still manually choose a mode or adjust intensity.

## Visual Treatment

SignalLens should feel helpful, not destructive. It overlays styles on top of the page without permanently modifying page content.

Default treatments:

- Highlight: soft background color for high-value blocks.
- Outline: precise border for research and evidence-focused content.
- Dimming: reduce opacity of low-ranked content without making it unreadable.
- Collapse: optional and off by default for Balanced Review.
- Restore: one-click disable for the current page.

The extension must avoid breaking page layout. It should prefer CSS classes and lightweight wrappers over deep DOM restructuring.

## Extension Popup UI

The popup is the main control surface.

Required controls:

- Product name: SignalLens
- Current site mode
- Three intent presets: Quick Scan, Balanced Review, Research Precision
- Coverage slider or segmented control
- Highlight style selector
- Declutter style selector: none, dim, collapse
- Focus area toggles: claims, stats, definitions, citations, obligations, summaries
- Remember intent for this website toggle, default on
- Popup badge recheck setting, default on
- Current page confidence indicator
- Disable for this page button

When the toolbar badge indicates a suggested mode switch, the popup must show the recheck prompt near the top:

"This page looks like a thesis or research source. Switch to Research Precision for this site?"

Actions:

- Switch mode
- Keep current

## Toolbar Badge

The toolbar badge is used only for lightweight attention.

Badge states:

- No badge: normal operation.
- Question mark: SignalLens detected a likely better mode and wants confirmation.
- Short mode label: optional future enhancement, such as Scan, Review, or Research.

The badge should not pulse repeatedly or become visually noisy. It should be noticeable but calm.

## Options Page

The MVP may include a simple options page if popup space becomes too tight.

Options page settings:

- Default global intent
- Per-site remembered intents
- Highlight color preferences
- Declutter preference
- Whether to show popup badge rechecks
- Reset all local preferences

## Privacy Specification

SignalLens is local-first.

MVP privacy commitments:

- No login.
- No account creation.
- No extension-side analytics.
- No remote page analysis.
- No collection of page text.
- No collection of URLs.
- No collection of browsing history.
- No collection of reading behavior.
- No advertising tracking.
- Preferences are stored locally using Chrome storage.

Chrome Web Store popularity will be judged through store-provided public and developer metrics, such as installs, weekly users, ratings, reviews, and direct user feedback. SignalLens itself will not add telemetry for product analytics.

If future versions add sync, accounts, paid plans, or telemetry, that must be treated as a separate design decision and require updated privacy disclosures.

## Permissions

The MVP should request the minimum permissions needed.

Expected permissions:

- `storage`: save local preferences and per-site intent.
- `activeTab` or host permissions: analyze and style the current webpage.
- `scripting`: inject content scripts when needed.

Host permission strategy should be conservative. Prefer active tab behavior during early development unless always-on automatic behavior requires broader host access.

## Data Storage

Local preference model:

```json
{
  "globalDefaultIntent": "quickScan",
  "siteIntents": {
    "example.com": "balancedReview"
  },
  "visualSettings": {
    "coverage": 20,
    "highlightStyle": "soft",
    "declutterStyle": "dim",
    "showBadgeRechecks": true
  }
}
```

No page content should be stored.

## Architecture

### Manifest

Use Chrome Extension Manifest V3.

Primary files:

- `manifest.json`
- `src/background/service-worker.js`
- `src/content/content-script.js`
- `src/content/analyzer.js`
- `src/content/scoring.js`
- `src/content/apply-focus.js`
- `src/shared/settings.js`
- `src/popup/popup.html`
- `src/popup/popup.js`
- `src/popup/popup.css`
- `src/options/options.html`, optional

### Background Service Worker

Responsibilities:

- Manage extension badge state.
- Receive page-intent signals from content scripts.
- Coordinate popup recheck prompts.
- Read and write local settings.

### Content Script

Responsibilities:

- Extract readable content blocks.
- Score blocks using active intent.
- Apply visual emphasis and decluttering.
- Watch dynamic page changes with throttled mutation observers.
- Clean up all styles when disabled.

### Popup

Responsibilities:

- Display active mode and page state.
- Let the user switch intent.
- Show recheck prompts.
- Update local preferences.
- Trigger re-analysis on the active tab.

### Shared Settings Module

Responsibilities:

- Provide typed access to Chrome storage.
- Merge defaults with stored values.
- Normalize site keys.
- Prevent unrelated modules from handling storage details directly.

## Real-Time Behavior

SignalLens should respond to modern dynamic webpages.

Triggers:

- Initial page load.
- URL changes in single-page applications.
- Significant DOM mutations.
- User changes mode or settings.
- User scrolls into newly loaded content.

Performance controls:

- Debounce DOM mutation analysis.
- Limit full-page rescans.
- Prefer incremental analysis for newly added content.
- Avoid scanning hidden nodes.
- Avoid layout-thrashing DOM reads and writes.
- Batch style writes with `requestAnimationFrame`.

## Performance Targets

- Initial analysis should complete within 300 ms on typical article pages.
- Large pages should degrade gracefully by chunking analysis.
- Content script should avoid blocking user input.
- Mutation re-analysis should be debounced to avoid repeated scans.
- Memory overhead should remain low by storing only block metadata and references needed for the current page.
- Styling should be reversible with a single cleanup path.

## Accessibility

SignalLens must not make pages harder to read for users with visual or cognitive accessibility needs.

Requirements:

- Highlight colors must maintain readable contrast.
- Dimming should never make text unreadable by default.
- Controls must be keyboard accessible.
- Popup controls must have clear labels.
- Avoid animation except for a very subtle badge state.
- Provide a disable-for-page control.
- Respect reduced-motion preferences where applicable.

## Error Handling

Expected cases:

- Page has little readable content.
- Page blocks script injection.
- Page layout changes after analysis.
- Storage read/write fails.
- User opens popup before page analysis completes.
- Content script cannot determine a confident mode.

Behavior:

- Show a calm fallback state in the popup.
- Avoid applying aggressive styles when confidence is low.
- Let the user manually select intent.
- Always provide a way to disable or reset page styling.

## Testing Strategy

Unit tests:

- Settings defaults and per-site override behavior.
- Site key normalization.
- Content block extraction from sample HTML.
- Intent-specific scoring.
- Coverage selection.
- Recheck signal detection.
- Cleanup of applied classes and styles.

Integration tests:

- Popup changes mode and triggers page re-analysis.
- Badge appears when recheck threshold is met.
- User can keep current mode and suppress repeated prompts for the same site/page pattern.
- Disable-for-page removes all SignalLens styling.

Manual browser tests:

- News article.
- Blog post.
- Documentation page.
- Academic paper or thesis page.
- Legal policy or terms page.
- Search results page.
- Dynamic single-page application.

## MVP Acceptance Criteria

- User can install SignalLens as an unpacked Chrome extension.
- User can choose Quick Scan, Balanced Review, or Research Precision from the popup.
- SignalLens remembers selected intent per website locally.
- SignalLens highlights top-ranked content according to the active intent.
- SignalLens dims lower-ranked content without breaking the page.
- SignalLens shows a toolbar badge when a page strongly suggests a different intent.
- Popup recheck lets the user switch mode or keep current mode.
- User can disable SignalLens for the current page.
- No login exists.
- No extension-side analytics exists.
- No network request is made for page analysis or telemetry.

## Open Product Decisions

- Whether the MVP should include an options page or keep all controls in the popup.
- Whether collapse mode should ship in the MVP or remain a later enhancement.
- Whether PDF pages should be supported in the first version or deferred.
- Whether the popup should include a confidence explanation, such as "Research signals found: DOI, references, abstract."

