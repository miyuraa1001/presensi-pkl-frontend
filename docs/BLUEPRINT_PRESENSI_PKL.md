# Blueprint Teknis & Panduan Pembuatan End-to-End
## Sistem Presensi PKL Geofencing & Monitoring Multi-Cabang — Astra Daihatsu DSO Lampung

> [!IMPORTANT]
> Dokumen ini merupakan acuan teknis resmi untuk pembangunan ulang (*reproducible build*), deployment produksi, pemeliharaan, dan serah terima operasional (*IT Handover*) bagi tim internal PT Astra International Tbk – Daihatsu DSO Lampung. Seluruh nilai rahasia (`SPREADSHEET_ID`, `FOLDER_*_ID`, `API_SECRET_TOKEN`, `GAS_URL`, `GAS_SECRET_CODE`) ditulis sebagai placeholder lingkungan dan **tidak pernah** dicantumkan nilainya secara eksplisit.

---

## 1. Gambaran Arsitektur Sistem

Sistem dibangun dengan **Arsitektur Serverless Tiga Lapis Modular**:
1. **Client Layer (Vercel Static PWA):** `index.html`, `css/styles.css`, dan 7 modul JavaScript (`js/01`–`js/07`) tanpa bundler berat, dilengkapi Service Worker (`sw.js` v133) untuk caching aset statis.
2. **Gateway Layer (Vercel Serverless Functions):** `api/presensi.js` (CORS ketat, Anti-SSRF whitelist domain Apps Script, injeksi `GAS_SECRET_CODE` sisi server) dan `api/geocode.js` (reverse geocoding Nominatim + BigDataCloud + Plus Code).
3. **Backend & Storage Layer (Google Workspace):** Google Apps Script (`Code.gs`) sebagai REST router (12 action), validasi kriptografi (Salted SHA-256 & HMAC-SHA256), validasi geofencing Haversine sisi server, penjadwal email otomatis (`MailApp` + `Time-Driven Trigger`), Google Sheets (6 sheet), dan Google Drive (3 folder).

```mermaid
flowchart TD
    subgraph Client["1. CLIENT LAYER — MODULAR PWA (VERCEL)"]
        HTML["index.html (Struktur UI & Modal)"]
        CSS["css/styles.css (Design Tokens, Glassmorphism, iOS Safe-Area)"]
        JS["7 Modul js/01..07 (State, Map/GPS, Camera, Rekap, PDF, HRD, Auth)"]
        SW["sw.js v133 (Cache App Shell, Bypass /api/)"]
    end

    subgraph Gateway["2. GATEWAY LAYER — VERCEL SERVERLESS"]
        API_P["api/presensi.js\n(Strict CORS, Anti-SSRF Whitelist, Secret Injector)"]
        API_G["api/geocode.js\n(Nominatim OSM + BigDataCloud + Plus Code)"]
    end

    subgraph Backend["3. BACKEND LAYER — GOOGLE APPS SCRIPT (Code.gs)"]
        AUTH["Security Engine\n(Salted SHA-256, Rate Limit, HMAC RBAC, Blokir Selesai)"]
        GEO["Server Haversine Validator"]
        ROUTER["doPost Action Router (12 Endpoints)"]
        CRON["Time-Driven Trigger (Tiap 30 Mnt)\nEmail Otomatis 08:30 & 16:30 / Sabtu 12:30"]
    end

    subgraph Storage["4. DATA & STORAGE LAYER — GOOGLE WORKSPACE"]
        S1[("Master_PKL (13 Kolom)")]
        S2[("Admin (14 Kolom • NPK_ID)")]
        S3[("Log_Presensi (12 Kolom)")]
        S4[("Log_Perizinan (11 Kolom)")]
        S5[("Rekap_Bulanan (7 Kolom)")]
        S6[("Config_Cabang (9 Kolom)")]
        DRV[("Google Drive (3 Folder Media)")]
        MAIL["MailApp (Email Gratis)"]
    end

    HTML --> CSS
    HTML --> JS
    HTML --> SW
    JS -->|GET lat,lng| API_G
    JS -->|POST JSON + sessionToken| API_P
    API_P -->|HTTPS POST + secretToken| AUTH
    AUTH --> ROUTER
    ROUTER --> GEO
    ROUTER --> S1 & S2 & S3 & S4 & S5 & S6 & DRV & MAIL
    CRON --> S1 & S3 & S4 & MAIL
```

