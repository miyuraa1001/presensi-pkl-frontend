# LAPORAN PRAKTIK KERJA LAPANGAN (PKL)

---

<div align="center">

### RANCANG BANGUN SISTEM PRESENSI PESERTA PKL BERBASIS GEOFENCING GPS, EVALUASI KETEPATAN WAKTU, DAN PENGINGAT OTOMATIS MENGGUNAKAN ARSITEKTUR PROGRESSIVE WEB APP (PWA) MODULAR SERVERLESS PADA PT ASTRA INTERNATIONAL TBK – DAIHATSU SALES OPERATION (DSO) AREA LAMPUNG

**Diajukan untuk Memenuhi Sebagian Persyaratan Kelulusan Mata Kuliah / Program Praktik Kerja Lapangan (PKL)**

<br>

**Disusun Oleh:**  
**[Nama]**  
**NIM / NIS: [NIM/NIS]**

<br>

**Program Studi / Jurusan: [Program Studi / Jurusan]**  
**[Institusi]**  
**[Periode]**

</div>

---

## LEMBAR PENGESAHAN

Laporan Praktik Kerja Lapangan (PKL) dengan judul **"Rancang Bangun Sistem Presensi Peserta PKL Berbasis Geofencing GPS, Evaluasi Ketepatan Waktu, dan Pengingat Otomatis Menggunakan Arsitektur Progressive Web App (PWA) Modular Serverless pada PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung"** ini telah diperiksa dan disahkan pada:

| Keterangan | Isian |
| :--- | :--- |
| **Nama Peserta** | [Nama] |
| **NIM / NIS** | [NIM/NIS] |
| **Institusi Pendidikan** | [Institusi] |
| **Instansi / Perusahaan** | PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung |
| **Periode Pelaksanaan** | [Periode] |

<br>

| Mengetahui, Pembimbing Instansi / HRD | Menyetujui, Dosen / Guru Pembimbing |
| :---: | :---: |
| <br><br><br> | <br><br><br> |
| **[Pembimbing Lapangan / HRD]** | **[Pembimbing Akademik]** |
| NPK: `[NPK Pembimbing]` | NIDN / NIP: `[NIDN/NIP Pembimbing]` |

---

## KATA PENGANTAR

Puji dan syukur penulis panjatkan ke hadirat Tuhan Yang Maha Esa karena atas rahmat dan karunia-Nya, penyusunan Laporan Praktik Kerja Lapangan (PKL) di **PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung** dapat diselesaikan dengan baik dan tepat waktu.

Pelaksanaan PKL ini memberikan pengalaman nyata bagi penulis untuk menerapkan keilmuan rekayasa perangkat lunak secara langsung di lingkungan industri otomotif nasional, khususnya melalui perancangan dan pembangunan **Sistem Presensi PKL Geofencing & Monitoring Multi-Cabang (Versi 3.0 Enterprise Modular Edition)**. Penulis mengucapkan terima kasih kepada:
1. Pimpinan dan jajaran manajemen **PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung**.
2. **[Pembimbing Lapangan / HRD]** beserta tim HRD & Kepala Bengkel atas bimbingan, masukan operasional, dan kesempatan implementasi sistem di 5 cabang wilayah Lampung.
3. **[Pembimbing Akademik]** serta seluruh civitas akademika **[Institusi]** atas arahan akademis selama penyusunan laporan.
4. Rekan-rekan peserta PKL dan seluruh pihak yang telah membantu dalam tahap pengujian lapangan.

Penulis menyadari bahwa laporan ini masih memiliki ruang untuk penyempurnaan. Kritik dan saran yang membangun sangat diharapkan demi pengembangan sistem yang lebih baik di masa mendatang.

Bandar Lampung, `[Tanggal Pengesahan]`  
Penulis,  
**[Nama]**

---

## DAFTAR ISI

- **LEMBAR PENGESAHAN**
- **KATA PENGANTAR**
- **DAFTAR ISI**
- **BAB I — PENDAHULUAN**
  - 1.1 Latar Belakang
  - 1.2 Rumusan Masalah
  - 1.3 Batasan Masalah
  - 1.4 Tujuan dan Manfaat
  - 1.5 Metode Pelaksanaan
