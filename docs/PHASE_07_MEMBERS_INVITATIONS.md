# PROJECT ECHO — Phase 07 ANIMUS Members & Invitation System

**Stage / Phase:** `STAGE 02 — PHASE 07: GROUP MEMBERS & INVITATION SYSTEM`  
**Firebase Project:** `project-echo-animus` (Spark Plan — RM0)  
**Status:** Code & Hardened Firestore Rules Implemented — **Pending Manual `animus.rules` Publish & Live Multi-Account Verification**

---

## 1. Firestore Schema (`project-echo-animus`)

| Collection Path | Purpose | Key Fields |
|---|---|---|
| `organizations/{orgId}/members/{uid}` | Canonical member roster & RBAC role | `uid`, `username`, `displayName`, `avatarURL`, `role` (`OWNER`\|`ADMIN`\|`MODERATOR`\|`MEMBER`), `membershipStatus`, `joinedAt`, `updatedAt` |
| `organizations/{orgId}/invitations/{invId}` | Organization invitation audit log | `invitationId`, `organizationId`, `organizationName`, `invitedUid`, `invitedUsername`, `invitedByUid`, `invitedByUsername`, `status` (`PENDING`\|`ACCEPTED`\|`REJECTED`\|`CANCELLED`\|`EXPIRED`), `createdAt`, `expiresAt`, `respondedAt` |
| `animus_profiles/{uid}` | Public-safe ANIMUS searchable user directory (**ZERO private emails!**) | `uid`, `username`, `displayName`, `avatarURL`, `updatedAt` |
| `user_memberships/{uid}/orgs/{orgId}` | Fast 1-query lookup for a user's owned & joined organizations | `organizationId`, `organizationName`, `category`, `visibility`, `role`, `joinedAt` |
| `user_invitations/{uid}/items/{invId}` | Fast 1-query recipient invitation inbox (0 composite indexes needed) | Mirrors invitation metadata & status |

---

## 2. RBAC Role Permission Matrix (Enforced in `firestore-rules/animus.rules`)

| Action | OWNER | ADMIN | MODERATOR | MEMBER |
|---|---|---|---|---|
| View Org & Members | Yes | Yes | Yes | Yes |
| Invite Registered Users | Yes | Yes | No | No |
| Cancel Pending Invitations | Yes | Yes | No | No |
| Assign `ADMIN` / `MODERATOR` / `MEMBER` | Yes (non-owners) | `MODERATOR` / `MEMBER` only | No | No |
| Modify Own Role | **NO** | **NO** | **NO** | **NO** |
| Promote Anyone to `OWNER` | **NO** *(ownership transfer excluded for safety)* | **NO** | **NO** | **NO** |
| Remove `ADMIN` | Yes | **NO** | **NO** | **NO** |
| Remove `MODERATOR` | Yes | Yes | **NO** | **NO** |
| Remove `MEMBER` | Yes | Yes | Yes | **NO** |
| Remove `OWNER` | **NO** *(must delete org)* | **NO** | **NO** | **NO** |
| Leave Organization Voluntarily | **NO** *(owner protected)* | Yes | Yes | Yes |

### Impact of Member Removal on Future Phases
- **Phase 08 (Group Chat):** Group chat security rules will verify `exists(organizations/{orgId}/members/{request.auth.uid})`; removing a member revokes their chat read/write access immediately while preserving past chat history and invitation records.
- **Stage 03 (THE BROTHERHOOD Teams):** Because Brotherhood runs in an isolated Firebase project (`project-echo-brotherhood`), removing an organization member in ANIMUS will require a coordinated cleanup or re-verification hook in Stage 03 rather than cross-project database cascades.

---

## 3. Honest Cross-Project Identity & Notification Limitations (RM0 Spark)

1. **Cross-Project User Discovery (`animus_profiles`):** Because `project-echo-identity` and `project-echo-animus` are independent Spark Firebase projects (no Blaze Cloud Functions sync trigger), a user must unlock their **ANIMUS Division Session (Option A)** at least once before they appear in `animus_profiles` and can be searched by username in the Invite Member Modal. Private email addresses are never stored in `animus_profiles`.
2. **Global Notification Center Integration:** Live pending invitations from `user_invitations/{uid}/items` are merged cleanly into `js/services/notification-service.js` (`isSample: false`, badge `ANIMUS · Live Invite`) whenever the user visits ANIMUS or `#/animus/invitations` — **zero background polling**. Until a user visits ANIMUS, the Invitations Inbox (`#/animus/invitations`) remains the authoritative source of truth.
3. **Ownership Transfer:** Intentionally omitted from Phase 07 because transferring `organizations.ownerUid` + swapping two `members/{uid}` roles atomically requires careful multi-document rule validation; documenting this honestly avoids insecure workarounds.

---

## 4. Panduan Manual (Bahasa Melayu Malaysia) — Menerbitkan `animus.rules` Fasa 07 & Ujian 2 Akaun

Untuk mengaktifkan sistem keahlian, peranan RBAC, dan jemputan sebenar pada **`Project Echo Animus`**:

1. Buka **Firebase Console** (`https://console.firebase.google.com`) -> pilih **`Project Echo Animus`** (`project-echo-animus`).
2. Klik **Build -> Firestore Database -> tab Rules**.
3. Salin keseluruhan kod terkini dalam `d:\projectEcho\firestore-rules\animus.rules` dan tampalkan ke editor Rules.
4. Klik **Publish** dan pastikan mesej hijau *"Rules published"* muncul.

### Ujian Manual (Disyorkan Menggunakan 2 Akaun / 1 Pelayar Biasa + 1 Incognito)
1. **Akaun A (Owner):** Log masuk -> buka `#/animus/create` -> unlock sesi ANIMUS -> cipta organisasi baharu.
2. **Akaun B (Invitee — tetingkap Incognito):** Daftar/log masuk -> buka `#/animus/invitations` -> unlock sesi ANIMUS sekali (ini mendaftarkan `@username` Akaun B dalam `animus_profiles` tanpa mendedahkan e-mel!).
3. **Akaun A:** Buka organisasi anda -> tab **Members & Invitations** -> klik **+ Invite Member** -> cari `@username` Akaun B -> hantar jemputan. Cuba jemput sekali lagi -> sahkan sistem menyekat jemputan pendua (*duplicate pending invitation*).
4. **Akaun B:** Muat semula `#/animus/invitations` -> sahkan notifikasi **ANIMUS · Live Invite** muncul pada ikon loceng Header -> klik **Accept** -> sahkan Akaun B menyertai sebagai `MEMBER` dan statistik **Organizations Joined** meningkat.
5. **Akaun A (Ujian RBAC):** Tukar peranan Akaun B kepada `MODERATOR` / `ADMIN` -> uji butang **Remove** (sahkan dialog pengesahan muncul dan Akaun A sebagai `OWNER` tidak mempunyai butang buang diri sendiri!).
