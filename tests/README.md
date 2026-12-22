# PROJECT ECHO — Testing & Verification Guide

**Current Test Coverage:** `PHASE 01 — PROJECT FOUNDATION`  
**Zero Paid Dependencies:** Tests run directly on built-in Node.js (`node --input-type=module` / `node tests/phase01.test.mjs`) with zero third-party test packages required.

---

## Running Phase 01 Verification Tests

From the project root (`d:\projectEcho`), run:

```powershell
node tests/phase01.test.mjs
```

### What `tests/phase01.test.mjs` Verifies
1. **Asset & Markup Integrity:** Every local stylesheet, script, and SVG linked in `index.html` exists on disk and uses GitHub Pages-safe relative paths (`./`).
2. **Independent CSS Theme Foundations:** All 6 theme files (`echo-core`, `animus`, `brotherhood`, `eagle-vision`, `initiates`, `abstergo`) exist and define independent `:root[data-theme="..."]` tokens.
3. **Zero Firebase Storage & Zero Paid Dependencies:** Scans all JavaScript files to guarantee `firebase-storage`, `getStorage`, and paid SDKs are never imported.
4. **Credential-Independent Boot Guarantee:** Verifies `js/main.js` and core startup modules do NOT eagerly import or require Firebase credentials on page load, and verifies `FIREBASE_CONFIG_TEMPLATE` placeholder detection works cleanly.
5. **Independent 6-Project Isolation:** Verifies all 6 Firebase config slots (`identity` + 5 divisions) are unique with zero duplicate `projectId` conflicts and `storageDisabled: true`.
6. **Hash SPA Router:** Verifies hash normalization, dynamic `:param` matching, and 404 fallback behavior.
7. **Zero-Waste Guardrails:** Verifies `ZeroWasteCache` deduplication/TTL, `QuotaTracker` honest `ESTIMATED_CLIENT_SESSION` telemetry & thresholds, and `BaseFirebaseService` collection isolation, pagination clamping (`[1, 50]`), and 16 KB payload cap.
8. **Independent Data Models:** Verifies input validation across all 6 independent division models.
9. **Mandatory Documentation Presence:** Verifies all required Phase 01 docs exist and are non-empty.

---

## Manual Browser Inspection Checklist

Run a free local HTTP server:
```powershell
python -m http.server 8080
```
Open `http://localhost:8080/` (or live GitHub Pages at `https://contz104.github.io/project-echo/`) and confirm:
- [ ] Page loads cleanly with zero red errors in DevTools Console (`F12`).
- [ ] Clicking each of the 5 division links (`#/animus`, `#/brotherhood`, `#/eagle-vision`, `#/initiates`, `#/abstergo`) switches the URL hash and visual theme immediately.
- [ ] Refreshing on `#/initiates` or `#/brotherhood` loads cleanly with no 404 error.
- [ ] Resizing the window to mobile width (~375px) shows the touch-friendly hamburger navigation drawer cleanly.