- **BAB II — GAMBARAN UMUM PERUSAHAAN / INSTANSI**
  - 2.1 Profil PT Astra International Tbk – Daihatsu DSO Lampung
  - 2.2 Visi, Misi, dan Falsafah Catur Dharma Astra
  - 2.3 Proses Bisnis Berjalan
- **BAB III — LANDASAN TEORI**
  - 3.1 Progressive Web App (PWA) dan Service Worker
  - 3.2 Arsitektur Modular Vanilla JavaScript & Tailwind CSS
  - 3.3 Geofencing GPS, Leaflet.js, dan Rumus Haversine
  - 3.4 Serverless Computing (Vercel Serverless Functions & Google Apps Script)
  - 3.5 Keamanan Aplikasi Web (Salted SHA-256, HMAC-SHA256, RBAC, Anti-XSS, Anti-SSRF)
  - 3.6 Generasi Dokumen PDF Client-Side (`jsPDF` & `jsPDF-AutoTable`)
- **BAB IV — PERANCANGAN, IMPLEMENTASI, DAN PENGUJIAN SISTEM**
  - 4.1 Perbandingan Sistem Lama dan Sistem Baru
  - 4.2 Arsitektur Sistem
  - 4.3 Desain Basis Data dan Penyimpanan Cloud
  - 4.4 Implementasi Fitur Utama
  - 4.5 Pengujian Black-Box (*Black-Box Testing*)
  - 4.6 Ringkasan Audit dan Penguatan Keamanan
- **BAB V — PENUTUP**
  - 5.1 Kesimpulan
  - 5.2 Saran Pengembangan
- **DAFTAR PUSTAKA**
- **DAFTAR LAMPIRAN**

---

## BAB I — PENDAHULUAN

### 1.1 Latar Belakang
Perkembangan teknologi informasi mendorong perusahaan modern untuk mendigitalisasi proses administrasi sumber daya manusia, termasuk pengelolaan peserta Praktik Kerja Lapangan (PKL). Di lingkungan **PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung**, penerimaan peserta PKL dari berbagai SMK dan perguruan tinggi berlangsung secara berkala pada lima cabang resmi wilayah Lampung.

Sebelum sistem ini dikembangkan, pencatatan kehadiran peserta PKL masih dilakukan menggunakan buku daftar hadir fisik dan pelaporan izin/sakit melalui pesan percakapan pribadi. Pola tersebut menimbulkan sejumlah kendala: tidak adanya verifikasi lokasi fisik saat absen masuk, tidak adanya kalkulasi otomatis atas keterlambatan maupun kepulangan lebih awal (termasuk perbedaan jam pulang hari kerja reguler dan hari Sabtu), tidak adanya sistem pengingat otomatis bagi peserta yang belum absen, risiko hilangnya data historis saat menonaktifkan peserta yang telah selesai magang, serta proses rekapitulasi bulanan yang memakan waktu lama.

Berangkat dari permasalahan nyata tersebut, penulis merancang dan membangun **Sistem Presensi PKL Geofencing & Monitoring Multi-Cabang** berbasis **Progressive Web App (PWA) Modular Serverless** yang terintegrasi dengan Vercel Serverless Functions dan Google Workspace (Google Sheets, Google Drive, Apps Script, dan `MailApp`).

### 1.2 Rumusan Masalah
1. Bagaimana merancang dan membangun sistem presensi PKL berbasis PWA modular yang responsif di perangkat Android, iOS, dan Desktop dengan biaya infrastruktur nol (*zero-cost serverless*)?
2. Bagaimana menerapkan validasi lokasi geofencing GPS menggunakan formula Haversine dua lapis (client dan server) untuk lima cabang resmi Astra Daihatsu DSO Lampung?
3. Bagaimana mengimplementasikan evaluasi ketepatan waktu otomatis (patokan masuk `08:00`, pulang Senin–Jumat `16:00`, pulang Sabtu `12:00`, serta deteksi `Lupa Absen Pulang`), pengingat hibrida WhatsApp/Email otomatis, dan pengelolaan status `Selesai Magang` yang memblokir akses login tanpa menghapus data historis?
4. Bagaimana menjamin keamanan data dan menghasilkan laporan rekapitulasi PDF resmi secara otomatis?

