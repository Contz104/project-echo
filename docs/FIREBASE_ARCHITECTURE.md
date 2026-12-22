# PROJECT ECHO — Firebase & Technical Architecture

**Developer:** CONTZ104 | **Studio:** Starless Studio  
**Tagline:** *Every Memory Leaves an Echo.*  
**Budget Constraint:** RM0 (100% Free — GitHub Pages + Firebase Spark Plan)

---

## 1. Architectural Overview

PROJECT ECHO is designed as **one unified Single-Page Application (SPA)** using **HTML5, CSS3, and Vanilla JavaScript (ES Modules)** with **hash-based routing (`#/`)** for zero-configuration GitHub Pages compatibility and zero build-step overhead.

Behind this unified frontend, data is strictly partitioned across **six independent Firebase projects** on the **Spark Plan (RM0)**:

| Project Slot | Firebase Key | Config File | Purpose | Core Collections |
|---|---|---|---|---|
| **Central Identity** | `identity` | `js/firebase/configs/identity.config.js` | User accounts, central profile, preferences, notification centre | `users`, `user_preferences`, `notifications` |
| **Division 01** | `animus` | `js/firebase/configs/animus.config.js` | Organization management, roles, invitations & group chat | `groups`, `group_members`, `invitations`, `group_messages`, `group_activity` |
| **Division 02** | `brotherhood` | `js/firebase/configs/brotherhood.config.js` | Team management, assignments & private team chat | `teams`, `team_members`, `assignments`, `team_messages`, `team_activity` |
| **Division 03** | `eagle-vision` | `js/firebase/configs/eagle-vision.config.js` | Historical locations, landmarks, discoveries & bookmarks | `locations`, `landmarks`, `discoveries`, `bookmarks`, `location_notes` |
| **Division 04** | `initiates` | `js/firebase/configs/initiates.config.js` | Assassin/Templar Codex, real history vs fictional lore & submissions | `codex`, `historical_events`, `historical_figures`, `artifacts`, `submissions` |
| **Division 05** | `abstergo` | `js/firebase/configs/abstergo.config.js` | Restricted admin overview, reports, moderation, logs & monitoring | `reports`, `administrative_logs`, `moderation_records`, `system_announcements`, `monitoring_records` |

---

## 2. Verified Firebase Spark Plan (RM0) Free-Tier Limitations

Verified against current Firebase Spark Plan documentation (each of the 6 independent Firebase projects receives its own project-level quota):

| Service / Metric | Spark Plan Free Limit (Per Project) | Behavior If Exceeded |
|---|---|---|
| **Cloud Firestore Stored Data** | **1 GiB** total | Writes paused until storage is freed |
| **Cloud Firestore Reads** | **50,000 / day** | Read operations return quota error until daily reset |
| **Cloud Firestore Writes** | **20,000 / day** | Write operations return quota error until daily reset |
| **Cloud Firestore Deletes** | **20,000 / day** | Delete operations return quota error until daily reset |
| **Cloud Firestore Network Egress** | **10 GiB / month** | Outbound reads paused until monthly reset |
| **Firebase Auth (Email/Password)** | **Up to 50,000 MAU** (standard) | Sufficient for student/community scale |
| **Firebase Auth Emails** | 150 password resets/day; 1,000 verifications/day | Throttled until reset |
| **Phone Auth (SMS)** | **NOT available on Spark** | Requires Blaze billing — **DO NOT USE** |
| **Cloud Functions** | **NOT available on Spark** | Requires Blaze billing — **DO NOT USE** |
| **Firebase Storage** | **Strictly Disabled in PROJECT ECHO** | Zero-Waste Policy — never enable or import |

> **Honest Expectation Note:** Free-tier quotas cannot be guaranteed never to run out under heavy traffic or abuse. The Zero-Waste Architecture minimizes avoidable consumption, and the Spark Plan hard-caps usage instead of charging a credit card. **Never upgrade to Blaze or attach a billing account.**

---

## 3. Critical Architecture Analysis: Cross-Project Identity & Authentication (RM0)

