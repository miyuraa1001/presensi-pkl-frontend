# 📍 Dokumen Spesifikasi Produk (PRD) & Monograf Teknis Arsitektur Sistem
## Sistem Presensi PKL Geofencing, Pengingat Otomatis, & Monitoring Multi-Cabang (Astra Daihatsu DSO Lampung)

> **Klasifikasi Dokumen:** Spesifikasi Kebutuhan Produk (PRD), Kajian Arsitektur Perangkat Lunak, Katalog Modul & Basis Data, Laporan Pengujian Empiris, & Blueprint Implementasi  
> **Sasaran Pembaca:** Manajemen PT Astra International Tbk – Daihatsu Sales Operation (DSO) Lampung, HRD & Personalia (PIC PKL), Pembimbing Bengkel (*Workshop Head*), Peserta PKL (Siswa SMK / Mahasiswa), Peneliti / Dosen Pembimbing Akademik, & Tim Rekayasa Perangkat Lunak  
> **Versi Sistem:** **v3.0 Enterprise Modular Edition (PWA Cache `presensi-pkl-v131`)**  
> **Cakupan Operasional:** 5 Cabang Resmi Astra Daihatsu DSO Lampung (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`)  
> **Tanggal Pemutakhiran:** Desember 2026  

---

# 📘 BAGIAN I: SPESIFIKASI PRODUK (PRD) & KAJIAN ARSITEKTUR TEKNIS

## 1. Ringkasan Eksekutif (Executive Summary)

### 1.1 Konteks Permasalahan & Rasionalisasi Penelitian
Pelaksanaan Praktik Kerja Lapangan (PKL) di lingkungan bengkel dan dealer **PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung** melibatkan peserta didik dari berbagai Sekolah Menengah Kejuruan (SMK) dan Perguruan Tinggi yang tersebar pada 5 cabang operasional. Pada sistem administratif konvensional yang bertumpu pada buku presensi fisik dan komunikasi pesan instan tidak terstruktur, teridentifikasi lima permasalahan sistemik utama:
1. **Ketidakabsahan Lokasi Kehadiran:** Pencatatan manual tidak dapat memverifikasi kehadiran fisik peserta di area bengkel secara spasial, sehingga rentan terhadap praktik titip absen.
2. **Ketiadaan Evaluasi Disiplin Waktu Terukur:** Keterlambatan masuk kerja, kepulangan lebih awal (termasuk perbedaan jam pulang hari kerja reguler dan hari Sabtu), serta kelalaian absen pulang tidak terkalkulasi secara objektif dan otomatis.
3. **Fragmentasi Pengelolaan Perizinan & Pengingat:** Pengajuan izin/sakit melalui pesan pribadi sulit diaudit, sementara HRD harus mengingatkan peserta yang belum melakukan presensi masuk atau pulang secara manual satu per satu.
4. **Risiko Keamanan & Retensi Data Alumni PKL:** Pengelolaan manual menyulitkan pemisahan antara peserta aktif dan peserta yang telah menyelesaikan masa magang tanpa kehilangan arsip riwayat kehadirannya.
5. **Beban Rekapitulasi & Pelaporan:** Penyusunan laporan rekapitulasi presensi bulanan dan daftar master peserta lintas 5 cabang membutuhkan waktu tinggi serta rentan kesalahan hitung (*human error*).

Untuk menjawab seluruh permasalahan tersebut, dikembangkan **Sistem Presensi PKL – Daihatsu DSO LAMPUNG (v3.0)** berbasis **Progressive Web App (PWA)** berarsitektur **Modular Serverless Tiga Lapis** (*Modular Vanilla JS Frontend + Vercel Serverless Reverse Proxy + Google Apps Script Cloud Backend*) dengan biaya infrastruktur **Rp 0/bulan**.

### 1.2 Pilar Inovasi & Kapabilitas Inti (Versi 3.0)
1. **Arsitektur Frontend Modular Profesional:** Kode antarmuka dipisahkan secara bersih ke dalam `index.html` (struktur UI), `css/styles.css` (styling & print rules), serta **7 modul JavaScript terurut (`js/01-config-state.js` s.d. `js/07-auth-crud-controls.js`)** tanpa ketergantungan bundler berat, mempermudah pemeliharaan jangka panjang dan pre-caching PWA (`sw.js` v131).
2. **Validasi Geofencing GPS Dua Lapis (Client & Server-Side Haversine):** Koordinat WGS84 peserta divalidasi menggunakan rumus geodesik Haversine terhadap titik pusat dan radius cabang (`Config_Cabang`) baik di perangkat pengguna maupun dihitung ulang secara mutlak di server (`Code.gs`) untuk mencegah manipulasi sisi klien.
3. **Mesin Evaluasi Ketepatan Waktu Otomatis (`evaluateAttendancePunctuality`):** Menghitung selisih menit dan jam secara presisi terhadap patokan jam kerja resmi (**Masuk `08:00`**, **Pulang Senin–Jumat `16:00`**, **Pulang Sabtu `12:00`**) dengan klasifikasi *Lebih Awal*, *Tepat Waktu*, *Telat*, *Pulang Awal*, *Pulang Tepat*, serta deteksi otomatis **`Lupa Absen Pulang`** (`LUPA_OUT`) untuk hari sebelumnya yang tidak memiliki catatan Clock OUT.
4. **Sistem Pengingat Hibrida (WhatsApp `wa.me` + Automasi Email Gratis `MailApp`):**
   - Daftar pengingat dinamis di **Inbox HRD** yang **otomatis menghilang** begitu siswa telah absen masuk/lengkap atau sedang Izin/Sakit aktif.
   - Pengingat pulang otomatis muncul kembali **30 menit setelah jam pulang** (`≥ 16:30 WIB` Senin–Jumat, `≥ 12:30 WIB` Sabtu) beserta pemicuan email pengingat pulang otomatis.
   - **Jadwal Server Mandiri (`Time-Driven Trigger`):** Pengecekan otomatis setiap 30 menit di Google Apps Script untuk mengirim email pengingat **Masuk (`08:30 WIB`)** dan **Pulang (`16:30 WIB` / Sabtu `12:30 WIB`)**, otomatis libur di hari Minggu dan melewati siswa Izin/Sakit atau berstatus Selesai PKL.
   - Template pesan WhatsApp yang dapat dikustomisasi HRD dengan variabel dinamis (`{nama}`, `{nim}`, `{cabang}`, `{tanggal}`, `{jam_masuk}`, `{link}` tautan langsung aplikasi PWA).
5. **Manajemen Siklus Hidup Peserta (`Selesai Magang` / Retensi Data):** HRD dapat menandai peserta sebagai **`Selesai PKL`** dalam 1 klik. Seluruh data identitas, log presensi, perizinan, dan rekap PDF tetap tersimpan utuh di basis data, namun **akses login diblokir secara mutlak di server (`INTERNSHIP_COMPLETED`)**, sesi aktif siswa otomatis di-logout, dan akun dikecualikan dari pengingat harian.
6. **Sinkronisasi Dua Arah & Kontak Wajib Tervalidasi:** Pendaftaran mandiri maupun penambahan siswa oleh Admin mewajibkan **Nomor WhatsApp Aktif** (minimal 9 digit) dan **Email Aktif** (validasi regex). Perubahan data profil dari aplikasi maupun dari Google Sheets tersinkronisasi dua arah ke kolom `No_WhatsApp` & `Email` pada `Master_PKL` (13 kolom) dengan penulisan aman terhadap *Google Sheets Typed Table*.
7. **Pelaporan PDF Formal Monokrom Berbasis `jsPDF` + `AutoTable`:** Mendukung 2 jenis dokumen siap cetak A4 berkop resmi Astra Daihatsu lengkap dengan blok tanda tangan 2 pihak (Kepala Bengkel & HRD):
   - **Laporan Rekap Presensi (A4 Portrait):** Filter Bulan, Tahun, Siswa (1 siswa / seluruh siswa), dan Kategori, memuat kolom Ketepatan Waktu & status Lupa Absen Pulang.
   - **Laporan Rekap Master Data Seluruh Siswa PKL (A4 Landscape):** Memuat identitas lengkap, kontak WA/Email, cabang, ringkasan Hadir/Sakit/Izin (`H/S/I`), serta status keaktifan (`Aktif` / `Selesai`).
8. **Antarmuka Enterprise Modern (Desktop & Mobile-First):**
   - **Desktop Collapsible Sidebar (`#0F1B35`)** dengan persistensi status buka/tutup, penyesuaian ukuran peta otomatis, dan badge penghitung merah Inbox.
   - **Floating Glassmorphism Mobile Bottom Navbar** dengan tombol aksi utama mengambang (*elevated center FAB*) — **Presensi** untuk Siswa dan **Inbox + Badge Merah** untuk Admin HRD.
   - **Toggle Tampilan `Kartu | Tabel`** pada halaman Rekap maupun Data Siswa PKL, animasi loading verifikasi login, serta **Global Custom UI Engine** (Custom Dropdown, Custom Date/Time Picker, Modal Alert/Confirm/Toast).
9. **Keamanan Aplikasi 10 Lapis & Kebersihan Data Pribadi:** Zero hardcoded credentials/secrets/data personal di repositori publik, HMAC-SHA256 Signed Session Token, Salted SHA-256 hashing, Rate Limiting login, Anti-SSRF, Anti-XSS, CORS ketat, serta penyeragaman terminologi kepegawaian **NPK** (*Nomor Pokok Karyawan*).

---

## 2. Analisis Komparatif: Sistem Konvensional vs. Sistem Presensi PKL v3.0

| Dimensi Evaluasi | Sistem Konvensional (Manual) | Sistem Presensi PKL v3.0 (Modular PWA + Serverless) |
| :--- | :--- | :--- |
| **Validasi Kehadiran Fisik** | Tanda tangan buku kertas; rentan titip absen & manipulasi jam. | **Geofencing GPS Haversine 2 Lapis** (Client + Server) pada 5 cabang resmi. |
| **Evaluasi Ketepatan Waktu** | Tidak terhitung otomatis; penilaian disiplin bersifat subjektif. | **Kalkulasi Otomatis Menit/Jam** (*Lebih Awal*, *Tepat Waktu*, *Telat*, *Pulang Awal*, *Lupa Absen Pulang*) sesuai jadwal Senin–Jumat (`08:00–16:00`) & Sabtu (`08:00–12:00`). |
| **Pengingat Peserta Lalai** | HRD memeriksa & menghubungi siswa satu per satu secara manual. | **Pengingat Hibrida Otomatis:** WhatsApp (`wa.me` + link aplikasi) & Email otomatis gratis (`08:30`, `16:30`, Sabtu `12:30`), otomatis hilang saat siswa sudah presensi/izin. |
| **Pengelolaan Alumni PKL** | Data dicoret atau dihapus sehingga riwayat kehadiran hilang. | **Status `Selesai PKL`:** 100% data historis & rekap tetap utuh, akses login diblokir total oleh server & sesi aktif di-logout otomatis. |
| **Pelaporan & Dokumentasi** | Rekap manual 1–3 jam di akhir bulan; format tidak seragam. | **2 Modul Export PDF Formal (`jsPDF AutoTable`)** 1-klik: Rekap Presensi & Rekap Master Seluruh Siswa PKL. |
| **Pemeliharaan Kode** | Sulit dikembangkan bila tidak terstruktur. | **Modular Architecture** (`index.html`, `css/styles.css`, 7 modul `js/01–07`, `api/`, `docs/`, `scripts/`). |
| **Biaya Infrastruktur** | Membutuhkan sewa server/VPS pada arsitektur tradisional. | **Rp 0 / Bulan** (Vercel Free Tier + Google Workspace Apps Script). |

---

## 3. Model Hak Akses Berjenjang (RBAC) & Matriks Wewenang

Sistem memisahkan hak akses ke dalam dua peran utama yang diverifikasi melalui **HMAC-SHA256 Signed Session Token** di sisi server (`Code.gs`):

| Modul / Aksi Sistem | Admin / HRD (`admin` • Sheet `Admin`) | Peserta PKL (`student` • Sheet `Master_PKL`) | Mekanisme Validasi Server (`Code.gs`) |
| :--- | :---: | :---: | :--- |
| **Autentikasi & Login** | ✅ Via `NPK_ID` / Username / Email | ✅ Via `NIM` / Username / Nama | Salted SHA-256 + Rate Limit 5× gagal / 5 menit + Blokir status `Selesai`. |
| **Registrasi Peserta Baru** | ✅ Tambah Siswa via Modal Admin | ✅ Registrasi Mandiri (Wajib WA & Email) | Role dikunci ke `student`; validasi nomor WA & format email. |
| **Presensi Masuk (IN) & Pulang (OUT)** | ➖ (Via Input Manual HRD) | ✅ Wajib GPS di dalam Radius | Re-kalkulasi Haversine server terhadap `Config_Cabang`. |
| **Pengajuan Izin / Sakit** | ➖ (Sebagai Verifikator) | ✅ Lampiran Opsional (≤ 2 MB) | `izinId` unik `IZN-yyyyMMdd-HHmmss-XXX`; status awal `Pending`. |
| **Inbox Persetujuan (Setujui / Tolak)** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; pencocokan presisi `izinId + tanggal + nim`. |
| **Pengingat WA & Email Otomatis** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; kirim via `MailApp.sendEmail()`. |
| **Tandai Selesai Magang / Hapus Siswa** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; `set_student_status` / `delete_siswa`. |
| **Kalibrasi GPS & Radius 5 Cabang** | ✅ **Khusus Admin** | ❌ **Disembunyikan & Ditolak** | Wajib `authSession.isAdmin`; sinkron ke `Config_Cabang`. |
| **Rekap Presensi & Export PDF** | ✅ Seluruh Siswa / Per Siswa + Master Data PDF | ✅ Riwayat & Ketepatan Waktu Pribadi | Scoping data otomatis per NIM untuk akun `student`. |
| **Edit Profil & Ubah Kata Sandi** | ✅ Sinkron 2 Arah ke Sheet `Admin` | ✅ Sinkron 2 Arah ke `Master_PKL` (termasuk WA & Email) | Verifikasi sandi lama di server; proteksi RBAC sheet `Admin`. |

---

## 4. Arsitektur Tiga Lapis & Struktur Modular Repositori

### 4.1 Diagram Arsitektur Sistem

```mermaid
flowchart TD
    subgraph Client["1. LAPISAN CLIENT — MODULAR PWA (VERCEL STATIC)"]
        HTML["index.html (2.540 baris: Struktur UI & Modal)"]
        CSS["css/styles.css (Design Tokens, Glassmorphism Navbar, Print)"]
        JS["7 Modul js/01..07 (Config, Map/GPS, Camera, Rekap, PDF, HRD, Auth/Controls)"]
        SW["sw.js v131 (Pre-cache HTML/CSS/JS/Image, Bypass /api/)"]
    end

    subgraph Gateway["2. LAPISAN GATEWAY — VERCEL SERVERLESS FUNCTIONS"]
        Proxy["api/presensi.js\n(Strict CORS, Anti-SSRF GAS Whitelist, Secret Injector)"]
        GeoAPI["api/geocode.js\n(Nominatim OSM + BigDataCloud Fallback + Plus Code)"]
    end

    subgraph Server["3. LAPISAN BACKEND — GOOGLE APPS SCRIPT (Code.gs)"]
        Sec["Keamanan & Sesi\n(Salted SHA-256, Rate Limit, HMAC-SHA256 RBAC, Blokir Selesai PKL)"]
        Hav["Validasi Geofencing Server (Haversine vs Config_Cabang)"]
        Router["Action Router (12 Endpoints REST JSON)"]
        Cron["Time-Driven Trigger (Setiap 30 Menit)\nEmail Otomatis Masuk 08:30 & Pulang 16:30 / Sabtu 12:30"]
    end

    subgraph Data["4. LAPISAN BASIS DATA & PENYIMPANAN (GOOGLE WORKSPACE)"]
        DB1[("Master_PKL (13 Kolom)\ntermasuk No_WhatsApp & Email")]
        DB2[("Admin (14 Kolom • NPK_ID)")]
        DB3[("Log_Presensi (12 Kolom)")]
        DB4[("Log_Perizinan (11 Kolom)")]
        DB5[("Rekap_Bulanan (7 Kolom)")]
        DB6[("Config_Cabang (9 Kolom • 5 Cabang)")]
        Drive[("Google Drive Storage\n(Foto Profil, Bukti Presensi, Dokumen SKD)")]
        Mail["Google MailApp\n(Pengingat Email Otomatis Gratis)"]
    end

    HTML --> CSS
    HTML --> JS
    HTML --> SW
    JS -->|GET lat,lng| GeoAPI
    JS -->|POST JSON + sessionToken| Proxy
    Proxy -->|HTTPS POST + secretToken| Sec
    Sec --> Router
    Router --> Hav
    Router --> DB1 & DB2 & DB3 & DB4 & DB5 & DB6 & Drive & Mail
    Cron --> DB1 & DB3 & DB4 & Mail
```

### 4.2 Direktori Repositori & Tanggung Jawab Setiap Modul

```text
presensi-pkl/
├── api/
│   ├── geocode.js                  # Reverse geocoding alamat jalan & Google Plus Code
│   └── presensi.js                 # Reverse proxy aman ke Google Apps Script (Anti-SSRF & CORS)
├── css/
│   └── styles.css                  # Custom CSS: sidebar collapse, glassmorphism bottom nav, print CSS
├── docs/
│   └── spesifikasi-produk.md       # Dokumen PRD & monograf teknis penelitian ini
├── Image/                          # Ikon PWA (192/512/maskable/apple), logo Daihatsu, hero banner
├── js/
│   ├── 01-config-state.js          # Dialog/Alert/Toast, sanitasi XSS, 5 cabang, state user, sync DB
│   ├── 02-init-map-gps.js          # Inisialisasi DOM, peta Leaflet, Haversine, cek GPS
│   ├── 03-navigation-camera.js     # Navigasi tab (sidebar/bottom nav), switch IN/OUT, kamera & absen
│   ├── 04-izin-rekap.js            # Form Izin/Sakit, KPI, evaluateAttendancePunctuality, tabel/kartu Rekap
│   ├── 05-settings-pdf.js          # Kalibrasi GPS, edit profil/sandi, Export Rekap PDF (jsPDF AutoTable)
│   ├── 06-admin-hrd.js             # Multi-role HRD, Data Siswa PKL, Selesai Magang, Data PDF, Inbox, WA/Email
│   └── 07-auth-crud-controls.js    # Login (animasi loading), Register, CRUD siswa, Custom Dropdown & DatePicker
├── scripts/
│   └── process-icons.cs            # Utilitas pemrosesan ikon PWA
├── index.html                      # Kerangka utama SPA (HTML5 + Tailwind CSS + Lucide + Leaflet + jsPDF)
├── manifest.json                   # Web App Manifest PWA (standalone)
├── sw.js                           # Service Worker v131 (pre-cache aset modular + bypass /api/)
├── vercel.json                     # Konfigurasi routing & header Cache-Control
├── README.md                       # Dokumentasi ringkas repositori GitHub
└── Code.gs                         # Backend Google Apps Script (privat/lokal, tidak di-commit ke Git)
```

---

## 5. Spesifikasi Fungsional Rinci Seluruh Modul Aplikasi

### 5.1 Navigasi Global, Tata Letak Responsif, & Autentikasi
1. **Desktop Collapsible Sidebar (`#sidebar`):** Berwarna navy korporat (`#0F1B35`), dilengkapi tombol buka/tutup dengan persistensi `localStorage`, penyesuaian ulang kanvas peta Leaflet otomatis, serta badge penghitung merah (`#nav-izin-badge`) untuk jumlah pengajuan Izin/Sakit berstatus *Pending*.
2. **Floating Glassmorphism Mobile Bottom Navbar (`#mobile-bottom-nav`):** Mengambang di bagian bawah layar dengan efek kaca transparan (`backdrop-filter: blur`), menampilkan tombol pusat mengambang (*elevated center FAB*) berwarna biru:
   - **Akun Siswa:** `Beranda` | `Izin/Sakit` | **`[Presensi]`** | `Rekap` | `Pengaturan`.
   - **Akun Admin HRD:** `Beranda` | `Data PKL` | **`[Inbox + Badge Merah]`** | `Rekap` | `Pengaturan`.
3. **Autentikasi & Registrasi (`js/07-auth-crud-controls.js`):**
   - **Login Beranimasi Loading:** Saat tombol **Masuk Aplikasi** ditekan, tombol menampilkan spinner animasi `"Memverifikasi Akun..."`, mengunci input untuk mencegah *double submit*, lalu menampilkan `"Berhasil! Membuka Beranda..."` saat terverifikasi.
   - **Registrasi Mandiri & Tambah Siswa:** Mewajibkan **Nomor WhatsApp Aktif** (validasi minimal 9 digit numerik) dan **Email Aktif** (validasi format email standar) agar sistem pengingat WA & Email dapat langsung bekerja.

### 5.2 Tab 1: Beranda (Enterprise Corporate Dashboard)
- **Hero Banner Responsif:** Menampilkan `Image/Picture-Hero.png` secara utuh tanpa terpotong di layar mobile (`w-full h-auto`) dan proporsional pada layar desktop.
- **4 Kartu KPI Dinamis (`tabular-nums`):** Kartu bergradasi pastel lembut dengan ikon watermark di desktop (disederhanakan di mobile agar bersih dan mudah dibaca).
- **Peta Geofencing Interaktif (`#live-geofence-map`) & Riwayat Terkini:** Peta Google Roadmap via Leaflet dengan marker Daihatsu, lingkaran radius aktif, tombol fokus bengkel/lokasi saya, serta kartu status presensi hari ini (Siswa) atau *live feed* kehadiran siswa hari ini (Admin).

### 5.3 Tab 2: Presensi (Siswa) & Manajemen Data Siswa PKL (Admin)
- **Alur Presensi Siswa (`js/03-navigation-camera.js`):**
  - Tampilan *Overview* dengan jam WIB real-time dan kartu status Jam Masuk / Jam Selesai.
  - Layar detail *Konfirmasi Presensi* yang kompak dalam 1 kartu atas terpadu (Tombol Kembali + Judul + Indikator Live GPS + Waktu & Tanggal Kerja) di atas peta radius geofencing dan alamat *reverse geocoding*.
- **Manajemen Data Siswa PKL Admin (`js/06-admin-hrd.js`):**
  - 4 kartu statistik (Total PKL, Hadir Hari Ini, Izin/Sakit, Sekolah Mitra).
  - **Toggle Tampilan `Kartu | Tabel`:** Memungkinkan HRD beralih antara kartu mobile yang rapi (status kehadiran 1 baris, kontak WA/Email, jurusan penuh) dan tabel lengkap bergulir horizontal.
  - **Tombol Aksi Per Siswa:** *Lihat Rekap*, *Input Presensi Manual HR*, **Tandai Selesai Magang / Aktifkan Kembali (`toggleStudentInternshipStatus`)**, dan *Hapus Siswa*.
  - **Tombol `Download Data PDF` (`exportAllStudentsPDF`):** Mengunduh laporan PDF A4 Landscape monokrom seluruh peserta PKL beserta kontak WA, Email, Cabang, rekap `H/S/I`, dan Status.

### 5.4 Tab 3: Pengajuan Izin/Sakit (Siswa) & Inbox Persetujuan + Pengingat (Admin)
- **Pengajuan Izin/Sakit:** Pilihan kategori **Sakit** (ikon `stethoscope`) atau **Izin Keperluan**, Custom Date Picker, alasan wajib, dan lampiran bukti opsional (JPG/PNG/PDF ≤ 2 MB) yang diunggah ke Google Drive.
- **Inbox Persetujuan HRD:** Filter status (`Semua`, `Menunggu`, `Disetujui`, `Ditolak`), pratinjau lampiran, dan tombol **Setujui / Tolak** yang menunggu konfirmasi server (`approve_izin`) dengan pencocokan `izinId + tanggal + nim` agar persetujuan persisten saat reload.
- **Panel Pengingat Presensi Hari Ini (WA & Email):**
  - Menampilkan siswa aktif yang **Belum Absen Masuk**; **otomatis menghilang** begitu siswa sudah melakukan Clock IN atau sedang memiliki Izin/Sakit aktif.
  - Begitu melewati **30 menit setelah jam pulang** (**≥ `16:30 WIB`** Senin–Jumat, **≥ `12:30 WIB`** Sabtu) dan siswa belum melakukan Clock OUT, pengingat **`Belum Pulang +30 mnt`** muncul otomatis dan langsung mengirim **Email Pengingat Pulang Otomatis** (maks. 1×/hari per siswa).
  - Tombol **WhatsApp (`wa.me`)** membuka pesan siap kirim dengan format rapi berhuruf tebal, paragraf jelas, serta tautan langsung `{link}` aplikasi PWA (mendukung normalisasi otomatis nomor `08...` maupun `8...` menjadi `628...`).
  - Editor **Atur Template WA** dengan penyimpanan lokal dan tombol Reset ke template bawaan.

### 5.5 Tab 4: Rekap Kehadiran, Ketepatan Waktu, & Export PDF
- **Filter Multi-Dimensi:** Filter **Bulan**, **Tahun**, **Siswa** (khusus Admin), dan **Kategori** (`Semua`, `Hadir`, `Sakit`, `Izin`), dilengkapi 4 kartu metrik ringkasan serta toggle **Kartu | Tabel**.
- **Kalkulasi Ketepatan Waktu (`evaluateAttendancePunctuality`):**
  - *Jam Masuk (patokan `08:00`):* `< 08:00` → **`Lebih Awal X mnt/jam`** (Hijau); `= 08:00` → **`Tepat Waktu`** (Biru); `> 08:00` → **`Telat X mnt/jam`** (Merah).
  - *Jam Pulang (patokan `16:00` Senin–Jumat, `12:00` Sabtu):* `< target` → **`Pulang Awal X mnt/jam`** (Oranye); `≥ target` → **`Pulang Tepat`**.
  - *Deteksi Lupa Absen Pulang:* Hari lampau (`tanggal < hari ini`) yang memiliki Clock IN tanpa Clock OUT otomatis ditandai **`Lupa Absen Pulang`**.
- **Kartu Mobile Rekap:** Setiap kartu terpisah rapi (`rounded-2xl`) dengan garis aksen warna kiri konsisten sesuai status (`borderLeft` inline agar tidak tertimpa utilitas `divide-y`).
- **Verifikasi Status HRD:** Kolom Verifikasi untuk kategori Sakit/Izin menampilkan status aktual (`Disetujui HRD`, `Menunggu HRD`, `Ditolak HRD`) disertai tombol lihat berkas.
- **Export Rekap PDF (`exportRekapPDF`):** Menggunakan **jsPDF + AutoTable** (A4 Portrait Monokrom) dengan 8 kolom termasuk **`Ketepatan`**, kop resmi Astra Daihatsu, kotak info 1 siswa / seluruh siswa, dan tanda tangan 2 pihak (**Kepala Bengkel** & **HRD / Personalia** sesuai nama akun Admin yang login).

### 5.6 Tab 5: Pengaturan & Profil
- Tata letak vertikal bersih (`max-w-5xl`): **Kartu Identitas Digital (NPK/NIM)** → **Pengaturan Lokasi & Geofencing 5 Cabang (Khusus Admin)** → **Instalasi PWA** → **Keamanan (Ubah Kata Sandi) & Keluar Akun** (tombol full-width tersusun vertikal).
- **Edit Informasi Profil:** Sinkronisasi 2 arah penuh (termasuk `No_WhatsApp` & `Email` siswa ke `Master_PKL` dan Admin ke sheet `Admin`) serta kompresi foto profil otomatis `256px` sebelum unggah ke Google Drive.

---

## 6. Spesifikasi Basis Data Cloud (Google Sheets 6-Sheet & Google Drive)

### 6.1 Sheet 1: `Master_PKL` (13 Kolom — Data Peserta PKL)
| Kolom | Nama Header | Tipe Data | Contoh Generik | Keterangan |
| :-: | :--- | :--- | :--- | :--- |
| **A** | `NIM_NIS` | String (PK) | `20260001` | Nomor Induk unik peserta PKL |
| **B** | `Nama Lengkap` | String | `Peserta PKL` | Nama lengkap peserta |
| **C** | `Asal Sekolah` | String | `SMK Mitra Astra` | Sekolah / Perguruan Tinggi asal |
| **D** | `Jurusan/Keahlian` | String | `Teknik Kendaraan Ringan (TKR)` | Program keahlian / jurusan |
| **E** | `URL Foto Profil` | URL Drive | `-` atau URL Google Drive | Avatar profil terkompresi |
| **F** | `Status PKL` | String | `Aktif` / `Selesai` | Mengontrol hak login & pengingat |
| **G** | `Status` | String | `anak PKL` | Klasifikasi peran akun |
| **H** | `UserName` | String | `peserta01` | Username login alternatif |
| **I** | `Password` | Hash String | `sha256$<salt>$<hex>` | Sandi ter-hash otomatis |
| **J** | `Cabang` | String | `BDL_AYANI` | Kode cabang penempatan |
| **K** | `Waktu Update` | DateTime | `02/12/2026 08:00:00` | Audit timestamp pembaruan |
| **L** | `No_WhatsApp` | Text (`Tr`) | `081234567890` | Nomor WA aktif (wajib; format teks) |
| **M** | `Email` | String | `contoh@email.com` | Email aktif pengingat otomatis (wajib) |

> **Catatan Teknis Kompatibilitas Tabel:** Penulisan baris baru pada `Master_PKL` menggunakan `getRange(nextRow, 1, 1, 13).setValues([...])` tanpa memanggil `setNumberFormat()` sehingga 100% kompatibel dengan fitur *Google Sheets Typed Table*.

### 6.2 Sheet 2: `Admin` (14 Kolom — Akun HRD & Pembimbing)
`NPK_ID` (Kolom A), `Nama Lengkap`, `Jabatan`, `Divisi_Bagian`, `No_WhatsApp`, `Email`, `UserName`, `Password` (`sha256$...`), `Role_Akses`, `Cabang_Tugas`, `Status_Akun`, `URL Foto Profil`, `Waktu Dibuat`, `Terakhir Login`.

### 6.3 Sheet 3: `Log_Presensi` (12 Kolom — Transaksi Kehadiran Harian)
`Log ID`, `Server Timestamp`, `Tanggal` (`YYYY-MM-DD`), `Waktu (WIB)`, `NIM / NISN`, `Nama Lengkap`, `Asal Sekolah`, `Tipe Presensi (IN / OUT)`, `Koordinat GPS`, `Jarak ke Bengkel (Meter)`, `Status Geofence Radius`, `URL Bukti Foto (Drive)`.

### 6.4 Sheet 4: `Log_Perizinan` (11 Kolom — Pengajuan Sakit & Izin)
`Izin ID` (`IZN-yyyyMMdd-HHmmss-XXX` unik per detik + acak), `Timestamp Pengajuan`, `Tanggal Izin`, `NIM / NISN`, `Nama Lengkap`, `Kategori` (`Sakit`/`Izin`), `Alasan / Keterangan`, `URL Dokumen SKD (Drive)` *(opsional)*, `Status Persetujuan` (`Pending`/`Disetujui`/`Ditolak`), `Disetujui Oleh`, `Catatan Approver`.

### 6.5 Sheet 5: `Rekap_Bulanan` (7 Kolom) & Sheet 6: `Config_Cabang` (9 Kolom)
- **`Rekap_Bulanan`:** `NIM / NISN`, `Nama Siswa`, `Total Hadir (Hari)`, `Total Sakit (Hari)`, `Total Izin (Hari)`, `Persentase Kehadiran`, `Terakhir Presensi`.
- **`Config_Cabang`:** `ID_Cabang`, `Nama Cabang Workshop`, `Kota / Wilayah`, `Alamat Lengkap`, `Latitude`, `Longitude`, `Radius_Meter`, `Terakhir Diupdate`, `Diupdate Oleh`.

---

## 7. Parameter Geofencing 5 Cabang Resmi & Formula Matematis

| No | Kode ID | Nama Cabang Resmi | Wilayah | Latitude | Longitude | Radius Default |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: |
| **1** | `BDL_AYANI` | Astra Daihatsu Lampung – Ahmad Yani | Bandar Lampung Pusat | `-5.421220` | `105.252890` | `150 m` |
| **2** | `BDL_SOETTA` | Astra Daihatsu Lampung – Soekarno Hatta | Bypass Bandar Lampung | `-5.393713` | `105.288628` | `150 m` |
| **3** | `BDJ_PROKLAMATOR` | Astra Daihatsu Lampung – Bandar Jaya | Lampung Tengah | `-4.950139` | `105.215034` | `150 m` |
| **4** | `KTB_LAMPURA` | Astra Daihatsu Lampung Utara – Kotabumi | Kotabumi | `-4.844410` | `104.909920` | `150 m` |
| **5** | `LTM_SRIBAWONO` | Astra Daihatsu Lampung Timur – Bandar Sribawono | Bandar Sribawono | `-5.311915` | `105.750210` | `150 m` |

### 7.1 Formula Geodesik Haversine (Validasi Jarak Spasial)
$$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
*Keterangan:* $R = 6.371.000\text{ meter}$ (jari-jari rata-rata bumi), $\varphi_1, \lambda_1$ adalah koordinat GPS peserta, dan $\varphi_2, \lambda_2$ adalah koordinat titik pusat cabang pada `Config_Cabang`. Presensi Masuk dinyatakan sah apabila $d \le r_{\text{cabang}}$.

### 7.2 Formulasi Evaluasi Ketepatan Waktu
Misalkan $t_{\text{in}}$ adalah waktu Clock IN dalam satuan menit sejak `00:00`, $t_{\text{out}}$ adalah waktu Clock OUT dalam satuan menit, $T_{\text{in}} = 480\text{ menit}$ (`08:00`), dan $T_{\text{out}} = 720\text{ menit}$ (`12:00`, hari Sabtu) atau $960\text{ menit}$ (`16:00`, Senin–Jumat):
- Selisih Masuk: $\Delta_{\text{in}} = t_{\text{in}} - T_{\text{in}}$ → $\Delta_{\text{in}} < 0$ (*Lebih Awal* $|\Delta_{\text{in}}|$), $\Delta_{\text{in}} = 0$ (*Tepat Waktu*), $\Delta_{\text{in}} > 0$ (*Telat* $\Delta_{\text{in}}$).
- Selisih Pulang: $\Delta_{\text{out}} = t_{\text{out}} - T_{\text{out}}$ → $\Delta_{\text{out}} < 0$ (*Pulang Awal* $|\Delta_{\text{out}}|$), $\Delta_{\text{out}} \ge 0$ (*Pulang Tepat*).
- Ambang Pengingat Pulang Otomatis: $T_{\text{remind\_out}} = T_{\text{out}} + 30\text{ menit}$ (`16:30` Senin–Jumat; `12:30` Sabtu).

---

## 8. Arsitektur Keamanan 10 Lapis & Automasi Server (`Code.gs`)

### 8.1 Sepuluh Lapis Kontrol Keamanan Terverifikasi
1. **Zero Hardcoded Credentials & Data Personal:** Tidak ada kata sandi, token rahasia, atau data identitas pribadi asli yang ditanam di repositori frontend publik.
2. **HMAC-SHA256 Signed Session Token & RBAC Server:** Seluruh endpoint administratif (`approve_izin`, `presensi_manual`, `save_branch_config`, `delete_siswa`, `set_student_status`, `send_email_reminder`) wajib menyertakan token sesi Admin yang diverifikasi kriptografinya di `Code.gs`.
3. **Salted SHA-256 Password Hashing & Auto-Upgrade:** Password disimpan dalam format `sha256$<salt>$<hex>` dengan pemutakhiran otomatis saat login.
4. **Login Rate Limiting (`CacheService`):** Membatasi maksimal 5 percobaan gagal per akun dalam jendela 5 menit (`RATE_LIMITED`).
5. **Server-Side Geofencing Validation:** Server menghitung ulang jarak Haversine terhadap `Config_Cabang` (`OUT_OF_RADIUS`).
6. **Blokir Akses Alumni (`INTERNSHIP_COMPLETED`):** Akun berstatus `Selesai` ditolak di endpoint `login_user` dan di-logout otomatis pada sinkronisasi klien.
7. **Anti-SSRF Reverse Proxy (`api/presensi.js`):** Memvalidasi whitelist ketat `https://script.google.com/macros/s/` serta menyuntikkan `GAS_SECRET_CODE` hanya di sisi server Vercel.
8. **Proteksi Stored XSS:** Seluruh rendering data pengguna memakai `escapeHtml()`, `escapeJsAttr()`, dan `sanitizeMediaUrl()`.
9. **CORS Ketat & Sanitasi `localStorage`:** Pembatasan origin resmi (`*.vercel.app`, `localhost`, `ALLOWED_ORIGIN`) serta pembersihan token/foto saat logout.
10. **Menu Automasi Spreadsheet (`🚀 Daihatsu Presensi`):** Menyediakan 6 aksi administratif 1-klik termasuk `authorizeEmailPermission()` (aktivasi scope `script.send_mail`) dan `setupAutoReminderTriggers()` (jadwal email otomatis `08:30`, `16:30`, dan Sabtu `12:30` dengan pencegahan duplikasi harian melalui `PropertiesService`).

---

# 🎓 BAGIAN II: MATERI LAPORAN PENELITIAN / PKL (FORMAT AKADEMIK)

> **Catatan Akademik:** Bagian ini disusun mengikuti kaidah penulisan karya ilmiah / laporan PKL perguruan tinggi dan SMK (Teknik Informatika, Sistem Informasi, RPL) dan siap dijadikan rujukan naskah laporan maupun presentasi sidang.

## BAB I: PENDAHULUAN
- **1.1 Latar Belakang:** Digitalisasi pengelolaan presensi, disiplin waktu, perizinan, dan pengingat peserta PKL lintas 5 cabang PT Astra International Tbk – Daihatsu DSO Lampung.
- **1.2 Rumusan Masalah:** (1) Perancangan PWA modular tanpa biaya server bulanan; (2) Implementasi geofencing GPS Haversine dua lapis; (3) Evaluasi ketepatan waktu otomatis (Senin–Jumat vs Sabtu) & pengingat hibrida WA/Email; (4) Retensi data alumni PKL dengan pemblokiran akses login serta keamanan aplikasi 10 lapis.
- **1.3 Batasan Masalah:** Cakupan 5 cabang resmi DSO Lampung, 2 peran akses (`admin` & `student`), arsitektur modular Vanilla JS + Vercel Serverless + Google Workspace (6 sheet + 3 folder Drive + `MailApp`).
- **1.4 Tujuan & Manfaat:** Efisiensi operasional HRD, akurasi disiplin peserta, administrasi *paperless*, serta referensi akademik implementasi PWA Serverless modern.

## BAB II: GAMBARAN UMUM INSTANSI
PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung mengoperasikan 5 cabang resmi (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`) dengan landasan nilai **Catur Dharma Astra**.

## BAB III: METODOLOGI PENELITIAN & PERANCANGAN SISTEM
- **Metodologi:** *Agile Iterative SDLC* melalui siklus analisis kebutuhan lapangan, perancangan basis data relasional 6-sheet, pemecahan kode modular (7 modul JS + CSS terpisah), audit keamanan, pengujian *Black Box* 22 skenario, dan deployment produksi berkelanjutan.
- **Kebutuhan Fungsional (`F-01` s.d. `F-12`):** Autentikasi Dual-Role (NPK/NIM), Registrasi wajib WA & Email, Presensi GPS Geofencing, Evaluasi Ketepatan Waktu & Lupa Absen Pulang, Pengajuan Izin/Sakit, Inbox Persetujuan HRD, Pengingat WA (`wa.me`) & Email Otomatis (`08:30` / `16:30` / Sabtu `12:30`), Manajemen Data Siswa PKL (`Kartu | Tabel`), Status `Selesai Magang` (Blokir Login), Kalibrasi 5 Cabang, Export Rekap Presensi PDF, serta Export Master Data Siswa PDF.

## BAB IV: IMPLEMENTASI & HASIL PENGUJIAN EMPIRIS

### 4.1 Tabel Pengujian Black Box Testing (22 Skenario Terverifikasi)

| No | Skenario Pengujian | Aksi Uji | Ekspektasi Hasil | Hasil Nyata | Status |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **1** | Login Siswa PKL Valid + Animasi | Input NIM & sandi valid lalu klik Masuk | Muncul spinner *"Memverifikasi Akun..."*, lalu masuk Beranda Siswa & terima `sessionToken` | Sesuai Ekspektasi | **VALID** |
| **2** | Login Admin HRD (NPK) Valid | Input NPK/Username & sandi Admin | Masuk Dashboard Admin (KPI 5 Cabang, Sidebar Collapsible, Floating Navbar Inbox) | Sesuai Ekspektasi | **VALID** |
| **3** | Rate Limiting Login | Salah password 5× berturut-turut | Server menolak dengan `RATE_LIMITED` (kunci sementara 5 menit) | Sesuai Ekspektasi | **VALID** |
| **4** | Registrasi Wajib WA & Email | Submit registrasi dengan WA < 9 digit atau email kosong | Ditolak validasi dengan pesan peringatan; jika valid tersimpan ke kolom L & M `Master_PKL` | Sesuai Ekspektasi | **VALID** |
| **5** | Tambah Siswa di Tabel Typed Column | Admin tambah siswa baru ke Google Sheets Table `Master_PKL` | Tersimpan bersih via `setValues()` tanpa error *typed column* | Sesuai Ekspektasi | **VALID** |
| **6** | Sinkronisasi 2 Arah Profil Siswa | Ubah WA & Email di Sheets maupun lewat Edit Profil HP | Data langsung sinkron dua arah antara `Master_PKL` dan tampilan Profil siswa | Sesuai Ekspektasi | **VALID** |
| **7** | Presensi Masuk Dalam Radius | Clock IN saat jarak ≤ radius cabang | Peta radius hijau; server hitung ulang Haversine & catat `VALID_IN` | Sesuai Ekspektasi | **VALID** |
| **8** | Presensi Masuk Di Luar Radius | Clock IN di luar radius resmi cabang | Ditolak client & server (`OUT_OF_RADIUS`) | Sesuai Ekspektasi | **VALID** |
| **9** | Kalkulasi Ketepatan Waktu Masuk | Clock IN pukul `07:45`, `08:00`, dan `08:25` | Tampil **`Lebih Awal 15 mnt`**, **`Tepat Waktu`**, dan **`Telat 25 mnt`** di Tabel, Kartu, & PDF | Sesuai Ekspektasi | **VALID** |
| **10** | Kalkulasi Jam Pulang Reguler vs Sabtu | Clock OUT pukul `15:40` (Rabu) & `12:05` (Sabtu) | Rabu: **`Pulang Awal 20 mnt`** (patokan 16:00); Sabtu: **`Pulang Tepat (+5 mnt)`** (patokan 12:00) | Sesuai Ekspektasi | **VALID** |
| **11** | Deteksi Lupa Absen Pulang | Siswa Clock IN kemarin tanpa Clock OUT | Status Rekap & PDF otomatis berubah menjadi **`Lupa Absen Pulang`** | Sesuai Ekspektasi | **VALID** |
| **12** | Pengajuan Izin/Sakit Multi-Entri | Ajukan 2 izin di hari sama (lampiran opsional) | Terbentuk `izinId` unik (`IZN-yyyyMMdd-HHmmss-XXX`) tanpa tabrakan ID | Sesuai Ekspektasi | **VALID** |
| **13** | Approval Inbox Persisten | Admin klik Setujui/Tolak lalu reload halaman | Status persetujuan tetap tersimpan & tampil di kolom Verifikasi Rekap (`Disetujui HRD`) | Sesuai Ekspektasi | **VALID** |
| **14** | Pengingat Hilang Setelah Absen | Siswa melakukan Clock IN pada pukul 08:05 | Nama siswa langsung hilang dari daftar pengingat Inbox HRD | Sesuai Ekspektasi | **VALID** |
| **15** | Pengingat Pulang +30 Menit | Siswa belum Clock OUT melewati `16:30` (atau Sabtu `12:30`) | Muncul di Inbox (`Belum Pulang +30 mnt`) + tombol `wa.me` ber-link & email otomatis terkirim | Sesuai Ekspektasi | **VALID** |
| **16** | Jadwal Email Server `08:30` & `16:30` | Trigger `autoSendOverdueClockOutReminders` berjalan | Kirim email otomatis 1×/hari; libur Minggu & skip siswa Izin/Sakit/Selesai | Sesuai Ekspektasi | **VALID** |
| **17** | Tandai Selesai Magang (Retensi Data) | Admin klik ikon `user-x` → konfirmasi Selesai Magang | Status menjadi **`Selesai PKL`**, seluruh data & riwayat tetap tersimpan utuh | Sesuai Ekspektasi | **VALID** |
| **18** | Blokir Login Alumni PKL | Siswa berstatus `Selesai` mencoba login / masih terbuka sesi | Login ditolak (`INTERNSHIP_COMPLETED`); sesi aktif otomatis logout | Sesuai Ekspektasi | **VALID** |
| **19** | Toggle Kartu/Tabel & Master PDF | Switch `Kartu` ↔ `Tabel` & klik `Download Data PDF` di Data PKL | Tampilan berganti mulus; PDF A4 Landscape seluruh siswa + rekap H/S/I terunduh rapi | Sesuai Ekspektasi | **VALID** |
| **20** | Export Rekap Presensi PDF | Filter Bulan/Siswa lalu klik `Download Rekap PDF` | PDF A4 Portrait monokrom 8 kolom (termasuk Ketepatan) + 2 tanda tangan tercetak rapi | Sesuai Ekspektasi | **VALID** |
| **21** | Proteksi RBAC & Anti-XSS | Request `approve_izin` tanpa token Admin & input `<script>` | Ditolak `UNAUTHORIZED`; input `<script>` ter-escape aman sebagai teks biasa | Sesuai Ekspektasi | **VALID** |
| **22** | Struktur Modular & PWA Offline | Muat `index.html`, `css/styles.css`, 7 modul `js/`, & install PWA | Seluruh 12 skrip termuat tanpa error; aplikasi terpasang standalone di layar utama HP | Sesuai Ekspektasi | **VALID** |

### 4.2 Evaluasi Efisiensi Operasional
- **Kecepatan Presensi:** Dari 2–5 menit (antre buku absensi) menjadi **< 10 detik** (~95% lebih cepat).
- **Akurasi Disiplin & Pengingat:** 100% keterlambatan, kepulangan awal, dan lupa absen pulang terhitung otomatis tanpa rekap manual.
- **Efisiensi Biaya:** **Rp 0/bulan** menggunakan arsitektur Serverless Vercel + Google Workspace.

## BAB V: KESIMPULAN & REKOMENDASI PENGEMBANGAN
- **Kesimpulan:** Sistem Presensi PKL v3.0 berhasil mengintegrasikan geofencing GPS dua lapis, evaluasi ketepatan waktu otomatis, pengingat hibrida WhatsApp/Email, manajemen retensi data alumni PKL, pelaporan PDF formal, keamanan 10 lapis, serta arsitektur kode modular profesional dengan tingkat keberhasilan **22/22 skenario pengujian VALID**.
- **Rekomendasi Lanjutan:** (1) Penambahan sheet opsional `Hari_Libur` untuk daftar tanggal merah nasional/cuti bersama; (2) Integrasi modul *Logbook Kegiatan Harian PKL* agar jurnal kerja dan rekap presensi tergabung dalam satu berkas PDF; (3) Penambahan analitik tren kedisiplinan bulanan per sekolah mitra.

---

# 🛠️ BAGIAN III: BLUEPRINT DEPLOYMENT & OPERASIONALISASI SISTEM

1. **Basis Data & Drive:** Siapkan Google Spreadsheet (`Database Presensi PKL`) & 3 folder Google Drive (`Foto_Presensi_PKL`, `Foto_Profil_PKL`, `Dokumen_SKD_PKL`).
2. **Backend Apps Script (`Code.gs`):** Salin kode `Code.gs` lokal (isi ID Spreadsheet, 3 Folder ID, & `API_SECRET_TOKEN`), lalu:
   - Jalankan menu **`🚀 Daihatsu Presensi` → `1. Inisialisasi Seluruh Sheet`** (membuat 6 sheet bersih tanpa data personal, `Master_PKL` 13 kolom, `Admin` dengan `NPK_ID`, dan 5 cabang resmi di `Config_Cabang`).
   - Jalankan **`5. Aktifkan Izin Kirim Email Otomatis`** (`authorizeEmailPermission`) sekali untuk menyetujui izin `script.send_mail`.
   - Jalankan **`6. Aktifkan Jadwal Email Otomatis (Masuk 08:30 & Pulang 16:30 / Sabtu 12:30)`** (`setupAutoReminderTriggers`) sekali.
   - Klik **Deploy → Web App** (*Execute as: Me*, *Who has access: Anyone*).
3. **Frontend & Proxy Vercel:** Hubungkan repositori GitHub (`index.html`, `css/`, `js/`, `api/`, `Image/`, `docs/`, `sw.js`, `manifest.json`, `vercel.json`) ke Vercel dan atur Environment Variables `GAS_URL` serta `GAS_SECRET_CODE`. *(Jangan pernah meng-commit `Code.gs` lokal yang berisi ID/token privat ke repositori publik).*

---

# 🤖 BAGIAN IV: TEMPLATE PROMPT AI (*AI PROMPT TEMPLATES*)

### 📋 Prompt 1: Menyusun Naskah Laporan Penelitian / PKL Lengkap (Bab I–V)
```text
Saya melampirkan dokumen spesifikasi produk & monograf teknis resmi (docs/spesifikasi-produk.md) dari Sistem Presensi PKL v3.0 (Astra Daihatsu DSO Lampung). Tolong susun draf Laporan PKL / Penelitian yang formal, mendalam, dan akademis sesuai EYD dari Halaman Judul, Abstrak, Bab I Pendahuluan, Bab II Gambaran Umum Instansi, Bab III Metodologi & Perancangan (termasuk Arsitektur Modular 7 Modul JS, Rumus Haversine, Evaluasi Ketepatan Waktu, dan Skema 6 Sheet), Bab IV Implementasi & Pengujian (22 Skenario Black Box Testing & Evaluasi Efisiensi), hingga Bab V Kesimpulan & Saran. Pastikan 100% konsisten dengan isi PRD terlampir.
```

### 📊 Prompt 2: Menyusun Slide Presentasi Sidang (14 Slide + Speaker Notes)
```text
Buatkan naskah 14 slide presentasi sidang PKL beserta Speaker Notes berdasarkan docs/spesifikasi-produk.md (Versi 3.0), menonjolkan: Arsitektur Modular Zero-Cost Serverless, Geofencing Haversine 5 Cabang, Evaluasi Ketepatan Waktu (08:00 / 16:00 / Sabtu 12:00 & Lupa Absen Pulang), Pengingat Hibrida WA & Email Otomatis (08:30 / 16:30 / Sabtu 12:30), Fitur Selesai Magang (Retensi Data & Blokir Login), Pelaporan PDF Formal (Rekap & Master Siswa), Keamanan 10 Lapis, dan Hasil 22 Skenario Black Box Testing.
```
