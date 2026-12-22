# PROJECT ECHO — Phase 05 ANIMUS Interface Documentation

**Stage:** `STAGE 02 — DIVISION 01: ANIMUS`  
**Phase:** `PHASE 05 — ANIMUS INTERFACE`  
**Status:** Implemented (Interface & Visual Foundation Only — Awaiting Approval Before Phase 06)  
**Firebase Status:** Zero database queries, zero organization CRUD, zero invitations/chat backend in Phase 05.

---

## 1. Visual Design Identity (Futuristic Animus Concept)

ANIMUS uses an original futuristic white, light-grey, charcoal, and Animus Red palette defined in `css/themes/animus.css` and `css/animus.css`:

- **Canvas Background:** `#F5F6F8` (subtle 32px technical architectural grid)
- **Card / Panel Surface:** `#FFFFFF`
- **Thin Dividers & Borders:** `#E5E7EB`
- **Animus Red Accent:** `#D71920`
- **High-Contrast Text / Emblems:** `#20242B`

All iconography and framing elements are 100% original geometric SVG/CSS designs (zero copyrighted Ubisoft artwork).

---

## 2. Modular Component Architecture (`js/modules/animus/`)

| Module | Responsibility |
|---|---|
| `animus-layout.js` | Wraps every ANIMUS route inside the shared ANIMUS Header + Collapsible ANIMUS Sidebar + Content Panel seamlessly inside PROJECT ECHO's global shell. |
| `animus-header.js` | Division header (`SYS // DIV-01 · ANIMUS`), live user identity chip (reads real Phase 03 `sessionService` identity or clearly separated `Demo Mode`), and mobile ANIMUS drawer toggle. |
| `animus-sidebar.js` | Collapsible ANIMUS navigation grouped into **OVERVIEW**, **ORGANIZATION**, **MANAGEMENT**, and **ACCOUNT**. |
| `animus-dashboard.js` | Full `#/animus` Dashboard: Welcome Panel, Organization Overview, Quick Actions, Organization List Preview (Empty State + toggleable Sample Cards), and Recent Activity. |
| `organization-overview.js` | Four honest `0`-count KPI cards (`Total Organizations`, `Organizations Owned`, `Organizations Joined`, `Pending Invitations`) with clear Phase 06/07 notices. |
| `organization-card.js` | Reusable futuristic card displaying Organization Name, Description, Category, Member Count, User Role, Status, and action button. |
| `organization-activity.js` | Activity feed prepared for `Organization Created`, `New Member Joined`, `Invitation Received`, `Member Role Updated`, and `Organization Updated` (demo entries only). |
| `organization-empty-state.js` | Geometric empty state component for unpopulated organization views. |
| `animus-views.js` | Sub-route views for My Organizations, Discover Organizations Preview (UI-only search/category filter + join placeholder), Organization Management Preview (Details, Members, Activity, Settings tabs), Invitations, Activity, Member Directory, Create Organization, and ANIMUS Settings. |
| `animus-demo.data.js` | Static preview/demo blueprints only (0 Firestore calls). |

---

## 3. ANIMUS Route Map & Breadcrumb Integration

All routes run on the existing Phase 01 `HashRouter` and integrate with Phase 04 Global Sidebar, Header, and 3-level Breadcrumbs:

| Hash Route | Breadcrumb Trail | Phase 05 Behavior | Future Backend Phase |
|---|---|---|---|
| `#/animus` | `Dashboard > ANIMUS` | Complete ANIMUS Dashboard | Phases 06–08 |
| `#/animus/organizations` | `Dashboard > ANIMUS > My Organizations` | Empty State + Sample Card toggle | Phase 06 |
| `#/animus/discover` | `Dashboard > ANIMUS > Discover Organizations` | UI Search/Category Filter + Join placeholder | Phases 06–07 |
| `#/animus/manage` | `Dashboard > ANIMUS > Organization Management` | 4-Tab Preview (Details, Members, Activity, Settings) | Phases 06–07 |
| `#/animus/invitations` | `Dashboard > ANIMUS > Invitations` | Placeholder | Phase 07 |
| `#/animus/activity` | `Dashboard > ANIMUS > Organization Activity` | Demo Activity Feed | Phases 06–07 |
| `#/animus/members` | `Dashboard > ANIMUS > Member Directory` | Placeholder | Phase 07 |
| `#/animus/create` | `Dashboard > ANIMUS > Create Organization` | Blueprint Placeholder | Phase 06 |
| `#/animus/settings` | `Dashboard > ANIMUS > ANIMUS Settings` | Placeholder | Phase 06 |
| `#/profile` | `Dashboard > My Profile` | Shared Phase 03/04 Profile Route | Active (Phase 03–04) |

---

## 4. Future Integration Points (Phases 06–08)

- **Phase 06 (Group Creation & Management):** Wire `js/firebase/services/animus.service.js` (`project-echo-animus` -> `groups` collection), Option A lazy auth session, Create/Edit/Delete forms with safe confirmation dialog, and paginated search.
- **Phase 07 (Members & Invitations):** Wire `group_members` RBAC (`Owner`, `Administrator`, `Moderator`, `Member`), `invitations` codes, and `animus.rules`.
- **Phase 08 (Group Chat):** Wire paginated real-time `group_messages` with automatic `onSnapshot` route cleanup.

---

## 5. Known Limitations (Intentional for Phase 05)

1. No live Firestore reads/writes occur inside ANIMUS (`Total Organizations` etc. honestly show `0`).
2. Discovery search/category filtering operates solely on 4 static sample cards; Join Request triggers an informational Phase 07 preview toast.
3. Organization Management settings inputs are read-only previews until Phase 06.