### 1.3 Batasan Masalah
1. Sistem digunakan untuk pengelolaan presensi, perizinan, pengingat, direktori peserta, dan rekapitulasi PKL pada lima cabang resmi Astra Daihatsu DSO Lampung (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`).
2. Hak akses terdiri dari dua peran utama: **Peserta PKL (`student`)** dan **Admin / HRD (`admin`)**.
3. Lapisan frontend dibangun secara modular menggunakan HTML5, Tailwind CSS, `css/styles.css`, 7 modul Vanilla JavaScript (`js/01`–`js/07`), Leaflet.js, Lucide SVG, serta `jsPDF` + `AutoTable`; lapisan proxy menggunakan Vercel Serverless (`api/presensi.js` dan `api/geocode.js`); lapisan backend menggunakan Google Apps Script (`Code.gs`), Google Sheets (6 sheet), Google Drive (3 folder), dan `MailApp`.

### 1.4 Tujuan dan Manfaat
- **Tujuan:** Menghasilkan aplikasi presensi PKL berbasis geofencing GPS yang akurat, aman, mudah dioperasikan di berbagai perangkat, dilengkapi evaluasi ketepatan waktu otomatis, pengingat hibrida WA/Email, kontrol akses alumni (`Selesai Magang`), dan pelaporan PDF formal.
- **Manfaat bagi Perusahaan:** Mempermudah monitoring HRD lintas 5 cabang secara *real-time*, meningkatkan kedisiplinan peserta, mengefisienkan pembuatan laporan bulanan, serta mewujudkan administrasi *paperless*.
- **Manfaat bagi Peserta PKL:** Mempercepat proses absensi harian (< 10 detik), mempermudah pengajuan izin/sakit, dan memberikan transparansi riwayat kehadiran.
- **Manfaat Akademik:** Menjadi referensi implementasi arsitektur PWA modular serverless, geofencing geodesik, dan pengamanan aplikasi web modern.

### 1.5 Metode Pelaksanaan
Pelaksanaan proyek menerapkan metodologi **Agile Iterative SDLC** melalui lima tahapan berulang: (1) Observasi lapangan & analisis kebutuhan bersama HRD, (2) Perancangan arsitektur tiga lapis & basis data 6-sheet, (3) Implementasi kode modular & integrasi API, (4) Pengujian fungsional (*Black-Box Testing*) & audit keamanan 10 lapis, serta (5) Deployment produksi ke Vercel dan Google Apps Script.

---

## BAB II — GAMBARAN UMUM PERUSAHAAN / INSTANSI

### 2.1 Profil PT Astra International Tbk – Daihatsu DSO Lampung
PT Astra International Tbk – Daihatsu Sales Operation (DSO) merupakan jaringan resmi penjualan kendaraan, layanan servis purna jual bengkel, dan distribusi suku cadang Daihatsu di Indonesia. Wilayah operasional DSO Lampung membawahi lima cabang resmi:
1. **Astra Daihatsu Lampung – Ahmad Yani (`BDL_AYANI`)** — Bandar Lampung Pusat.
2. **Astra Daihatsu Lampung – Soekarno Hatta (`BDL_SOETTA`)** — Bypass Bandar Lampung.
3. **Astra Daihatsu Lampung – Bandar Jaya (`BDJ_PROKLAMATOR`)** — Lampung Tengah.
4. **Astra Daihatsu Lampung Utara – Kotabumi (`KTB_LAMPURA`)** — Kotabumi.
5. **Astra Daihatsu Lampung Timur – Bandar Sribawono (`LTM_SRIBAWONO`)** — Bandar Sribawono.

### 2.2 Visi, Misi, dan Falsafah Catur Dharma Astra
- **Visi:** Menjadi salah satu perusahaan dengan pengelolaan terbaik di Asia Pasifik dengan pertumbuhan berkelanjutan dan struktur keuangan yang solid.
- **Falsafah Catur Dharma Astra:** (1) Menjadi Milik yang Bermanfaat bagi Bangsa dan Negara; (2) Memberikan Pelayanan Terbaik kepada Pelanggan; (3) Menghargai Individu dan Membina Kerja Sama; (4) Senantiasa Berusaha Mencapai yang Terbaik.

### 2.3 Proses Bisnis Berjalan
Pada proses bisnis berjalan sebelum digitalisasi, peserta PKL menandatangani buku absensi fisik saat datang dan pulang di pos bengkel, menyampaikan izin/sakit melalui pesan WhatsApp pribadi kepada pembimbing, sementara HRD mengumpulkan laporan kehadiran dari lima cabang secara manual di akhir bulan untuk keperluan penilaian dan penerbitan surat keterangan PKL.

---

## BAB III — LANDASAN TEORI

### 3.1 Progressive Web App (PWA) dan Service Worker
Progressive Web App (PWA) adalah aplikasi web yang memanfaatkan kapabilitas peramban modern (*Web App Manifest* `manifest.json` dan *Service Worker* `sw.js`) agar dapat dipasang ke *Home Screen* perangkat Android maupun iOS (`display: "standalone"`), mendukung pemuatan cepat aset statis, serta penyesuaian *safe-area* layar (*Notch*, *Dynamic Island*, dan *Home Indicator*).

### 3.2 Arsitektur Modular Vanilla JavaScript & Tailwind CSS
Pemisahan struktur (`index.html`), presentasi (`css/styles.css` + utilitas Tailwind CSS), dan perilaku logika ke dalam modul JavaScript berurutan (`js/01`–`js/07`) menerapkan prinsip *Separation of Concerns* tanpa menambah kompleksitas *build bundler*, sehingga mempermudah pemeliharaan dan audit kode.

### 3.3 Geofencing GPS, Leaflet.js, dan Rumus Haversine
Geofencing memanfaatkan *Geolocation API* peramban untuk memperoleh koordinat lintang dan bujur (WGS84), memvisualisasikan batas radius menggunakan pustaka peta interaktif **Leaflet.js**, dan menghitung jarak lengkung permukaan bumi melalui rumus **Haversine**:

$$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$

dengan $R = 6.371.000\text{ meter}$. Alamat jalan dan Google Plus Code diperoleh melalui reverse geocoding OpenStreetMap Nominatim dengan fallback BigDataCloud.

### 3.4 Serverless Computing (Vercel Serverless Functions & Google Apps Script)
Arsitektur *serverless* menjalankan logika backend secara *on-demand* tanpa pengelolaan server fisik. **Vercel Serverless Functions** (`api/presensi.js`, `api/geocode.js`) bertindak sebagai *reverse proxy* yang mengamankan *environment variables* dan CORS, sedangkan **Google Apps Script** (`Code.gs`) bertindak sebagai API backend, pengelola Google Sheets/Drive, serta penjadwal *Time-Driven Trigger* untuk layanan email gratis `MailApp`.

### 3.5 Keamanan Aplikasi Web
Pengamanan sistem menerapkan lima prinsip utama: (1) **Salted SHA-256** untuk hashing kata sandi; (2) **HMAC-SHA256 Signed Session Token** untuk autentikasi tanpa menyimpan sandi di klien; (3) **Role-Based Access Control (RBAC)** di sisi server; (4) **Sanitasi Output Anti-XSS** (`escapeHtml`, `escapeJsAttr`, `sanitizeMediaUrl`); serta (5) **Whitelist URL Anti-SSRF** dan **Rate Limiting** (`CacheService`).

### 3.6 Generasi Dokumen PDF Client-Side (`jsPDF` & `jsPDF-AutoTable`)
Pustaka `jsPDF` bersama plugin `jsPDF-AutoTable` memungkinkan pembentukan dokumen PDF formal A4 (Portrait dan Landscape) langsung di sisi peramban tanpa beban pemrosesan tambahan pada server.

---

## BAB IV — PERANCANGAN, IMPLEMENTASI, DAN PENGUJIAN SISTEM

### 4.1 Perbandingan Sistem Lama dan Sistem Baru

| Parameter | Sistem Lama (Manual) | Sistem Baru (v3.0 PWA Modular) |
| :--- | :--- | :--- |
| **Verifikasi Kehadiran** | Buku absensi kertas (rawan titip absen). | Validasi GPS Haversine dua lapis (client & server). |
| **Evaluasi Ketepatan Waktu** | Tidak terhitung otomatis. | Otomatis (*Lebih Awal*, *Tepat Waktu*, *Telat*, *Pulang Awal*, *Lupa Absen Pulang*) sesuai jadwal Senin–Jumat (`08:00–16:00`) & Sabtu (`08:00–12:00`). |
| **Pengingat Siswa Lalai** | Menghubungi manual satu per satu. | Otomatis di Inbox HRD (`wa.me` + link aplikasi) & Email otomatis terjadwal (`08:30`, `16:30`, Sabtu `12:30`). |
| **Retensi Data Alumni** | Dihapus manual (riwayat hilang) atau akun tetap aktif. | Fitur **`Selesai Magang`**: data & riwayat tetap utuh, akses login diblokir server. |
| **Pelaporan Bulanan** | Rekap manual 1–3 jam. | Export 2 jenis PDF formal 1-klik (< 5 detik). |

### 4.2 Arsitektur Sistem

```mermaid
flowchart LR
    User["Perangkat Siswa / Admin\n(Android, iOS, Desktop PWA)"] --> FE["Frontend Modular\n(index.html + css/ + 7 Modul js/)"]
    FE -->|GET lat,lng| Geo["/api/geocode\n(Nominatim + BigDataCloud)"]
    FE -->|POST JSON + sessionToken| Proxy["/api/presensi\n(CORS + Anti-SSRF + Secret)"]
    Proxy -->|HTTPS POST| GAS["Google Apps Script (Code.gs)\n(HMAC RBAC + Haversine + Trigger)"]
    GAS --> DB["Google Sheets (6 Sheet)\n& Google Drive (3 Folder)"]
    GAS --> Mail["Google MailApp\n(Email Pengingat Gratis)"]
```

### 4.3 Desain Basis Data dan Penyimpanan Cloud
Basis data dirancang pada **6 sheet terstruktur** di Google Sheets:
1. **`Master_PKL` (13 Kolom):** `NIM_NIS`, `Nama Lengkap`, `Asal Sekolah`, `Jurusan/Keahlian`, `URL Foto Profil`, `Status PKL` (`Aktif`/`Selesai`), `Status`, `UserName`, `Password` (`sha256$...`), `Cabang`, `Waktu Update`, `No_WhatsApp`, dan `Email`.
2. **`Admin` (14 Kolom):** `NPK_ID`, `Nama Lengkap`, `Jabatan`, `Divisi_Bagian`, `No_WhatsApp`, `Email`, `UserName`, `Password`, `Role_Akses`, `Cabang_Tugas`, `Status_Akun`, `URL Foto Profil`, `Waktu Dibuat`, `Terakhir Login`.
3. **`Log_Presensi` (12 Kolom):** Mencatat setiap transaksi Clock IN/OUT beserta koordinat GPS, jarak Haversine server, status geofence, dan URL foto bukti.
4. **`Log_Perizinan` (11 Kolom):** Mencatat pengajuan Sakit/Izin dengan `izinId` unik (`IZN-yyyyMMdd-HHmmss-XXX`), lampiran opsional, serta status persetujuan HRD.
5. **`Rekap_Bulanan` (7 Kolom):** Akumulasi total Hadir, Sakit, Izin, dan persentase kehadiran per peserta.
6. **`Config_Cabang` (9 Kolom):** Koordinat dan radius geofencing 5 cabang resmi.

Media foto dan dokumen disimpan terpisah pada **3 folder Google Drive** (`Foto_Presensi_PKL`, `Foto_Profil_PKL`, dan `Dokumen_SKD_PKL`).

### 4.4 Implementasi Fitur Utama
1. **Navigasi Responsif & Dukungan iOS:** Desktop Collapsible Sidebar (`#0F1B35`), Floating Glassmorphism Mobile Bottom Navbar dengan elevated center FAB, serta optimasi Safari iOS (`env(safe-area-inset-top)`, `-webkit-backdrop-filter`, `100dvh`, dan anti auto-zoom input).
2. **Autentikasi Beranimasi & Kontak Wajib:** Tombol login menampilkan animasi spinner verifikasi; registrasi mandiri dan tambah siswa mewajibkan Nomor WhatsApp aktif (≥ 9 digit) dan Email aktif dengan sinkronisasi dua arah.
3. **Presensi GPS & Ketepatan Waktu:** Layar konfirmasi kompak 1-kartu dengan peta radius geofencing, evaluasi otomatis `evaluateAttendancePunctuality()`, deteksi `Lupa Absen Pulang`, dan kartu mobile ber-aksen warna kiri konsisten.
4. **Inbox HRD, Pengingat Hibrida, & Selesai Magang:** Verifikasi Setujui/Tolak persisten, pengingat WA (`wa.me` + `{link}`) & Email otomatis yang hilang saat siswa sudah presensi/izin dan muncul kembali +30 menit setelah jam pulang (libur Minggu), tombol 1-klik **Selesai Magang**, serta toggle **Kartu | Tabel** dan **2 Modul Export PDF** (`exportRekapPDF` & `exportAllStudentsPDF`).

### 4.5 Pengujian Black-Box (*Black-Box Testing*)

| No | Skenario Pengujian | Aksi Uji | Ekspektasi Hasil | Hasil Aktual | Status |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **1** | Login Siswa & Admin + Animasi | Input NIM/NPK & sandi valid lalu klik Masuk | Muncul animasi loading *"Memverifikasi Akun..."*, masuk dashboard sesuai peran & terima `sessionToken` | Sesuai | **VALID** |
| **2** | Rate Limiting Login | Masukkan sandi salah 5× berturut-turut | Server menolak dengan `RATE_LIMITED` (kunci 5 menit) | Sesuai | **VALID** |
| **3** | Registrasi & Tambah Siswa Wajib WA/Email | Kirim form dengan WA < 9 digit atau email kosong; lalu kirim data valid | Input tidak valid ditolak; data valid tersimpan ke kolom L & M `Master_PKL` via `setValues()` tanpa error *typed column* | Sesuai | **VALID** |
| **4** | Sinkronisasi Profil 2 Arah | Ubah WA & Email dari Edit Profil maupun dari Sheets | Perubahan langsung tersinkronisasi dua arah di aplikasi & `Master_PKL` | Sesuai | **VALID** |
| **5** | Validasi Geofencing Dalam & Luar Radius | Lakukan Clock IN di dalam radius (≤ 150m) dan di luar radius | Dalam radius tercatat `VALID_IN`; di luar radius ditolak client & server (`OUT_OF_RADIUS`) | Sesuai | **VALID** |
| **6** | Evaluasi Ketepatan Waktu & Sabtu | Uji Clock IN (`07:45`, `08:00`, `08:20`) & Clock OUT (Rabu `15:40`, Sabtu `12:05`) | Tampil `Lebih Awal 15 mnt`, `Tepat Waktu`, `Telat 20 mnt`, `Pulang Awal 20 mnt`, & `Pulang Tepat (+5 mnt)` di Tabel, Kartu, & PDF | Sesuai | **VALID** |
| **7** | Deteksi Lupa Absen Pulang | Siswa memiliki Clock IN kemarin tanpa Clock OUT | Status otomatis berubah menjadi `Lupa Absen Pulang` di Rekap & PDF | Sesuai | **VALID** |
| **8** | Pengajuan Izin/Sakit & Approval Persisten | Ajukan 2 izin di hari sama, lalu Admin klik Setujui & reload | Terbentuk `izinId` unik; status `Disetujui HRD` tetap tersimpan & tampil di kolom Verifikasi Rekap | Sesuai | **VALID** |
| **9** | Pengingat WA & Email Otomatis (+30 mnt) | Siswa absen masuk; cek setelah `16:30` / Sabtu `12:30`; cek hari Minggu | Hilang setelah absen masuk; muncul `Belum Pulang +30 mnt` + kirim email otomatis lewat jam pulang; libur otomatis di hari Minggu | Sesuai | **VALID** |
| **10** | Status Selesai Magang & Blokir Login | Admin tandai siswa `Selesai`, lalu siswa mencoba login | Login ditolak (`INTERNSHIP_COMPLETED`), sesi aktif di-logout, namun seluruh data & riwayat tetap tersimpan | Sesuai | **VALID** |
| **11** | Export Rekap PDF & Master Data PDF | Unduh Rekap Presensi PDF dan Download Data Siswa PDF | Terunduh 2 file PDF formal A4 (Portrait & Landscape) lengkap dengan Ketepatan Waktu, kontak, `H/S/I`, dan tanda tangan | Sesuai | **VALID** |
| **12** | Proteksi RBAC & Sanitasi XSS | Kirim `approve_izin` tanpa token Admin & input tag `<script>` pada Alasan | Ditolak `UNAUTHORIZED`; tag `<script>` ter-escape aman sebagai teks biasa | Sesuai | **VALID** |

### 4.6 Ringkasan Audit dan Penguatan Keamanan
Hasil audit statis menyeluruh (`full_audit.js`) terhadap seluruh kode sumber mengonfirmasi **0 error sintaks**, **0 fungsi duplikat**, **0 handler event hilang**, **12/12 kecocokan kontrak API frontend–backend**, dan **0 akses DOM null tanpa guard**, serta penerapan 10 lapis kontrol keamanan (Zero Hardcoded Secrets/Data Personal, Salted SHA-256, HMAC-SHA256 RBAC, Rate Limiting, Server-Side Haversine, Blokir Alumni `INTERNSHIP_COMPLETED`, Anti-SSRF, Anti-XSS, CORS ketat, dan pembersihan sesi saat logout).

---

## BAB V — PENUTUP

### 5.1 Kesimpulan
1. Sistem Presensi PKL berbasis PWA Modular dan Serverless berhasil dirancang, dibangun, dan dioperasikan untuk 5 cabang resmi PT Astra International Tbk – Daihatsu DSO Lampung tanpa biaya sewa server bulanan.
2. Pemecahan kode menjadi `index.html`, `css/styles.css`, dan 7 modul `js/01–07` menghasilkan struktur proyek profesional yang mudah dirawat dan responsif pada perangkat Android, iOS Safari, maupun Desktop.
3. Implementasi geofencing Haversine dua lapis, evaluasi ketepatan waktu otomatis (Senin–Jumat vs Sabtu), pengingat hibrida WhatsApp/Email terjadwal, fitur retensi data alumni (`Selesai Magang`), keamanan 10 lapis, serta 2 modul pelaporan PDF formal seluruhnya lolos pengujian *Black-Box Testing* (12/12 skenario **VALID**).

### 5.2 Saran Pengembangan
1. Menambahkan sheet opsional `Hari_Libur` di Google Sheets agar HRD dapat memasukkan daftar tanggal merah nasional dan cuti bersama sehingga pengingat otomatis libur pada tanggal tersebut.
2. Menambahkan modul **Logbook Kegiatan Harian PKL** agar jurnal praktik bengkel peserta dapat diekspor bersama rekap presensi bulanan.
3. Mengembangkan grafik analitik tren kedisiplinan bulanan per cabang dan per sekolah mitra pada Dashboard HRD.

---

## DAFTAR PUSTAKA

1. Google Developers. (2025). *Google Apps Script Reference: SpreadsheetApp, DriveApp, MailApp, PropertiesService, & Script Triggers*. Diakses dari https://developers.google.com/apps-script
2. Mozilla Developer Network (MDN). (2025). *Progressive Web Apps (PWAs), Service Worker API, & Geolocation API*. Diakses dari https://developer.mozilla.org
3. Leaflet. (2024). *Leaflet — An Open-Source JavaScript Library for Mobile-Friendly Interactive Maps (v1.9.4)*. Diakses dari https://leafletjs.com
4. OWASP Foundation. (2024). *OWASP Top Ten Web Application Security Risks & Cross-Site Scripting (XSS) Prevention Cheat Sheet*. Diakses dari https://owasp.org
5. Vercel Documentation. (2025). *Vercel Serverless Functions & Edge Network Configuration*. Diakses dari https://vercel.com/docs
6. Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). New York: McGraw-Hill Education.
7. Sinnott, R. W. (1984). *Virtues of the Haversine*. Sky and Telescope, 68(2), 159.

---

## DAFTAR LAMPIRAN

- **Lampiran 1:** Dokumen Spesifikasi Produk (`docs/PRD_PRESENSI_PKL.md`).
- **Lampiran 2:** Blueprint Teknis, Diagram Arsitektur, & SOP Serah Terima (`docs/BLUEPRINT_PRESENSI_PKL.md`).
- **Lampiran 3:** Tangkapan Layar Antarmuka Aplikasi (Beranda, Presensi GPS, Data Siswa PKL Kartu/Tabel, Inbox & Pengingat WA/Email, Rekap & Ketepatan Waktu, Pengaturan).
- **Lampiran 4:** Contoh Hasil Unduhan Laporan Rekap Presensi PDF (A4 Portrait) & Master Data Siswa PKL PDF (A4 Landscape).
- **Lampiran 5:** Struktur Basis Data Google Sheets (6 Sheet) & Daftar Menu Automasi `🚀 Daihatsu Presensi`.
