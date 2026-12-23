# PROJECT ECHO — Security Guidelines

**Security Policy:** Security is mandatory across every phase of PROJECT ECHO.  
**Core Rule:** Never rely on frontend JavaScript checks as a security boundary.

---

## 1. Why Frontend-Only Permission Checks Are Insufficient

Because PROJECT ECHO runs in the user's browser (HTML/CSS/JS), any user can open Browser DevTools (`F12`), inspect or modify JavaScript variables, fake a `role: "admin"` field in `store.js`, or send direct REST requests to Firestore using their browser's network stack.

- **Frontend checks (`if (user.role === 'owner')`)** exist **only** to improve user experience (hiding buttons the user should not click).
- **Real security** is enforced strictly on Google's servers via **Firestore Security Rules** (`firestore-rules/*.rules`), which verify the cryptographically signed `request.auth` token issued by Firebase Authentication before allowing any read, create, update, or delete.

---

## 2. Authentication Principles

1. **Verified Identity Tokens Only:** Every protected operation requires `request.auth != null` inside the target Firebase project's Firestore Rules.
2. **Email Verification:** Sensitive actions (creating organizations, sending chat messages, submitting archive entries) require verified email identity (`request.auth.token.email_verified == true`).
3. **Never Trust Client-Provided Identity Fields:** When a client writes a document containing `senderId` or `authorId`, Firestore Rules must enforce `request.resource.data.senderId == request.auth.uid` (or matching verified identity key) so users cannot impersonate others.
4. **Authorized Domains Lock:** Firebase Authentication -> Settings -> Authorized domains must only permit `localhost` (development) and `contz104.github.io` (production).

---

## 3. Authorization & Role-Based Access Control (RBAC)

- **ANIMUS Organization Roles:** `owner`, `administrator`, `moderator`, `member` — verified server-side by looking up the requester's membership document inside `animus`'s `group_members` collection.
- **THE BROTHERHOOD Team Roles:** `team_leader`, `co_leader`, `team_member` — verified server-side via `brotherhood`'s `team_members` collection.
- **Protection Against Privilege Escalation:**
  - Users must **never** be allowed to update their own `role` field (`group_members`, `team_members`, or platform admin collections).
  - Only verified `owner`/`administrator` (for ANIMUS) or `team_leader` (for BROTHERHOOD) may modify member roles, validated explicitly in Firestore Rules.

---

## 4. Firestore Security Rules Lifecycle

- **Phase 01 Baseline (5 Division Projects):** All 5 division projects remain in **Production Mode deny-by-default** (`allow read, write: if false;`) until Phases 06–17.
- **Phase 03 Identity Rules (`firestore-rules/identity.rules` — Ready for Manual Publish):**
  - Enforces strict document ownership (`request.auth.uid == userId`) on `users/{userId}` with `allow list: if false;` (prevents scraping user emails).
  - Enforces immutable identity fields (`uid`, `username`, `email`, `accountStatus`, `createdAt`) and blocks privilege injection (`role`, `isAdmin`, `permissions`) via `hasNoPrivilegeFields()` and `affectedKeys().hasOnly(...)`.
  - Enforces atomic, immutable username uniqueness via `usernames/{username}` (`!exists(...)` + `allow update, delete: if false;`).
- **Phase 06 ANIMUS Organization Rules (`firestore-rules/animus.rules` — Ready for Manual Publish):**
  - Enforces public/private visibility separation: `PUBLIC` organizations are readable in discovery, while `PRIVATE` organizations are readable **strictly** by `ownerUid == request.auth.uid`.
  - Enforces immutable `organizationId`, `ownerUid`, `ownerUsername`, `createdAt`, and `status`; blocks client privilege injection (`hasNoPrivilegeFields()`).
  - Restricts `update` and `delete` strictly to the verified `ownerUid` and allows only permitted mutable fields (`affectedKeys().hasOnly(...)`).
