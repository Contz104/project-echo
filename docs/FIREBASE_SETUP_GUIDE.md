# PANDUAN PERSEDIAAN FIREBASE — PROJECT ECHO (Edisi Pelajar & Pemula)

**Projek:** PROJECT ECHO (*Every Memory Leaves an Echo.*)  
**Pembangun:** CONTZ104 — Starless Studio  
**Bahasa:** Bahasa Melayu Malaysia (Mesra Pemula)  
**Dasar Bajet:** **RM0 — 100% PERCUMA (Pelan Spark Sahaja, Tanpa Billing)**

---

## Pengenalan Ringkas Untuk Pelajar

Selamat datang ke panduan rasmi penyediaan Firebase untuk **PROJECT ECHO**!

Dalam PROJECT ECHO, kita menggunakan **6 projek Firebase yang berasingan** (1 untuk sistem identiti pusat + 5 untuk lima divisyen utama) supaya data setiap divisyen terasing dengan selamat dan setiap projek mendapat kuota percuma **Pelan Spark** sendiri:

1. **ECHO IDENTITY** — Akaun & Profil Pusat (`js/firebase/configs/identity.config.js`)
2. **DIVISYEN 01: ANIMUS** — Pengurusan Organisasi (`js/firebase/configs/animus.config.js`)
3. **DIVISYEN 02: THE BROTHERHOOD** — Pengurusan Pasukan (`js/firebase/configs/brotherhood.config.js`)
4. **DIVISYEN 03: EAGLE VISION** — Peta & Lokasi Sejarah (`js/firebase/configs/eagle-vision.config.js`)
5. **DIVISYEN 04: INITIATES** — Arkib & Ensiklopedia (`js/firebase/configs/initiates.config.js`)
6. **DIVISYEN 05: ABSTERGO** — Pentadbiran & Pemantauan (`js/firebase/configs/abstergo.config.js`)

> **PERINGATAN EMAS (WAJIB PATUH):**
> - **JANGAN** aktifkan **Billing** atau naik taraf ke **Blaze Plan**.
> - **JANGAN** masukkan kad debit/kredit.
> - **JANGAN** aktifkan atau gunakan **Firebase Storage** (dasar Zero-Waste PROJECT ECHO).
> - Anda akan mencipta projek Firebase secara manual sendiri menggunakan panduan ini supaya anda benar-benar faham cara kerja Firebase.

---

## Langkah 1: Mencipta Akaun Firebase

### Apa langkah ini buat
Firebase dimiliki oleh Google. Anda tidak perlu mendaftar akaun baharu yang berasingan — anda hanya perlu menggunakan **Akaun Google (Gmail)** untuk mengaktifkan akses Firebase secara percuma.

### Menu / butang untuk diklik
1. Buka pelayar web (Chrome / Edge / Firefox) dan pergi ke `https://firebase.google.com`.
2. Klik butang **Sign in** (atau **Go to console**) di penjuru kanan atas skrin.
3. Log masuk menggunakan alamat Gmail anda.

### Maklumat yang diperlukan
- Alamat e-mel Gmail aktif dan kata laluan akaun Google anda.

### Contoh
- Akaun e-mel pembangun seperti `namaanda@gmail.com` (atau e-mel Google yang anda gunakan khusus untuk pembangunan projek).

### Kesilapan lazim
- Menggunakan akaun e-mel universiti/sekolah yang menyekat akses Google Cloud atau Firebase Console. Jika disekat, gunakan akaun Gmail peribadi percuma.

### Cara sahkan berjaya
- Anda melihat gambar profil Google anda di penjuru kanan atas halaman Firebase dan dibenarkan masuk ke papan pemuka Firebase tanpa ralat kebenaran.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 1: Halaman utama firebase.google.com dengan butang "Sign in" / "Go to console" di penjuru kanan atas]`

---

## Langkah 2: Membuka Firebase Console

### Apa langkah ini buat
**Firebase Console** ialah pusat kawalan web di mana anda mencipta projek, mengurus pangkalan data Firestore, menetapkan Authentication, menulis Security Rules, dan menyemak statistik penggunaan harian.

### Menu / butang untuk diklik
1. Layari terus ke `https://console.firebase.google.com`.
2. Jika diminta, terima terma perkhidmatan Google Cloud / Firebase untuk pengguna kali pertama.

### Maklumat yang diperlukan
- Sesi log masuk akaun Google yang aktif daripada Langkah 1.

### Contoh
- Apabila berjaya masuk, anda akan nampak skrin *"Welcome to Firebase"* dengan kotak besar **Create a project** atau **Add project**.

### Kesilapan lazim
- Tersilap masuk ke Google Cloud Console (`console.cloud.google.com`) yang paparannya jauh lebih rumit untuk pemula. Pastikan URL bermula dengan `https://console.firebase.google.com`.

