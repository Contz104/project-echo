# PROJECT ECHO — Central Identity System Architecture

**Primary Project:** `project-echo-identity` (Firebase Spark Plan — RM0)  
**Cross-Project Integration Strategy:** **Option A — Pure-Firebase Federated Lazy Auth** (Selected by CONTZ104)

---

## 1. Central User Identity Schema (`users/{uid}`)

Every authenticated PROJECT ECHO user has one canonical profile document keyed strictly by their Firebase Authentication `uid`:

```json
{
  "uid": "<Firebase Auth UID>",
  "username": "ezio_auditore",
  "displayName": "Ezio Auditore",
  "email": "initiate@example.com",
  "avatarURL": "",
  "accountStatus": "active",
  "createdAt": "2026-12-22T09:55:00.000Z",
  "updatedAt": "2026-12-22T09:55:00.000Z",
  "lastLoginAt": "2026-12-22T09:55:00.000Z",
  "preferences": {
    "themeMode": "division-auto",
    "emailNotifications": true,
    "compactMode": false
  }
}
```

### Field Mutability & Security Boundaries
- **Immutable / Protected Fields (Blocked from client edits in `identity.rules`):** `uid`, `username`, `email`, `accountStatus`, `createdAt`.
- **Forbidden Client Fields (Explicitly denied in `identity.rules`):** `role`, `roles`, `isAdmin`, `admin`, `permissions`. Ordinary users can never grant themselves administrative rights.
- **Permitted User-Editable Fields (Stored in Firebase `users/{uid}`):** `displayName`, `avatarURL` (strict `https://` URL <= 300 chars or blank — zero Firebase Storage / zero base64), `preferences`, `updatedAt`, `lastLoginAt`.
- **Browser-Local UI Preferences (`js/services/ui-preferences.service.js`, 0 Firestore Writes):** Sidebar collapse state, compact layout spacing, and division theme auto-switch preference are stored strictly locally in browser storage (`project_echo_ui_prefs_v1`) and NEVER store authentication tokens, roles, or passwords.

---

## 2. Username Uniqueness Design & Honest Limitations

### How PROJECT ECHO Enforces Unique Usernames
Client-side queries like `where('username', '==', input)` are **insufficient** because two users can pass the query simultaneously (race condition) and querying `users` publicly exposes private accounts.

Instead, PROJECT ECHO uses a dedicated lookup collection **`usernames/{usernameLower}`**:
```json
{
  "uid": "<Firebase Auth UID>",
  "username": "ezio_auditore",
  "createdAt": "2026-12-22T09:55:00.000Z"
}
```
During registration (`js/services/identity-service.js`), `runTransaction()` atomically:
1. Reads `usernames/{usernameLower}`.
2. Aborts with `echo/username-taken` if it already exists.
3. Writes `usernames/{usernameLower}` and `users/{uid}` together.
4. Enforced server-side by `firestore-rules/identity.rules` (`!exists(...)` + `allow update, delete: if false;`).

### Known Limitations of This Approach
- **Username Immutability:** Usernames cannot be renamed by self-service on the client in Phase 03 because `usernames/{username}` documents are immutable (`allow delete: if false;`) to prevent hijacking.
- **Orphan Rollback Edge Case:** If a browser crashes mid-registration right after `createUserWithEmailAndPassword` and before the transaction completes, the user may have a Firebase Auth login without a Firestore `users/{uid}` document; the Profile screen handles this gracefully with a clear status warning rather than crashing.

---

## 3. Cross-Project Identity Strategy Across 5 Independent Firebase Projects (RM0)

### Technical Reality & Security Implications
- Firebase Authentication sessions are **isolated per Firebase project**. Signing into `project-echo-identity` does **not** authenticate `request.auth` in `project-echo-animus`, `project-echo-brotherhood`, `project-echo-eagle-vision`, `project-echo-initiates`, or `project-echo-abstergo`.
- Firestore Security Rules in one project **cannot** read documents or verify Auth tokens from another project.
- Minting cross-project Custom Tokens natively via Firebase Cloud Functions requires upgrading to the **Blaze (paid)** plan, which violates our strict **RM0** rule.

### Chosen RM0 Strategy — Option A: Pure-Firebase Federated Lazy Auth
1. **Primary Login (`project-echo-identity`):** Users register, verify email, and manage their central identity profile in `project-echo-identity`.
2. **Lazy Division Sign-In (Phases 05–17):** Only when an authenticated user enters a division and performs an authenticated action does that division's auth adapter sign them into that division's own Spark Firebase Auth project (never signing into all 6 projects eagerly).
3. **Server-Side Division Verification:** Each division's Firestore Security Rules require `request.auth != null && request.auth.token.email_verified == true` and verify roles/memberships inside that division's own Firestore collections using cryptographically verified token claims (`request.auth.uid` and `request.auth.token.email`) — **never** trusting client-supplied UIDs or role strings.
4. **Zero Extra Platforms:** 100% Spark Plan + GitHub Pages, RM0 cost, zero third-party secret brokers to maintain.
5. **Phase 07 Public-Safe Division Directory (`animus_profiles/{animusUid}`):** Upon unlocking an Option A ANIMUS session, PROJECT ECHO syncs only `{ uid, username, displayName, avatarURL }` (never private emails) into `project-echo-animus` so Organization Owners/Admins can search and invite verified ANIMUS UIDs natively without impossible cross-project Firestore queries.
6. **Phase 08 Chat Sender Identity:** Group chat messages derive `senderUid` exclusively from the verified `project-echo-animus` Firebase Auth user (enforced by `animus.rules`: `request.resource.data.senderUid == request.auth.uid`) and attach only compact display metadata from `animus_profiles`.
