# Product Requirements Document (PRD)
## Sistem Presensi PKL Geofencing & Monitoring Multi-Cabang — Astra Daihatsu DSO Lampung

---

## 1. Metadata Dokumen

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Produk** | Sistem Presensi PKL Online – Astra Daihatsu DSO Lampung |
| **Instansi / Perusahaan** | PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung |
| **Jenis Proyek** | Proyek PKL / Magang & Sistem Internal Operasional Perusahaan |
| **Versi Produk** | v3.0 Enterprise Modular Edition (PWA Cache `presensi-pkl-v133`) |
| **Platform** | Web Responsive (Desktop & Mobile-First) + Progressive Web App (PWA Android & iOS Safari) |
| **Cakupan Cabang** | 5 Cabang Resmi: `BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO` |
| **Arsitektur Backend** | Vercel Serverless Functions (`/api/presensi`, `/api/geocode`) + Google Apps Script + Google Sheets (6 Sheet) + Google Drive (3 Folder) |
| **Status Dokumen** | Siap Serah Terima (*Production-Ready Handover*) |

> [!NOTE]
> Seluruh spesifikasi di dalam dokumen ini disusun berdasarkan inspeksi langsung terhadap kode sumber produksi (`index.html`, `css/styles.css`, `js/01`–`js/07`, `api/`, `sw.js`, `manifest.json`, `vercel.json`, dan `Code.gs`) tanpa fitur karangan maupun pencantuman nilai kredensial rahasia.

---

## 2. Latar Belakang, Masalah yang Diselesaikan, & Tujuan Produk

### 2.1 Latar Belakang
PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung menerima peserta Praktik Kerja Lapangan (PKL) dari berbagai SMK dan Perguruan Tinggi yang ditempatkan di lima cabang bengkel/dealer di Provinsi Lampung. Pengelolaan kehadiran secara manual menggunakan buku daftar hadir fisik dan pelaporan izin melalui pesan pribadi menimbulkan hambatan dalam akurasi lokasi, evaluasi disiplin waktu, pengawasan lintas cabang, retensi arsip alumni, serta waktu penyusunan rekapitulasi bulanan.

### 2.2 Masalah yang Diselesaikan
| No | Permasalahan Konvensional | Solusi yang Disediakan Produk |
| :-: | :--- | :--- |
| **1** | Tidak ada verifikasi keberadaan fisik peserta saat absen (rawan titip absen). | Validasi **Geofencing GPS Haversine dua lapis** (di browser dan dihitung ulang di server `Code.gs`) terhadap koordinat & radius resmi cabang di `Config_Cabang`. |
| **2** | Keterlambatan, kepulangan awal, perbedaan jam pulang Sabtu, dan lupa absen pulang tidak terhitung otomatis. | Mesin **Evaluasi Ketepatan Waktu (`evaluateAttendancePunctuality`)** dengan patokan Masuk `08:00`, Pulang Senin–Jumat `16:00`, Pulang Sabtu `12:00`, serta status otomatis **`Lupa Absen Pulang`**. |
| **3** | HRD kesulitan memantau dan mengingatkan peserta yang belum absen masuk atau belum absen pulang. | Panel **Pengingat Presensi Hari Ini** di Inbox HRD dengan tombol **WhatsApp (`wa.me`)** bertautan langsung aplikasi + **Email Otomatis Gratis (`MailApp`)** beserta jadwal server otomatis (`08:30`, `16:30`, Sabtu `12:30`). |
| **4** | Menghapus data siswa yang selesai magang menghilangkan riwayat, sementara membiarkan akun aktif berisiko disalahgunakan. | Fitur **Selesai Magang (`set_student_status`)** yang mempertahankan 100% data historis & rekap PDF sambil memblokir login secara mutlak di server (`INTERNSHIP_COMPLETED`) dan me-logout sesi aktif. |
| **5** | Penyusunan laporan rekap kehadiran dan daftar peserta PKL memakan waktu lama. | **2 Modul Export PDF Formal Monokrom (`jsPDF` + `AutoTable`)**: Rekap Presensi (A4 Portrait) & Master Data Seluruh Siswa PKL (A4 Landscape). |