---

## 2. Alur Kerja Utama (*Sequence Diagrams*)

### 2.1 Sequence Flow 1 — Autentikasi, Rate Limiting, & Pemblokiran Alumni (`Selesai`)

```mermaid
sequenceDiagram
    actor User as Pengguna (Siswa / Admin)
    participant FE as Frontend (js/07-auth-crud-controls.js)
    participant Proxy as Vercel Proxy (/api/presensi)
    participant GAS as Backend (Code.gs)
    participant Sheet as Google Sheets (Admin / Master_PKL)

    User->>FE: Input NIM/NPK/Username & Kata Sandi lalu klik Masuk
    FE->>FE: Kunci input & tampilkan spinner "Memverifikasi Akun..."
    FE->>Proxy: POST { action: "login_user", loginInput, password }
    Proxy->>Proxy: Validasi CORS Origin & sisipkan GAS_SECRET_CODE
    Proxy->>GAS: HTTPS POST payload + secretToken
    GAS->>GAS: Cek Rate Limit CacheService (maks 5x gagal / 5 mnt)
    GAS->>Sheet: Cari akun di sheet Admin lalu Master_PKL
    GAS->>GAS: verifyPassword() (Salted SHA-256 + auto-upgrade)
    alt Siswa berstatus Selesai / Non-Aktif
        GAS-->>Proxy: { status: "error", code: "INTERNSHIP_COMPLETED" }
        Proxy-->>FE: Tolak akses login
        FE-->>User: Tampilkan alert masa PKL selesai (data tetap tersimpan)
    else Kredensial Valid & Aktif
        GAS->>GAS: Terbitkan HMAC-SHA256 sessionToken
        GAS-->>Proxy: { status: "success", sessionToken, user, branchConfigs }
        Proxy-->>FE: Respons JSON berhasil
        FE->>FE: Simpan sessionToken & profil (termasuk phone & email)
        FE-->>User: Tampilkan "Berhasil! Membuka Beranda..." lalu buka Dashboard
    end
```

### 2.2 Sequence Flow 2 — Presensi GPS Geofencing (Dual-Layer Haversine)

```mermaid
sequenceDiagram
    actor Siswa as Peserta PKL
    participant FE as Frontend (js/02 & js/03)
    participant Geo as Vercel Geocode (/api/geocode)
    participant Proxy as Vercel Proxy (/api/presensi)
    participant GAS as Backend (Code.gs)
    participant DB as Log_Presensi & Config_Cabang

    Siswa->>FE: Buka menu Presensi & klik Presensi Masuk/Selesai
    FE->>FE: Ambil GPS browser (enableHighAccuracy: true)
    FE->>Geo: GET /api/geocode?lat=...&lng=...
    Geo-->>FE: Alamat jalan riil & Google Plus Code
    FE->>FE: Hitung Haversine client & gambar lingkaran radius di peta Leaflet
    Siswa->>FE: Klik Konfirmasi Presensi
    FE->>Proxy: POST { action: "presensi", nim, tipe, lat, lng, sessionToken }
    Proxy->>GAS: Forward POST + secretToken
    GAS->>DB: Baca koordinat & radius resmi cabang di Config_Cabang
    GAS->>GAS: Hitung ulang computeHaversineMeters() di server
    alt Clock IN di luar radius cabang
        GAS-->>Proxy: { status: "error", code: "OUT_OF_RADIUS" }
        Proxy-->>FE: Tolak presensi
        FE-->>Siswa: Tampilkan peringatan berada di luar radius bengkel
    else Dalam Radius Valid
        GAS->>DB: Simpan baris baru di Log_Presensi & perbarui Rekap_Bulanan
        GAS-->>Proxy: { status: "success", jarak, statusRadius }
        Proxy-->>FE: Konfirmasi tersimpan
        FE-->>Siswa: Perbarui status Beranda, Rekap, & Ketepatan Waktu
    end
```