### The Technical Limitation (Important for Security)
Because PROJECT ECHO uses **independent Firebase projects**, Firebase Authentication does **not** automatically share sessions or tokens between them:
- A Firebase Auth ID token from `echo-identity` is **not recognized** by Firestore Security Rules in `echo-animus` (`request.auth` evaluates to `null`).
- Firestore Security Rules in Project B cannot perform `get()` calls against documents in Project A.
- Normally, developers solve cross-project Single Sign-On (SSO) using **Firebase Cloud Functions** to mint Custom Auth Tokens (`createCustomToken`) via the Firebase Admin SDK — **but Cloud Functions requires the Blaze (paid) plan**, which violates our strict RM0 rule.

### Safe RM0-Compatible Alternatives (Decision Before Phase 03)

To keep **all 6 databases completely independent**, maintain **RM0 cost**, and enforce **real Firestore Security Rules** without ever trusting client-supplied user IDs or roles, two safe free-tier strategies are available:

#### Option A — Pure-Firebase Federated Lazy Auth (Recommended for Simplicity, 100% Firebase Spark + GitHub Pages)
- **How it works:**
  1. Enable **Email/Password Authentication** on `identity` and on each division project.
  2. When a user registers or signs in, PROJECT ECHO authenticates them on `identity` first and requires email verification.
  3. **Lazy Division Sign-In:** Only when the user actively navigates into a division (e.g., ANIMUS), the app signs them into that division's isolated Firebase Auth instance (never signing into all 6 projects unnecessarily).
  4. Each division's Firestore Security Rules validate `request.auth != null && request.auth.token.email_verified == true` and look up membership/roles strictly inside that division's own Firestore collections using cryptographically verified `request.auth.uid` / `request.auth.token.email`.
- **Pros:** Zero third-party accounts, zero servers to deploy, 100% RM0 on GitHub Pages + Spark.
- **Tradeoff:** Password resets must be synchronized cleanly when a user changes passwords, and each project generates a project-local `uid` mapped via the verified email address.

#### Option B — Free-Tier Stateless Custom Token Broker (Cloudflare Workers Free Tier — RM0)
- **How it works:**
  1. Deploy a tiny stateless **Cloudflare Worker** (Free Tier: 100,000 requests/day, no credit card required).
  2. The browser sends the user's `identity` Firebase ID Token to the Worker.
  3. The Worker verifies the JWT signature against Google's public JWKS keys, then mints a short-lived Firebase Custom Token for the target division using the **exact same canonical `uid`** and verified role claims.
  4. The browser calls `signInWithCustomToken(divisionAuth, token)`.
- **Pros:** True unified `request.auth.uid` across all 6 Firebase projects and seamless password management.
- **Tradeoff:** Requires creating a free Cloudflare account and storing signing secrets as encrypted Cloudflare Worker environment variables (never inside GitHub).

> **Phase 01 Preparation:** `js/firebase/firebase-registry.js` and `js/firebase/services/identity.service.js` are structured so **either Option A or Option B** plugs in cleanly during **Phase 03**. CONTZ104 will select the preferred option before Phase 03 begins.

---

## 4. Cross-Division Dependencies

Even though each division has an independent database, logical references connect the ecosystem:

```mermaid
flowchart TD
  ID["ECHO IDENTITY<br/>(Users, Preferences, Notifications)"]
  AN["DIV-01: ANIMUS<br/>(Organizations, Members, Group Chat)"]
  BR["DIV-02: THE BROTHERHOOD<br/>(Teams, Assignments, Team Chat)"]
  EV["DIV-03: EAGLE VISION<br/>(Map, Locations, Discoveries)"]
  IN["DIV-04: INITIATES<br/>(Codex, History, Submissions)"]
  AB["DIV-05: ABSTERGO<br/>(Admin, Reports, Logs, Monitor)"]

  ID -->|"Verified User Identity"| AN
  ID -->|"Verified User Identity"| BR
  ID -->|"Verified User Identity"| EV
  ID -->|"Verified User Identity"| IN
  ID -->|"Admin Verification"| AB
  AN -->|"organizationId reference"| BR
  AN -->|"Group Discovery attribution"| EV
  AN -.->|"Moderation & reports"| AB
  BR -.->|"Moderation & reports"| AB
  EV -.->|"Content reports"| AB
  IN -.->|"Content moderation & reports"| AB
```

