# PROJECT ECHO — Phase 08 ANIMUS Group Chat & Database Integration

**Stage / Phase:** `STAGE 02 — PHASE 08: ANIMUS GROUP CHAT & DATABASE INTEGRATION`  
**Firebase Project:** `project-echo-animus` (Spark Plan — RM0)  
**Collection:** `organizations/{organizationId}/messages/{messageId}`  
**Status:** Code & Hardened Firestore Rules Implemented — **Pending Manual `animus.rules` Publish & Live Multi-Member Chat Test**

---

## 1. Message Schema (`organizations/{organizationId}/messages/{messageId}`)

```json
{
  "messageId": "<Firestore Auto-Generated Doc ID>",
  "senderUid": "<Verified project-echo-animus Firebase Auth UID>",
  "senderUsername": "contz104",
  "senderDisplayName": "CONTZ104",
  "senderAvatarURL": "",
  "content": "Welcome to the ANIMUS channel.",
  "createdAt": "<Firestore serverTimestamp()>",
  "updatedAt": "<Firestore serverTimestamp()>",
  "edited": false,
  "deleted": false
}
```

- **Compact Documents:** Only minimal sender display metadata (`senderUid`, `senderUsername`, `senderDisplayName`, `senderAvatarURL`) is stored — never full user profiles, emails, or passwords.
- **Soft Deletion & Retention Policy:** Deleting a message sets `content: ""`, `deleted: true`, `deletedByRole: "SENDER" | "OWNER" | "ADMIN" | "MODERATOR"`, and `updatedAt: serverTimestamp()`. Physical `delete` is blocked in `animus.rules` (`allow delete: if false;`) to preserve moderation audit trails. Deleted text is wiped from the field so normal chat views only render `"This message was deleted."`.

---

## 2. Real-Time Listener Lifecycle & Cursor Pagination Strategy

1. **One Active Bounded Listener:** `chatService.subscribeToOrganizationChat()` automatically calls `detachActiveListener()` before opening a new `onSnapshot` query bounded strictly to `orderBy('createdAt', 'desc'), limit(25)`. Never listens to multiple organizations simultaneously or an unbounded history.
2. **Automatic Cleanup:** `organization-chat.js` returns an `unmount` function invoked by `HashRouter` on every route change, plus `authService.logoutAccount()` calls `chatService.detachActiveListener()`.
3. **Cursor-Based History Pagination:** Clicking **Load Older Messages** executes a one-time `getDocs(query(..., orderBy('createdAt', 'desc'), startAfter(oldestCursor), limit(25)))` (NOT a listener). `mergeChronologicalMessages()` deduplicates by `messageId` and sorts strictly chronologically (`oldest -> newest`).

---

## 3. Unread Tracking & In-App Notification Strategy (Zero Fan-Out)

- **Member Read Marker:** Uses `lastReadAt` on `organizations/{organizationId}/members/{uid}`.
- **Throttled Updates:** Written ONLY when the user explicitly clicks **Mark Read** or (throttled to max once every 30 seconds) when sending a message — **never** on scroll or per-message read receipts.
- **Zero Fan-Out Notifications:** Sending a message writes **1** document (never N notification docs to every member). Unread counts detected while in-app sync cleanly into the Phase 04 Global Notification Center via `notificationService.syncLiveAnimusChatUnread()`.

---

## 4. Honest Spark Free-Tier Warning (Real-Time Messaging)

> **Real-Time Quota Caution:** Even with bounded `limit(25)` listeners, active real-time chat consumes **1 read per connected viewer for every new message sent**. Example: 10 members chatting simultaneously sending 200 messages = `10 × 200 = 2,000 reads` + `200 writes`. Free-tier Spark limits (`50,000 reads/day`, `20,000 writes/day`) are generous for student/small communities, **but cannot be guaranteed unlimited** under heavy group chat activity. Spark safely pauses at the daily cap with **RM0 billing**.

---

## 5. Panduan Manual (Bahasa Melayu Malaysia) — Menerbitkan `animus.rules` Fasa 08 & Menguji Group Chat

Sebelum menguji sembang masa nyata (*real-time chat*) pada **`Project Echo Animus`**:

1. Buka **Firebase Console** (`https://console.firebase.google.com`) -> pilih **`Project Echo Animus`** (`project-echo-animus`).
2. Klik **Build -> Firestore Database -> tab Rules**.
3. Salin keseluruhan kod terkini dalam `d:\projectEcho\firestore-rules\animus.rules` (yang kini merangkumi `match /messages/{messageId}` serta keizinan `lastReadAt` pada `members/{memberUid}`).
4. Tampal ke editor dan klik **Publish** hingga muncul mesej hijau *"Rules published"*.

### Senarai Semak Ujian Manual (2 Akaun)
1. **Akaun A (Owner) & Akaun B (Member):** Buka organisasi yang sama -> klik **Open Group Chat ->** (`#/animus/org/<id>/chat`).
2. **Hantar & Terima Masa Nyata:** Hantar mesej dari Akaun A (guna `Enter` dan `Shift+Enter` untuk baris baharu) -> sahkan mesej muncul serta-merta di skrin Akaun B tanpa refresh!
3. **Edit & Soft Delete:** Uji **Edit** mesej sendiri (sahkan label `(edited)` muncul dan pengguna lain tidak nampak butang Edit untuk mesej anda). Uji **Delete** (sahkan dialog pengesahan muncul dan mesej bertukar kepada *"This message was deleted."*).
4. **Sekatan Bukan Ahli:** Cuba buka URL `#/animus/org/<id>/chat` dengan akaun yang **bukan ahli** (atau selepas dikeluarkan daripada organisasi) -> sahkan akses disekat serta-merta oleh UI dan `animus.rules`.
5. **Pembersihan Listener & Pagination:** Hantar >25 mesej untuk uji butang **Load Older Messages**, dan tukar halaman ke `#/` untuk sahkan tiada listener tertinggal di latar belakang.

---

## 6. Known Limitations (Phase 08)

- Live real-time messaging requires manual publishing of the updated `firestore-rules/animus.rules` in Firebase Console.
- Cross-project push notifications when a user is outside ANIMUS are not implemented (RM0 Spark avoids Cloud Functions and fan-out writes); in-app unread badges sync when active in ANIMUS.
- File/image attachments in chat are intentionally excluded (Firebase Storage is permanently disabled under RM0 Zero-Waste policy).