### 2.3 Sequence Flow 3 — Pengingat Otomatis Email (`08:30`, `16:30`, Sabtu `12:30`) & Export PDF

```mermaid
sequenceDiagram
    participant Trigger as Apps Script Time Trigger (Tiap 30 Mnt)
    participant GAS as Code.gs (autoSendOverdueClockOutReminders)
    participant Sheets as Master_PKL, Log_Presensi, Log_Perizinan
    participant Mail as Google MailApp
    actor Admin as Admin HRD (Browser)

    Trigger->>GAS: Eksekusi terjadwal (WIB)
    GAS->>GAS: Cek hari (skip Minggu) & jendela jam (08:30-11:30 / >=16:30 / Sabtu >=12:30)
    GAS->>Sheets: Baca siswa Aktif, log hari ini, & izin aktif hari ini
    GAS->>GAS: Filter siswa belum IN (08:30) atau sudah IN belum OUT (+30 mnt) & belum terkirim hari ini
    GAS->>Mail: MailApp.sendEmail() (HTML pengingat)
    GAS->>GAS: Catat status terkirim harian di PropertiesService (anti-duplikat)
    Admin->>Admin: Buka Tab Rekap / Data Siswa PKL -> Klik Download PDF
    Admin->>Admin: jsPDF + AutoTable generate PDF monokrom A4 langsung di browser
```

---

## 3. Struktur Direktori Proyek (`tree`)

```text
presensi-pkl/
├── api/
│   ├── geocode.js                  # Vercel Function: reverse geocoding Nominatim + BigDataCloud + Plus Code
│   └── presensi.js                 # Vercel Function: proxy aman ke GAS (Strict CORS, Anti-SSRF, Secret Injector)
├── css/
│   └── styles.css                  # Custom CSS: sidebar collapse, glassmorphism navbar, iOS safe-area & anti auto-zoom, print CSS
├── docs/
│   ├── PRD_PRESENSI_PKL.md         # Dokumen 1: Product Requirements Document (PRD)
│   ├── BLUEPRINT_PRESENSI_PKL.md   # Dokumen 2: Blueprint Teknis, Deployment, & SOP Handover
│   ├── LAPORAN_PKL_PRESENSI_PKL.md # Dokumen 3: Laporan PKL / Dokumentasi Akademik Lengkap
│   └── spesifikasi-produk.md       # Arsip spesifikasi teknis versi ringkas
├── Image/
│   ├── apple-touch-icon.png        # Ikon Home Screen Safari iOS (180x180)
│   ├── icon-192.png                # Ikon PWA standar 192x192
│   ├── icon-512.png                # Ikon PWA standar 512x512
│   ├── icon-maskable-192.png       # Ikon adaptif Android maskable 192x192
│   ├── icon-maskable.png           # Ikon adaptif Android maskable 512x512
│   ├── Logo-Daihatsu-Original.png  # Aset logo master
│   ├── Logo-Daihatsu.png           # Logo resmi sidebar & topbar
│   ├── Logo-PWA.png                # Emblem marker peta & instalasi PWA
│   └── Picture-Hero.png            # Banner visual Beranda
├── js/
│   ├── 01-config-state.js          # Dialog/Toast kustom, sanitasi XSS, 5 cabang, state user, sync DB & auto-logout alumni
│   ├── 02-init-map-gps.js          # Inisialisasi DOM, peta Leaflet, Haversine client, cek GPS
│   ├── 03-navigation-camera.js     # Navigasi tab (sidebar + mobile navbar), layar Presensi kompak, kamera & submit absen
│   ├── 04-izin-rekap.js            # Form Izin/Sakit, KPI, evaluateAttendancePunctuality, Lupa Absen Pulang, tabel/kartu Rekap
│   ├── 05-settings-pdf.js          # Kalibrasi GPS 5 cabang, edit profil 2 arah, ganti sandi, Export Rekap PDF
│   ├── 06-admin-hrd.js             # Multi-role HRD, Data PKL (Kartu/Tabel), Selesai Magang, Data PDF, Inbox, Pengingat WA/Email
│   └── 07-auth-crud-controls.js    # Login (animasi loading), Registrasi wajib WA/Email, CRUD siswa, Custom Dropdown & DatePicker
├── scripts/
│   └── process-icons.cs            # Skrip utilitas pemrosesan aset ikon PWA
├── index.html                      # Kerangka utama SPA (HTML5, CDN Tailwind/Lucide/Leaflet/jsPDF, 5 view & modal)
├── manifest.json                   # Web App Manifest PWA (display: standalone)
├── sw.js                           # Service Worker v133 (pre-cache aset modular + bypass /api/)
├── vercel.json                     # Konfigurasi cleanUrls & header Cache-Control untuk sw.js dan manifest.json
├── README.md                       # Ringkasan proyek pada halaman utama repositori GitHub
├── .gitignore                      # Aturan pengecualian file lokal/privat
└── Code.gs                         # Backend Google Apps Script (HANYA lokal/Apps Script; JANGAN di-commit ke Git publik)
```