### Cara sahkan berjaya
- URL di pelayar menunjukkan `https://console.firebase.google.com/` dan senarai projek anda (atau butang **Create a project**) kelihatan jelas.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 2: Paparan papan pemuka utama Firebase Console dengan butang "Create a project"]`

---

## Langkah 3: Mencipta Firebase Project

### Apa langkah ini buat
Langkah ini mencipta satu "bekas" (container) projek cloud yang terasing. Untuk PROJECT ECHO, anda akan mengulangi Langkah 3 hingga Langkah 10 sebanyak **6 kali** (sekali bagi setiap projek: Identity + 5 Divisyen).

### Menu / butang untuk diklik
1. Klik **Create a project** (atau **Add project** jika anda sudah mempunyai projek terdahulu).
2. Taipkan nama projek anda -> klik **Continue**.
3. Pada skrin **Google Analytics for your Firebase project**, **MATIKAN (toggle OFF)** pilihan *Enable Google Analytics for this project* (ini menjimatkan masa, mengurangkan skrip tambahan dan mengekalkan konsep Zero-Waste).
4. Klik **Create project** dan tunggu bar kemajuan siap -> klik **Continue**.

### Maklumat yang diperlukan
- **Project Name** (Nama projek yang jelas dan mudah dibezakan).
- **Project ID** (dijana automatik oleh Firebase — mestilah unik di seluruh dunia).

### Contoh Nama Projek Cadangan
| Projek | Cadangan Nama Projek | Contoh Project ID |
|---|---|---|
| Central Identity | `Project Echo Identity` | `project-echo-identity-104` |
| Divisyen 01 | `Project Echo Animus` | `project-echo-animus-104` |
| Divisyen 02 | `Project Echo Brotherhood` | `project-echo-brotherhood-104` |
| Divisyen 03 | `Project Echo Eagle Vision` | `project-echo-eaglevision-104` |
| Divisyen 04 | `Project Echo Initiates` | `project-echo-initiates-104` |
| Divisyen 05 | `Project Echo Abstergo` | `project-echo-abstergo-104` |

### Kesilapan lazim
- Mencipta hanya **satu** projek Firebase lalu mencampurkan semua 5 divisyen di dalamnya. Ini melanggar seni bina pengasingan data PROJECT ECHO.
- Mengaktifkan Google Analytics tanpa keperluan lalu keliru dengan pemilihan akaun Analytics.

### Cara sahkan berjaya
- Skrin menunjukkan mesej *"Your new project is ready"* dan selepas klik **Continue**, anda dibawa ke halaman **Project Overview** projek tersebut.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 3: Skrin "Create a project" menunjukkan ruangan Project Name dan suis Google Analytics dimatikan (OFF)]`

---

## Langkah 4: Memilih Pelan Spark (RM0 Percuma)

### Apa langkah ini buat
Memastikan projek anda kekal pada **Spark Plan (No-cost / RM0)** supaya anda **tidak akan dikenakan sebarang caj wang** walaupun trafik meningkat.

### Menu / butang untuk diklik
1. Lihat di sudut kiri bawah menu sisi Firebase Console (di bawah senarai Build / Run / Analytics).
2. Pastikan label menunjukkan **Spark plan** (dengan butang *Upgrade* di sebelahnya — **JANGAN klik Upgrade**!).
3. Untuk menyemak butiran pelan secara baca-sahaja, klik ikon gear (**Project settings**) -> tab **Usage and billing** -> **Details & settings**.

### Maklumat yang diperlukan
- Tiada maklumat bayaran diperlukan. Secara lalai (default), semua projek baharu Firebase bermula dengan **Spark plan**.

### Contoh
- Paparan di sudut kiri bawah: `Spark | Upgrade` (ini bermaksud anda selamat di pelan percuma RM0).

### Kesilapan lazim
- Terklik **Upgrade to Blaze** kerana menyangka Cloud Firestore memerlukan kad kredit. **Cloud Firestore dan Firebase Authentication (Email/Password) adalah PERCUMA di Pelan Spark!**
- Mengaktifkan servis berbayar seperti Cloud Functions atau Phone SMS Auth yang memaksa naik taraf ke Blaze.

### Cara sahkan berjaya
- Pada bahagian bawah menu sisi kiri dan tab **Usage and billing**, status pelan tertera dengan jelas sebagai **Spark (No-cost)**.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 4: Menu sisi kiri bawah Firebase Console memaparkan label "Spark" tanpa sebarang akaun billing dipautkan]`

---

## Langkah 5: Mendaftarkan Aplikasi Web

### Apa langkah ini buat
Projek Firebase boleh menyokong Android, iOS, dan Web. Langkah ini memberitahu Firebase bahawa kita mahu menyambungkan laman web **PROJECT ECHO** (HTML/CSS/JS) kepada projek Firebase ini.

### Menu / butang untuk diklik
1. Di halaman utama **Project Overview**, klik ikon bulat **Web** yang mempunyai simbol **`</>`**.
2. Pada ruangan **App nickname**, taip nama aplikasi web yang sepadan dengan projek itu.
3. **JANGAN tandakan** kotak *Also set up Firebase Hosting* (kerana kita menggunakan **GitHub Pages** secara percuma).
4. Klik butang **Register app**.

### Maklumat yang diperlukan
- **App nickname** (nama rujukan dalaman untuk aplikasi web anda).

### Contoh
- Untuk projek Animus: `echo-animus-web`
- Untuk projek Identity: `echo-identity-web`

### Kesilapan lazim
- Menandakan *Firebase Hosting* secara tidak sengaja lalu keliru apabila Firebase menyuruh memasang `firebase-tools` melalui terminal. Kita tidak perlukan Firebase Hosting kerana kita guna GitHub Pages.

### Cara sahkan berjaya
- Firebase memaparkan langkah seterusnya bertajuk **Add Firebase SDK** lengkap dengan blok kod `const firebaseConfig = { ... };`.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 5: Halaman Project Overview menunjukkan ikon Web "</>" dan borang "Register app" dengan Firebase Hosting tidak ditandakan]`

---

## Langkah 6: Mendapatkan Konfigurasi Firebase

### Apa langkah ini buat
Menyalin objek `firebaseConfig` yang mengandungi pengecam unik projek Firebase supaya laman web PROJECT ECHO tahu projek cloud mana yang perlu disambungkan.