### 2.3 Tujuan Produk
1. Menghadirkan aplikasi presensi digital berbasis lokasi GPS yang cepat (< 10 detik), akurat, dan nyaman digunakan pada smartphone Android, iOS, maupun Desktop.
2. Menyediakan dashboard terpusat bagi HRD/PIC PKL untuk memantau kehadiran, memverifikasi izin/sakit, mengingatkan peserta, dan mengelola siklus hidup peserta lintas 5 cabang.
3. Mengotomatisasi pelaporan PDF siap cetak tanpa biaya infrastruktur server bulanan (*Zero-Cost Serverless*).

---

## 3. Daftar Pengguna & Hak Akses (*User Roles*)

| Peran (*Role*) | Kode Role & Sumber Data | Identitas Login | Wewenang Utama | Batasan Akses (Ditegakkan Server) |
| :--- | :--- | :--- | :--- | :--- |
| **Peserta PKL** *(Siswa SMK / Mahasiswa)* | `student` (Sheet `Master_PKL`) | `NIM / NISN`, `Username`, atau `Nama Lengkap` + Kata Sandi | Presensi Masuk (`IN`) & Pulang (`OUT`) dalam radius GPS, melihat status & ketepatan waktu pribadi, mengajukan Izin/Sakit, melihat Rekap pribadi, mengedit profil pribadi (termasuk No. WA, Email, Foto), mengganti kata sandi. | Data terisolasi per NIM; dilarang menyetujui izin, melihat data siswa lain, mengubah radius cabang, atau mengirim email pengingat; **diblokir login** bila status = `Selesai`. |
| **Admin / HRD & Personalia** *(PIC PKL)* | `admin` (Sheet `Admin`) | `NPK_ID`, `Username`, `Nama`, atau `Email` + Kata Sandi | Melihat Dashboard KPI 5 cabang & live feed, mengelola Data Siswa PKL (Tambah, Edit/Absen Manual, Tandai Selesai Magang, Hapus, Download Data PDF), memverifikasi Inbox Izin/Sakit (Setujui/Tolak), mengirim pengingat WA/Email, mengatur template WA, kalibrasi titik pusat & radius 5 cabang, melihat Rekap semua/per siswa, dan mengunduh Rekap PDF. | Seluruh aksi administratif wajib melampirkan `sessionToken` HMAC-SHA256 berstatus `isAdmin = true`. |

---

## 4. Spesifikasi Lengkap Halaman, Menu, Fitur, Input, Validasi, & Alur Kerja

### 4.1 Navigasi Global & Komponen Umum
- **Desktop Collapsible Sidebar (`#sidebar`):** Tampil pada layar `>= 768px` dengan warna brand Navy (`#0F1B35`), memuat logo Daihatsu, 5 tombol menu dinamis sesuai peran, tombol collapse (tersimpan di `localStorage` + auto-resize peta Leaflet), dan badge counter merah (`#nav-izin-badge`) untuk jumlah izin berstatus *Pending*.
- **Floating Glassmorphism Mobile Bottom Navbar (`#mobile-bottom-nav`):** Tampil pada layar `< 768px` dengan efek kaca transparan (`backdrop-filter` + `-webkit-backdrop-filter`) dan safe-area bawah iOS/Android:
  - *Siswa PKL:* `Beranda` | `Izin/Sakit` | **`[Presensi]`** *(FAB biru tengah)* | `Rekap` | `Pengaturan`.
  - *Admin HRD:* `Beranda` | `Data PKL` | **`[Inbox + Badge Merah]`** *(FAB biru tengah)* | `Rekap` | `Pengaturan`.
