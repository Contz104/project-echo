# PROJECT ECHO — Project Architecture

**Project:** PROJECT ECHO (*Every Memory Leaves an Echo.*)  
**Developer:** CONTZ104 | **Studio:** Starless Studio  
**Current Phase:** PHASE 04 — GLOBAL NAVIGATION & USER PROFILE  
**Live Deployment:** https://contz104.github.io/project-echo/

---

## 1. High-Level Architectural Design

PROJECT ECHO is built as **one Single-Page Application (SPA)** with a persistent **Global Application Shell** (Global Header, Collapsible Desktop/Tablet Sidebar, Breadcrumb Bar, Main Content Area, Shared Notification Center, Auth-Aware Profile Menu, and Footer) that mounts once and never reloads on route switches while preserving strict visual and database isolation across all five divisions:

- **Frontend Stack:** HTML5, CSS3 (Modular + Semantic Custom Properties), Vanilla JavaScript (Native ES Modules) — **zero build step, zero paid libraries, zero npm lock-in**.
- **Hosting:** **GitHub Pages** (static hosting deployed via `.github/workflows/static.yml` on `main`, RM0).
- **Routing:** **Hash-based SPA Router** (`#/`, `#/animus`, `#/brotherhood`, `#/eagle-vision`, `#/initiates`, `#/abstergo`, `#/404`) so deep links and page refreshes never fail with GitHub Pages 404 errors.
- **Backend Strategy:** **Six independent Firebase projects** on the **Spark Plan (RM0)** — 1 Central Identity project + 5 Division projects, lazily initialized on demand via `js/firebase/firebase-registry.js`.

---

## 2. Actual Directory Structure & Documented Structural Adjustments

To avoid empty placeholder folders and keep Firebase isolation crystal clear from Day 1, the repository adapts the suggested skeleton as follows:

```text
projectEcho/
├── index.html                          # SPA entry point (loads without Firebase credentials)
├── README.md                           # Project overview, disclaimer, links & status
├── .gitignore                          # Blocks secrets, service accounts, .env & OS files
├── .github/workflows/static.yml        # GitHub Pages automated static deployment
├── assets/
│   └── svg/
│       └── echo-emblem.svg             # Original Starless Studio / PROJECT ECHO vector emblem
├── css/
│   ├── reset.css                       # Accessible CSS reset & reduced-motion support
│   ├── variables.css                   # Global design tokens (typography, spacing, radii, z-index)
│   ├── global.css                      # Responsive layout, cards, buttons, loading/empty/error states
│   └── themes/                         # 6 independently configurable visual theme foundations
│       ├── echo-core.css
│       ├── animus.css
│       ├── brotherhood.css
│       ├── eagle-vision.css
│       ├── initiates.css
│       └── abstergo.css
├── js/
│   ├── main.js                         # Application bootstrapper & global error handling foundation
│   ├── core/                           # SPA router, theme manager, store, cache, quota tracker, UI feedback
│   ├── firebase/
│   │   ├── config.template.js          # Safe configuration template (no credentials)
│   │   ├── firebase-registry.js        # Lazy multi-project initializer + isolation conflict detector
│   │   ├── configs/                    # 6 isolated Firebase Web Config files (one per project)
│   │   └── services/                   # Zero-Waste BaseFirebaseService + 6 isolated service layers
│   ├── models/                         # 6 independent data schemas & input validation helpers
│   ├── components/                     # Shared responsive navbar & fan-disclaimer footer
│   └── views/                          # Phase 01 Foundation Home, Division Theme Stubs & 404 view
├── firestore-rules/                    # 6 independent deny-by-default Firestore Security Rules files
├── docs/                               # Complete beginner-friendly technical & setup documentation
└── tests/                              # Phase 01 automated verification suite & testing guide
```

### Documented Structural Adjustments (Why?)
1. **No empty folders (`assets/images/`, `js/modules/*/`):** Empty folders are omitted until their target phases (Phases 05–17) to keep the repository clean and free of dummy files. Division views will expand cleanly inside `js/views/<division>/` (or `js/modules/<division>/`) when each division's phase begins.
2. **Dedicated `css/themes/` directory:** Splitting all 5 division themes + `echo-core.css` into independent stylesheets lets each division own its complete palette, background texture, shadows, and display typography (`data-theme` on `<html>`) without bloating `global.css`.
3. **Explicit `js/firebase/configs/` and `js/firebase/services/` separation:** Physically separating all 6 config files and 6 service files eliminates the risk of accidentally mixing Firebase credentials or collections across divisions.
4. **Dedicated `firestore-rules/` directory:** Keeps version-controlled security rules per independent Firebase project alongside the codebase for transparent auditing.

---

## 3. Core Application Foundation Mechanics

### A. Credential-Independent Boot (Offline / Pre-Setup Safe)
`index.html` and `js/main.js` **never** import or initialize the Firebase SDK during initial page load. The Firebase modular SDK (`v13.5.1` CDN) is loaded **lazily** via dynamic `import()` inside `js/firebase/firebase-registry.js` only when an active database/auth operation requests a configured project. Therefore, PROJECT ECHO boots cleanly even if all configs are still placeholders or offline.

### B. Route Lifecycle & Zero-Waste Cleanup
Every route rendered by `js/core/router.js` may return a cleanup function `() => void`. On every hash navigation, the router runs the previous route's cleanup before mounting the next view — guaranteeing event listeners and future Firestore real-time chat listeners (`onSnapshot`) are detached immediately.

### C. Global Error Handling Foundation
`js/main.js` attaches lightweight `error` and `unhandledrejection` listeners to log uncaught runtime exceptions cleanly and surface non-intrusive user feedback via `ui-feedback.js` instead of failing silently.

### D. Responsive & Accessible UI Shell
- Mobile-first breakpoints supporting **Windows Desktop**, **Laptop**, **Android Smartphone**, and **Mobile Web Browsers**.
- Minimum `44px × 44px` touch targets for navigation and buttons.
- Keyboard-accessible focus rings (`:focus-visible`), skip link (`Skip to main content`), `aria-live` regions, and `@media (prefers-reduced-motion: reduce)` support.

---

## 4. Related Documentation

- [DATABASE_ARCHITECTURE.md](./DATABASE_ARCHITECTURE.md) — Independent 6-project collections & cross-project identity design
- [FIREBASE_RESOURCE_OPTIMIZATION.md](./FIREBASE_RESOURCE_OPTIMIZATION.md) — Zero-Waste rules & honest Spark quota limits
- [SECURITY_GUIDELINES.md](./SECURITY_GUIDELINES.md) — Authentication, RBAC, Firestore Rules & secret protection
- [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) — Complete 20-phase roadmap & completion criteria
- [FIREBASE_SETUP_GUIDE.md](./FIREBASE_SETUP_GUIDE.md) — Beginner-friendly 20-step Bahasa Melayu setup guide