### Menu / butang untuk diklik
1. Sejurus selepas Langkah 5, pilih pilihan **Use a `<script>` tag** (atau **Use npm** — kedua-duanya memaparkan objek `firebaseConfig` yang sama).
2. Salin **5 nilai penting** berikut daripada objek `firebaseConfig`:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `messagingSenderId`
   - `appId`
   *(Abaikan `storageBucket` kerana PROJECT ECHO tidak menggunakan Firebase Storage!)*
3. Klik **Continue to console**.
4. *(Jika anda perlu melihatnya semula pada bila-bila masa)*: Klik ikon **Gear (⚙)** di sebelah *Project Overview* -> **Project settings** -> tatal ke bawah ke bahagian **Your apps** -> pilih **Config**.

### Maklumat yang diperlukan
- 5 pasangan kunci-nilai daripada objek `firebaseConfig`.

### Contoh Format Yang Akan Anda Nampak
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD-ContohSahajaJanganGuna123456",
  authDomain: "project-echo-animus-104.firebaseapp.com",
  projectId: "project-echo-animus-104",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### Kesilapan lazim
- Tersalah salin `firebaseConfig` projek ANIMUS ke dalam fail `brotherhood.config.js`.
- Terpadam tanda petik (`'...'`) atau koma (`,`) sehingga menyebabkan ralat sintaks JavaScript.

### Cara sahkan berjaya
- Anda mempunyai 5 medan lengkap (tiada yang kosong dan tiada perkataan `REPLACE_WITH_`) untuk projek tersebut.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 6: Bahagian Project Settings -> Your apps -> SDK setup and configuration (Config) memaparkan objek firebaseConfig]`

---

## Langkah 7: Mencipta Cloud Firestore

### Apa langkah ini buat
Mencipta pangkalan data NoSQL **Cloud Firestore** untuk menyimpan dokumen teks (seperti kumpulan, pasukan, mesej sembang, lokasi sejarah, artikel arkib, dan laporan) bagi projek Firebase tersebut.

### Menu / butang untuk diklik
1. Di menu sisi kiri, klik **Build** -> **Firestore Database**.
2. Klik butang **Create database**.
3. Pilih edisi **Standard edition** (jika dipaparkan) dan teruskan ke pemilihan lokasi (lihat Langkah 8).
4. Pada skrin **Secure rules**, pilih **Start in production mode** (**PENTING!** Bukan *test mode*!).
5. Klik **Create**.

### Maklumat yang diperlukan
- Pilihan lokasi pelayan (Langkah 8) dan mod keselamatan permulaan (**Production mode**).

### Contoh
- Mod permulaan yang betul ialah **Production mode**, yang mengunci pangkalan data (`allow read, write: if false;`) sehingga kita menerbitkan peraturan keselamatan yang sah.

### Kesilapan lazim
- Memilih **Start in test mode** lalu lupa mengubahnya — ini membuka pangkalan data anda kepada seluruh internet selama 30 hari dan boleh menyebabkan kuota percuma habis disalah guna!
- Tersilap klik **Realtime Database** bukannya **Firestore Database**. Pastikan anda memilih **Firestore Database**.

### Cara sahkan berjaya
- Paparan Cloud Firestore terbuka dengan tab **Data**, **Rules**, **Indexes**, dan **Usage** sedia untuk digunakan.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 7: Menu Build -> Firestore Database -> dialog "Create database" memilih "Start in production mode"]`

---

## Langkah 8: Memilih Lokasi Pangkalan Data (Database Location)

### Apa langkah ini buat
Menentukan pusat data Google Cloud di mana data Firestore projek anda disimpan secara fizikal. Lokasi yang lebih dekat dengan pengguna Malaysia menjadikan masa tindak balas (*latency*) lebih pantas.

### Menu / butang untuk diklik
1. Semasa langkah **Create database** (Langkah 7), buka menu dropdown **Location**.
2. Pilih rantau yang paling dekat dengan Malaysia: **`asia-southeast1` (Singapore)**.
3. Klik **Next** / **Enable**.

### Maklumat yang diperlukan
- Pilihan satu rantau pelayan. **AMARAN: Selepas dipilih, lokasi pangkalan data lalai TIDAK BOLEH ditukar lagi!**

### Contoh
- Pilihan terbaik untuk pembangun dan pengguna di Malaysia: **`asia-southeast1` (Singapore)**.

### Kesilapan lazim
- Memilih `nam5 (us-central)` tanpa sedar (kerana ia kadangkala pilihan lalai), menyebabkan sambungan dari Malaysia sedikit lebih perlahan.
- Memilih lokasi yang berbeza-beza tanpa rekod antara 6 projek. Sebaiknya pilih `asia-southeast1` untuk kesemua 6 projek supaya konsisten.