---

## 4. Desain Basis Data & Penyimpanan Media

### 4.1 Skema 6 Sheet Google Spreadsheet (`Database Presensi PKL`)

1. **`Master_PKL` (13 Kolom — Relasi PK: `NIM_NIS`):**
   | Kolom | Header | Tipe | Keterangan |
   | :-: | :--- | :--- | :--- |
   | A | `NIM_NIS` | String (PK) | Identitas unik peserta PKL |
   | B | `Nama Lengkap` | String | Nama lengkap peserta |
   | C | `Asal Sekolah` | String | SMK / Kampus asal |
   | D | `Jurusan/Keahlian` | String | Program keahlian |
   | E | `URL Foto Profil` | URL | Tautan file Google Drive (`Foto_Profil_PKL`) |
   | F | `Status PKL` | Enum String | `Aktif` / `Selesai` (mengontrol hak login & pengingat) |
   | G | `Status` | String | `anak PKL` |
   | H | `UserName` | String | Username login |
   | I | `Password` | Hash String | `sha256$<salt>$<hex>` |
   | J | `Cabang` | FK (`Config_Cabang.ID_Cabang`) | Kode cabang penempatan |
   | K | `Waktu Update` | DateTime | Timestamp pembaruan terakhir |
   | L | `No_WhatsApp` | Text (`Tr`) | Nomor WA aktif (wajib; format teks agar `0` tidak hilang) |
   | M | `Email` | String | Email aktif pengingat otomatis (wajib) |

2. **`Admin` (14 Kolom — Relasi PK: `NPK_ID`):**
   `NPK_ID` (A), `Nama Lengkap` (B), `Jabatan` (C), `Divisi_Bagian` (D), `No_WhatsApp` (E), `Email` (F), `UserName` (G), `Password` (H, `sha256$...`), `Role_Akses` (I), `Cabang_Tugas` (J), `Status_Akun` (K), `URL Foto Profil` (L), `Waktu Dibuat` (M), `Terakhir Login` (N).

3. **`Log_Presensi` (12 Kolom — FK: `NIM / NISN` → `Master_PKL.NIM_NIS`):**
   `Log ID` (A), `Server Timestamp` (B), `Tanggal` (`YYYY-MM-DD`, C), `Waktu (WIB)` (D), `NIM / NISN` (E), `Nama Lengkap` (F), `Asal Sekolah` (G), `Tipe Presensi (IN / OUT)` (H), `Koordinat GPS` (I), `Jarak ke Bengkel (Meter)` (J), `Status Geofence Radius` (K), `URL Bukti Foto (Drive)` (L).

