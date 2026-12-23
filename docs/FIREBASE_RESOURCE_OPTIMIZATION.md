# PROJECT ECHO — Firebase Resource Optimization (Zero-Waste Architecture)

**Budget Policy:** **RM0 — 100% Free (Firebase Spark Plan Only — Never Enable Billing)**  
**Goal:** Eliminate avoidable Firebase consumption so all six independent projects stay healthy inside Spark Plan free-tier quotas.

---

## 1. Verified Spark Plan Free Quotas (Per Independent Firebase Project)

Because PROJECT ECHO isolates its backend into **6 separate Spark Plan projects**, each project independently receives:

| Resource | Spark Free Quota (Per Project) | What Happens When Reached |
|---|---|---|
| **Firestore Reads** | **50,000 / day** | Read queries pause until daily reset (no charges) |
| **Firestore Writes** | **20,000 / day** | Write operations pause until daily reset (no charges) |
| **Firestore Deletes** | **20,000 / day** | Delete operations pause until daily reset (no charges) |
| **Firestore Stored Data** | **1 GiB** total | Writes pause until old data is removed |
| **Firestore Data Transfer Out (Egress)** | **10 GiB / month** | Outbound reads pause until monthly reset |
| **Firebase Storage** | **DISABLED IN PROJECT ECHO** | Strictly forbidden (0 bytes used) |

> **Honest Limitation Statement:** No optimization technique can guarantee that free-tier quotas will *never* be exhausted. Sudden viral traffic, heavy chat activity, or bugs can still hit daily limits. The Spark Plan protects you financially by pausing service at the cap rather than billing a credit card.

---

## 2. Minimizing Firestore Reads

### Implemented & Planned Techniques
1. **Strict Pagination (`limit`):** `BaseFirebaseService.fetchPaginated()` enforces a default page size of **20 documents** and a hard maximum of **50 documents** (`clampLimit()`). Never call `getDocs(collection(db, ...))` without a `limit()`.
2. **Client-Side TTL Cache (`js/core/cache.js`):** Directory lists, codex articles, historical locations, and profile lookups are cached in memory (`ZeroWasteCache`, default 60s TTL) so navigating back and forth triggers **0 extra reads**.
3. **In-Flight Query Deduplication:** Concurrent identical requests share a single active Promise instead of firing duplicate Firestore queries.
4. **Lazy Initialization & Lazy Loading:** `js/firebase/firebase-registry.js` initializes a division's Firebase app **only** when the user enters that division. Sub-tabs load data only when clicked.
5. **Minimal Real-Time Listeners:** `onSnapshot` is reserved strictly for active Group Chat (Phase 08) and Team Chat (Phase 12) rooms, capped to the latest 20–30 messages, and detached immediately via the SPA Router's `unmount` cleanup hook when leaving the route.
6. **Phase 06 ANIMUS Discovery & CRUD Budgets:** `organization-service.js` caps all queries to `12` docs/page (hard max `20`), caches owned/public lists and detail lookups for 2 minutes, debounces search input (280ms), and skips writes when `updateOrganization()` detects unchanged fields.
7. **Phase 07 Member & Invitation Budgets:** `membership-service.js` and `invitation-service.js` paginate member rosters (`15`/page, max `25`), cap user directory search to `limit(10)` (280ms debounced), use user-scoped `user_invitations` / `user_memberships` indexes (0 composite scans, 0 polling), and batch atomic transitions via `writeBatch`.
8. **Phase 08 Group Chat Real-Time Budgets:** `chat-service.js` enforces **one active listener globally**, bounded strictly to `limit(25)` recent messages, with automatic unsubscribe on route change/logout, cursor-based one-time `getDocs` (`limit(25)`) for older history, throttled `lastReadAt` writes (min 30s), zero per-message read receipts, and zero fan-out notification writes. *(Warning: active real-time chat still costs 1 read per connected viewer per new message; Spark limits are not unlimited.)*

### Limitations of Read Optimizations
- In-memory caching resets on a full browser refresh (users reloading repeatedly still generate fresh reads).
- A Firestore query that returns `0` matching documents still counts as **1 minimum read**.
- Real-time chat listeners incur 1 read per connected viewer for every new message sent while the chat window is open.