### Cara sahkan berjaya
- Di halaman **Project settings** -> **General** (atau di Firestore Database), lokasi pangkalan data tertera sebagai `asia-southeast1`.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 8: Menu dropdown pemilihan lokasi Cloud Firestore dengan "asia-southeast1 (Singapore)" dipilih]`

---

## Langkah 9: Memahami Firestore Security Rules

### Apa langkah ini buat
**Firestore Security Rules** ialah "pengawal keselamatan pelayan" yang menentukan **siapa** dibenarkan membaca, menulis, mengemas kini, atau memadam setiap dokumen dalam Firestore. Walaupun seseorang mengubah kod JavaScript di pelayar mereka, Firestore tetap akan menyekat permintaan yang melanggar Rules ini.

### Menu / butang untuk diklik
1. Di dalam **Build -> Firestore Database**, klik tab **Rules** di bahagian atas.
2. Bandingkan kandungan editor dengan fail templat keselamatan Fasa 01 yang telah kami sediakan dalam folder `firestore-rules/` projek anda (contohnya `firestore-rules/animus.rules`).
3. Untuk Fasa 01, pastikan ia mengandungi peraturan *deny-by-default* berikut:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
4. Jika anda membuat perubahan, klik butang **Publish**.

### Maklumat yang diperlukan
- Kod peraturan keselamatan daripada folder `firestore-rules/<nama-projek>.rules`.

### Contoh
- Dalam Fasa 01, `allow read, write: if false;` melindungi pangkalan data sepenuhnya sementara kita membina Fasa 02–03. Apabila kita masuk Fasa 03–17, kita akan mengemas kini fail `.rules` ini untuk membenarkan akses berasaskan `request.auth != null` dan peranan pengguna yang disahkan.

### Kesilapan lazim
- Menulis `allow read, write: if true;` untuk "senang uji" dan membiarkannya aktif. **Jangan sesekali buat begini!**
- Lupa menekan butang **Publish** selepas menyunting rules.

### Cara sahkan berjaya
- Mesej hijau *"Rules published"* muncul bersama cop masa terkini di sebelah atas editor Rules.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 9: Tab Firestore -> Rules memaparkan rules_version = '2' dengan polisi deny-by-default dan butang "Publish"]`

---

## Langkah 10: Menyediakan Firebase Authentication

### Apa langkah ini buat
Mengaktifkan sistem pengesahan pengguna (pendaftaran, log masuk, log keluar, dan pengesahan e-mel) secara percuma menggunakan Pelan Spark.

### Menu / butang untuk diklik
1. Di menu sisi kiri, klik **Build** -> **Authentication**.
2. Klik butang **Get started**.
3. Pergi ke tab **Sign-in method**.
4. Klik **Email/Password**.
5. Aktifkan suis pertama **Email/Password** menjadi **Enabled (ON)**.
   *(Biarkan suis kedua "Email link (passwordless sign-in)" dalam keadaan **OFF** kerana hadnya hanya 5 e-mel/hari pada Pelan Spark).*
6. Klik **Save**.
7. *(Persediaan untuk GitHub Pages)*: Pergi ke tab **Settings** -> **Authorized domains**. Pastikan `localhost` sudah tersenarai. Apabila anda menerbitkan laman ke GitHub Pages nanti, tambah domain `contz104.github.io` di sini.

### Maklumat yang diperlukan
- Hanya pengaktifan pembekal log masuk **Email/Password** (percuma sehingga 50,000 MAU pada Spark).

### Contoh
- Status pada jadual *Sign-in providers*: `Email/Password` -> **Enabled** (ikon hijau).

### Kesilapan lazim
- Mengaktifkan **Phone** authentication (ini memerlukan Pelan Blaze / kad kredit — **JANGAN aktifkan**).
- Mengaktifkan *Email link (passwordless)* yang sangat terhad pada Pelan Spark.

### Cara sahkan berjaya
- Di bawah **Authentication -> Sign-in method**, baris **Email/Password** menunjukkan status **Enabled**.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 10: Halaman Build -> Authentication -> Sign-in method dengan Email/Password diaktifkan (Enabled) dan Email link dimatikan]`

---

## Langkah 11: Menyambungkan Firebase ke Laman Web PROJECT ECHO

### Apa langkah ini buat
Memasukkan nilai `firebaseConfig` bagi setiap projek ke dalam fail konfigurasi masing-masing supaya seni bina 6 projek berasingan PROJECT ECHO dapat mengenali dan menyambung kepada projek Firebase yang betul.

### Menu / butang untuk diklik
1. Buka folder projek `d:\projectEcho` dalam VS Code (atau editor kod pilihan anda).
2. Buka setiap satu daripada 6 fail berikut di dalam `js/firebase/configs/`:
   - `js/firebase/configs/identity.config.js`
   - `js/firebase/configs/animus.config.js`
   - `js/firebase/configs/brotherhood.config.js`
   - `js/firebase/configs/eagle-vision.config.js`
   - `js/firebase/configs/initiates.config.js`
   - `js/firebase/configs/abstergo.config.js`
3. Gantikan nilai `REPLACE_WITH_...` dengan nilai sebenar daripada Langkah 6 untuk projek yang sepadan.
4. Simpan fail (`Ctrl + S`).

### Maklumat yang diperlukan
- 5 medan `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `messagingSenderId`, `appId`) bagi setiap projek.

### Contoh (`js/firebase/configs/animus.config.js`)
```javascript
export const ANIMUS_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'animus',
  projectLabel: 'DIVISION 01 — ANIMUS',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'AIzaSyD-ContohKunciAnimusAnda',
    authDomain: 'project-echo-animus-104.firebaseapp.com',
    projectId: 'project-echo-animus-104',
    messagingSenderId: '123456789012',
    appId: '1:123456789012:web:abcdef1234567890'
  }
});
```

### Kesilapan lazim
- Menampal `projectId` yang sama ke dalam dua fail config yang berbeza. *(PROJECT ECHO mempunyai pengesan automatik `detectDuplicateProjectIds()` yang akan memberi amaran jika ini berlaku!)*
- Menambah `firebase-storage.js` secara manual — **jangan tambah**, kerana Firebase Storage diharamkan oleh polisi Zero-Waste.

