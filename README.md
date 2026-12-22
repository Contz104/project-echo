# PROJECT ECHO

> **Every Memory Leaves an Echo.**

**Developer:** CONTZ104  
**Studio:** Starless Studio  
**Live Website (GitHub Pages):** https://contz104.github.io/project-echo/  
**Project Type:** Fan-Made Interactive Web Platform (Non-Commercial)  
**Tech Stack:** HTML5 · CSS3 · Vanilla JavaScript (ES Modules) · Hash SPA Router · Firebase Spark Plan (RM0) · GitHub Pages

---

## Overview

**PROJECT ECHO** is a fan-made, non-commercial digital ecosystem inspired by the *Assassin's Creed* universe, built as a single responsive web application uniting five interconnected divisions backed by independent Cloud Firestore databases.

### Five Main Divisions

1. **ANIMUS** — Organization Management (Groups, Roles, Invitations, Member-Only Group Chat)
2. **THE BROTHERHOOD** — Team Management (Unlimited Organization Teams, Leaders, Assignments, Private Team Chat)
3. **EAGLE VISION** — Exploration & Location Intelligence (Free Leaflet + OpenStreetMap Historical Map & Discoveries)
4. **INITIATES** — Knowledge & Archives (Assassin Codex, Templar Codex, Historical Archive, Moderated User Submissions)
5. **ABSTERGO** — Administration & Intelligence (Restricted Admin Dashboard, Reports, Audit Logs & Resource Monitor)

---

## Current Development Status

- **Completed:** `PHASE 01 — PROJECT FOUNDATION` & `PHASE 02 — MAIN DASHBOARD`
- **Code & Rules Implemented (Pending Manual `identity.rules` Publish & Live Auth Test):** `PHASE 03 — AUTHENTICATION & IDENTITY`
- **Implemented (Awaiting Review & Approval):** `PHASE 04 — GLOBAL NAVIGATION & USER PROFILE`
  - Persistent unified application shell (`index.html`, `css/layout.css`): Global Header, Collapsible Desktop/Tablet Sidebar, Breadcrumb Navigation, Main View Outlet & Footer
  - Modular Global Notification Center (`js/services/notification-service.js`, `#/notifications`) prepared for all 5 divisions (sample feed, 0 Firestore polling)
  - Upgraded 3-section User Profile Management (`#/profile`) with Edit/Save/Cancel & clear separation between Firebase fields and Local Browser UI Preferences (0 Firestore writes)
  - Shared reusable theme-aware UI components (`js/components/ui-components.js`) & Settings placeholder (`#/settings`)
- **Next Up:** `STAGE 02 — PHASE 05: ANIMUS INTERFACE` (awaiting developer approval)

---

## Documentation

- **[Project Architecture](./docs/PROJECT_ARCHITECTURE.md)** — Modular SPA design, documented folder structure, error handling & GitHub Pages deployment.
- **[Phase 04 Global Navigation & User Profile Spec](./docs/PHASE_04_GLOBAL_NAVIGATION.md)** — Global shell, collapsible sidebar, breadcrumbs, notification center, upgraded profile & BM explanations.
- **[Phase 03 Authentication & Identity Spec](./docs/PHASE_03_AUTHENTICATION.md)** — Modular auth services, route guards, manual rules publish guide (BM) & testing checklist.
- **[Central Identity System Architecture](./docs/IDENTITY_SYSTEM.md)** — `users/{uid}` schema, atomic username uniqueness & Option A cross-project RM0 strategy.
- **[Phase 02 Main Dashboard Spec](./docs/PHASE_02_DASHBOARD.md)** — Main dashboard structure, components, demo controls & responsive behavior.
- **[20-Phase Development Roadmap](./docs/DEVELOPMENT_ROADMAP.md)** — Complete roadmap with objectives, deliverables, dependencies & completion criteria.
- **[Panduan Persediaan Firebase (Bahasa Melayu Malaysia)](./docs/FIREBASE_SETUP_GUIDE.md)** — Complete 20-step beginner guide & checklists for setting up all 6 Spark Plan Firebase projects.
- **[Firebase Resource Optimization (Zero-Waste)](./docs/FIREBASE_RESOURCE_OPTIMIZATION.md)** — Strict strategies & honest limits for Reads, Writes, Deletes, Egress & No-Storage policy.
- **[Database Architecture](./docs/DATABASE_ARCHITECTURE.md)** — Independent 6-project Firestore collections & RM0 cross-project user identity strategy.
- **[Security Guidelines](./docs/SECURITY_GUIDELINES.md)** — Authentication, RBAC, Firestore Security Rules, chat/admin protection & secret handling.
- **[Firebase Technical Architecture](./docs/FIREBASE_ARCHITECTURE.md)** & **[Development Guide](./docs/DEVELOPMENT_GUIDE.md)** — Detailed developer setup & technical architecture references.
- **[Automated Phase 01 Verification Tests](./tests/README.md)** — Run `node tests/phase01.test.mjs` to verify foundation integrity anytime.

---

## Quick Local Run

```powershell
python -m http.server 8080
```
Open `http://localhost:8080/` in your browser.

---

## Fan-Project Disclaimer

PROJECT ECHO is an independent, non-commercial fan project created by **CONTZ104 (Starless Studio)** for educational and community purposes. It is **not** an official Ubisoft product and is not affiliated with or endorsed by Ubisoft Entertainment. All branding, logos, and interface assets in this repository are original creations.
