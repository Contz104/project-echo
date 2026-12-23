# PROJECT ECHO — Independent Database Architecture

**Architecture Model:** Six Independent Cloud Firestore Databases (Spark Plan — RM0)  
**Region:** `asia-southeast1` (Singapore)  
**Isolation Rule:** Never combine the five divisions into one shared database, and never mix Firebase configurations across projects.

---

## 1. Independent Project Topology

| Project Slot | Firebase Project ID | Service Module | Isolation Enforcement |
|---|---|---|---|
| **Central Identity** | `project-echo-identity` | `js/firebase/services/identity.service.js` | `identity.config.js` + `identity.rules` |
| **DIV-01 ANIMUS** | `project-echo-animus` | `js/firebase/services/animus.service.js` | `animus.config.js` + `animus.rules` |
| **DIV-02 THE BROTHERHOOD** | `project-echo-brotherhood` | `js/firebase/services/brotherhood.service.js` | `brotherhood.config.js` + `brotherhood.rules` |
| **DIV-03 EAGLE VISION** | `project-echo-eagle-vision` | `js/firebase/services/eagle-vision.service.js` | `eagle-vision.config.js` + `eagle-vision.rules` |
| **DIV-04 INITIATES** | `project-echo-initiates` | `js/firebase/services/initiates.service.js` | `initiates.config.js` + `initiates.rules` |
| **DIV-05 ABSTERGO** | `project-echo-abstergo` | `js/firebase/services/abstergo.service.js` | `abstergo.config.js` + `abstergo.rules` |

Runtime safety guards in `js/firebase/firebase-registry.js` and `js/firebase/services/base.service.js` enforce:
1. **No Duplicate Project IDs:** `detectDuplicateProjectIds()` throws immediately if two configs accidentally point to the same project.
2. **Collection Whitelisting:** Each division service strictly validates `assertAllowedCollection()` so a module in one division cannot accidentally query collections belonging to another division.

---

## 2. Planned Collection Blueprints

### Project 00 — ECHO IDENTITY (Central Account Service)
- **`users`**: Canonical user identity profile (`uid`, `username`, `displayName`, `email`, `avatarURL`, `accountStatus`, `createdAt`, `updatedAt`, `lastLoginAt`, `preferences`).
- **`usernames`**: Atomic lowercase username reservation index (`uid`, `username`, `createdAt`) enforcing server-side username uniqueness without allowing public listing of `users`.
- **`user_preferences`**: Extended user display/theme preferences (Phase 04).
- **`notifications`**: Global Notification Centre records (`type`, `title`, `description`, `targetRoute`, `read`, `createdAt`) (Phase 04).

### Project 01 — ANIMUS (Organization Management)
- **`organizations`** *(Active in Phase 06)*: Core organization records (`organizationId`, `name`, `nameLower`, `description`, `category`, `visibility`: `PUBLIC | PRIVATE`, `ownerUid`, `ownerUsername`, `logoURL`, `createdAt`, `updatedAt`, `status`).
- **`organizations/{organizationId}/members/{uid}`** *(Active in Phase 07)*: Canonical member roster & RBAC roles (`uid`, `username`, `displayName`, `avatarURL`, `role`: `OWNER | ADMIN | MODERATOR | MEMBER`, `membershipStatus`, `joinedAt`, `updatedAt`).
- **`organizations/{organizationId}/invitations/{invitationId}`** *(Active in Phase 07)*: Invitation log with strict status machine (`PENDING | ACCEPTED | REJECTED | CANCELLED | EXPIRED`) and `expiresAt`.
- **`animus_profiles/{uid}`** *(Active in Phase 07)*: Public-safe ANIMUS user search directory (`uid`, `username`, `displayName`, `avatarURL` — zero private emails).
- **`user_memberships/{uid}/orgs/{organizationId}` & `user_invitations/{uid}/items/{invitationId}`** *(Active in Phase 07)*: Paginated user-scoped lookup indexes requiring zero manual composite indexes.
- **`organizations/{organizationId}/messages/{messageId}`** *(Active in Phase 08)*: Private member-only real-time group chat (`messageId`, `senderUid`, `senderUsername`, `senderDisplayName`, `senderAvatarURL`, `content`, `createdAt`, `updatedAt`, `edited`, `deleted`, optional `deletedByRole`). Member `lastReadAt` marker stored on `organizations/{organizationId}/members/{uid}`.
- **`group_activity`** *(Future Enhancement)*: Lightweight audit feed of membership & settings updates.

