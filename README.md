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

- **Completed:** `STAGE 01` (Phases 01–04) & `PHASE 05` (ANIMUS Interface)
- **In Progress (Code & Rules Implemented — Pending Manual `animus.rules` Publish & Live Test):** `PHASE 06 — ANIMUS ORGANIZATION CREATION & MANAGEMENT`
  - Isolated `organizations/{organizationId}` Firestore CRUD & paginated Public Discovery (`js/services/organization-service.js`)
  - Option A Cross-Project Division Auth Bridge (`js/services/division-auth-bridge.js`, zero plaintext password storage)
  - Create (`#/animus/create`), Details (`#/animus/org/:id`), Owner-Only Edit (`#/animus/org/:id/edit`), Safe Delete, and live Dashboard KPIs
  - Hardened `firestore-rules/animus.rules` enforcing PUBLIC/PRIVATE visibility isolation & immutable `ownerUid`
- **Next Up:** `PHASE 07 — GROUP MEMBERS & INVITATION SYSTEM` (awaiting Phase 06 live verification & developer approval)

---

## Documentation

- **[Project Architecture](./docs/PROJECT_ARCHITECTURE.md)** — Modular SPA design, documented folder structure, error handling & GitHub Pages deployment.
- **[Phase 06 ANIMUS Organization Management Spec](./docs/PHASE_06_ORGANIZATION_MANAGEMENT.md)** — `organizations/{id}` schema, Option A auth bridge, CRUD, discovery queries & manual `animus.rules` guide (BM).
- **[Phase 05 ANIMUS Interface Spec](./docs/PHASE_05_ANIMUS_INTERFACE.md)** — Futuristic ANIMUS layout, modular components, routes & Phase 06–08 integration points.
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