- **THE BROTHERHOOD -> ANIMUS:** Teams belong to an ANIMUS organization (`organizationId`). There is no hardcoded team limit. Authorized group owners/admins manage teams, while team membership and team chat permissions are independently validated in `brotherhood`'s Firestore Rules.
- **EAGLE VISION -> ANIMUS:** Group Discovery Records reference an `organizationId` safely as metadata.
- **ABSTERGO -> All Divisions:** Collects user/content reports, platform administrative logs, and displays Resource Monitoring cards for all 6 independent projects. Only authorized platform administrators can read/write privileged ABSTERGO collections.

---

## 5. Free Mapping Strategy (EAGLE VISION — Phases 13–14)

- **Library:** **Leaflet.js** (MIT/BSD open-source, 100% free, zero API keys).
- **Map Data & Tiles:** **OpenStreetMap (ODbL free data)** with mandatory visible attribution (`© OpenStreetMap contributors`).
- **Compliance & Zero-Waste Rules:**
  - Respect the OpenStreetMap Foundation Tile Usage Policy (suitable for low-traffic non-commercial fan/student projects; never bulk-scrape or pre-fetch tiles; rely on normal browser caching; send standard Referer headers).
  - Never integrate paid mapping APIs (no Google Maps Platform billing, no paid Mapbox tiers).

---

## 6. Firebase Zero-Waste Architecture Rules

Implemented directly in `js/core/cache.js`, `js/core/quota-tracker.js`, `js/firebase/firebase-registry.js`, and `js/firebase/services/base.service.js`:

1. **Lazy SDK & Project Initialization:** Firebase JS SDK (`v13.5.1` modular CDN) and individual project apps initialize ONLY when needed, never all 6 eagerly on page load.
2. **Strict No-Storage Policy:** `firebase-storage.js` is never imported. Use static repo assets (`assets/`), SVG vectors, or external optimized URLs. Payload guard blocks documents larger than 16 KB so base64 images are never stuffed into Firestore.
3. **Read Optimization:**
   - Hard pagination limit (`default: 20`, `max: 50`) enforced in `BaseFirebaseService.fetchPaginated()`.
   - Client-side TTL cache (`ZeroWasteCache`) + in-flight query deduplication.
   - Real-time `onSnapshot` listeners reserved **strictly** for active chat windows (Phases 08 & 12) and automatically detached by the SPA Router's `unmount` cleanup hook on navigation.
4. **Write Optimization:** Explicit save actions, debounced search inputs (no query-per-keystroke), diff checks to avoid writing unchanged data, and batched writes where atomic updates are needed.
5. **Delete Safety:** Explicit accessible confirmation dialog (`confirmAction()` in `js/core/ui-feedback.js`) required before every destructive delete. No automated background delete loops.
6. **Honest Resource Monitoring:**
   - `js/core/quota-tracker.js` records **Estimated Client Session Telemetry** (reads, writes, deletes, cache hits, estimated bytes) per project.
   - Official project-wide totals cannot be read directly from the browser without privileged Google Cloud Monitoring APIs; therefore, ABSTERGO's Resource Monitor (Phase 17) will clearly label browser metrics as **Estimated Session Usage** and link administrators to each project's official **Firebase Console Usage Dashboard** for measured totals.

---

## 7. Key Technical Risks & Mitigations

| Risk | Severity | Mitigation Strategy |
|---|---|---|
| Cross-project Auth session mismatch | High | Resolve Option A vs Option B cleanly before Phase 03; never trust client UID/role fields. |
| Accidental mixing of 6 Firebase configs | High | 6 separate config files + `detectDuplicateProjectIds()` runtime guard in `firebase-registry.js`. |
| Unbounded chat/directory reads exhausting 50k/day Spark limit | High | Hard `limit(20–50)` pagination, cursor-based "Load Older Messages", and strict listener cleanup on route change. |
| Leaving Firestore in Test Mode (`allow read, write: if true`) | Critical | Deny-by-default `.rules` templates in `firestore-rules/` deployed from Day 1. |
| GitHub Pages 404 on SPA page refresh | Medium | Hash-based routing (`#/animus`, `#/brotherhood`, etc.) works natively on GitHub Pages. |
| Fictional Assassin's Creed lore confused with real history | Medium | Mandatory `classification` field (`verified_real_world_history` vs `fictional_universe_lore`) in `initiates.model.js`. |