### Project 02 — THE BROTHERHOOD (Team Management)
- **`teams`**: Teams belonging to an ANIMUS organization via `organizationId` (`organizationId`, `name`, `description`, `iconRef`, `capacity`, `createdBy`, `createdAt`). No hardcoded limit on teams per organization.
- **`team_members`**: Team roster & roles (`teamId`, `organizationId`, `userId`, `role`: `team_leader | co_leader | team_member`, `joinedAt`).
- **`assignments`**: Team tasks (`teamId`, `title`, `description`, `assignedTo`, `status`: `pending | in_progress | completed | archived`, `dueDate`).
- **`team_messages`**: Isolated private team chat (`teamId`, `senderId`, `senderName`, `text`, `replyToId`, `createdAt`, `moderated`).
- **`team_activity`**: Team progress & leadership activity history.

### Project 03 — EAGLE VISION (Exploration & Location Intelligence)
- **`locations`**: Core historical locations (e.g., Masyaf, Jerusalem, Florence, Rome, Constantinople) with coordinates (`lat`, `lng`), historical period, description, related events/figures, and external/static image references.
- **`landmarks`**: Sub-points of interest linked to a parent `locationId`.
- **`discoveries`**: User and group discovery records (`locationId`, `authorId`, `organizationId`, `notes`, `createdAt`).
- **`bookmarks`**: User-saved location bookmarks (`userId`, `locationId`, `createdAt`).
- **`location_notes`**: Personal or community historical field notes.

### Project 04 — INITIATES (Knowledge & Archives)
- **`codex`**: Assassin Codex & Templar Codex encyclopedia entries, each requiring an explicit `classification` (`verified_real_world_history` vs `fictional_universe_lore`).
- **`historical_events`**: Real-world historical events & timelines.
- **`historical_figures`**: Historical figures linked to locations and periods.
- **`artifacts`**: Weapons, equipment, and lore artifacts (clearly tagged as historical vs fictional).
- **`submissions`**: User-contributed drafts & moderation queue (`authorId`, `title`, `body`, `classification`, `status`: `draft | pending | approved | rejected`, `reviewedBy`).

### Project 05 — ABSTERGO (Administration & Intelligence)
- **`reports`**: User & content reports (`reporterId`, `division`, `targetType`, `targetId`, `reason`, `status`: `pending_review | investigating | resolved | dismissed`).
- **`administrative_logs`**: Immutable audit trail of privileged admin actions.
- **`moderation_records`**: Account restrictions, warnings, and content moderation outcomes.
- **`system_announcements`**: Platform-wide notices published to users.
- **`monitoring_records`**: Admin-logged snapshots & configurable warning thresholds for the Resource Monitor.

---

## 3. Cross-Project User Identity & Secure Referencing

### Critical Firebase Limitation (Do Not Assume Automatic Sharing)
Firebase projects are **strictly isolated security boundaries**:
- Signing into `project-echo-identity` does **not** authenticate the user in `project-echo-animus` (`request.auth` in ANIMUS remains `null`).
- Firestore Security Rules in Project B **cannot** run `get()` or `exists()` against documents in Project A.
- Using Firebase Cloud Functions to mint cross-project Custom Tokens requires upgrading to the **Blaze (paid)** plan, which violates PROJECT ECHO's **RM0** rule.

### Safe RM0 Cross-Project Identity Strategies (**Option A Selected for Phase 03**)
1. **Option A — Pure-Firebase Federated Lazy Auth (SELECTED BY CONTZ104 — Zero Extra Services, 100% Spark):**
   - Email/Password Auth is enabled across all 6 Spark projects.
   - Users register and verify their email on `project-echo-identity`.
   - When entering a division, PROJECT ECHO lazily signs the user into that division's isolated Auth instance.
   - Each division's Firestore Rules check `request.auth != null && request.auth.token.email_verified == true` and verify membership/roles stored inside that division's own collections (`group_members`, `team_members`, etc.) using cryptographically signed token claims (`request.auth.uid` / `request.auth.token.email`) — **never** trusting client-supplied IDs or role strings.
2. **Option B — Free-Tier Cloudflare Workers Custom Token Broker (RM0, Unified `uid`):**
   - A free Cloudflare Worker (100,000 requests/day, no billing required) verifies the `project-echo-identity` ID Token via Google's public JWKS keys and mints a short-lived Custom Token with the exact same canonical `uid` for the target division, signed into via `signInWithCustomToken()`.

Cross-division references (such as `organizationId` stored on a Brotherhood team or Eagle Vision group discovery) are stored as **immutable reference IDs** alongside lightweight display metadata, while write authorization is always verified locally inside each project's own Firestore Security Rules.