### Cara sahkan berjaya
- Tiada lagi rentetan `REPLACE_WITH_` dalam fail yang telah dikonfigurasikan dan tiada garis merah sintaks dalam editor kod anda.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 11: Editor VS Code memaparkan fail js/firebase/configs/animus.config.js yang telah diisi dengan nilai sebenar]`

---

## Langkah 12: Menguji Sambungan Firebase

### Apa langkah ini buat
Memastikan laman web PROJECT ECHO dapat membaca konfigurasi anda tanpa ralat JavaScript, mengenali kesemua 6 projek sebagai unik, dan mengesahkan pelayar berjaya memuatkan aplikasi SPA secara tempatan.

### Menu / butang untuk diklik
1. Buka terminal PowerShell di dalam `d:\projectEcho`.
2. Jalankan pelayan tempatan percuma menggunakan Python:
   ```powershell
   python -m http.server 8080
   ```
3. Buka pelayar web dan pergi ke `http://localhost:8080/`.
4. Lihat bahagian **Independent Firebase Project Registry** pada halaman utama Fasa 01.
5. Tekan `F12` untuk membuka **DevTools -> Console** dan pastikan tiada ralat merah (tiada ralat import atau ralat duplikasi `projectId`).

### Maklumat yang diperlukan
- Pelayan HTTP tempatan (`python -m http.server 8080` atau VS Code Live Server).

### Contoh
- Projek yang belum diisi akan memaparkan lencana kuning **`Awaiting Setup`**.
- Projek yang telah diisi dengan betul akan bertukar kepada lencana hijau **`Configured`** bersama nama `projectId` anda!

### Kesilapan lazim
- Membuka `index.html` dengan klik-dua-kali terus daripada File Explorer (`file:///D:/projectEcho/index.html`). Pelayar akan menyekat JavaScript ES Modules (`CORS error`). Sentiasa gunakan `http://localhost:8080/`.

### Cara sahkan berjaya
- Kesemua projek yang anda isi memaparkan status hijau **Configured**, tiada amaran merah *Database Isolation Conflict*, dan Console DevTools bebas daripada ralat.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 12: Halaman utama PROJECT ECHO di localhost:8080 menunjukkan kad Independent Firebase Project Registry berstatus "Configured"]`

---

## Langkah 13: Menyemak Penggunaan Firebase (Usage)

### Apa langkah ini buat
Mengajar anda cara menyemak bacaan rasmi dan tepat (*measured usage*) daripada pelayan Firebase sendiri supaya anda boleh memantau kuota harian Spark Plan tanpa meneka.

### Menu / butang untuk diklik
1. Buka projek anda di `https://console.firebase.google.com`.
2. **Untuk statistik Firestore:** Klik **Build -> Firestore Database -> tab Usage**.
3. **Untuk gambaran keseluruhan projek:** Klik ikon **Gear (⚙) -> Usage and billing**.

### Maklumat yang diperlukan
- Tiada — hanya pilih julat masa (*Last 24 hours*, *Last 7 days*, atau *Last 30 days*).

### Contoh
- Anda akan melihat graf berasingan bagi **Reads**, **Writes**, **Deletes**, **Active Connections**, dan **Storage size**.

### Kesilapan lazim
- Mengharapkan graf berubah serta-merta dalam 1 saat. Graf rasmi Firebase Console biasanya mempunyai kelewatan kemas kini beberapa minit (sehingga ~15–60 minit).
- Mengelirukan anggaran tempatan pelayar dengan angka rasmi keseluruhan projek di Firebase Console.

### Cara sahkan berjaya
- Anda dapat melihat graf Reads, Writes, dan Deletes rasmi bagi projek yang dipilih di tab **Firestore Database -> Usage**.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 13: Tab Firestore Database -> Usage memaparkan graf Reads, Writes dan Deletes harian]`

---

## Langkah 14: Memahami Reads (Bacaan Firestore)

### Apa langkah ini buat
Menjelaskan bagaimana setiap bacaan dokumen di Cloud Firestore dikira terhadap had percuma harian **50,000 Reads / hari** per projek.

### Menu / butang untuk diklik
- Buka **Build -> Firestore Database -> tab Usage** dan lihat graf **Reads**.

### Maklumat yang diperlukan
- Setiap **1 dokumen** yang dipulangkan oleh query (`getDoc`, `getDocs`, atau `onSnapshot`) dikira sebagai **1 Read**.
- **Nota penting:** Jika satu query tidak memulangkan sebarang dokumen (`0` keputusan), Firestore tetap mengenakan **1 Read minimum**.

### Contoh Pengiraan Praktikal
- **Membazir (DILARANG):** Memuatkan 500 mesej sembang sekaligus = **500 Reads** setiap kali pengguna buka chat!
- **Zero-Waste PROJECT ECHO:** Gunakan `limit(20)` + `ZeroWasteCache` di pelayar = hanya **20 Reads** pertama kali, dan **0 Reads** bila bertukar tab semula dalam tempoh cache!

### Kesilapan lazim
- Membiarkan pendengar masa nyata (`onSnapshot`) terus aktif selepas pengguna keluar dari halaman. Router PROJECT ECHO mematikan pendengar melalui fungsi `cleanup/unmount`.

### Cara sahkan berjaya
- Anda boleh melihat graf **Reads** pada tab Usage dan memahami kepentingan `limit()` serta caching.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 14: Graf Firestore Reads harian pada tab Build -> Firestore Database -> Usage]`

---

## Langkah 15: Memahami Writes (Penulisan Firestore)

### Apa langkah ini buat
Menjelaskan bagaimana penciptaan dan pengemas kinian dokumen dikira terhadap had percuma harian **20,000 Writes / hari** per projek.

### Menu / butang untuk diklik
- Buka **Build -> Firestore Database -> tab Usage** dan lihat graf **Writes**.

