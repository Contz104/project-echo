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
  - Mandatory beginner-friendly Bahasa Melayu Firebase Setup Guide (`docs/FIREBASE_SETUP_GUIDE.md`)
- **Next Up:** `PHASE 02 — MAIN DASHBOARD` (awaiting developer approval)

---

## Documentation

- **[Panduan Persediaan Firebase (Bahasa Melayu Malaysia)](./docs/FIREBASE_SETUP_GUIDE.md)** — Complete 18-step beginner guide & checklists for setting up all 6 Spark Plan Firebase projects manually.
- **[Firebase & Technical Architecture](./docs/FIREBASE_ARCHITECTURE.md)** — Independent 6-project design, verified Spark free-tier limits, cross-project RM0 identity options, and Zero-Waste optimization strategy.
- **[Development Guide](./docs/DEVELOPMENT_GUIDE.md)** — Folder structure, local server testing, coding conventions, and GitHub Pages workflow.

---

## Quick Local Run

```powershell
python -m http.server 8080
```
Open `http://localhost:8080/` in your browser.

---

## Fan-Project Disclaimer

PROJECT ECHO is an independent, non-commercial fan project created by **CONTZ104 (Starless Studio)** for educational and community purposes. It is **not** an official Ubisoft product and is not affiliated with or endorsed by Ubisoft Entertainment. All branding, logos, and interface assets in this repository are original creations.