---

## 3. Minimizing Firestore Writes

### Implemented & Planned Techniques
1. **Explicit Save Actions:** Profile settings, group edits, team updates, and codex drafts use an explicit **Save** button — never write on every keystroke.
2. **Debounced Updates:** Any interactive filter/typing status or state sync must be debounced (e.g., 400–800 ms) or avoided entirely.
3. **Diff Checks (Write Only on Change):** Compare edited form values against the currently loaded record and skip `setDoc`/`updateDoc` if nothing changed.
4. **Duplicate Submission Prevention:** Disable submit buttons while an async write is in flight to block double-clicks.
5. **Batched Writes:** Combine multi-document atomic updates (e.g., creating a group + adding creator as Owner) using Firestore `writeBatch` for consistency and cleaner error handling.

### Limitations of Write Optimizations
- `writeBatch` improves atomicity and network round-trips, **not** write count — a batch of 3 documents still counts as **3 Firestore writes**.
- High-frequency group/team chat messaging naturally consumes 1 write per sent message.

---

## 4. Minimizing Firestore Deletes

### Implemented & Planned Techniques
1. **Confirmation Before Destructive Actions:** `confirmAction()` in `js/core/ui-feedback.js` requires explicit user confirmation before any deletion.
2. **Soft Status / Archiving Over Mass Deletion:** Where appropriate (e.g., moderation logs, resolved reports, archived tasks), update a `status` field rather than running cascade deletes across hundreds of records.
3. **No Background Cleanup Cron Loops:** Never run automated client-side sweep loops that repeatedly query and delete documents on login.

### Limitations of Delete Optimizations
- Keeping archived text records saves delete operations but slowly consumes the **1 GiB** Firestore storage limit, so administrators must still periodically review old temporary records manually if storage grows.

---

## 5. Minimizing Data Transfer Out (Network Egress)

### Implemented & Planned Techniques
1. **Small, Compact Documents:** Store concise text fields and normalized IDs — never embed bloated nested arrays or huge HTML blobs inside list documents.
2. **Hard 16 KB Payload Guard:** `BaseFirebaseService.assertPayloadSize()` blocks documents exceeding **16,384 bytes**, preventing accidental large binary/image writes that would destroy the 10 GiB/month egress cap.
3. **Paginated Chat History:** Load only the newest 20–30 chat messages initially; older messages load only when the user explicitly clicks *"Load Older Messages"*.
4. **Static Assets via GitHub Pages:** Icons, SVGs (`assets/svg/echo-emblem.svg`), CSS, and JS are served by GitHub Pages CDN — **0 bytes** counted against Firebase egress.
5. **No Background Polling:** Notification badges and dashboards fetch on navigation or manual refresh, never via aggressive `setInterval` polling loops.

### Limitations of Egress Optimizations
- Even small text documents add up under large concurrent user counts; popular public directories (e.g., INITIATES Codex or EAGLE VISION locations) should rely heavily on client caching.

---

## 6. Storage Policy (Zero Firebase Storage)

- **Strict Prohibition:** **Firebase Storage must NEVER be enabled, imported, or used** anywhere in PROJECT ECHO.
- **Approved Alternatives:**
  1. Static UI icons, emblems, and curated historical illustrations committed to the GitHub repository (`assets/`) and served free via GitHub Pages.
  2. Lightweight external HTTPS image URLs (validated for safe `https://` protocol only) stored as short string references (`<= 300` characters) in Firestore.
  3. Structured text-only records in Cloud Firestore.
- **Strictly Forbidden:** Storing base64-encoded images (`data:image/...`) or raw file uploads inside Firestore documents.

---

## 7. Honest Resource Monitoring Strategy

- `js/core/quota-tracker.js` tracks **Estimated Client Session Telemetry** (reads, writes, deletes, cache hits, estimated bytes) per independent project.
- **No Fabricated Numbers:** Browser telemetry is always explicitly labeled `ESTIMATED_CLIENT_SESSION`. It **never** claims to show project-wide Firebase Console totals.
- **Measured Official Totals:** Administrators verify actual project-wide consumption directly inside each project's **Firebase Console -> Firestore Database -> Usage** and **Project Settings -> Usage and billing**.
