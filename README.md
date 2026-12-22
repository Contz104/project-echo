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

- **Completed:** `PHASE 01 — PROJECT FOUNDATION`
  - Modular repository-ready SPA architecture (zero build step, GitHub Pages compatible)
  - Hash-based SPA router with route lifecycle cleanup (`js/core/router.js`)
  - Responsive global design system + 6 distinct visual theme foundations (`css/themes/`)
  - Isolated 6-project Firebase configuration slots, registry, Zero-Waste base service, and data models
  - Deny-by-default Firestore Security Rules baseline templates (`firestore-rules/`)
  - Mandatory beginner-friendly 20-step Bahasa Melayu Firebase Setup Guide (`docs/FIREBASE_SETUP_GUIDE.md`)
- **In Progress:** `PHASE 02 — MAIN DASHBOARD`
  - Sophisticated dark & muted gold Main Dashboard (`#0B0B0B` / `#C9A227` / `#9B1C31`)
  - Five individually styled division preview cards navigating to polished themed placeholder routes
  - Responsive global header with interactive Demo Notification Panel and Demo User Profile menu (`CONTZ104`)
  - Project configuration System Overview, Development Activity examples, Quick Navigation shortcuts & Documentation Hub (`#/docs`)
- **Next Up:** `PHASE 03 — AUTHENTICATION & IDENTITY` (Option A: Pure-Firebase Federated Lazy Auth — awaiting developer approval)

---

## Documentation

- **[Project Architecture](./docs/PROJECT_ARCHITECTURE.md)** — Modular SPA design, documented folder structure, error handling & GitHub Pages deployment.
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
