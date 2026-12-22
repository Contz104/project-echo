# PROJECT ECHO — Development Guide

**Developer:** CONTZ104 | **Studio:** Starless Studio  
**Current Phase:** PHASE 01 — PROJECT FOUNDATION

This guide explains how PROJECT ECHO is structured, how to run and test it locally on Windows, and the coding conventions to follow across all 20 phases.

---

## 1. Project Folder Structure

```text
project-echo/
├── index.html                      # Single-Page Application entry point
├── .gitignore                      # Protects secrets & local files from Git commits
├── README.md                       # Repository overview & roadmap
├── assets/
│   └── svg/
│       └── echo-emblem.svg         # Original geometric PROJECT ECHO emblem
├── css/
│   ├── reset.css                   # Modern accessible CSS reset
│   ├── variables.css               # Shared typography, spacing, radii & z-index tokens
│   ├── global.css                  # Responsive shell, cards, buttons, loading/empty/error states
│   └── themes/                     # 6 isolated visual identities via data-theme on <html>
│       ├── echo-core.css
│       ├── animus.css
│       ├── brotherhood.css
│       ├── eagle-vision.css
│       ├── initiates.css
│       └── abstergo.css
├── js/
│   ├── main.js                     # Application entry bootstrapper
│   ├── core/                       # Framework-free SPA core modules
│   │   ├── divisions.js            # Canonical division metadata & Spark limits
│   │   ├── router.js               # Hash-based SPA router with unmount cleanup
│   │   ├── theme-manager.js        # Dynamic data-theme & mobile theme-color switcher
│   │   ├── store.js                # Lightweight reactive UI state store
│   │   ├── cache.js                # Zero-Waste TTL cache & query deduplication
│   │   ├── quota-tracker.js        # Honest session-level estimated telemetry tracker
│   │   └── ui-feedback.js          # XSS-safe escapeHtml, states, toasts & confirm dialogs
│   ├── firebase/
│   │   ├── config.template.js      # Reference config structure
│   │   ├── firebase-registry.js    # Lazy multi-project initializer + isolation checks
│   │   ├── configs/                # 6 strictly isolated Firebase Web Config files
│   │   └── services/               # Base Zero-Waste service + 6 isolated division services
│   ├── models/                     # 6 independent data models & input validators
│   ├── components/                 # Reusable shell components (navbar, footer)
│   └── views/                      # Route views (Foundation Home, Division Stub, 404)
├── firestore-rules/                # 6 independent deny-by-default Firestore Security Rules
└── docs/
    ├── FIREBASE_SETUP_GUIDE.md     # Mandatory 18-step Bahasa Melayu beginner setup guide
    ├── FIREBASE_ARCHITECTURE.md    # 6-project architecture, identity strategy & Zero-Waste plan
    └── DEVELOPMENT_GUIDE.md        # This developer guide
```

---

## 2. How to Run Locally on Windows (Important for ES Modules)

Because PROJECT ECHO uses native **JavaScript ES Modules (`<script type="module">`)**, opening `index.html` directly via `file://` will be blocked by browser CORS security. Always run a tiny local static server (RM0, zero installation needed if Python or VS Code is installed):

### Option 1: Using Python (Built-in HTTP Server)
Open PowerShell in `d:\projectEcho` and run:
```powershell
python -m http.server 8080
```
Then open your browser and visit:
`http://localhost:8080/`

### Option 2: Using VS Code Live Server Extension
1. Open the `d:\projectEcho` folder in VS Code.
2. Right-click `index.html` and click **Open with Live Server**.

---

## 3. Core Architecture Concepts (Beginner-Friendly Explanation)

### A. Why Hash-Based Routing (`#/animus`)?
Normal websites look for separate HTML files on a server (e.g., `/animus.html`). GitHub Pages only serves static files, so if a user refreshes `/animus`, GitHub Pages returns a **404 error**.
With **hash routing** (`#/animus`), everything after `#` is handled inside `index.html` by `js/core/router.js`. Refreshing the browser, sharing a deep link, or opening on an Android phone always works with zero server configuration!

### B. How Division Theme Switching Works
Each division CSS file targets `:root[data-theme="..."]` and overrides semantic CSS variables (`--bg-canvas`, `--bg-surface`, `--text-primary`, `--accent-primary`, `--font-display`, etc.).
When the router navigates to `#/initiates`, `theme-manager.js` sets `<html data-theme="initiates">`, instantly transforming the entire interface into historical parchment while preserving layout stability.

### C. Why Every Route Supports Cleanup (`unmount`)
When `render(outlet, ctx)` returns a function `() => { ... }`, the router automatically runs it before switching to the next page. In later phases, this guarantees that event listeners and Firestore real-time chat listeners (`onSnapshot`) are cleanly unsubscribed so they never leak memory or waste Spark Plan reads in the background.

### D. Security & XSS Protection Rule
Always sanitize any dynamic text inserted into HTML templates using `escapeHtml()` from `js/core/ui-feedback.js`, and never rely solely on frontend JavaScript checks for permissions — always enforce access rules in `firestore-rules/*.rules`.

---

## 4. Git & GitHub Pages Workflow

1. **Never commit secrets:** Service account JSON files, `.env` files, and private keys are blocked in `.gitignore`.
2. **Relative paths only:** Always use `./assets/...`, `./css/...`, and `./js/...` (never root-absolute `/css/...`) so the app works smoothly on GitHub Pages project URLs (`https://contz104.github.io/project-echo/`).
3. **Enable GitHub Pages (Phase 20 or anytime for preview):**
   - Go to your GitHub repository -> **Settings** -> **Pages**.
   - Under **Build and deployment -> Source**, select **Deploy from a branch**.
   - Choose branch `main` and folder `/ (root)`, then click **Save**.

---

## 5. Development Roadmap Summary (20 Phases)

- **Stage 01 — Foundation (Phases 01–04):** Project Foundation (Current) -> Main Dashboard -> Authentication & Identity -> Global Navigation & User Profile.
- **Stage 02 — ANIMUS (Phases 05–08):** Interface -> Groups -> Members & Invitations -> Group Chat.
- **Stage 03 — THE BROTHERHOOD (Phases 09–12):** Interface -> Teams -> Roles & Assignments -> Team Chat.
- **Stage 04 — EAGLE VISION (Phases 13–14):** Exploration Interface -> Interactive Map & Location Database.
- **Stage 05 — INITIATES (Phases 15–16):** Archive Interface -> Codex, Events, Artifacts & Moderation.
- **Stage 06 — ABSTERGO (Phase 17):** Admin Dashboard, Moderation, Logs & Resource Monitor.
- **Stage 07 — Integration & Release (Phases 18–20):** Cross-Division Integration & Global Search -> Testing & Security -> Final Release on GitHub Pages.