- **Sticky Topbar Header:** Judul halaman dinamis, tombol Role Switcher / Login, indikator GPS live (desktop), dan avatar profil; mendukung `env(safe-area-inset-top)` untuk Notch / Dynamic Island iOS.
- **Global Custom UI Engine (`js/07-auth-crud-controls.js` & `js/01-config-state.js`):** Menggantikan `<select>`, `<input type="date|time">`, `alert()`, dan `confirm()` bawaan browser dengan komponen kustom seragam (*Custom Dropdown Portal*, *Custom Date/Time Picker*, `showAppAlert`, `showAppConfirm`, `showAppToast`).

### 4.2 Autentikasi & Registrasi (`#modal-login`)
1. **Form Masuk (`#form-login`):**
   - *Field:* `NIM / NPK / Username Akun` (`#login-nim`, wajib), `Kata Sandi / PIN` (`#login-password`, wajib, dilengkapi tombol toggle tampilkan sandi).
   - *Tombol:* `Masuk Aplikasi` (`#btn-submit-login`) dengan **animasi loading spinner** (`"Memverifikasi Akun..."` → `"Berhasil! Membuka Beranda..."`) dan penguncian input selama permintaan berlangsung.
   - *Aturan Validasi & Keamanan:* Verifikasi 100% di server (`action: 'login_user'`), Salted SHA-256, rate limit 5× gagal / 5 menit (`RATE_LIMITED`), dan penolakan otomatis jika siswa berstatus `Selesai` (`INTERNSHIP_COMPLETED`).
2. **Form Registrasi Mandiri Siswa PKL (`#form-register-student`):**
   - *Field:* Foto Profil opsional (`#reg-avatar-input`, dikompresi 256px via Canvas), `Tempat / Cabang PKL *` (`#reg-cabang`, 5 cabang), `NIM / NISN Peserta *` (`#reg-nim`), `Username Akun *` (`#reg-username`), `Nama Lengkap Siswa *` (`#reg-nama`), `Asal Sekolah / Kampus *` (`#reg-instansi`), `Jurusan / Program Keahlian *` (`#reg-jurusan`), **`Nomor WhatsApp Aktif *`** (`#reg-phone`), **`Email Aktif *`** (`#reg-email`), `Kata Sandi Akun *` (`#reg-password`), `Konfirmasi Sandi *` (`#reg-password-confirm`).
   - *Aturan Validasi:* Seluruh field bertanda `*` wajib diisi; Nomor WhatsApp minimal **9 digit numerik**; Email wajib lolos regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`; Kata sandi minimal **4 karakter** dan cocok dengan konfirmasi.

### 4.3 Tab 1 — Beranda (`#view-dashboard`)
- **Hero Banner:** Menampilkan `Image/Picture-Hero.png` utuh tanpa terpotong pada mobile (`w-full h-auto`) dan proporsional pada desktop.
- **4 Kartu KPI Dinamis:**
  - *Siswa:* Total Hadir, Total Sakit, Total Izin, Total Jam Kerja.
  - *Admin:* Total Siswa PKL, Hadir Hari Ini, Inbox Persetujuan, Cabang PKL (5 Cabang).
- **Peta Geofencing Interaktif (`#live-geofence-map`):** Leaflet.js + Google Roadmap tile, marker berlogo Daihatsu, lingkaran radius aktif, tombol fokus **Bengkel** & **Posisi Saya**, koordinat real-time, serta jarak terhitung.
- **Riwayat Terkini:** Status Jam Masuk & Jam Selesai hari ini (Siswa) atau *Live Feed* presensi hari ini seluruh siswa (Admin).

