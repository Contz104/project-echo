# PROJECT ECHO — Phase 04 Global Navigation & User Profile Documentation

**Phase:** `PHASE 04 — GLOBAL NAVIGATION & USER PROFILE`  
**Status:** Implemented (Awaiting Final Review & Approval Before Stage 02 / Phase 05 — ANIMUS)  
**Zero-Waste Status:** 0 Firestore polling loops, 0 Firestore writes for local UI preferences, 0 Firebase Storage usage.

---

## 1. Pengenalan Mesra Pemula (Bahasa Melayu Malaysia)

Dalam **Fasa 04**, kita menyatukan kesemua 5 divisyen **PROJECT ECHO** ke dalam satu rangka aplikasi (*Global Application Shell*) yang konsisten — supaya pengguna berasa sedang berada di dalam **satu platform bersepadu** dan bukannya lima laman web yang berasingan!

### Apa Yang Telah Dibina Dalam Fasa 04?
1. **Rangka Global Kekal (*Persistent Shell*):** Header, Sidebar boleh lipat (*collapsible*), Breadcrumb, dan Footer dimuatkan **sekali sahaja** oleh `js/main.js`. Apabila anda klik antara `#/animus`, `#/brotherhood`, `#/profile`, atau `#/notifications`, hanya ruangan kandungan utama (`#app-main`) yang bertukar — menjimatkan sumber pelayar dan tiada muat semula penuh.
2. **Sidebar Boleh Lipat (*Desktop & Tablet*):** Pada skrin `>= 960px`, pengguna boleh klik butang lipat (`<` / `>`) untuk mengecilkan sidebar menjadi bar ikon ringkas (`74px`) atau membuka semula (`264px`). Pilihan ini disimpan secara tempatan pada pelayar (**0 Firestore writes**).
3. **Navigasi Mudah Alih (*Android / Mobile*):** Pada skrin kecil (`< 960px`), sidebar disembunyikan secara automatik dan digantikan dengan menu hamburger responsif di Header yang menyenaraikan kesemua 5 divisyen, Profil, Notifikasi, Tetapan dan Dokumentasi — dan tertutup secara automatik selepas anda memilih halaman.
4. **Breadcrumb Navigasi:** Paparan jejak lokasi seperti `Dashboard > ANIMUS` atau `Dashboard > My Profile` membantu pengguna tahu kedudukan semasa mereka dan pulang ke Dashboard dengan satu klik.
5. **Pusat Notifikasi Global (`#/notifications` & Dropdown Header):** Kedua-dua dropdown di Header dan halaman penuh `#/notifications` berkongsi servis tunggal (`js/services/notification-service.js`) yang bersedia menerima amaran daripada kesemua 5 divisyen (ANIMUS, THE BROTHERHOOD, EAGLE VISION, INITIATES, ABSTERGO) pada fasa hadapan. Buat masa ini, ia memaparkan **notifikasi sampel berlabel jelas** tanpa sebarang *polling* Firestore.
6. **Halaman Profil Dipertingkatkan (`#/profile`):** Memisahkan dengan jelas **Maklumat Akaun Firebase** (baca-sahaja & dilindungi Security Rules), **Tetapan Profil Firebase** (Edit / Save / Cancel dengan semakan perbezaan), dan **Keutamaan Antara Muka Tempatan** (disimpan di pelayar sahaja — 0 kos Firestore).

---

## 2. Global Layout & Component Architecture

```text
index.html (#echo-shell)
├── <header id="app-header">         -> js/components/navbar.js (Brand, shortcuts, Notifications dropdown, Auth-aware Profile menu, Mobile drawer)
└── <div id="echo-workspace">
    ├── <aside id="app-sidebar">     -> js/components/sidebar.js (Collapsible Desktop/Tablet sidebar: Dashboard, 5 Divisions, Profile, Notifications, Settings, Help)
    └── <div class="echo-content-column">
        ├── <nav id="app-breadcrumb"> -> js/components/breadcrumb.js (Accessible trail: Dashboard > Route)
        ├── <main id="app-main">      -> js/core/router.js (Dynamic SPA views)
        └── <footer id="app-footer">  -> js/components/footer.js (Fan disclaimer & studio info)
```

### Shared UI Components (`js/components/ui-components.js`)
Reusable theme-aware component renderers built strictly on semantic CSS tokens (working seamlessly across `echo-core` and all 5 independent division themes):
- `renderAvatar`, `renderBadge`, `renderNotificationBadge`, `renderButton`, `renderCard`, `renderNavItem`, `renderFormField`
- Re-exported feedback utilities: `renderLoadingState`, `renderEmptyState`, `renderErrorState`, `confirmAction`, `showToast`, `escapeHtml`

---

## 3. Navigation Routes & Integration

All routes run on the single existing `HashRouter` (`js/core/router.js`):

| Hash Route | Access Policy | Breadcrumb Trail | Notes |
|---|---|---|---|
| `#/` | `public` | `Dashboard` | Phase 02 Main Dashboard |
| `#/animus` .. `#/abstergo` | `division-protected` | `Dashboard > <DIVISION>` | Preserved 5 independent themes + placeholders |
| `#/profile` | `auth-required` | `Dashboard > My Profile` | Upgraded 3-section Profile Management |
| `#/notifications` | `public` | `Dashboard > Notifications` | Global Notification Center (Sample Feed) |
| `#/settings` | `public` | `Dashboard > Settings` | Local UI Preferences + Coming Soon placeholders |
| `#/docs` | `public` | `Dashboard > Help & Information` | Documentation Hub |
| `#/login`, `#/register`, `#/forgot-password` | `guest-only` | `Dashboard > Sign In / ...` | Phase 03 Auth views |

---

## 4. User Profile & Authentication Integration

- **Header Profile Menu (`js/components/navbar.js`):** Subscribes to `store.js` auth state from Phase 03. When authenticated, displays the real user's avatar initials, display name, `@username`, account status, `#/profile` link, and real **Log Out** action. When unauthenticated, displays a clearly labeled **Demo Visitor / Demo Mode** state — `CONTZ104` is never hardcoded as a logged-in authenticated user.
- **Profile Page (`js/modules/profile/profile.js`):**
  - **Account Information:** Read-only Firebase-verified fields (`username`, `displayName`, `email`, `uid`, `createdAt`, `accountStatus`, `lastLoginAt`).
  - **Firebase Profile Settings:** Explicit **Edit Profile** -> **Save Changes** (with Zero-Waste diff check) / **Cancel Changes** flow for permitted fields only (`displayName`, external `https://` `avatarURL`, `emailNotifications`).
  - **Local Interface Preferences:** Instant browser-local controls (`themeBehavior`, `compactDensity`) generating **0 Firestore writes**.

---

## 5. Known Limitations (Phase 04)

1. **Sample Notifications Only:** `notification-service.js` serves static sample notifications across division categories until division backends (Phases 07–17) write real `notifications` documents.
2. **Settings Placeholder:** Only local browser UI preferences are active on `#/settings`; account password updates and cross-division settings are clearly marked *Coming Soon*.
3. **Live Firebase Profile Saves:** Live Firestore writes on `#/profile` require CONTZ104 to publish `firestore-rules/identity.rules` manually in Firebase Console (`project-echo-identity`) and sign in with a real account.