### Maklumat yang diperlukan
- Setiap `addDoc`, `setDoc`, atau `updateDoc` ke atas **1 dokumen** dikira sebagai **1 Write**.
- Menggunakan `writeBatch` dengan 3 dokumen memastikan semuanya berjaya atau gagal serentak (*atomic*), tetapi masih dikira **3 Writes**.

### Contoh
- Menghantar 1 mesej sembang = **1 Write**.
- Mengklik butang **Save Profile** selepas menyemak memang ada perubahan data = **1 Write** (berbanding *auto-save* setiap huruf yang boleh membazir berpuluh-puluh writes!).

### Kesilapan lazim
- Melakukan *auto-save* pada setiap `input` event atau membenarkan pengguna menekan butang **Submit** berkali-kali secara pantas (*double submit*).

### Cara sahkan berjaya
- Semua borang dalam PROJECT ECHO menggunakan butang **Save/Submit** yang jelas dan hanya menulis apabila data benar-benar berubah.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 15: Graf Firestore Writes harian pada tab Build -> Firestore Database -> Usage]`

---

## Langkah 16: Memahami Deletes (Pemadaman Firestore)

### Apa langkah ini buat
Menjelaskan bagaimana pemadaman dokumen dikira terhadap had percuma harian **20,000 Deletes / hari** per projek dan cara mencegah pemadaman tidak sengaja.

### Menu / butang untuk diklik
- Buka **Build -> Firestore Database -> tab Usage** dan lihat graf **Deletes**.

### Maklumat yang diperlukan
- Setiap panggilan `deleteDoc` pada **1 dokumen** dikira sebagai **1 Delete**.

### Contoh
- Memadam 1 rekod kumpulan yang tidak lagi digunakan selepas pengguna mengesahkan melalui tetingkap dialog `confirmAction()` = **1 Delete**.
- Bagi rekod audit/laporan lama, menukar medan `status: 'archived'` sering lebih selamat daripada memadam ratusan dokumen secara berulang.

### Kesilapan lazim
- Menjalankan skrip pembersihan (*cleanup loop*) secara automatik setiap kali pengguna log masuk, atau memadam dokumen tanpa dialog pengesahan.

### Cara sahkan berjaya
- Anda dapat memantau graf **Deletes** dan memastikan setiap tindakan memadam memerlukan pengesahan eksplisit pengguna.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 16: Graf Firestore Deletes harian pada tab Build -> Firestore Database -> Usage]`

---

## Langkah 17: Memahami Storage (Storan Firestore vs Firebase Storage)

### Apa langkah ini buat
Membezakan antara **Storan Dokumen Cloud Firestore (1 GiB percuma per projek)** dengan **Firebase Storage (fail media/gambar)** — yang **DIHARAMKAN** dalam PROJECT ECHO.

### Menu / butang untuk diklik
- Untuk menyemak saiz storan dokumen Firestore: **Project settings (⚙) -> Usage and billing -> Cloud Firestore -> Stored data**.
- Di menu sisi kiri **Build -> Storage**: **JANGAN** klik *Get started*!

### Maklumat yang diperlukan
- **Cloud Firestore Storage (1 GiB/projek):** Menyimpan teks JSON, ID, peranan, mesej dan metadata sahaja.
- **Firebase Storage:** **TIDAK DIGUNAKAN** dalam PROJECT ECHO (polisi Zero-Waste RM0).
- **Alternatif Percuma PROJECT ECHO:**
  1. Ikon, logo SVG (`assets/svg/echo-emblem.svg`) dan aset statik disimpan di repositori GitHub (disajikan percuma oleh GitHub Pages).
  2. Rujukan gambar menggunakan URL `https://` yang ringkas, **BUKAN** menyimpan fail gambar atau Base64 di dalam dokumen Firestore.

### Contoh
- Dokumen profil menyimpan `avatarRef: "https://..."` (~80 bait), bukannya gambar Base64 bersaiz 500 KB. Guard `base.service.js` menyekat dokumen melebihi **16 KB**.

### Kesilapan lazim
- Mengaktifkan Firebase Storage secara tidak sengaja atau memasukkan gambar Base64 terus ke dalam Firestore sehingga cepat menghabiskan 1 GiB storan dan 10 GiB egress.

### Cara sahkan berjaya
- Menu **Build -> Storage** kekal belum diaktifkan dan `js/firebase/firebase-registry.js` tidak pernah mengimport `firebase-storage.js`.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 17: Bahagian Usage and billing memaparkan saiz Stored Data Cloud Firestore (had 1 GiB) sementara Firebase Storage kekal tidak aktif]`

---

## Langkah 18: Memahami Data Transfer Out (Network Egress)

### Apa langkah ini buat
**Data Transfer Out** (juga dipanggil **Network Egress**) ialah jumlah saiz data (KB/MB/GiB) yang dihantar keluar dari pelayan Firestore ke pelayar pengguna anda.

### Menu / butang untuk diklik
1. Buka **Project settings (⚙) -> Usage and billing**.
2. Lihat bahagian **Cloud Firestore -> Network egress** (had percuma: **10 GiB sebulan** per projek).

### Maklumat yang diperlukan
- Saiz setiap dokumen JSON yang dibaca pengguna. Lebih kecil dokumen dan lebih pendek senarai halaman (*pagination*), lebih sedikit egress digunakan.

### Contoh
- 1 mesej teks sembang (~0.5 KB) sangat ringan — 10 GiB boleh menampung jutaan mesej teks.
- Memuatkan sejarah sembang secara berperingkat (20 mesej terkini dahulu) mengelakkan pembaziran muat turun ribuan mesej lama.

### Kesilapan lazim
- Memuatkan keseluruhan sejarah sembang atau koleksi besar setiap kali pengguna membuka halaman.
- Menyimpan data besar/Base64 di dalam Firestore.

### Cara sahkan berjaya
- Anda tahu cara menyemak graf **Network egress** bulanan di **Usage and billing** dan memastikan semua aset imej datang dari GitHub Pages/URL luaran, bukan Firestore.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 18: Bahagian Usage and billing memaparkan metrik Cloud Firestore Network Egress (had 10 GiB/bulan)]`