4. **`Log_Perizinan` (11 Kolom — FK: `NIM / NISN` → `Master_PKL.NIM_NIS`):**
   `Izin ID` (`IZN-yyyyMMdd-HHmmss-XXX`, A), `Timestamp Pengajuan` (B), `Tanggal Izin` (C), `NIM / NISN` (D), `Nama Lengkap` (E), `Kategori` (`Sakit`/`Izin`, F), `Alasan / Keterangan` (G), `URL Dokumen SKD (Drive)` (H), `Status Persetujuan` (`Pending`/`Disetujui`/`Ditolak`, I), `Disetujui Oleh` (J), `Catatan Approver` (K).

5. **`Rekap_Bulanan` (7 Kolom — FK: `NIM / NISN`):**
   `NIM / NISN` (A), `Nama Siswa` (B), `Total Hadir (Hari)` (C), `Total Sakit (Hari)` (D), `Total Izin (Hari)` (E), `Persentase Kehadiran` (F), `Terakhir Presensi` (G).

6. **`Config_Cabang` (9 Kolom — PK: `ID_Cabang`):**
   `ID_Cabang` (A), `Nama Cabang Workshop` (B), `Kota / Wilayah` (C), `Alamat Lengkap` (D), `Latitude` (E), `Longitude` (F), `Radius_Meter` (G), `Terakhir Diupdate` (H), `Diupdate Oleh` (I).

### 4.2 Struktur Penyimpanan Google Drive (3 Folder)
- **`Foto_Presensi_PKL`** (`FOLDER_PRESENSI_ID`): Bukti foto presensi peserta.
- **`Foto_Profil_PKL`** (`FOLDER_PROFIL_ID`): Foto profil terkompresi (`256px`) peserta & admin.
- **`Dokumen_SKD_PKL`** (`FOLDER_SKD_ID`): Lampiran surat dokter / bukti izin (JPG/PNG/PDF ≤ 2 MB).

---

## 5. Panduan Teknis Pembuatan Proyek dari Nol hingga Production Deployment

### Tahap 1 — Setup Database & Google Drive
1. Buat Google Spreadsheet baru (`Database Presensi PKL`), salin `<SPREADSHEET_ID>`.
2. Buat 3 folder Google Drive (`Foto_Presensi_PKL`, `Foto_Profil_PKL`, `Dokumen_SKD_PKL`), atur berbagi *Anyone with the link → Viewer*, lalu salin masing-masing `<FOLDER_ID>`.

### Tahap 2 — Setup Backend Google Apps Script (`Code.gs`)
1. Dari Google Spreadsheet, buka **Ekstensi → Apps Script**, tempel kode `Code.gs`.
2. Isi 5 konstanta di bagian atas `Code.gs`: `SPREADSHEET_ID`, `FOLDER_PRESENSI_ID`, `FOLDER_PROFIL_ID`, `FOLDER_SKD_ID`, dan `API_SECRET_TOKEN` (string acak ≥ 32 karakter).
3. Simpan, lalu refresh Spreadsheet hingga muncul menu **`🚀 Daihatsu Presensi`**:
   - Jalankan **`1. Inisialisasi Seluruh Sheet`** (membuat 6 sheet bersih & 5 cabang resmi).
   - Jalankan **`5. Aktifkan Izin Kirim Email Otomatis`** (`authorizeEmailPermission`) dan setujui popup izin `script.send_mail`.
   - Jalankan **`6. Aktifkan Jadwal Email Otomatis (Masuk 08:30 & Pulang 16:30 / Sabtu 12:30)`** (`setupAutoReminderTriggers`).
4. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi web** (*Execute as: Me*, *Who has access: Anyone*), lalu salin `<GAS_WEBAPP_URL>`.

### Tahap 3 — Setup Repositori Frontend & Vercel Serverless
1. Pastikan file yang di-push ke GitHub mencakup: `index.html`, `css/styles.css`, `js/01`–`js/07`, `api/presensi.js`, `api/geocode.js`, `Image/`, `docs/`, `scripts/`, `manifest.json`, `sw.js`, `vercel.json`, `README.md`, dan `.gitignore`.
2. **Jangan pernah** meng-commit `Code.gs` lokal ke Git publik.

### Tahap 4 — Konfigurasi Environment Variables & Deployment Vercel
1. Hubungkan repositori GitHub di **Vercel Dashboard**.
2. Buka **Project Settings → Environment Variables**, tambahkan:

| Nama Variabel | Wajib | Fungsi |
| :--- | :---: | :--- |
| `GAS_URL` | ✅ | Web App URL hasil deploy Apps Script (`https://script.google.com/macros/s/.../exec`) |
| `GAS_SECRET_CODE` | ✅ | Token rahasia yang harus **identik** dengan `API_SECRET_TOKEN` di `Code.gs` |
| `ALLOWED_ORIGIN` | Opsional | Domain kustom produksi jika menggunakan domain di luar `*.vercel.app` |

3. Klik **Deploy** dan uji endpoint status `GET https://<domain-vercel>/api/presensi` hingga mengembalikan `"status": "online"`, `"gasConfigured": true`, dan `"secretConfigured": true`.

---

## 6. Checklist Go-Live & Pengujian End-to-End

- [ ] `GET /api/presensi` mengembalikan `status: "online"` dengan `gasConfigured: true` & `secretConfigured: true`.
- [ ] Akun Admin default di sheet `Admin` telah diubah `NPK_ID`, nama, kontak, dan **kata sandi awalnya** (tidak lagi memakai default `1234`).
- [ ] Uji login Admin & Siswa berhasil dengan animasi loading; uji salah sandi 5× memicu `RATE_LIMITED`.
- [ ] Uji Registrasi Mandiri & Tambah Siswa Admin berhasil menyimpan kolom L (`No_WhatsApp`) & M (`Email`) tanpa error *typed column*.
- [ ] Uji Presensi Masuk dalam radius (`VALID_IN`) & di luar radius ditolak (`OUT_OF_RADIUS`).
- [ ] Uji Ketepatan Waktu (`08:00`, `16:00`, Sabtu `12:00`) dan `Lupa Absen Pulang` tampil identik di Tabel, Kartu Mobile, dan PDF.
- [ ] Uji pengajuan Izin/Sakit + Setujui/Tolak di Inbox HRD persisten setelah reload & tampil di kolom Verifikasi Rekap.
- [ ] Uji pengingat WhatsApp (`wa.me` + `{link}`) & kirim Email otomatis berhasil tanpa error permission.
- [ ] Uji tombol **Tandai Selesai Magang** memblokir login (`INTERNSHIP_COMPLETED`) namun seluruh data & Download Data PDF tetap utuh.
- [ ] Uji instalasi PWA di Android (Chrome) dan iPhone (Safari *Add to Home Screen*) berjalan tanpa terpotong Notch/Home Indicator.

---

## 7. SOP Serah Terima (*Handover*) & Operasional Tim Internal / IT

### 7.1 Kebijakan Kredensial & Rotasi Kunci Produksi
> [!CAUTION]
> Segera setelah serah terima, Tim HRD/IT **wajib** mengganti seluruh kredensial awal sebelum sistem digunakan secara luas.