### 4.4 Tab 2 — Presensi (Siswa) & Data Siswa PKL (Admin) (`#view-presensi`)
- **Alur Siswa (`#student-attendance-flow`):**
  - *Layar Overview:* Jam WIB real-time (`tabular-nums`), kartu Jam Masuk & Jam Selesai, status GPS + tombol **Cek GPS**, dan tombol utama **Presensi Masuk / Selesai**.
  - *Layar Detail Konfirmasi:* 1 kartu atas terpadu (Tombol Kembali + Judul + Badge Live GPS + Waktu & Tanggal Kerja), peta radius geofencing (`#clock-flow-leaflet-map`), alamat *reverse geocoding* (`/api/geocode`) + Google Plus Code, tombol **Refresh GPS**, dan tombol **Konfirmasi Presensi**.
  - *Validasi:* Clock IN wajib berada di dalam radius resmi cabang (divalidasi client & server Haversine; ditolak `OUT_OF_RADIUS` bila di luar radius).
- **Alur Admin (`#admin-data-pkl-flow`):**
  - 4 kartu statistik (Total PKL, Hadir Hari Ini, Izin/Sakit, Sekolah Mitra).
  - Tombol **Tambah Siswa** (`#form-add-student`: wajib NIM, Nama, Sekolah, Jurusan, Cabang, **No. WhatsApp Aktif ≥ 9 digit**, **Email Aktif**, dan Password awal default `1234`) & tombol **Absensi Manual** (`#modal-manual-attendance`).
  - **Toggle `Kartu | Tabel`** (`setAdminStudentsViewMode`) & tombol **`Download Data PDF`** (`exportAllStudentsPDF`).
  - **Aksi Per Siswa:** `Lihat Rekap` (`eye`), `Absensi Manual HR` (`calendar-plus`), **`Tandai Selesai Magang / Aktifkan Kembali`** (`user-x` / `user-check` → `action: 'set_student_status'`), dan `Hapus Siswa` (`trash-2` → `action: 'delete_siswa'`).

### 4.5 Tab 3 — Pengajuan Izin/Sakit (Siswa) & Inbox Persetujuan + Pengingat (Admin) (`#view-izin`)
- **Form Siswa (`#student-izin-form-container`):**
  - *Field:* Kategori (**Sakit** / **Izin Keperluan**), `Tanggal Tidak Hadir` (Custom Date Picker), `Alasan / Keterangan` (wajib), dan `Lampiran Dokumen Bukti` (opsional, JPG/PNG/PDF maks. 2 MB, diunggah ke Google Drive `Dokumen_SKD_PKL`).
- **Inbox Persetujuan Admin (`#admin-inbox-approvals-container`):**
  - Filter segmented (`Semua`, `Menunggu`, `Disetujui`, `Ditolak`), kartu permohonan lengkap dengan pratinjau lampiran, tombol **Setujui** & **Tolak** yang menunggu konfirmasi server (`action: 'approve_izin'`).
- **Panel Pengingat Presensi Hari Ini (Khusus Admin):**
  - Otomatis **libur di hari Minggu** dan otomatis **melewati** siswa yang sedang Izin/Sakit aktif atau berstatus `Selesai PKL`.
  - Siswa yang **belum Clock IN** muncul dengan status `Belum Absen Masuk`; **otomatis hilang** begitu siswa melakukan Clock IN.
  - Apabila waktu melewati **+30 menit setelah jam pulang** (**≥ `16:30 WIB`** Senin–Jumat, **≥ `12:30 WIB`** Sabtu) dan siswa belum Clock OUT, muncul status **`Belum Pulang +30 mnt`**, tombol **WhatsApp (`wa.me`)** ber-link aplikasi `{link}`, tombol **Email**, serta pemicuan **Email Pengingat Pulang Otomatis** 1×/hari (`triggerAutoOverdueClockOutEmail`).
  - Dilengkapi **Editor Template WA** (`toggleWaTemplateEditor`, `saveWaReminderTemplates`, `resetWaReminderTemplates`) dengan variabel `{nama}`, `{nim}`, `{cabang}`, `{tanggal}`, `{jam_masuk}`, `{link}`.