---

## Langkah 19: Memahami Had Pelan Percuma Firebase (Spark Plan) & Melindungi Konfigurasi

### Apa langkah ini buat
Memberi gambaran jujur tentang had **Pelan Spark (RM0)** serta cara betul melindungi projek Firebase anda (termasuk perbezaan antara `firebaseConfig` dan kunci rahsia *Service Account*).

### Menu / butang untuk diklik
- Semak jadual harga rasmi terkini di `https://firebase.google.com/pricing` di bawah lajur **Spark Plan (No-cost)**.
- Semak domain dibenarkan di **Build -> Authentication -> Settings -> Authorized domains**.

### Maklumat yang diperlukan (Ringkasan Had Semasa Per Projek)
> **Nota Perubahan Masa:** Antara muka Firebase Console dan angka kuota pelan percuma Google/Firebase **boleh berubah dari semasa ke semasa**. Sentiasa sahkan angka terkini di `https://firebase.google.com/pricing` sebelum melancarkan projek berskala besar.

| Sumber | Had Percuma Pelan Spark (Setiap Projek) |
|---|---|
| Storan Cloud Firestore | **1 GiB** jumlah keseluruhan |
| Bacaan (Reads) Firestore | **50,000 / hari** |
| Penulisan (Writes) Firestore | **20,000 / hari** |
| Pemadaman (Deletes) Firestore | **20,000 / hari** |
| Data Transfer Out (Egress) | **10 GiB / bulan** |
| Firebase Auth (Email/Password) | Sehingga **50,000 MAU** (pengguna aktif bulanan) |
| E-mel Reset / Pengesahan Akaun | **150 reset/hari** · **1,000 pengesahan/hari** |
| Cloud Functions & Phone SMS Auth | **TIDAK TERSEDIA** pada Spark (perlukan Blaze — **JANGAN GUNA**) |

### Contoh Keselamatan Konfigurasi
- **Firebase Web Config (`apiKey`, `projectId`, `appId`):** Memang direka untuk pelayar awam — ia BUKAN kata laluan rahsia. Pertahanan sebenar ialah **Firestore Security Rules** + **Authorized Domains** (`localhost` dan `contz104.github.io`).
- **Private Service Account Key (`*firebase-adminsdk*.json`):** Kunci rahsia penuh yang **HARAM** dimasukkan ke GitHub atau kod frontend (disekat dalam `.gitignore`).

### Kesilapan lazim
- Menyangka had percuma "tidak mungkin habis" — hakikatnya trafik tinggi atau pepijat gelung boleh menghabiskannya (Spark akan berhenti sementara tanpa caj wang).
- Mengabaikan Firestore Security Rules kerana menyangka menyembunyikan `apiKey` sudah memadai.

### Cara sahkan berjaya
- Kesemua 6 projek kekal di **Spark Plan**, `Authorized domains` hanya membenarkan domain rasmi anda, dan `.gitignore` aktif melindungi fail rahsia.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 19: Halaman firebase.google.com/pricing (lajur Spark Plan) dan Authentication -> Settings -> Authorized domains]`

---

## Langkah 20: Menyelesaikan Ralat Lazim Firebase (Troubleshooting)

### Apa langkah ini buat
Membantu anda mengenal pasti punca dan membaiki ralat Firebase yang paling kerap berlaku semasa pembangunan dan pengujian.

### Menu / butang untuk diklik
- Buka **Browser DevTools** (`F12` pada Windows -> tab **Console** dan tab **Network**) untuk membaca mesej ralat sebenar.

### Jadual Ralat Lazim & Penyelesaian
| Mesej Ralat | Punca Lazim | Cara Membaiki |
|---|---|---|
| `Missing or insufficient permissions` (`permission-denied`) | Firestore Security Rules menolak akses (contohnya masih dalam mod kunci Fasa 01 atau pengguna belum log masuk). | Periksa **Firestore -> Rules** dan pastikan pengguna sudah disahkan (`request.auth != null`) apabila ciri Fasa 03+ diuji. |
| `auth/unauthorized-domain` | Domain laman web anda (seperti `contz104.github.io`) belum didaftarkan. | Pergi ke **Authentication -> Settings -> Authorized domains** -> klik **Add domain**. |
| `FirebaseError: Firebase: App named '...' already exists` | Aplikasi Firebase yang sama cuba dimulakan dua kali. | Sentiasa guna `getFirebaseProject(key)` dalam `js/firebase/firebase-registry.js` — jangan panggil `initializeApp()` terus dalam view. |
| `CORS policy blocked` semasa membuka `index.html` | Anda membuka fail melalui `file://` dan bukan pelayan HTTP. | Jalankan `python -m http.server 8080` dan buka `http://localhost:8080/`. |
| `Quota exceeded` (`resource-exhausted`) | Kuota harian Pelan Spark (50k reads / 20k writes) telah dicapai. | Semak **Firestore -> Usage**, kenal pasti kod yang memanggil query berulang kali, dan tunggu penetapan semula harian (tiada caj dikenakan). |
| `Database isolation violation detected` | Dua fail config dalam `js/firebase/configs/` berkongsi `projectId` yang sama. | Pastikan setiap 6 fail config mengandungi `projectId` daripada projek Firebase yang berbeza. |