1. **Mengganti Password Admin HRD:** Login sebagai Admin → buka tab **Pengaturan → Ubah Kata Sandi**, atau ubah langsung di sheet `Admin` kolom `Password` (akan otomatis di-hash Salted SHA-256 saat login pertama).
2. **Rotasi `API_SECRET_TOKEN` / `GAS_SECRET_CODE` (Disarankan tiap 6 bulan):**
   - Buat string acak baru minimal 32 karakter.
   - Perbarui `API_SECRET_TOKEN` di `Code.gs` → **Deploy → Kelola deployment → Edit → Versi baru → Terapkan**.
   - Perbarui `GAS_SECRET_CODE` di **Vercel Dashboard → Environment Variables** dengan nilai yang sama → lakukan **Redeploy**.

### 7.2 Pemeliharaan Rutin
- **Backup Bulanan:** Unduh salinan Google Spreadsheet (`File → Download → Microsoft Excel .xlsx`) setiap akhir bulan dan arsipkan ke Google Drive internal HRD.
- **Pembaruan Versi Cache PWA:** Setiap kali mengubah `index.html`, `css/styles.css`, atau file di `js/`, naikkan nomor versi `CACHE_NAME` pada `sw.js` (misal `presensi-pkl-v133` → `v134`) agar perangkat pengguna otomatis mengambil kode terbaru.
- **Pembersihan Properti Harian:** `PropertiesService` di Apps Script menyimpan flag kecil pengiriman email harian (`AUTO_IN_REMINDER_*`, `AUTO_OUT_REMINDER_*`); dapat dibersihkan secara berkala per semester melalui *Project Settings → Script Properties*.

### 7.3 Tabel Troubleshooting Cepat

| Gejala / Pesan Error | Penyebab Utama | Langkah Solusi |
| :--- | :--- | :--- |
| `Exception: You do not have permission to call MailApp.sendEmail` | Izin `script.send_mail` belum diotorisasi oleh pemilik Apps Script. | Di editor Apps Script pilih fungsi `authorizeEmailPermission` → klik **Jalankan (Run)** → setujui izin Google → **Deploy Versi Baru**. |
| `Exception: Anda tidak dapat menetapkan format nomor sel di kolom yang sedang diketik` | `Code.gs` versi lama masih memanggil `setNumberFormat()` / `appendRow()` pada Google Sheets Typed Table. | Pastikan `Code.gs` versi terbaru (menggunakan `setValues()` tanpa `setNumberFormat()`) sudah di-deploy sebagai **Versi Baru**. |
| Angka `0` di depan No. WhatsApp hilang saat ketik manual di Sheets | Kolom L di Google Sheets berformat *Otomatis / Angka*. | Pilih kolom **L** → menu **Format → Angka → Teks biasa** (atau ketik dengan tanda petik `'08...`). Aplikasi tetap menormalisasi `8...` menjadi `628...` otomatis. |
| Status `Disetujui / Ditolak` kembali ke `Pending` setelah reload | `Code.gs` di Apps Script belum di-deploy versi terbaru (atau `izinId` lama duplikat). | Deploy versi terbaru `Code.gs` yang menghasilkan `izinId` unik (`IZN-yyyyMMdd-HHmmss-XXX`) dan pencocokan `izinId + tanggal + nim`. |
| Siswa sudah `Selesai Magang` tapi masih bisa membuka aplikasi | Sesi lama di HP belum tersinkronisasi atau `Code.gs` lama belum memiliki blokir `INTERNSHIP_COMPLETED`. | Deploy `Code.gs` terbaru; begitu siswa membuka/refresh aplikasi, sesi otomatis di-logout dan login baru langsung ditolak. |
| Tampilan HP belum berubah setelah update di Vercel | Cache Service Worker lama masih aktif di browser/PWA HP. | Pastikan `CACHE_NAME` di `sw.js` dinaikkan; tutup paksa PWA lalu buka ulang atau lakukan *Hard Refresh*. |
| `GAS_URL belum dikonfigurasi` saat akses `/api/presensi` | Environment Variable `GAS_URL` belum diisi di Vercel. | Isi `GAS_URL` dan `GAS_SECRET_CODE` di **Vercel → Settings → Environment Variables**, lalu klik **Redeploy**. |