### 4.6 Tab 4 — Rekap Kehadiran & Export PDF (`#view-rekap`)
- **Filter:** Bulan, Tahun, Siswa (khusus Admin), dan Kategori (`Semua`, `Hadir`, `Sakit`, `Izin`), plus 4 kartu ringkasan metrik dan toggle **Kartu | Tabel**.
- **Aturan Ketepatan Waktu & Status Otomatis (`evaluateAttendancePunctuality`):**
  - *Masuk (`08:00`):* `< 08:00` → **`Lebih Awal X mnt/jam`**; `= 08:00` → **`Tepat Waktu`**; `> 08:00` → **`Telat X mnt/jam`**.
  - *Pulang (`16:00` Senin–Jumat; `12:00` Sabtu):* `< target` → **`Pulang Awal X mnt/jam`**; `≥ target` → **`Pulang Tepat`**.
  - *Lupa Absen Pulang:* Tanggal lampau (`tanggal < hari ini`) tanpa Clock OUT otomatis berstatus **`Lupa Absen Pulang`**.
- **Verifikasi:** Menampilkan `GPS Valid` untuk Hadir dan status aktual (`Disetujui HRD` / `Menunggu HRD` / `Ditolak HRD`) beserta tombol `Berkas` untuk Sakit/Izin.
- **Kartu Mobile:** Kartu terpisah (`rounded-2xl`) dengan garis warna kiri konsisten sesuai status (`style.borderLeft`).

### 4.7 Tab 5 — Pengaturan & Profil (`#view-pengaturan`)
- Susunan vertikal `max-w-5xl`:
  1. **Kartu Identitas Digital:** Menampilkan `NPK / ID Karyawan` (Admin) atau `NISN / NIM` (Siswa), foto profil Drive/inisial, kontak WA & Email, dan tombol **Edit Informasi Profil** (sinkronisasi 2 arah ke `Master_PKL`/`Admin`).
  2. **Pengaturan Lokasi & Geofencing 5 Cabang (Khusus Admin):** Pilih cabang, Latitude/Longitude, slider radius (`30m–300m`) + preset (`70m`, `100m`, `150m`, `200m`), tombol **Kalibrasi GPS**, dan **Simpan** (`action: 'save_branch_config'`).
  3. **Instalasi PWA:** Tombol install Android/Chrome + panduan Safari iOS.
  4. **Keamanan & Sesi:** Tombol **Ubah Kata Sandi** (verifikasi sandi lama ke server) dan tombol **Keluar Akun** (membersihkan `sessionToken`, foto, & state sensitif).

---

## 5. Output & Integrasi Sistem

| Integrasi / Output | Mekanisme Teknis | Keterangan |
| :--- | :--- | :--- |
| **Export Rekap Presensi PDF** | `jsPDF` + `jsPDF-AutoTable` (A4 Portrait Monokrom) | 8 kolom (termasuk `Ketepatan`), kop resmi Astra Daihatsu, kotak info 1 siswa / seluruh siswa, tanda tangan 2 pihak (Kepala Bengkel & HRD). |
| **Export Master Data Siswa PDF** | `jsPDF` + `jsPDF-AutoTable` (A4 Landscape Monokrom) | Direktori seluruh siswa PKL: No, NIM/NISN, Nama, Sekolah & Jurusan, Cabang, No. WA, Email, Rekap `H/S/I`, Status (`Aktif`/`Selesai`), dan tanda tangan resmi. |
| **Pengingat WhatsApp (`wa.me`)** | Deep link `https://wa.me/62...?text=...` | Normalisasi otomatis `08...` / `8...` → `628...`; menyertakan `{link}` langsung ke URL aplikasi PWA. |
| **Pengingat Email Otomatis** | Google Apps Script `MailApp.sendEmail()` (Gratis) | Dipicu manual via tombol Email, otomatis di Inbox (+30 mnt), dan otomatis via *Time-Driven Trigger* server (`08:30`, `16:30`, Sabtu `12:30` WIB). |
| **Reverse Geocoding & Plus Code** | `/api/geocode` (OpenStreetMap Nominatim + fallback BigDataCloud) | Menghasilkan alamat jalan riil, kecamatan, dan Google Plus Code (`s-maxage=86400`). |
| **Cloud Storage Media** | Google Drive API via `Code.gs` | 3 folder terpisah (`Foto_Presensi_PKL`, `Foto_Profil_PKL`, `Dokumen_SKD_PKL`) dengan normalisasi URL thumbnail. |

