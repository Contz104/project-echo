# PROJECT ECHO — Phase 02 Main Dashboard Documentation

**Phase:** `PHASE 02 — MAIN DASHBOARD`  
**Status:** Implemented (Awaiting Final Approval to Proceed to Phase 03)  
**Firebase Requirement:** None — Phase 02 operates 100% locally with zero live database calls.

---

## 1. Dashboard Structure & Visual Direction

The Main Dashboard (`#/`) uses PROJECT ECHO's core dark & muted gold palette defined in `css/themes/echo-core.css` and `css/dashboard.css`:

- **Background:** `#0B0B0B`
- **Secondary Background:** `#151515`
- **Card Background:** `#1B1B1B`
- **Primary Accent (Muted Gold):** `#C9A227`
- **Secondary Accent (Crimson — Used Sparingly):** `#9B1C31` (unread indicator badge, subtle ring accent)
- **Primary Text:** `#F5F5F5`
- **Secondary Text:** `#A0A0A0`

All five independent Phase 01 division themes (`css/themes/animus.css`, `brotherhood.css`, `eagle-vision.css`, `initiates.css`, `abstergo.css`) remain completely untouched and activate automatically when entering each division route.

### Dashboard Sections
1. **Global Header (`js/components/navbar.js`):** Brand mark (`PROJECT ECHO`), Dashboard & 5 Division links, Notification Bell + interactive Demo Notification Panel, Demo User Profile Menu (`CONTZ104` / `Demo Mode`), and compact mobile navigation toggle.
2. **Welcome Section (`js/views/dashboard.view.js`):** Displays *"Welcome to PROJECT ECHO."*, *"Every Memory Leaves an Echo."*, ecosystem overview copy, and a lightweight GPU-friendly SVG digital memory synchronization visual (respects `prefers-reduced-motion`).
3. **Five Distinctive Division Cards:** Each card previews its division's individual visual identity, original SVG icon, short/functional description, status badge, and clickable **Enter Division ->** link:
   - **ANIMUS** (Futuristic white/grey/red card -> `#/animus`)
   - **THE BROTHERHOOD** (Black/red/gold card -> `#/brotherhood`)
   - **EAGLE VISION** (Dark exploration charcoal/muted-red/gold card -> `#/eagle-vision`)
   - **INITIATES** (Parchment/warm-brown archive card -> `#/initiates`)
   - **ABSTERGO** (Corporate white/grey/red card -> `#/abstergo`)
4. **System Overview:** Four static project-configuration KPI tiles (`Total Divisions: 5`, `Development Phase: 02`, `Firebase Projects: 5 Planned`, `Platform Status: Development`), explicitly labeled as project configuration info rather than live Firebase measurements.
5. **Recent Activity:** Clearly labeled *Development Activity Examples* showing 4 sample milestone entries (no fabricated user logs).
6. **Quick Navigation:** Seven working SPA shortcuts (`Main Dashboard`, all 5 divisions, and `Project Documentation` -> `#/docs`).

---

## 2. Components & Navigation Routes

Reuses the existing Phase 01 `HashRouter` (`js/core/router.js`) — no second routing system introduced:

| Hash Route | View Module | Active Theme | Purpose |
|---|---|---|---|
| `#/` | `js/views/dashboard.view.js` | `echo-core` | Main PROJECT ECHO Dashboard |
| `#/animus` | `js/views/division-stub.view.js` | `animus` | ANIMUS Placeholder & Theme Preview |
| `#/brotherhood` | `js/views/division-stub.view.js` | `brotherhood` | THE BROTHERHOOD Placeholder & Theme Preview |
| `#/eagle-vision` | `js/views/division-stub.view.js` | `eagle-vision` | EAGLE VISION Placeholder & Theme Preview |
| `#/initiates` | `js/views/division-stub.view.js` | `initiates` | INITIATES Placeholder & Theme Preview |
| `#/abstergo` | `js/views/division-stub.view.js` | `abstergo` | ABSTERGO Placeholder & Theme Preview |
| `#/docs` | `js/views/docs-hub.view.js` | `echo-core` | Project Documentation Hub |
| `#/foundation` | `js/views/foundation-home.view.js` | `echo-core` | Preserved Phase 01 Diagnostics View |
| Any unknown hash | `js/views/not-found.view.js` | `echo-core` | 404 Memory Fragment Not Found |

---

## 3. Demo Data & Implemented Interactions

All static/demo data lives in `js/data/dashboard-demo.data.js`:

- **Notification Panel:** Displays 3 demo notifications (`Phase 01 completed.`, `Phase 02 started.`, `Five divisions registered.`) with unread/read visual states and demo timestamps. Clicking an item toggles read/unread; **Mark all read** updates unread count badge; **Clear all** demonstrates the empty state; **Restore demo** restores sample items.
- **Demo Profile Dropdown:** Shows avatar badge (`C1`), display name (`CONTZ104`), and `Account Status: Demo Mode`. Every item performs a real action:
  - *Demo Profile Details* -> Opens accessible info dialog clearly explaining Phase 02 Demo Mode.
  - *Project Documentation* -> Navigates to `#/docs`.
  - *Account Settings (Phase 04)* -> Displays clear toast noting Settings arrive in Phase 04.
  - *Logout (Phase 03)* -> Displays clear toast noting Authentication arrives in Phase 03.
- **Outside-Click & Escape Handling:** Clicking outside header panels or pressing `Escape` closes open dropdowns and the mobile drawer cleanly.

---

## 4. Responsive Behavior

Designed and verified across Desktop (`1440px`), Laptop (`1024px`), Tablet (`768px`), and Android Mobile (`375px`):
- `overflow-x: clip` prevents accidental horizontal overflow across all viewports.
- Division card grid adapts smoothly (`1` col on mobile -> `2` cols at `680px` -> `3` cols at `1024px`).
- System Overview metrics adapt (`2` cols on mobile -> `4` cols at `900px`).
- Header collapses division links into a touch-friendly (`44px × 44px`) mobile drawer below `1080px` while keeping Notification and Profile controls immediately accessible.

---

## 5. Known Limitations (Intentional for Phase 02)

1. **No Real Authentication:** `CONTZ104` is a static demo profile. Real registration, login, and Option A Federated Lazy Auth are scheduled for **Phase 03**.
2. **No Live Notifications or Activity Feeds:** Notification toggles and clear/restore actions persist only in memory for the current session; live Firestore notifications arrive in **Phase 04**.
3. **Division Placeholders Only:** All five division routes intentionally display polished themed placeholder screens with roadmap previews rather than live division tools (**Phases 05–17**).
