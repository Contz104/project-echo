# PROJECT ECHO — Phase 06 ANIMUS Organization Creation & Management

**Stage / Phase:** `STAGE 02 — PHASE 06: GROUP CREATION & MANAGEMENT`  
**Firebase Project:** `project-echo-animus` (Spark Plan — RM0)  
**Primary Collection:** `organizations/{organizationId}`  
**Status:** Code & Firestore Rules Implemented — **Pending Manual `animus.rules` Publish & Live Firebase CRUD Verification**

---

## 1. Organization Schema (`organizations/{organizationId}`)

```json
{
  "organizationId": "<Firestore Auto-Generated Doc ID>",
  "name": "The Hidden Ones",
  "nameLower": "the hidden ones",
  "description": "Community focused on historical research and collaborative missions.",
  "category": "Community",
  "visibility": "PUBLIC",
  "ownerUid": "<Verified project-echo-animus Firebase Auth UID>",
  "ownerUsername": "contz104",
  "logoURL": "",
  "createdAt": "<Firestore serverTimestamp()>",
  "updatedAt": "<Firestore serverTimestamp()>",
  "status": "active"
}
```

- **Allowed Categories:** `Gaming`, `Development`, `Technology`, `Community`, `Education`, `Creative`, `Other`.
- **Allowed Visibility Values:** `PUBLIC` (visible in Public Discovery) or `PRIVATE` (readable ONLY by `ownerUid` in Phase 06; future access via invitations in Phase 07).
- **Zero Firebase Storage:** `logoURL` accepts only a validated `https://` URL (`<= 300` chars) or blank string (geometric initials emblem).

---

## 2. CRUD Operations & Option A Cross-Project Auth Bridge

- **Option A Session Sync (`js/services/division-auth-bridge.js`):**
  - Because `project-echo-animus` is an isolated Firebase project, its Firestore Security Rules require a verified `project-echo-animus` `request.auth.uid`.
  - When a user signed into `project-echo-identity` enters ANIMUS to create/manage organizations for the first time, the **Unlock ANIMUS Division Session** card asks them to confirm their password once to create/sign into their `project-echo-animus` Firebase Auth session (persisted natively in IndexedDB by Firebase Auth; zero plaintext passwords ever stored in `localStorage`).
- **Create (`#/animus/create`):** Validates all fields via `validateOrganizationInput()`, forces `ownerUid = animusUser.uid`, prevents double-submission, writes 1 Firestore document with `serverTimestamp()`, invalidates cache, and navigates directly to `#/animus/org/:organizationId`.
- **Read & Details (`#/animus/org/:organizationId`):** Single cached document read (`1` read, 2-min TTL). Displays Name, Description, Category, Visibility, Owner, Created At, Last Updated, Organization ID, and 4 navigation tabs (**Overview**, **Members [Phase 07]**, **Activity [Phase 07]**, **Settings [Owner Only]**).
- **Update (`#/animus/org/:organizationId/edit`):** Owner-only. Permits ONLY `name`, `nameLower`, `description`, `category`, `visibility`, `logoURL`, `updatedAt`. Performs a Zero-Waste diff check so unchanged submits execute **0 Firestore writes**.
- **Safe Delete:** Owner-only. Requires explicit confirmation modal naming the exact organization and locks against duplicate clicks.
  - **Phase 06 Deletion Scope & Future Cleanup Strategy:** Phase 06 deletes **only** `organizations/{organizationId}`. When Phases 07–12 introduce `group_members`, `invitations`, `group_messages`, and linked `brotherhood` teams, deletion must transition to an explicit batched archive/tombstone workflow (`status: 'archived'`) or chunked owner-initiated cleanup rather than unbounded client-side cascade deletes.

---

## 3. Public Organization Discovery & Zero-Waste Query Rules

- `discoverPublicOrganizations()` strictly filters `where('visibility', '==', 'PUBLIC')` with a hard `limit(12)` (max `20`), optional category filter, cursor-based **Load More** pagination, 280ms debounced search, and 2-minute TTL caching via `ZeroWasteCache`.
- Zero real-time `onSnapshot` listeners are used for directory or detail pages.
- **Estimated Spark Usage:** Creating 1 org = `1 write`; viewing org details = `1 read` (cached 2 min); browsing public discovery page = `1–12 reads` (cached 2 min); deleting 1 org = `1 delete`. *(Note: Free-tier Spark quotas of 50k reads/day and 20k writes/day can still be exhausted under very heavy traffic — Spark safely pauses at the cap without billing.)*

---

## 4. Panduan Manual (Bahasa Melayu Malaysia) — Menerbitkan `animus.rules` & Menguji CRUD Sebenar

Sebelum anda boleh mencipta, mengedit, atau mencari organisasi sebenar di pangkalan data **`Project Echo Animus`** (`project-echo-animus`), sila terbitkan peraturan keselamatan secara manual:

1. Buka **Firebase Console** (`https://console.firebase.google.com`) dan pilih projek **`Project Echo Animus`** (`project-echo-animus`).
2. Di menu sisi kiri, klik **Build -> Firestore Database -> tab Rules**.
3. Buka fail tempatan `d:\projectEcho\firestore-rules\animus.rules`, salin keseluruhan kod (`Ctrl + A`, `Ctrl + C`), dan tampalkan ke editor Rules di Firebase Console.
4. Klik **Publish** dan sahkan mesej hijau *"Rules published"* muncul.
5. *(Nota Indeks Komposit)*: Jika anda menggabungkan penapis **Category** bersama **PUBLIC** kali pertama dan Firestore memaparkan pautan penciptaan indeks (*composite index*) di DevTools Console, klik pautan tersebut untuk mencipta indeks `(visibility ASC, category ASC)` secara percuma pada Pelan Spark.

### Senarai Semak Ujian Manual (Selepas `animus.rules` Diterbitkan)
1. Log masuk akaun pusat di `#/login`.
2. Buka `#/animus/create` -> sahkan kata laluan sekali pada kad **Unlock ANIMUS Division Session (Option A)**.
3. Cipta 1 organisasi **PUBLIC** dan 1 organisasi **PRIVATE** -> pastikan kedua-duanya muncul dalam **My Organizations** (`#/animus/organizations`) dan statistik Dashboard ANIMUS bertambah tepat.
4. Log keluar (atau buka tetingkap Incognito) -> buka `#/animus/discover` -> pastikan HANYA organisasi **PUBLIC** muncul dan organisasi **PRIVATE** **TIDAK** kelihatan!
5. Log masuk semula sebagai pemilik -> uji **Edit Organization** (sahkan simpanan tanpa perubahan memaparkan mesej *Zero-Waste skip*) dan uji **Delete Organization** (sahkan modal pengesahan memaparkan nama organisasi tepat sebelum dipadam).

---

## 5. Known Limitations (Phase 06)

- Live CRUD against `project-echo-animus` requires manual publishing of `firestore-rules/animus.rules` by CONTZ104.
- `Organizations Joined` and `Pending Invitations` remain honest `"Phase 07"` placeholders until Phase 07 membership/invitations are built.
- Group Chat remains scheduled for Phase 08.