---

## 6. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

| Kategori | Spesifikasi Terimplementasi |
| :--- | :--- |
| **Keamanan** | Zero hardcoded credentials/data personal di repositori publik; HMAC-SHA256 Session Token + RBAC server; Salted SHA-256 password hashing; Rate Limit 5×/5 mnt; Server-Side Haversine; Anti-SSRF whitelist `script.google.com/macros/s/`; Stored XSS protection (`escapeHtml`, `escapeJsAttr`, `sanitizeMediaUrl`); CORS ketat; blokir login alumni (`INTERNSHIP_COMPLETED`). |
| **Performa & Modularitas** | Pemisahan kode modular (`index.html` 2.540 baris, `css/styles.css` 195 baris, 7 modul `js/01–07` masing-masing < 1.600 baris); pre-cache aset statis melalui `sw.js` v133 dengan bypass penuh untuk `/api/`. |
| **Responsivitas & Kompatibilitas iOS/Android** | Mobile-First + Desktop Collapsible Sidebar; `viewport-fit=cover`, `100dvh`, `env(safe-area-inset-top)` & `env(safe-area-inset-bottom)`, `-webkit-backdrop-filter`, serta `@supports (-webkit-touch-callout: none)` anti auto-zoom input di Safari iOS. |
| **Keandalan & Integritas Data** | Penulisan baris baru menggunakan `setValues()` (kompatibel *Google Sheets Typed Table*); `izinId` unik ber-timestamp (`IZN-yyyyMMdd-HHmmss-XXX`); anti-duplikat pengiriman email harian via `PropertiesService`. |

---

## 7. Kriteria Serah Terima Produksi (*Handover Acceptance Criteria*)

| Kode | Kriteria Penerimaan (*Acceptance Criteria*) | Target |
| :-: | :--- | :--- |
| **AC-01** | Seluruh 7 modul `js/*.js`, `api/*.js`, `sw.js`, `css/styles.css`, `manifest.json`, `vercel.json`, dan `Code.gs` lolos validasi sintaks dengan **0 error**. | Terpenuhi |
| **AC-02** | Seluruh 12 endpoint aksi frontend cocok 100% dengan router `doPost(e)` pada `Code.gs`. | Terpenuhi |
| **AC-03** | Presensi Masuk di luar radius ditolak baik di client maupun di server (`OUT_OF_RADIUS`). | Terpenuhi |
| **AC-04** | Evaluasi Ketepatan Waktu (`08:00`, `16:00`, Sabtu `12:00`) dan `Lupa Absen Pulang` tampil konsisten di Tabel, Kartu Mobile, dan PDF. | Terpenuhi |
| **AC-05** | Siswa berstatus `Selesai` ditolak login oleh server (`INTERNSHIP_COMPLETED`), di-logout otomatis bila sesi aktif, namun seluruh data & riwayat tetap utuh. | Terpenuhi |
| **AC-06** | Registrasi & Tambah Siswa memvalidasi WA aktif & Email aktif, tersimpan ke kolom L & M `Master_PKL` tanpa error *typed column*, dan sinkron dua arah. | Terpenuhi |
| **AC-07** | Pengingat Inbox hilang setelah siswa absen/izin, muncul +30 mnt setelah jam pulang, libur hari Minggu, dan jadwal email server (`08:30`, `16:30`, Sabtu `12:30`) berjalan dengan izin `MailApp` aktif. | Terpenuhi |
| **AC-08** | Repositori Git publik bersih dari data personal contoh, password asli, dan file privat `Code.gs`. | Terpenuhi |