### Maklumat yang diperlukan
- Teks penuh kod ralat daripada tab **Console** DevTools (contohnya `auth/invalid-api-key`).

### Contoh
- Jika Console memaparkan `auth/invalid-api-key`, semak kembali nilai `apiKey` dalam fail `js/firebase/configs/<projek>.config.js` dan pastikan tiada ruang kosong (*space*) tertinggal di hujung rentetan.

### Kesilapan lazim
- Meneka punca ralat tanpa membuka `F12 -> Console`. Sentiasa baca baris pertama mesej ralat merah terlebih dahulu!

### Cara sahkan berjaya
- Selepas pembaikan dibuat, muat semula halaman (`Ctrl + Shift + R`) dan pastikan tiada lagi ralat merah muncul di Console DevTools.

> `[SCREENSHOT PLACEHOLDER — LANGKAH 20: Paparan Chrome DevTools (F12) tab Console bebas daripada ralat merah Firebase]`

---

## Senarai Semak (Checklist) Persediaan 6 Projek Firebase

Tandakan `[x]` selepas anda menyiapkan setiap projek secara manual di Firebase Console.

### Projek 00 — ECHO IDENTITY (`js/firebase/configs/identity.config.js`)
- [x] Projek Firebase dicipta (`project-echo-identity`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-identity-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/identity.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/identity.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

### Projek 01 — ANIMUS (`js/firebase/configs/animus.config.js`)
- [x] Projek Firebase dicipta (`project-echo-animus`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-animus-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/animus.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/animus.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

### Projek 02 — THE BROTHERHOOD (`js/firebase/configs/brotherhood.config.js`)
- [x] Projek Firebase dicipta (`project-echo-brotherhood`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-brotherhood-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/brotherhood.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/brotherhood.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

### Projek 03 — EAGLE VISION (`js/firebase/configs/eagle-vision.config.js`)
- [x] Projek Firebase dicipta (`project-echo-eagle-vision`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-eagle-vision-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/eagle-vision.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/eagle-vision.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

### Projek 04 — INITIATES (`js/firebase/configs/initiates.config.js`)
- [x] Projek Firebase dicipta (`project-echo-initiates`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-initiates-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/initiates.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/initiates.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

### Projek 05 — ABSTERGO (`js/firebase/configs/abstergo.config.js`)
- [x] Projek Firebase dicipta (`project-echo-abstergo`) tanpa Google Analytics
- [x] Disahkan berada pada **Spark Plan (RM0)** — tiada billing
- [x] Aplikasi Web didaftarkan (`echo-abstergo-web`, tanpa Firebase Hosting)
- [x] 5 nilai `firebaseConfig` disalin ke `js/firebase/configs/abstergo.config.js`
- [x] Cloud Firestore dicipta di lokasi `asia-southeast1` dalam **Production mode**
- [x] `firestore-rules/abstergo.rules` disahkan & diterbitkan (*Published*)
- [x] Firebase Authentication (**Email/Password**) diaktifkan (*Enabled*) + domain `contz104.github.io` ditambah
- [x] Firebase Storage **TIDAK** diaktifkan

---

*Disediakan khas untuk pembelajaran CONTZ104 (Starless Studio) — PROJECT ECHO Fasa 01–03.*

---

## Tambahan Fasa 03: Cara Menerbitkan `identity.rules` Secara Manual (Sebelum Ujian Auth Sebenar)

Selepas Fasa 03 dibina, fail `firestore-rules/identity.rules` telah dinaik taraf daripada kunci penuh kepada peraturan keselamatan pengguna (`users/{userId}` dan `usernames/{username}`).

Untuk membenarkan pendaftaran dan profil pengguna berfungsi pada projek **`Project Echo Identity`** (`project-echo-identity`):

1. Buka `https://console.firebase.google.com` dan pilih **`Project Echo Identity`**.
2. Klik **Build -> Firestore Database -> tab Rules**.
3. Salin keseluruhan isi fail tempatan `firestore-rules/identity.rules` dan tampalkan ke dalam editor Firebase Console.
4. Klik **Publish** dan pastikan mesej hijau *"Rules published"* muncul.
5. Jangan ubah rules bagi 4 projek divisyen lain buat masa ini — ia kekal berkunci selamat sehingga fasa masing-masing.

---

## Tambahan Fasa 06: Cara Menerbitkan `animus.rules` Secara Manual (ANIMUS Organizations)

Selepas Fasa 06 dibina, fail `firestore-rules/animus.rules` mengawal keselamatan koleksi `organizations/{organizationId}` (pemisahan organisasi `PUBLIC` vs `PRIVATE`, pengesahan pemilik `ownerUid`, dan perlindungan daripada pengubahsuaian medan tidak dibenarkan):

1. Buka `https://console.firebase.google.com` dan pilih projek **`Project Echo Animus`** (`project-echo-animus`).
2. Klik **Build -> Firestore Database -> tab Rules**.
3. Salin keseluruhan isi fail tempatan `firestore-rules/animus.rules` dan tampalkan ke dalam editor Firebase Console.
4. Klik **Publish** dan sahkan mesej hijau *"Rules published"* muncul.
5. Pastikan **Authentication -> Sign-in method -> Email/Password** aktif pada `project-echo-animus` supaya Option A (*Unlock ANIMUS Division Session*) berfungsi dengan lancar.
