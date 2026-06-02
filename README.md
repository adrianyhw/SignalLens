# SignalLens

SignalLens is a free, privacy-first Chrome extension that highlights high-value webpage content based on the user's reading intent.

## Privacy Stance

- No login
- No account system
- No extension-side analytics
- No remote page analysis
- No page text uploads
- Preferences stay in local Chrome storage

## Test Locally in Chrome

1. Open Chrome.
2. Go to `chrome://extensions`.
3. Turn on `Developer mode`.
4. Click `Load unpacked`.
5. Select this folder:

   `C:\Users\adria\Documents\Codex\2026-05-28\develop-a-chrome-extension-that-enhances`

6. Open a readable webpage, such as an article, legal policy, or research page.
7. Click the SignalLens extension icon.
8. Try the modes:
   - Quick Scan
   - Balanced Review
   - Research Precision
9. Change coverage or declutter settings and click `Re-analyze` if needed.

## Developer Verification

Run:

```powershell
npm test
```

The test suite checks settings behavior, page-intent detection, scoring, manifest loadability, and no analytics/telemetry source patterns.