- **Phase 07 ANIMUS Members, Roles & Invitations Rules (`firestore-rules/animus.rules` — Ready for Manual Publish):**
  - Restricts `PRIVATE` organization member rosters strictly to verified organization members/owner.
  - Enforces server-side RBAC hierarchy (`OWNER > ADMIN > MODERATOR > MEMBER`): blocks self-role edits, blocks promoting anyone to `OWNER`, blocks removing `OWNER`, and restricts invitation creation/cancellation to `OWNER`/`ADMIN`.
  - Prevents inviting existing members (`!exists(memberPath(...))`), enforces `PENDING -> ACCEPTED | REJECTED | CANCELLED` state transitions with server-side `request.time < expiresAt`, and blocks invitation deletion to preserve audit history.
  - Enforces zero private emails inside `animus_profiles/{uid}` (`!('email' in request.resource.data)`).
- **Phase 08 ANIMUS Private Group Chat Rules (`firestore-rules/animus.rules` — Ready for Manual Publish):**
  - Restricts `organizations/{orgId}/messages/{msgId}` read & create strictly to active organization members / owner (`isActiveChatParticipant()`); non-members and removed members are immediately denied on the server.
  - Enforces verified `senderUid == request.auth.uid`, immutable sender metadata, bounded text length (`1..1000` chars), and XSS-safe plain-text rendering (`escapeHtml`).
  - Restricts message content editing strictly to the original sender (`resource.data.senderUid == request.auth.uid`), permits soft deletion (`content: ''`, `deleted: true`) for sender or `OWNER`/`ADMIN`/`MODERATOR`, and blocks physical hard deletes (`allow delete: if false;`).
  - Allows members to update ONLY `lastReadAt` on their own `members/{uid}` document while keeping `role` strictly immutable to self-edits.
- **No Test Mode Ever:** Never publish `allow read, write: if true;` in any project.

---

## 5. Private Information & Administrative Protection

- **User Privacy:** Never expose private email addresses, account restrictions, or internal preferences in public directories.
- **ABSTERGO Isolation:** All privileged ABSTERGO collections (`reports`, `administrative_logs`, `moderation_records`, `monitoring_records`) must restrict read/write strictly to verified platform administrators. Ordinary users may only **create** a report (`reports`) with their own verified `reporterId`, never read other users' reports or admin logs.

---

## 6. Chat Access Protection (ANIMUS & THE BROTHERHOOD)

- **Member-Only Group Chat (`group_messages`):** Firestore Rules must verify `exists(/databases/$(database)/documents/group_members/$(groupId + '_' + request.auth.uid))` before allowing reads or writes.
- **Member-Only Team Chat (`team_messages`):** Firestore Rules must verify active membership in `team_members` for that exact `teamId`.
- **Moderation & Immutability:** Ordinary members cannot edit or delete other users' messages; only verified group/team moderators/leaders may flag or moderate messages.

---

## 7. Secure Configuration & Secret Handling

| Credential Type | Safe in Public GitHub Repo? | Explanation |
|---|---|---|
| **Firebase Web Config** (`apiKey`, `authDomain`, `projectId`, `messagingSenderId`, `appId`) | **Yes (with strict Firestore Rules)** | Public client identifiers required by browsers to reach Firebase; NOT secret keys. Protect via Firestore Rules, Authorized Domains, and optional HTTP Referrer restrictions. |
| **Firebase Admin Service Account JSON** (`*firebase-adminsdk*.json`, private keys) | **NEVER** | Grants full bypass of all Firestore Security Rules. Blocked in `.gitignore` and never used in frontend code. |
| **`.env` / API Secrets** | **NEVER** | Blocked in `.gitignore`; never commit secrets to Git history. |

---

## 8. Input Validation & XSS Prevention

1. **Client-Side Sanitization:** Every dynamic string rendered into HTML templates must pass through `escapeHtml()` in `js/core/ui-feedback.js`. Never inject unsanitized user input into `innerHTML`.
2. **Model Validation:** All forms validate lengths, types, enums, and coordinate ranges via `js/models/*.model.js` before hitting Firestore.
3. **Server-Side Validation:** Firestore Security Rules mirror critical checks (field presence, string length caps, immutable `createdAt`/`authorId`, valid status transitions) so direct API requests cannot bypass client validation.
4. **URL Safety:** Image URLs (`avatarRef`, `iconRef`, historical location image URLs) must validate `https://` protocol only — never allow `javascript:` or massive `data:` base64 URIs.
