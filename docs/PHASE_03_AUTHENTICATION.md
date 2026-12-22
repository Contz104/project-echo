# PROJECT ECHO — Phase 03 Authentication & Identity Documentation

**Phase:** `PHASE 03 — AUTHENTICATION & IDENTITY SYSTEM`  
**Status:** Code & Rules Implemented — **Pending Manual `identity.rules` Publishing & Live End-to-End Firebase Auth Testing by CONTZ104**  
**Cross-Project Strategy Selected:** **Option A — Pure-Firebase Federated Lazy Auth (RM0 Spark Plan)**

---

## 1. Modular Authentication Architecture

Phase 03 strictly separates authentication logic, identity profile management, session state observation, route guards, and UI views:

| Module | Responsibility |
|---|---|
| `js/services/auth-service.js` | Firebase Auth operations (`registerAccount`, `loginAccount` with Remember Session persistence, `logoutAccount`, `requestPasswordReset`) + friendly error mapping (never leaks raw Firebase errors). |
| `js/services/identity-service.js` | Manages `users/{uid}` and atomic `usernames/{username}` reservation in `project-echo-identity` with Zero-Waste 5-minute TTL cache and diff-checked updates. |
| `js/services/session-service.js` | Central `onAuthStateChanged` observer syncing verified Firebase Auth sessions into `js/core/store.js`. Strictly separates Demo Mode from real authenticated sessions. |
| `js/services/auth-guard.js` | Route protection engine (`evaluateRouteAccess`, `getSafeRedirectTarget`) enforcing `auth-required`, `guest-only`, and `division-protected` policies. |
| `js/models/identity.model.js` | Input validators (`username`, `displayName`, `email`, `password`, `confirmPassword`, `https://` `avatarURL`) and `buildPermittedProfilePatch()` stripping privileged fields. |
| `js/modules/auth/login.js` | Sign-In interface (`#/login`) with password visibility toggle, Remember Session, error/loading states, and safe post-login redirect. |
| `js/modules/auth/register.js` | Registration interface (`#/register`) with 5 validated fields, confirm password check, and atomic username claim. |
| `js/modules/auth/forgot-password.js` | Password reset interface (`#/forgot-password`) with privacy-safe confirmation & Spark limit notice (150 emails/day). |
| `js/modules/profile/profile.js` | Protected User Profile page (`#/profile`) displaying verified read-only identity fields, permitted Edit Profile form, and Logout button. |
| `firestore-rules/identity.rules` | Hardened Firestore Security Rules for `users/{userId}` and `usernames/{username}` (ready for manual publish). |

---

## 2. Routes & Route Protection Matrix

| Route | Access Policy | Behavior When Unauthenticated | Behavior When Authenticated |
|---|---|---|---|
| `#/` | `public` | Loads Main Dashboard (Demo Mode) | Loads Main Dashboard (Signed-In Header) |
| `#/login` | `guest-only` | Shows Sign-In form | Redirects cleanly to `#/profile` |
| `#/register` | `guest-only` | Shows Registration form | Redirects cleanly to `#/profile` |
| `#/forgot-password` | `guest-only` | Shows Password Reset form | Redirects cleanly to `#/profile` |
| `#/profile` | `auth-required` | Redirects to `#/login?redirect=%2Fprofile` | Shows verified User Profile & Edit form |
| `#/animus` .. `#/abstergo` | `division-protected` | Shows Protected Route notice + Demo Theme Preview + Sign In button | Shows Verified Identity badge + division placeholder |

> **Security Reminder:** Frontend route guards only improve UX. Real authorization is enforced strictly on Google's servers by `firestore-rules/identity.rules`.

---

## 3. Panduan Manual (Bahasa Melayu Malaysia) — Menerbitkan `identity.rules` Sebelum Ujian Sebenar

Pada Fasa 01, Firestore `project-echo-identity` dikunci sepenuhnya (`allow read, write: if false;`) demi keselamatan. Sebelum anda menguji pendaftaran dan profil sebenar pada Fasa 03, anda perlu menerbitkan peraturan baharu secara manual:

1. Buka **Firebase Console** (`https://console.firebase.google.com`) dan pilih projek **`Project Echo Identity`** (`project-echo-identity`).
2. Di menu sisi kiri, klik **Build -> Firestore Database -> tab Rules**.
3. Buka fail tempatan `d:\projectEcho\firestore-rules\identity.rules` dalam VS Code, salin keseluruhan isinya (`Ctrl + A`, `Ctrl + C`).
4. Tampal (`Ctrl + V`) ke dalam editor Rules di Firebase Console.
5. Klik butang **Publish** dan sahkan mesej hijau *"Rules published"* muncul.
6. Pastikan di **Build -> Authentication -> Settings -> Authorized domains**, kedua-dua `localhost` dan `contz104.github.io` sudah tersenarai.

---

## 4. Manual Live Firebase Testing Checklist (For CONTZ104)

After publishing `firestore-rules/identity.rules` in Firebase Console, test these live end-to-end flows on `http://localhost:8080/` or `https://contz104.github.io/project-echo/`:

1. **Register Account (`#/register`):** Create a test user -> verify redirect to `#/profile`, verify `users/{uid}` and `usernames/{username}` appear in Firebase Console Firestore Data tab.
2. **Duplicate Username Test:** Register a second email with the **same username** -> verify Firestore transaction rejects it with *"That username is already taken."* and cleans up cleanly.
3. **Edit Profile (`#/profile`):** Update Display Name -> click Save -> refresh page -> verify updated name persists. Click Save again without changes -> verify *"skipped unnecessary Firestore write (Zero-Waste)"* message.
4. **Logout & Protected Route Test:** Click Log Out -> try visiting `#/profile` directly -> verify automatic redirect to `#/login?redirect=%2Fprofile`.
5. **Login & Remember Session (`#/login`):** Sign back in -> verify redirect straight back to `#/profile`, and confirm visiting `#/login` while signed in redirects away to `#/profile`.
6. **Forgot Password (`#/forgot-password`):** Submit test email -> confirm reset email arrives (check Spam folder if needed).

---

## 5. Known Limitations (Phase 03)

- Live Firebase registration/login cannot be executed until CONTZ104 publishes `firestore-rules/identity.rules` in Firebase Console for `project-echo-identity`.
- Avatar images use validated external `https://` URLs or initials badges only — Firebase Storage uploads are permanently disabled by RM0 Zero-Waste policy.
- Live Notification Centre (`notifications` collection) and multi-division Option A lazy sign-in triggers arrive in Phases 04–05.
