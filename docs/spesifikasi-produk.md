# 📍 Dokumen Spesifikasi Produk (PRD), Monograf Penelitian, & Panduan Pembangunan Sistem Menyeluruh
## Sistem Presensi PKL Geofencing, Evaluasi Ketepatan Waktu, Pengingat Otomatis, & Monitoring Multi-Cabang (Astra Daihatsu DSO Lampung)

> **Klasifikasi Dokumen:** Spesifikasi Kebutuhan Produk (*Product Requirements Document*), Monograf Teknis Arsitektur Perangkat Lunak, Kamus Modul & Basis Data, Naskah Akademik Penelitian/PKL (Bab I–V), & *Step-by-Step Development Blueprint* (12 Langkah Lengkap)  
> **Sasaran Pembaca:** Manajemen PT Astra International Tbk – Daihatsu Sales Operation (DSO) Lampung, HRD & Personalia (PIC PKL), Kepala Bengkel (*Workshop Head*), Peserta PKL (Siswa SMK / Mahasiswa), Peneliti / Dosen Pembimbing, & Tim Pengembang Perangkat Lunak  
> **Status & Versi Sistem:** **Produksi Operasional — Versi 3.0 Enterprise Modular Edition (PWA Cache `presensi-pkl-v131`)**  
> **Cakupan Wilayah:** 5 Cabang Resmi Astra Daihatsu DSO Lampung (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`)  

---

# 📘 BAGIAN I: SPESIFIKASI PRODUK (PRD) & KAJIAN ARSITEKTUR TEKNIS

## 1. Ringkasan Eksekutif (Executive Summary)

### 1.1 Latar Belakang & Rasionalisasi Pengembangan Sistem
Pengelolaan peserta Praktik Kerja Lapangan (PKL) — baik siswa Sekolah Menengah Kejuruan (SMK) bidang otomotif/teknik maupun mahasiswa perguruan tinggi — di lingkungan bengkel dan dealer **PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung** mencakup 5 cabang operasional yang tersebar di beberapa kabupaten/kota di Provinsi Lampung. Pada pola administrasi konvensional yang bergantung pada buku presensi fisik di pos bengkel dan pelaporan izin/sakit melalui pesan instan pribadi, muncul lima permasalahan operasional utama:

1. **Ketidakabsahan Spasial Kehadiran:** Tanda tangan pada buku absensi kertas tidak memverifikasi keberadaan fisik peserta di lokasi workshop pada waktu masuk, sehingga membuka celah titip absen dan manipulasi jam kehadiran.
2. **Ketiadaan Evaluasi Disiplin Waktu Secara Kuantitatif:** Keterlambatan masuk kerja, kepulangan lebih awal (termasuk perbedaan aturan jam pulang Senin–Jumat `16:00` dan Sabtu `12:00`), serta kelalaian peserta yang lupa melakukan absen pulang tidak tercatat dan tidak terkalkulasi secara otomatis.
3. **Proses Pengingat & Verifikasi Perizinan Tidak Terpusat:** HRD tidak memiliki daftar *real-time* peserta yang belum presensi masuk atau belum presensi pulang, serta harus melacak bukti izin/sakit secara manual dari riwayat percakapan yang terpencar.
4. **Risiko Kehilangan Data Saat Masa Magang Berakhir:** Penghapusan manual data peserta yang telah selesai magang berisiko menghilangkan arsip riwayat kehadiran, sementara membiarkan akun tetap aktif menimbulkan celah akses tidak sah.
5. **Tingginya Beban Rekapitulasi Bulanan & Pelaporan:** Penyusunan laporan rekap presensi bulanan dan daftar master peserta lintas 5 cabang secara manual memakan waktu berjam-jam dan rentan terhadap kesalahan perhitungan (*human error*).

Untuk menjawab seluruh kebutuhan tersebut, dirancang dan dibangun **Sistem Presensi PKL – Daihatsu DSO LAMPUNG (Versi 3.0)** berbasis **Progressive Web App (PWA)** dengan arsitektur **Modular Serverless Tiga Lapis** (*Modular Frontend PWA di Vercel + Vercel Serverless Reverse Proxy + Google Apps Script Cloud Backend dengan Google Sheets & Google Drive*) yang beroperasi **100% tanpa biaya sewa server bulanan (Rp 0/bulan)**.

### 1.2 Sepuluh Pilar Keunggulan Sistem (Versi 3.0 Enterprise Modular Edition)
1. **Arsitektur Kode Modular Profesional (Zero Bundler Overhead):** Seluruh kode antarmuka dipecah secara terstruktur ke dalam `index.html` (2.540 baris murni struktur UI & modal), `css/styles.css` (158 baris styling khusus), dan **7 modul JavaScript terurut (`js/01-config-state.js` s.d. `js/07-auth-crud-controls.js`)** dengan ukuran tiap file di bawah 1.600 baris sehingga mudah dibaca, diaudit, dikembangkan, dan di-cache secara efisien oleh Service Worker (`sw.js` v131).
2. **Validasi Geofencing GPS Dua Lapis (Client & Server-Side Haversine):** Jarak fisik peserta ke titik pusat cabang dihitung dengan rumus geodesik Haversine baik di browser (untuk umpan balik instan di peta Leaflet) maupun dihitung ulang secara mutlak di server (`Code.gs`) terhadap parameter `Config_Cabang` guna mencegah bypass melalui *DevTools*.
3. **Mesin Evaluasi Ketepatan Waktu Otomatis (`evaluateAttendancePunctuality`):** Menghitung selisih waktu dalam menit dan jam secara otomatis berdasarkan patokan resmi (**Masuk `08:00`**, **Pulang Senin–Jumat `16:00`**, **Pulang Sabtu `12:00`**) menjadi label **`Lebih Awal X mnt/jam`**, **`Tepat Waktu`**, **`Telat X mnt/jam`**, **`Pulang Awal X mnt/jam`**, **`Pulang Tepat`**, serta deteksi otomatis **`Lupa Absen Pulang`** (`LUPA_OUT`) untuk tanggal lampau tanpa Clock OUT.
4. **Sistem Pengingat Kehadiran Hibrida (WhatsApp `wa.me` + Email Otomatis Gratis `MailApp`):**
   - Daftar pengingat di Inbox HRD **otomatis menghilang** begitu siswa sudah melakukan Clock IN (sebelum batas pulang + 30 menit), sudah lengkap IN & OUT, atau sedang mengajukan Izin/Sakit aktif.
   - Apabila melewati **30 menit setelah jam pulang** (**≥ `16:30 WIB`** Senin–Jumat, **≥ `12:30 WIB`** Sabtu) dan siswa belum Clock OUT, pengingat **`Belum Pulang +30 mnt`** muncul kembali beserta pemicuan **Email pengingat pulang otomatis** dan tombol **WhatsApp (`wa.me`)** yang menyertakan tautan langsung `{link}` aplikasi PWA.
   - **Jadwal Server Mandiri (`Time-Driven Trigger`):** Google Apps Script menjalankan pengecekan otomatis setiap 30 menit untuk mengirim email pengingat **Masuk (`08:30 WIB`)** dan **Pulang (`16:30 WIB` / Sabtu `12:30 WIB`)** dengan proteksi anti-duplikat harian (`PropertiesService`), otomatis libur di hari Minggu, serta melewati siswa Izin/Sakit dan siswa berstatus Selesai PKL.
5. **Manajemen Siklus Hidup Peserta (`Selesai Magang` & Retensi Data Penuh):** Admin HRD dapat menandai peserta sebagai **`Selesai PKL`** dalam 1 klik (`set_student_status`). Seluruh data identitas, log presensi, perizinan, dan rekap PDF tetap tersimpan utuh sebagai arsip perusahaan, namun **akses login diblokir mutlak di server (`INTERNSHIP_COMPLETED`)**, sesi siswa yang masih aktif otomatis di-logout saat sinkronisasi, dan akun dikecualikan dari pengingat harian.
6. **Validasi Kontak Wajib & Sinkronisasi Profil Dua Arah:** Formulir Registrasi Mandiri maupun Modal Tambah Siswa Admin mewajibkan **Nomor WhatsApp Aktif** (validasi minimal 9 digit) dan **Email Aktif** (validasi regex). Seluruh perubahan dari Google Sheets maupun dari menu **Edit Informasi Profil** tersinkronisasi dua arah ke kolom `No_WhatsApp` & `Email` di `Master_PKL` (13 kolom) menggunakan metode `setValues()` yang aman terhadap *Google Sheets Typed Table*.
7. **Dua Modul Export PDF Formal Monokrom (`jsPDF` + `AutoTable`):**
   - **Export Rekap Presensi (A4 Portrait):** Mendukung filter Bulan, Tahun, Siswa (individu atau seluruh siswa), dan Kategori; memuat 8 kolom termasuk **`Ketepatan`** dan tanda tangan 2 pihak (**Kepala Bengkel** & **HRD / Personalia**).
   - **Export Master Data Seluruh Siswa PKL (A4 Landscape):** Memuat seluruh peserta PKL lengkap dengan NIM/NISN, Sekolah & Jurusan, Cabang, No. WhatsApp, Email, Ringkasan Kehadiran (`H/S/I`), Status (`Aktif`/`Selesai`), dan blok tanda tangan resmi.
8. **Antarmuka Enterprise Modern (Desktop & Mobile-First):**
   - **Collapsible Desktop Sidebar (`#0F1B35`)** dengan persistensi state, resize peta otomatis, dan badge notifikasi merah Inbox (`#nav-izin-badge`).
   - **Floating Glassmorphism Mobile Bottom Navbar** dengan *elevated center FAB* (**Presensi** untuk Siswa, **Inbox + Counter Badge** untuk HRD Admin).
   - **Toggle Tampilan `Kartu | Tabel`** di halaman **Data Siswa PKL** maupun **Rekap**, animasi loading verifikasi login, serta **Global Custom UI Engine** (pengganti dropdown, date/time picker, alert, dan confirm bawaan OS).
9. **Keamanan Aplikasi 10 Lapis & Kebersihan Data Publik:** Zero hardcoded credentials/tokens/data personal di frontend, HMAC-SHA256 Signed Session Token, Salted SHA-256 hashing, Login Rate Limiting, Server-Side Haversine, Anti-SSRF Proxy, Proteksi Stored XSS, CORS ketat, serta penyeragaman terminologi **NPK** (*Nomor Pokok Karyawan*).
10. **Zero-Cost Serverless PWA Standalone:** Dapat dipasang langsung ke layar utama smartphone Android/iOS melalui Service Worker (`sw.js` v131) yang meng-cache seluruh aset modular (`index.html`, `css/styles.css`, 7 modul `js/*.js`, `Image/*`) sambil membypass cache khusus rute `/api/`.

---

## 2. Perbandingan: Sistem Konvensional vs. Sistem Presensi PKL v3.0

| Aspek Operasional | Sistem Konvensional (Sebelumnya) | Sistem Presensi PKL v3.0 (Modular PWA + Serverless) |
| :--- | :--- | :--- |
| **Pencatatan Kehadiran Harian** | Tanda tangan buku absensi kertas; rawan titip absen & manipulasi jam. | **Presensi Digital GPS Geofencing (< 10 Detik)** dengan validasi Haversine di HP & server. |
| **Evaluasi Ketepatan Waktu** | Tidak ada kalkulasi keterlambatan/pulang awal secara sistematis. | **Otomatis & Objektif:** *Lebih Awal*, *Tepat Waktu*, *Telat*, *Pulang Awal*, & *Lupa Absen Pulang* sesuai jadwal Senin–Jumat (`08:00–16:00`) dan Sabtu (`08:00–12:00`). |
| **Pengingat Siswa Belum Absen** | HRD memeriksa & mengirim chat satu per satu secara manual. | **Pengingat Hibrida Otomatis:** WhatsApp (`wa.me` + link aplikasi) & Email otomatis (`08:30`, `16:30`, Sabtu `12:30`), otomatis hilang saat siswa sudah presensi/izin. |
| **Pengelolaan Alumni PKL** | Data dihapus manual sehingga riwayat hilang, atau dibiarkan tanpa kontrol akses. | **Status `Selesai PKL`:** 100% data historis & rekap tetap aman, akses login diblokir server & sesi aktif di-logout otomatis. |
| **Pengajuan & Verifikasi Izin** | Chat WhatsApp pribadi yang mudah tenggelam & tidak terekap. | **Inbox Persetujuan HRD** dengan `izinId` unik, lampiran bukti opsional di Google Drive, dan status sinkron ke Rekap (`Disetujui/Menunggu/Ditolak HRD`). |
| **Pembuatan Laporan PDF** | Hitung manual 1–3 jam di akhir periode PKL. | **2 Laporan PDF Formal 1-Klik (`jsPDF AutoTable`):** Rekap Presensi (A4 Portrait) & Master Data Seluruh Siswa PKL (A4 Landscape). |
| **Struktur & Pemeliharaan Kode** | Sulit dirawat jika seluruh kode menumpuk dalam satu file besar. | **Modular Enterprise (`index.html`, `css/styles.css`, 7 modul `js/01–07`, `api/`, `docs/`, `scripts/`)**. |
| **Biaya Operasional Server** | Membutuhkan biaya VPS/hosting bulanan. | **Rp 0 / Bulan** (Vercel Serverless + Google Workspace). |

---

## 3. Struktur Hak Akses Berjenjang (RBAC) & Matriks Wewenang

Sistem menerapkan **Role-Based Access Control (RBAC)** dua tingkat yang ditegakkan pada sisi server menggunakan **HMAC-SHA256 Signed Session Token**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│            STRUKTUR HAK AKSES SISTEM PRESENSI PKL ASTRA DAIHATSU LAMPUNG               │
├──────────────────────────────────────────┬─────────────────────────────────────────────┤
│ 1. ADMIN / HRD & PERSONALIA (PIC PKL)    │ • Pengawas sentral seluruh 5 cabang Lampung │
│    (Role: admin • Sheet: Admin • NPK_ID) │ • Dashboard KPI 5 cabang & Live Feed harian │
│                                          │ • Inbox Persetujuan Izin/Sakit + Pengingat  │
│                                          │   WA (wa.me) & Email Otomatis               │
│                                          │ • Kelola Data PKL (Kartu/Tabel), Tambah,    │
│                                          │   Selesai Magang, Hapus, & Download Data PDF│
│                                          │ • Input Presensi Manual HR & Kalibrasi GPS  │
│                                          │ • Rekap Seluruh/Per Siswa & Export PDF      │
├──────────────────────────────────────────┼─────────────────────────────────────────────┤
│ 2. PESERTA PKL (SISWA SMK / MAHASISWA)   │ • Terdaftar pada salah satu dari 5 cabang   │
│    (Role: student • Sheet: Master_PKL)   │ • Data terisolasi (hanya profil & log diri) │
│                                          │ • Presensi Masuk (IN) & Pulang (OUT) GPS    │
│                                          │ • Pengajuan Izin & Sakit (lampiran opsional)│
│                                          │ • Lihat Rekap & Ketepatan Waktu pribadi     │
│                                          │ • Edit Profil (WA/Email/Foto) & Ubah Sandi  │
│                                          │ • TERBLOKIR OTOMATIS bila status = Selesai  │
└──────────────────────────────────────────┴─────────────────────────────────────────────┘
```

### 3.1 Matriks Wewenang Operasional (Authority Matrix)

| Fitur / Endpoint Aksi | Admin / HRD (`admin`) | Peserta PKL (`student`) | Mekanisme Proteksi Server (`Code.gs`) |
| :--- | :---: | :---: | :--- |
| **Login & Verifikasi (`login_user`)** | ✅ Via `NPK_ID` / Username / Email | ✅ Via `NIM` / Username / Nama | Salted SHA-256 + Rate Limit 5×/5 mnt + Blokir `Selesai` (`INTERNSHIP_COMPLETED`). |
| **Registrasi Peserta (`register_siswa`)** | ✅ Via Modal Tambah Siswa | ✅ Registrasi Mandiri (Wajib WA & Email) | Validasi WA ≥ 9 digit & Email; role terkunci `student`; simpan aman via `setValues()`. |
| **Presensi GPS (`presensi`)** | ➖ (Via `presensi_manual`) | ✅ Wajib di dalam Radius Cabang | Re-kalkulasi Haversine server terhadap `Config_Cabang`. |
| **Pengajuan Izin/Sakit (`izin_sakit`)** | ➖ (Sebagai Verifikator) | ✅ Lampiran Opsional ≤ 2 MB | `izinId` unik `IZN-yyyyMMdd-HHmmss-XXX`; simpan lampiran ke Drive. |
| **Verifikasi Inbox (`approve_izin`)** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; pencocokan `izinId + tanggal + nim`. |
| **Kirim Email Pengingat (`send_email_reminder`)** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; kirim via `MailApp.sendEmail()`. |
| **Ubah Status Selesai Magang (`set_student_status`)** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`; ubah kolom F `Master_PKL` tanpa hapus riwayat. |
| **Hapus Siswa (`delete_siswa`)** | ✅ **Khusus Admin** | ❌ **Ditolak Server** | Wajib `authSession.isAdmin`. |
| **Kalibrasi & Radius Cabang (`save_branch_config`)** | ✅ **Khusus Admin** | ❌ **Disembunyikan & Ditolak** | Wajib `authSession.isAdmin`; sinkron ke `Config_Cabang`. |
| **Sinkronisasi Data (`get_admin_data`)** | ✅ Seluruh 5 Cabang | ✅ Terisolasi NIM Sendiri | Server memaksa scope siswa jika bukan token Admin valid. |
| **Edit Profil & Sandi (`update_profil`)** | ✅ Sinkron ke `Admin` | ✅ Sinkron 2 Arah ke `Master_PKL` | Memperbarui `No_WhatsApp` & `Email` ke kolom L & M; proteksi RBAC sheet `Admin`. |

---

## 4. Arsitektur Tiga Lapis & Alur Kerja Operasional

### 4.1 Diagram Arsitektur Sistem Tiga Lapis (v3.0 Modular)

```mermaid
flowchart TD
    subgraph Client["1. LAPISAN CLIENT — MODULAR PWA (VERCEL STATIC)"]
        HTML["index.html (2.540 baris: Struktur UI & Modal)"]
        CSS["css/styles.css (Sidebar Collapse, Glassmorphism Nav, Print)"]
        JS["7 Modul js/01..07 (Config, Map/GPS, Camera, Rekap, PDF, HRD, Auth/Controls)"]
        SW["sw.js v131 (Pre-cache HTML/CSS/JS/Image, Bypass /api/)"]
    end

    subgraph Gateway["2. LAPISAN GATEWAY — VERCEL SERVERLESS FUNCTIONS"]
        Proxy["api/presensi.js\n(Strict CORS, Anti-SSRF GAS Whitelist, Secret Injector)"]
        GeoAPI["api/geocode.js\n(Nominatim OSM + BigDataCloud Fallback + Plus Code)"]
    end

    subgraph Server["3. LAPISAN BACKEND — GOOGLE APPS SCRIPT (Code.gs)"]
        Sec["Keamanan & Sesi\n(Salted SHA-256, Rate Limit, HMAC-SHA256 RBAC, Blokir Selesai PKL)"]
        Hav["Server-Side Geofencing (Haversine vs Config_Cabang)"]
        Router["REST Action Router (12 Action Endpoints)"]
        Cron["Time-Driven Trigger (Setiap 30 Menit)\nEmail Otomatis Masuk 08:30 & Pulang 16:30 / Sabtu 12:30"]
    end

    subgraph Data["4. LAPISAN BASIS DATA & MEDIA (GOOGLE WORKSPACE)"]
        DB1[("Master_PKL (13 Kolom)\nNIM..Waktu Update + No_WhatsApp + Email")]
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

### 4.2 Diagram Alur Kerja Operasional (SOP Siswa PKL & Admin HRD)

```mermaid
flowchart TD
    Start([Pengguna Membuka PWA Presensi PKL]) --> Login[Login + Animasi Loading via /api/presensi -> GAS login_user]
    Login --> AuthCheck{Verifikasi SHA-256, Rate Limit & Status PKL}
    AuthCheck -->|Sandi Salah / >= 5x| Reject[Pesan Error / Kunci 5 Menit]
    AuthCheck -->|Status = Selesai| BlockAlumni[Tolak INTERNSHIP_COMPLETED: Masa PKL Selesai]
    AuthCheck -->|Valid| IssueToken[Server Terbitkan HMAC-SHA256 sessionToken]
    IssueToken --> RoleCheck{Peran Akun?}

    RoleCheck -->|Siswa PKL| StudentDash[Beranda Siswa + Peta Radius Cabang]
    StudentDash --> ActStudent{Aktivitas Siswa}
    ActStudent -->|Presensi| GPSCheck[Cek GPS & Peta Radius Kompak]
    GPSCheck --> ServerGeo{Validasi Haversine Server}
    ServerGeo -->|Di Luar Radius IN| BlockGeo[Tolak OUT_OF_RADIUS]
    ServerGeo -->|Valid| SaveAbsen[Simpan Log_Presensi + Hitung Ketepatan Waktu]
    ActStudent -->|Izin / Sakit| FormIzin[Form Kategori, Tanggal, Alasan & Lampiran Opsional]
    FormIzin --> SaveIzin[Simpan Log_Perizinan: izinId Unik, Status Pending]

    RoleCheck -->|Admin HRD| AdminDash[Beranda Admin + Sidebar Collapsible + Floating Inbox FAB]
    AdminDash --> ActAdmin{Aktivitas HRD}
    ActAdmin -->|Inbox & Pengingat| ApproveRemind[Setujui/Tolak Izin + Pengingat WA wa.me & Email Otomatis]
    ActAdmin -->|Data Siswa PKL| ManagePKL[Kartu/Tabel + Tambah + Selesai Magang + Download Data PDF]
    ActAdmin -->|Rekap & PDF| ExportPDF[Filter Bulan/Tahun/Siswa + Ketepatan Waktu + Download Rekap PDF]
    ActAdmin -->|Geofencing| SaveGeo[Kalibrasi Titik & Radius 5 Cabang -> Sync Config_Cabang]
```

---

## 5. Spesifikasi Fungsional Rinci Seluruh Modul Aplikasi

### 5.1 Navigasi Global, Tata Letak, & Autentikasi
- **Desktop Collapsible Sidebar (`#sidebar`):** Panel navigasi warna Navy korporat (`#0F1B35`) dengan tombol collapse yang menyimpan preferensi ke `localStorage`, otomatis memicu `map.invalidateSize()` agar peta Leaflet tetap proporsional, serta menampilkan badge counter merah (`#nav-izin-badge`) untuk permohonan izin berstatus *Pending*.
- **Floating Glassmorphism Mobile Bottom Navbar (`#mobile-bottom-nav`):** Navigasi bawah mengambang bergaya *glassmorphism* (`backdrop-filter: blur`) dengan tombol pusat mengambang (*elevated center FAB*) berwarna biru:
  - *Siswa PKL:* `Beranda` | `Izin/Sakit` | **`[Presensi]`** | `Rekap` | `Pengaturan`.
  - *Admin HRD:* `Beranda` | `Data PKL` | **`[Inbox + Red Counter Badge]`** | `Rekap` | `Pengaturan`.
- **Autentikasi & Registrasi (`js/07-auth-crud-controls.js`):**
  - *Login:* Mendukung input **NIM / NPK / Username**; tombol **Masuk Aplikasi** (`#btn-submit-login`) menampilkan spinner animasi `"Memverifikasi Akun..."` dan mengunci input selama permintaan berlangsung, lalu menampilkan centang `"Berhasil! Membuka Beranda..."`.
  - *Registrasi Mandiri & Tambah Siswa:* Mewajibkan **Nomor WhatsApp Aktif** (validasi minimal 9 digit angka) dan **Email Aktif** (validasi regex `nama@domain.com`), disertai catatan bahwa keduanya digunakan untuk pengingat presensi HRD.

### 5.2 Tab 1: Beranda (Enterprise Corporate Dashboard)
- **Hero Banner Responsif:** Menampilkan `Image/Picture-Hero.png` utuh tanpa terpotong pada mobile (`w-full h-auto`) dan proporsional pada desktop (`md:h-52 lg:h-[250px] xl:h-[270px]`).
- **4 Kartu KPI Dinamis (`tabular-nums`):** Kartu bergradasi pastel lembut dengan ikon watermark di desktop (disederhanakan di mobile agar bersih dan bebas bayangan berlebih).
- **Peta Geofencing Interaktif (`#live-geofence-map`) & Riwayat Terkini:** Peta Leaflet + Google Maps Roadmap dengan marker Daihatsu, lingkaran radius aktif, tombol fokus **Bengkel** & **Posisi Saya**, serta status Presensi Hari Ini (Siswa) atau *live feed* kehadiran siswa (Admin).

### 5.3 Tab 2: Presensi (Siswa) & Data Siswa PKL (Admin)
- **Alur Presensi Siswa (`js/03-navigation-camera.js`):**
  - *Sub-Screen 1 (Overview):* Jam digital WIB live, kartu status Jam Masuk & Jam Selesai, status GPS, dan tombol Presensi.
  - *Sub-Screen 2 (Konfirmasi Kompak):* Header terpadu dalam 1 kartu atas (Tombol Kembali + Judul + Badge Live GPS + Waktu & Tanggal Kerja) tanpa ruang kosong berlebih, diikuti peta radius geofencing, alamat *reverse geocoding* + Plus Code, dan tombol Konfirmasi.
- **Data Siswa PKL Admin (`js/06-admin-hrd.js`):**
  - 4 kartu statistik (Total PKL, Hadir Hari Ini, Izin/Sakit, Sekolah Mitra).
  - **Toggle `Kartu | Tabel` (`setAdminStudentsViewMode`):** Mode Kartu menampilkan kartu individual membulat (`rounded-2xl`) dengan jurusan penuh, kontak WA/Email, status kehadiran 1 baris rapat (`Shift • IN 10:27`), dan 4 tombol aksi; Mode Tabel menampilkan tabel lengkap bergulir horizontal (termasuk kolom **Kontak WA & Email**).
  - **Tombol Aksi Per Siswa:** *Lihat Rekap* (`eye`), *Absensi Manual HR* (`calendar-plus`), **Tandai Selesai Magang / Aktifkan Kembali** (`user-x` / `user-check`), dan *Hapus Siswa* (`trash-2`).
  - **Tombol `Download Data PDF` (`exportAllStudentsPDF`):** Mengunduh laporan PDF A4 Landscape monokrom seluruh peserta PKL lengkap dengan kontak WA/Email, cabang, ringkasan `H/S/I`, dan status (`Aktif`/`Selesai`).

### 5.4 Tab 3: Izin/Sakit (Siswa) & Inbox Persetujuan + Pengingat (Admin)
- **Form Izin/Sakit Siswa:** Pilihan kategori **Sakit** (ikon `stethoscope`) atau **Izin Keperluan**, Custom Date Picker, alasan wajib, dan lampiran opsional (JPG/PNG/PDF ≤ 2 MB).
- **Inbox Persetujuan Admin:** Filter status (`Semua`, `Menunggu`, `Disetujui`, `Ditolak`), preview lampiran, dan tombol **Setujui / Tolak** yang menunggu konfirmasi server (`approve_izin`) agar persisten saat reload.
- **Panel Pengingat Presensi Hari Ini (`renderAdminAttendanceReminders`):**
  - Menampilkan siswa aktif yang **Belum Absen Masuk**; **otomatis menghilang** begitu siswa sudah Clock IN (sebelum batas pulang + 30 mnt), sudah lengkap IN & OUT, atau sedang memiliki Izin/Sakit aktif.
  - Setelah melewati **30 menit dari jam pulang** (**≥ `16:30 WIB`** Senin–Jumat, **≥ `12:30 WIB`** Sabtu) bagi siswa yang belum Clock OUT, pengingat **`Belum Pulang +30 mnt`** muncul kembali dan otomatis mengirim **Email Pengingat Pulang** 1×/hari (`triggerAutoOverdueClockOutEmail`).
  - Tombol **WhatsApp (`wa.me`)** menyiapkan pesan berformat tebal & paragraf rapi dilengkapi tautan langsung `{link}` aplikasi PWA (otomatis menormalisasi `08...` maupun `8...` menjadi `628...`), serta tombol **Atur Template WA** & **Reset**.

### 5.5 Tab 4: Rekap Kehadiran, Ketepatan Waktu, & Export PDF
- **Filter Multi-Dimensi:** Filter **Bulan**, **Tahun**, **Siswa** (Admin), dan **Kategori** (`Semua`, `Hadir`, `Sakit`, `Izin`), plus 4 kartu metrik dan toggle **Kartu | Tabel**.
- **Kolom `Ketepatan Waktu` (`evaluateAttendancePunctuality`):**
  - *Masuk (`08:00`):* `Lebih Awal X mnt/jam` (Hijau), `Tepat Waktu` (Biru), `Telat X mnt/jam` (Merah).
  - *Pulang (`16:00` Senin–Jumat; `12:00` Sabtu):* `Pulang Awal X mnt/jam` (Oranye), `Pulang Tepat` (Abu-abu).
  - *Lupa Absen Pulang:* Hari lampau tanpa Clock OUT otomatis ditandai **`Lupa Absen Pulang`**.
- **Kartu Mobile Rekap:** Setiap kartu terpisah rapi (`rounded-2xl`) dengan garis warna kiri individual (`style.borderLeft`) sesuai status sehingga konsisten pada seluruh kartu.
- **Export Rekap PDF (`exportRekapPDF`):** Menggunakan **jsPDF + AutoTable** (A4 Portrait Monokrom) 8 kolom termasuk **`Ketepatan`**, kop resmi Astra Daihatsu, kotak info dinamis (1 siswa / seluruh siswa), dan tanda tangan 2 pihak (**Kepala Bengkel** & **HRD / Personalia** sesuai nama Admin yang login).

### 5.6 Tab 5: Pengaturan & Profil
- Susunan vertikal bersih (`max-w-5xl`): **Kartu Identitas Digital (NPK/NIM)** → **Kalibrasi Lokasi & Radius 5 Cabang (Admin)** → **Instalasi PWA** → **Keamanan (Ubah Kata Sandi) & Keluar Akun** (tombol full-width bertumpuk vertikal).
- **Sinkronisasi 2 Arah Edit Profil:** Perubahan `No_WhatsApp`, `Email`, nama, instansi, jurusan, dan foto profil terkompresi `256px` langsung tersimpan ke `Master_PKL` / `Admin` dan terpantul balik pada refresh/login.

---

## 6. Kamus Lengkap Direktori Kode Program & Peta Fungsi Per Modul

### 6.1 Struktur Direktori Repositori (v3.0 Modular)
```text
presensi-pkl/
├── api/
│   ├── geocode.js                  # Reverse geocoding alamat jalan & Google Plus Code
│   └── presensi.js                 # Reverse proxy aman ke Google Apps Script (Anti-SSRF & CORS)
├── css/
│   └── styles.css                  # 158 baris: custom CSS, glassmorphism navbar, print styles
├── docs/
│   └── spesifikasi-produk.md       # Dokumen PRD, monograf penelitian, & blueprint ini
├── Image/                          # Ikon PWA (192/512/maskable/apple), Logo Daihatsu, Hero Banner
├── js/
│   ├── 01-config-state.js          # 1.305 baris: Dialog/Toast, XSS helpers, 5 cabang, state & sync DB
│   ├── 02-init-map-gps.js          # 692 baris: DOMContentLoaded, Leaflet map, Haversine, GPS checker
│   ├── 03-navigation-camera.js     # 735 baris: switchTab, sidebar collapse, kamera selfie & submit absen
│   ├── 04-izin-rekap.js            # 1.205 baris: Izin/Sakit, KPI, punctuality evaluator, Rekap tabel/kartu
│   ├── 05-settings-pdf.js          # 978 baris: kalibrasi bengkel, profil/sandi, Export Rekap PDF
│   ├── 06-admin-hrd.js             # 1.579 baris: HRD role, Data PKL, Selesai Magang, Data PDF, Inbox, WA/Email
│   └── 07-auth-crud-controls.js    # 1.188 baris: Login/Register, CRUD siswa, Custom Dropdown & DatePicker
├── scripts/
│   └── process-icons.cs            # Skrip utilitas pemrosesan ikon PWA
├── index.html                      # 2.540 baris: struktur HTML halaman & modal
├── manifest.json                   # Web App Manifest PWA
├── sw.js                           # Service Worker v131 (pre-cache aset modular + bypass /api/)
├── vercel.json                     # Routing & Cache-Control header Vercel
├── README.md                       # Dokumentasi ringkas halaman utama repositori
└── Code.gs                         # Backend Google Apps Script (lokal/privat; tidak di-commit ke Git)
```

### 6.2 Peta Fungsi Utama Frontend (`js/01` s.d. `js/07`)

| File Modul | Fungsi / Komponen Utama | Tanggung Jawab Fungsional |
| :--- | :--- | :--- |
| **`js/01-config-state.js`** | `showAppAlert`, `showAppConfirm`, `showAppToast`, `escapeHtml`, `escapeJsAttr`, `sanitizeMediaUrl`, `DAIHATSU_BRANCHES_DEFAULT`, `getBranchConfig`, `setAppBranch`, `syncDataFromDatabase`, `normalizeDriveImageUrl`, `normalizeSheetDate`, `normalizeSheetTime` | Sistem dialog kustom, sanitasi anti-XSS, konfigurasi 5 cabang, state `currentUser`, sinkronisasi 2 arah (`no-store`), termasuk pembaruan `phone`/`email` siswa dan auto-logout bila status berubah menjadi `Selesai`. |
| **`js/02-init-map-gps.js`** | `DOMContentLoaded`, `initLiveMap`, `updateMapPositions`, `focusOnWorkshop`, `recenterMap`, `calculateDistance`, `checkGPS` | Inisialisasi aplikasi, peta interaktif Leaflet + Google Roadmap, perhitungan Haversine client-side, dan deteksi posisi GPS. |
| **`js/03-navigation-camera.js`** | `switchTab`, `toggleDesktopSidebar`, `switchAttendanceType`, `openPresensiDirect`, `initOrUpdateClockFlowMap`, `startCamera`, `submitAttendance` | Sinkronisasi navigasi desktop sidebar & floating glassmorphism mobile navbar, kamera selfie, dan pengiriman transaksi presensi. |
| **`js/04-izin-rekap.js`** | `submitPerizinan`, `renderDashboardStats`, `formatDiffMinutesIndo`, `parseHHMMToMinutes`, `evaluateAttendancePunctuality`, `renderRekapTable`, `setRekapViewMode` | Pengajuan Izin/Sakit, metrik Beranda & Rekap, evaluasi ketepatan waktu (`08:00`, `16:00`, Sabtu `12:00`), deteksi `Lupa Absen Pulang`, serta rendering tabel & kartu Rekap ber-list warna. |
| **`js/05-settings-pdf.js`** | `calibrateCurrentLocation`, `setRadiusPreset`, `saveProfileSettings`, `saveGeofenceSettings`, `saveNewPassword`, `exportRekapPDF` | Kalibrasi GPS Admin, sinkronisasi profil 2 arah ke `Master_PKL`/`Admin`, ubah kata sandi terverifikasi server, dan generator laporan Rekap Presensi PDF (`jsPDF AutoTable`). |
| **`js/06-admin-hrd.js`** | `applyUserRoleUI`, `renderAdminRecentAttendance`, `setAdminStudentsViewMode`, `exportAllStudentsPDF`, `isStudentCompletedStatus`, `toggleStudentInternshipStatus`, `renderAdminStudentsTable`, `renderInboxApprovals`, `handleApprovePermit`, `buildWaReminderMessage`, `formatWaPhone`, `sendWaAttendanceReminder`, `sendEmailAttendanceReminder`, `triggerAutoOverdueClockOutEmail`, `renderAdminAttendanceReminders` | Manajemen peran HRD, direktori siswa (`Kartu|Tabel`), Export Master Data Siswa PDF, fitur Selesai Magang, Inbox Persetujuan, serta pengingat hibrida WA (`wa.me` + `{link}`) & Email otomatis. |
| **`js/07-auth-crud-controls.js`** | `handleLoginSubmit`, `handleRegisterSubmit`, `handleSaveNewStudent`, `deleteStudent`, `handleSaveManualAttendance`, `initGlobalCustomDropdownSystem`, `initGlobalCustomDateTimePickers` | Autentikasi login beranimasi loading, registrasi wajib WA & Email, CRUD siswa & absensi manual HR, serta Global Custom Dropdown dan Custom Date/Time Picker. |

### 6.3 Peta Fungsi Backend (`Code.gs` — Google Apps Script)
- **Keamanan & Utilitas:** `createSignedSessionToken`, `verifySignedSessionToken`, `hashPassword`, `verifyPassword`, `computeHaversineMeters`, `ensureMasterPKLContactColumns`.
- **12 Action Endpoint `doPost(e)`:** `presensi`, `update_profil`, `izin_sakit`, `approve_izin`, `get_admin_data`, `presensi_manual`, `register_siswa`, `delete_siswa`, `set_student_status`, `send_email_reminder`, `login_user`, `save_branch_config`, `get_branch_configs`.
- **6 Menu Automasi Spreadsheet (`🚀 Daihatsu Presensi`):**
  1. `setupDatabaseSheets` — Inisialisasi 6 sheet bersih (tanpa data personal contoh) + 5 cabang resmi.
  2. `setupAdminSheetOnly` — Format sheet `Admin` (`NPK_ID`) dengan 1 akun awal generik.
  3. `setupConfigCabangOnly` — Format ulang 5 koordinat & radius cabang resmi.
  4. `ensureMasterPKLContactColumnsMenu` — Tambah kolom `No_WhatsApp` (L) & `Email` (M) secara non-destruktif.
  5. `authorizeEmailPermission` — Aktivasi izin `script.send_mail` untuk `MailApp.sendEmail()`.
  6. `setupAutoReminderTriggers` — Aktivasi *Time-Driven Trigger* 30-menitan (`autoSendOverdueClockOutReminders`) untuk email otomatis **Masuk `08:30 WIB`** & **Pulang `16:30 WIB` / Sabtu `12:30 WIB`**.

---

## 7. Spesifikasi Lengkap Basis Data (Google Sheets 6-Sheet & Google Drive)

### 7.1 Sheet 1: `Master_PKL` (13 Kolom — Data Peserta PKL)
| Kolom | Nama Header | Tipe Data | Contoh Generik | Fungsi |
| :-: | :--- | :--- | :--- | :--- |
| **A** | `NIM_NIS` | String (PK) | `20260001` | ID unik peserta PKL |
| **B** | `Nama Lengkap` | String | `Peserta PKL` | Nama lengkap peserta |
| **C** | `Asal Sekolah` | String | `SMK Mitra Astra` | Instansi pendidikan asal |
| **D** | `Jurusan/Keahlian` | String | `Teknik Kendaraan Ringan (TKR)` | Program keahlian |
| **E** | `URL Foto Profil` | URL Drive | `-` atau URL Google Drive | Foto profil peserta |
| **F** | `Status PKL` | String | `Aktif` / `Selesai` | Kontrol status magang & hak login |
| **G** | `Status` | String | `anak PKL` | Peran akun |
| **H** | `UserName` | String | `peserta01` | Username login |
| **I** | `Password` | Hash String | `sha256$<salt>$<hex>` | Kata sandi ter-hash |
| **J** | `Cabang` | String | `BDL_AYANI` | Kode cabang penempatan |
| **K** | `Waktu Update` | DateTime | `02/12/2026 08:00:00` | Audit timestamp |
| **L** | `No_WhatsApp` | Text (`Tr`) | `081234567890` | Nomor WA aktif (wajib) |
| **M** | `Email` | String | `contoh@email.com` | Email aktif pengingat (wajib) |

### 7.2 Sheet 2 s.d. Sheet 6
- **`Admin` (14 Kolom):** `NPK_ID`, `Nama Lengkap`, `Jabatan`, `Divisi_Bagian`, `No_WhatsApp`, `Email`, `UserName`, `Password`, `Role_Akses`, `Cabang_Tugas`, `Status_Akun`, `URL Foto Profil`, `Waktu Dibuat`, `Terakhir Login`.
- **`Log_Presensi` (12 Kolom):** `Log ID`, `Server Timestamp`, `Tanggal`, `Waktu (WIB)`, `NIM / NISN`, `Nama Lengkap`, `Asal Sekolah`, `Tipe Presensi (IN / OUT)`, `Koordinat GPS`, `Jarak ke Bengkel (Meter)`, `Status Geofence Radius`, `URL Bukti Foto (Drive)`.
- **`Log_Perizinan` (11 Kolom):** `Izin ID` (`IZN-yyyyMMdd-HHmmss-XXX`), `Timestamp Pengajuan`, `Tanggal Izin`, `NIM / NISN`, `Nama Lengkap`, `Kategori`, `Alasan / Keterangan`, `URL Dokumen SKD (Drive)`, `Status Persetujuan`, `Disetujui Oleh`, `Catatan Approver`.
- **`Rekap_Bulanan` (7 Kolom):** `NIM / NISN`, `Nama Siswa`, `Total Hadir (Hari)`, `Total Sakit (Hari)`, `Total Izin (Hari)`, `Persentase Kehadiran`, `Terakhir Presensi`.
- **`Config_Cabang` (9 Kolom):** `ID_Cabang`, `Nama Cabang Workshop`, `Kota / Wilayah`, `Alamat Lengkap`, `Latitude`, `Longitude`, `Radius_Meter`, `Terakhir Diupdate`, `Diupdate Oleh`.

---

## 8. Parameter Geofencing 5 Cabang & Formulasi Matematis

| No | Kode ID | Nama Cabang Resmi | Wilayah | Latitude | Longitude | Radius Default |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: |
| **1** | `BDL_AYANI` | Astra Daihatsu Lampung – Ahmad Yani | Bandar Lampung Pusat | `-5.421220` | `105.252890` | `150 m` |
| **2** | `BDL_SOETTA` | Astra Daihatsu Lampung – Soekarno Hatta | Bypass Bandar Lampung | `-5.393713` | `105.288628` | `150 m` |
| **3** | `BDJ_PROKLAMATOR` | Astra Daihatsu Lampung – Bandar Jaya | Lampung Tengah | `-4.950139` | `105.215034` | `150 m` |
| **4** | `KTB_LAMPURA` | Astra Daihatsu Lampung Utara – Kotabumi | Kotabumi | `-4.844410` | `104.909920` | `150 m` |
| **5** | `LTM_SRIBAWONO` | Astra Daihatsu Lampung Timur – Bandar Sribawono | Bandar Sribawono | `-5.311915` | `105.750210` | `150 m` |

### 8.1 Formula Geodesik Haversine
$$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \varphi}{2}\right) + \cos(\varphi_1)\cos(\varphi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
*dengan $R = 6.371.000\text{ meter}$ (jari-jari rata-rata bumi). Presensi Masuk dinyatakan sah apabila $d \le r_{\text{cabang}}$.*

### 8.2 Formulasi Evaluasi Ketepatan Waktu & Ambang Pengingat
Dengan $T_{\text{in}} = 480\text{ menit}$ (`08:00`) dan $T_{\text{out}} = 720\text{ menit}$ (`12:00`, Sabtu) atau $960\text{ menit}$ (`16:00`, Senin–Jumat):
- **Ketepatan Masuk:** $\Delta_{\text{in}} = t_{\text{in}} - T_{\text{in}}$ → $\Delta_{\text{in}} < 0$ (*Lebih Awal*), $\Delta_{\text{in}} = 0$ (*Tepat Waktu*), $\Delta_{\text{in}} > 0$ (*Telat*).
- **Ketepatan Pulang:** $\Delta_{\text{out}} = t_{\text{out}} - T_{\text{out}}$ → $\Delta_{\text{out}} < 0$ (*Pulang Awal*), $\Delta_{\text{out}} \ge 0$ (*Pulang Tepat*).
- **Ambang Pengingat Otomatis:** Masuk $T_{\text{remind\_in}} = 08:30\text{ WIB}$; Pulang $T_{\text{remind\_out}} = T_{\text{out}} + 30\text{ menit}$ (`16:30 WIB` Senin–Jumat; `12:30 WIB` Sabtu).

---

## 9. Arsitektur Keamanan 10 Lapis & Sistem Desain UI/UX

### 9.1 Sepuluh Lapis Kontrol Keamanan
1. **Zero Hardcoded Credentials & Data Personal** di repositori publik.
2. **HMAC-SHA256 Signed Session Token & RBAC Server** pada seluruh aksi Admin.
3. **Salted SHA-256 Password Hashing (`sha256$<salt>$<hex>`)** dengan auto-upgrade.
4. **Login Rate Limiting (`CacheService`)** maksimal 5× gagal / 5 menit.
5. **Server-Side Geofencing Validation** (`OUT_OF_RADIUS`).
6. **Pemblokiran Akses Alumni (`INTERNSHIP_COMPLETED`)** + auto-logout klien.
7. **Anti-SSRF Proxy (`api/presensi.js`)** dengan whitelist domain Apps Script.
8. **Proteksi Stored XSS** (`escapeHtml`, `escapeJsAttr`, `sanitizeMediaUrl`).
9. **CORS Ketat & Sanitasi `localStorage`** saat startup dan logout.
10. **Uji Koneksi Aman** tanpa kebocoran token pada query string URL.

### 9.2 Sistem Desain UI/UX (Design Tokens)
- **Palet Warna:** Brand Navy `#0F1B35`, Primary Blue `#2563EB` / `#1D4ED8`, Daihatsu Red `#DC2626`, Emerald `#059669`, Amber `#F59E0B`, Orange `#EA580C`, Purple `#A855F7`, Page Background `#F1F5F9`.
- **Tipografi & Ikonografi:** `Plus Jakarta Sans` (`tabular-nums` pada seluruh angka/jam/KPI) dan 100% ikon vektor **Lucide SVG**.

---

# 🎓 BAGIAN II: NASKAH AKADEMIK PENELITIAN / LAPORAN PKL (BAB I s.d. BAB V)

> **Catatan Akademik:** Bagian ini disusun secara lengkap mengikuti standar penulisan skripsi, karya ilmiah, dan laporan PKL bidang Teknik Informatika / Sistem Informasi / RPL.

## BAB I: PENDAHULUAN

### 1.1 Latar Belakang Masalah
PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung secara berkala menerima peserta Praktik Kerja Lapangan (PKL) yang ditempatkan di 5 cabang operasional resmi. Pengelolaan kehadiran konvensional menggunakan buku daftar hadir kertas dan pesan chat pribadi menimbulkan berbagai kendala krusial: tidak adanya verifikasi lokasi fisik saat absen masuk, tidak terukurnya ketepatan waktu (keterlambatan, kedatangan lebih awal, kepulangan awal, dan perbedaan jam pulang hari Sabtu), sulitnya HRD mengingatkan peserta yang belum presensi tepat waktu, risiko hilangnya arsip riwayat saat peserta menyelesaikan magang, serta tingginya waktu yang dibutuhkan untuk rekapitulasi bulanan. Oleh karena itu, penelitian dan perancangan ini membangun **Sistem Presensi PKL Geofencing Berbasis Progressive Web App (PWA) Modular dan Serverless** terintegrasi Google Workspace dan Vercel.

### 1.2 Identifikasi Masalah
1. Belum tersedianya verifikasi geofencing GPS dua lapis untuk menjamin kehadiran fisik peserta di area bengkel.
2. Belum adanya sistem evaluasi ketepatan waktu otomatis yang membedakan jadwal pulang Senin–Jumat (`16:00`) dan Sabtu (`12:00`) serta mendeteksi kelalaian absen pulang (`Lupa Absen Pulang`).
3. Belum adanya mekanisme pengingat kehadiran otomatis melalui WhatsApp dan Email gratis yang dapat berhenti otomatis begitu siswa presensi atau mengajukan izin/sakit.
4. Belum tersedianya pengelolaan status `Selesai Magang` yang memblokir akses login alumni tanpa menghapus arsip riwayat kehadirannya.
5. Belum adanya arsitektur frontend modular dan sistem ekspor PDF resmi untuk rekap presensi maupun daftar master peserta PKL.

### 1.3 Rumusan Masalah
1. Bagaimana merancang arsitektur aplikasi web presensi PKL berbasis PWA modular (`index.html`, `css/`, 7 modul `js/`) dan serverless zero-cost menggunakan Vercel dan Google Workspace?
2. Bagaimana mengimplementasikan validasi geofencing GPS Haversine pada sisi client dan server untuk 5 cabang Astra Daihatsu Lampung?
3. Bagaimana membangun mesin evaluasi ketepatan waktu otomatis, sistem pengingat hibrida WhatsApp/Email terjadwal (`08:30`, `16:30`, Sabtu `12:30`), serta fitur retensi data alumni (`Selesai Magang`)?
4. Bagaimana menerapkan 10 lapis keamanan aplikasi dan menghasilkan laporan PDF formal (Rekap Presensi & Master Data Siswa PKL) secara akurat?

### 1.4 Batasan Masalah
1. Ruang lingkup mencakup 5 cabang resmi Astra Daihatsu DSO Lampung (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`).
2. Peran pengguna terdiri atas 2 level akses: **Admin / HRD (`admin`, identitas `NPK`)** dan **Peserta PKL (`student`, identitas `NIM/NISN`)**.
3. Lapisan frontend menggunakan HTML5, Tailwind CSS, Vanilla JavaScript modular, Leaflet.js, dan jsPDF AutoTable; lapisan proxy menggunakan Vercel Serverless; lapisan backend menggunakan Google Apps Script (`Code.gs`), Google Sheets (6 sheet), Google Drive (3 folder), dan `MailApp`.

### 1.5 Tujuan & Manfaat Penelitian / PKL
- **Tujuan:** Menghasilkan sistem presensi PKL berbasis geofencing GPS, pengingat otomatis, evaluasi disiplin waktu, dan pelaporan PDF formal yang aman, responsif, modular, dan bebas biaya sewa server.
- **Manfaat bagi Peserta PKL:** Kemudahan absensi harian, pengajuan izin/sakit transparan, dan visibilitas riwayat ketepatan waktu pribadi.
- **Manfaat bagi Perusahaan (Astra Daihatsu):** Pengawasan *real-time* lintas 5 cabang, penegakan disiplin waktu objektif, otomasi pengingat HRD, pengamanan akses alumni tanpa kehilangan arsip, dan administrasi *paperless*.
- **Manfaat Akademik:** Menjadi model rujukan implementasi PWA modular, geofencing geodesik, automasi email serverless, dan rekayasa keamanan aplikasi web.

---

## BAB II: GAMBARAN UMUM INSTANSI PERUSAHAAN
PT Astra International Tbk – Daihatsu Sales Operation (DSO) Area Lampung merupakan jaringan penjualan, layanan purna jual bengkel, dan suku cadang resmi Daihatsu di Provinsi Lampung dengan 5 cabang operasional (`BDL_AYANI`, `BDL_SOETTA`, `BDJ_PROKLAMATOR`, `KTB_LAMPURA`, `LTM_SRIBAWONO`), berpedoman pada visi menjadi perusahaan dengan pengelolaan terbaik di Asia Pasifik serta falsafah **Catur Dharma Astra**: *(1) Menjadi Milik yang Bermanfaat bagi Bangsa dan Negara, (2) Memberikan Pelayanan Terbaik kepada Pelanggan, (3) Menghargai Individu dan Membina Kerja Sama, (4) Senantiasa Berusaha Mencapai yang Terbaik*.

---

## BAB III: METODOLOGI PENGEMBANGAN & ANALISIS KEBUTUHAN
- **Metodologi (*Agile Iterative SDLC*):** Pengembangan dijalankan dalam siklus iteratif mencakup: (1) Observasi & Analisis Kebutuhan Lapangan, (2) Perancangan Arsitektur Tiga Lapis & Basis Data 6-Sheet, (3) Implementasi Modular & Integrasi API, (4) Pengujian Fungsional (*Black Box* 22 Skenario), Audit Keamanan 10 Lapis, & Pembersihan Data Pribadi, serta (5) Deployment Produksi Berkelanjutan ke Vercel & Google Apps Script.
- **Kebutuhan Fungsional (`F-01`–`F-12`):** Autentikasi Dual-Role (`NPK`/`NIM`), Registrasi wajib WA & Email, Presensi GPS Geofencing, Evaluasi Ketepatan Waktu & Lupa Absen Pulang, Pengajuan Izin/Sakit, Inbox Persetujuan HRD, Pengingat WA & Email Otomatis (`08:30`, `16:30`, Sabtu `12:30`), Manajemen Data PKL (`Kartu|Tabel`), Status `Selesai Magang`, Kalibrasi 5 Cabang, Export Rekap Presensi PDF, dan Export Master Data Siswa PDF.
- **Kebutuhan Non-Fungsional (`NF-01`–`NF-06`):** Responsif Mobile-First & Desktop Collapsible, PWA Standalone v131, Arsitektur Kode Modular (< 2.600 baris/file), Keamanan 10 Lapis, Sinkronisasi 2 Arah (`no-store`), dan Zero-Cost Serverless Hosting.

---

## BAB IV: IMPLEMENTASI & HASIL PENGUJIAN EMPIRIS

### 4.1 Hasil Pengujian Black Box Testing (22 Skenario Terverifikasi)

| No | Skenario Pengujian | Aksi Uji | Ekspektasi Hasil | Hasil Nyata | Status |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **1** | Login Siswa PKL + Animasi Loading | Input NIM & sandi valid lalu klik Masuk | Muncul spinner *"Memverifikasi Akun..."*, masuk Beranda & terima `sessionToken` | Sesuai Ekspektasi | **VALID** |
| **2** | Login Admin HRD (`NPK`) | Input NPK/Username & sandi Admin | Masuk Dashboard Admin (KPI 5 Cabang, Collapsible Sidebar, Floating Inbox FAB) | Sesuai Ekspektasi | **VALID** |
| **3** | Rate Limiting Login | Salah password 5× berturut-turut | Ditolak dengan `RATE_LIMITED` (kunci sementara 5 menit) | Sesuai Ekspektasi | **VALID** |
| **4** | Registrasi Wajib WA & Email | Submit registrasi dengan WA < 9 digit atau email kosong | Validasi menolak input; jika valid tersimpan ke kolom L & M `Master_PKL` | Sesuai Ekspektasi | **VALID** |
| **5** | Tambah Siswa pada Typed Table | Admin tambah siswa ke Google Sheets Table `Master_PKL` | Tersimpan bersih via `setValues()` tanpa error *typed column* | Sesuai Ekspektasi | **VALID** |
| **6** | Sinkronisasi 2 Arah Profil | Ubah WA & Email di Sheets maupun dari Edit Profil HP | Data langsung sinkron dua arah antara `Master_PKL` dan tampilan Profil | Sesuai Ekspektasi | **VALID** |
| **7** | Presensi Masuk Dalam Radius | Clock IN saat jarak ≤ radius cabang | Peta radius hijau; server hitung ulang Haversine & catat `VALID_IN` | Sesuai Ekspektasi | **VALID** |
| **8** | Presensi Masuk Di Luar Radius | Clock IN di luar radius resmi cabang | Ditolak client & server (`OUT_OF_RADIUS`) | Sesuai Ekspektasi | **VALID** |
| **9** | Kalkulasi Ketepatan Waktu Masuk | Clock IN pukul `07:45`, `08:00`, dan `08:25` | Tampil `Lebih Awal 15 mnt`, `Tepat Waktu`, dan `Telat 25 mnt` di Tabel, Kartu, & PDF | Sesuai Ekspektasi | **VALID** |
| **10** | Kalkulasi Pulang Reguler vs Sabtu | Clock OUT `15:40` (Rabu) & `12:05` (Sabtu) | Rabu: `Pulang Awal 20 mnt` (16:00); Sabtu: `Pulang Tepat (+5 mnt)` (12:00) | Sesuai Ekspektasi | **VALID** |
| **11** | Deteksi Lupa Absen Pulang | Clock IN hari kemarin tanpa Clock OUT | Status Rekap & PDF otomatis berubah menjadi `Lupa Absen Pulang` | Sesuai Ekspektasi | **VALID** |
| **12** | Multi-Pengajuan Izin Hari Sama | Ajukan 2 izin pada tanggal yang sama | Terbentuk `izinId` unik (`IZN-yyyyMMdd-HHmmss-XXX`) tanpa duplikasi | Sesuai Ekspektasi | **VALID** |
| **13** | Approval Inbox Persisten | Admin klik Setujui/Tolak lalu reload halaman | Status tetap tersimpan & tampil pada kolom Verifikasi Rekap (`Disetujui HRD`) | Sesuai Ekspektasi | **VALID** |
| **14** | Pengingat Hilang Setelah Absen | Siswa melakukan Clock IN pukul `08:05` | Siswa langsung hilang dari daftar pengingat Inbox HRD | Sesuai Ekspektasi | **VALID** |
| **15** | Pengingat Pulang +30 Menit | Siswa belum Clock OUT melewati `16:30` / Sabtu `12:30` | Muncul `Belum Pulang +30 mnt` + tombol `wa.me` ber-link & email otomatis terkirim | Sesuai Ekspektasi | **VALID** |
| **16** | Jadwal Email Server `08:30` & `16:30` | Trigger 30-menitan `autoSendOverdueClockOutReminders` aktif | Kirim email otomatis 1×/hari; libur Minggu & skip siswa Izin/Sakit/Selesai | Sesuai Ekspektasi | **VALID** |
| **17** | Tandai Selesai Magang | Admin klik `user-x` → konfirmasi Selesai Magang | Status menjadi `Selesai PKL`; seluruh data & riwayat tetap utuh | Sesuai Ekspektasi | **VALID** |
| **18** | Blokir Login Alumni PKL | Siswa berstatus `Selesai` coba login / sesi masih terbuka | Login ditolak (`INTERNSHIP_COMPLETED`); sesi aktif otomatis logout | Sesuai Ekspektasi | **VALID** |
| **19** | Toggle Kartu/Tabel & Master PDF | Switch `Kartu` ↔ `Tabel` & klik `Download Data PDF` | Tampilan berganti mulus; PDF A4 Landscape seluruh siswa + rekap H/S/I terunduh | Sesuai Ekspektasi | **VALID** |
| **20** | Export Rekap Presensi PDF | Filter Bulan/Siswa lalu klik `Download Rekap PDF` | PDF A4 Portrait monokrom 8 kolom (termasuk Ketepatan) + 2 tanda tangan tercetak | Sesuai Ekspektasi | **VALID** |
| **21** | Proteksi RBAC & Anti-XSS | Request `approve_izin` tanpa token Admin & input `<script>` | Ditolak `UNAUTHORIZED`; input `<script>` ter-escape aman | Sesuai Ekspektasi | **VALID** |
| **22** | Struktur Modular & PWA Offline | Muat `index.html`, `css/styles.css`, 7 modul `js/`, & install PWA | Seluruh 12 skrip valid; aplikasi terpasang standalone di layar utama HP | Sesuai Ekspektasi | **VALID** |

### 4.2 Matriks Evaluasi Efisiensi Operasional
| Parameter Operasional | Sebelum Sistem (Manual) | Setelah Sistem v3.0 | Peningkatan |
| :--- | :--- | :--- | :---: |
| **Waktu Absensi Harian** | 2–5 menit | **< 10 Detik** | **~95% Lebih Cepat** |
| **Akurasi Evaluasi Disiplin** | Subjektif / manual | **100% Otomatis (Menit & Jam)** | **Objektif & Terukur** |
| **Tindak Lanjut Siswa Lalai** | Manual per chat | **Otomatis Email (`08:30`/`16:30`) + 1-Klik WA** | **Real-Time** |
| **Waktu Pembuatan Laporan PDF** | 1–3 jam per bulan | **< 5 Detik (1-Klik PDF)** | **Hemat >99% Waktu** |
| **Biaya Infrastruktur Server** | Sewa VPS bulanan | **Rp 0 / Bulan** | **100% Efisiensi Biaya** |

---

## BAB V: KESIMPULAN & SARAN PENGEMBANGAN
- **Kesimpulan:** Sistem Presensi PKL v3.0 berhasil dirancang, dibangun secara modular, diuji pada **22 skenario Black Box Testing (100% VALID)**, dan dioperasikan untuk 5 cabang Astra Daihatsu DSO Lampung dengan keamanan 10 lapis, evaluasi ketepatan waktu otomatis, pengingat hibrida WA/Email, retensi data alumni PKL, serta pelaporan PDF resmi tanpa biaya server bulanan.
- **Saran Pengembangan:** (1) Penambahan sheet `Hari_Libur` untuk daftar tanggal merah nasional/cuti bersama; (2) Integrasi modul *Logbook Jurnal Harian PKL*; (3) Grafik analitik tren kedisiplinan bulanan per sekolah mitra.

---

# 🛠️ BAGIAN III: PANDUAN LENGKAP CARA MEMBUAT APLIKASI INI DARI AWAL (*12-STEP DEVELOPMENT BLUEPRINT*)

Panduan teknis langkah demi langkah berikut menjelaskan secara terperinci bagaimana membangun ulang seluruh Sistem Presensi PKL v3.0 dari nol hingga beroperasi penuh di produksi:

### LANGKAH 1: Persiapan Lingkungan Kerja (*Development Environment*)
1. Instal **Visual Studio Code**, **Git CLI**, **Node.js (v18+)**, dan browser **Google Chrome** (untuk pengujian PWA & DevTools).
2. Siapkan 3 akun layanan cloud gratis: **Akun Google** (Google Sheets, Google Drive, Apps Script, & Gmail `MailApp`), **Akun GitHub** (penyimpanan kode sumber), dan **Akun Vercel** (hosting frontend & serverless proxy).

### LANGKAH 2: Pembuatan Basis Data Google Sheets & Penyimpanan Google Drive
1. Buka **Google Drive**, buat 1 file Google Spreadsheet baru bernama `Database Presensi PKL`, lalu salin **Spreadsheet ID** dari URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
2. Buat 3 folder penyimpanan media di Google Drive: `Foto_Presensi_PKL`, `Foto_Profil_PKL`, dan `Dokumen_SKD_PKL`. Atur izin berbagi menjadi *Anyone with the link → Viewer*, lalu salin masing-masing **Folder ID** dari URL.

### LANGKAH 3: Membangun Backend Google Apps Script (`Code.gs`)
1. Dari Google Spreadsheet, klik menu **Ekstensi → Apps Script** untuk membuka editor `Code.gs`.
2. Deklarasikan 5 konstanta konfigurasi di bagian paling atas: `SPREADSHEET_ID`, `FOLDER_PRESENSI_ID`, `FOLDER_PROFIL_ID`, `FOLDER_SKD_ID`, dan `API_SECRET_TOKEN` (gunakan string acak minimal 32 karakter).
3. Implementasikan fondasi keamanan server:
   - `hashPassword()` & `verifyPassword()` (Salted SHA-256 `sha256$<salt>$<hex>`).
   - `createSignedSessionToken()` & `verifySignedSessionToken()` (HMAC-SHA256 dengan `role` dan masa berlaku token).
   - `computeHaversineMeters(lat1, lng1, lat2, lng2)` untuk menghitung ulang jarak GPS di sisi server.
   - `CacheService.getScriptCache()` untuk rate limiting login (maksimal 5× gagal / 5 menit).
4. Implementasikan `doPost(e)` dengan 12 action router: `login_user` (termasuk blokir `INTERNSHIP_COMPLETED` bila status `Selesai`), `register_siswa`, `update_profil` (simpan 2 arah termasuk kolom L `No_WhatsApp` & M `Email`), `presensi`, `presensi_manual`, `izin_sakit` (`izinId` unik `IZN-yyyyMMdd-HHmmss-XXX`), `approve_izin`, `get_admin_data`, `delete_siswa`, `set_student_status`, `send_email_reminder`, dan `save_branch_config`.
5. Gunakan `sheetMaster.getRange(nextRow, 1, 1, 13).setValues([[...]])` (tanpa `setNumberFormat()`) agar penulisan baris baru selalu kompatibel dengan fitur *Google Sheets Typed Table*.
6. Implementasikan fungsi pembangun 6 sheet (`setupDatabaseSheets`) yang membuat header bersih tanpa data personal contoh, `Admin` dengan `NPK_ID` & 1 akun awal generik, `Master_PKL` 13 kolom, dan `Config_Cabang` berisi koordinat 5 cabang resmi.

### LANGKAH 4: Aktivasi Izin Email, Jadwal Otomatis, & Deployment Web App `Code.gs`
1. Simpan `Code.gs`, lalu muat ulang Google Sheets hingga muncul menu **`🚀 Daihatsu Presensi`**.
2. Jalankan **`1. Inisialisasi Seluruh Sheet`** untuk membentuk 6 sheet database otomatis.
3. Jalankan **`5. Aktifkan Izin Kirim Email Otomatis`** (`authorizeEmailPermission`) dan setujui popup izin Google (`script.send_mail`) agar `MailApp.sendEmail()` dapat beroperasi gratis (kuota hingga 100 email/hari akun Gmail reguler).
4. Jalankan **`6. Aktifkan Jadwal Email Otomatis (Masuk 08:30 & Pulang 16:30 / Sabtu 12:30)`** (`setupAutoReminderTriggers`) untuk mendaftarkan *Time-Driven Trigger* 30-menitan (`autoSendOverdueClockOutReminders`).
5. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi web** (*Jalankan sebagai: Saya*, *Yang memiliki akses: Siapa saja*), lalu salin **Web App URL**.

### LANGKAH 5: Menyusun Struktur Folder Repositori Modular
1. Buat folder proyek `presensi-pkl` dan inisialisasi Git (`git init`).
2. Buat struktur direktori modular: `api/`, `css/`, `docs/`, `Image/`, `js/`, dan `scripts/`.
3. Buat file `.gitignore` dan pastikan `Code.gs` lokal (yang memuat ID & token privat) **tidak pernah di-commit** ke GitHub publik.
4. Tempatkan seluruh aset grafis di folder `Image/`: `Logo-Daihatsu.png`, `Logo-PWA.png`, `Picture-Hero.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable.png`, dan `apple-touch-icon.png`.

### LANGKAH 6: Membangun Kerangka Antarmuka (`index.html` & `css/styles.css`)
1. Di `index.html`, muat pustaka CDN: **Tailwind CSS**, font **Plus Jakarta Sans**, **Lucide Icons**, **Leaflet.js 1.9.4**, serta **jsPDF** & **jsPDF-AutoTable**, lalu tautkan `<link rel="stylesheet" href="css/styles.css">`.
2. Susun tata letak utama SPA:
   - **Desktop Collapsible Sidebar (`#sidebar`)** warna `#0F1B35` + badge merah Inbox (`#nav-izin-badge`).
   - **Sticky Topbar Header** + Role Switcher + Avatar profil.
   - **5 Section Views** (`view-dashboard`, `view-presensi`, `view-izin`, `view-rekap`, `view-pengaturan`) dengan tampilan adaptif Dual-Role (`student` vs `admin`).
   - **Floating Glassmorphism Mobile Bottom Navbar (`#mobile-bottom-nav`)** dengan elevated center FAB.
   - **Kumpulan Modal:** Login/Register, Tambah Siswa PKL, Absensi Manual HR, Preview Foto/Dokumen, serta Custom Dialog (`Alert`/`Confirm`/`Toast`).
3. Di `css/styles.css`, tuliskan styling khusus: transisi collapse sidebar, efek *glassmorphism* navbar mobile (`backdrop-filter: blur`), aturan responsif peta & tabel, dan media query `@media print`.

### LANGKAH 7: Membangun 7 Modul JavaScript Frontend (`js/01` s.d. `js/07`)
Muat ketujuh modul secara berurutan di bagian bawah `<body>` `index.html` agar fungsi dan state global saling terhubung tanpa memerlukan bundler:
1. **`js/01-config-state.js`:** Bangun sistem modal `showAppAlert`/`showAppConfirm`/`showAppToast`, helper keamanan `escapeHtml`/`escapeJsAttr`/`sanitizeMediaUrl`, konstanta 5 cabang resmi, state `currentUser`, dan `syncDataFromDatabase()` (termasuk sinkronisasi `phone`/`email` 2 arah dan auto-logout bila status peserta `Selesai`).
2. **`js/02-init-map-gps.js`:** Bangun `DOMContentLoaded`, inisialisasi peta Leaflet (`initLiveMap`), rumus Haversine (`calculateDistance`), dan pelacakan GPS (`checkGPS`).
3. **`js/03-navigation-camera.js`:** Bangun `switchTab`, `toggleDesktopSidebar`, alur layar Presensi 1-kartu kompak, peta geofencing presensi, kamera selfie, dan `submitAttendance()`.
4. **`js/04-izin-rekap.js`:** Bangun `submitPerizinan()`, `renderDashboardStats()`, mesin ketepatan waktu (`evaluateAttendancePunctuality`), deteksi `Lupa Absen Pulang`, serta `renderRekapTable()` (tabel + kartu individual dengan list warna kiri).
5. **`js/05-settings-pdf.js`:** Bangun kalibrasi GPS Admin, pengaturan radius 5 cabang, `saveProfileSettings()` (sinkron 2 arah ke `Master_PKL`/`Admin`), `saveNewPassword()`, dan `exportRekapPDF()` berbasis `jsPDF AutoTable`.
6. **`js/06-admin-hrd.js`:** Bangun `applyUserRoleUI()`, manajemen Data Siswa PKL (`Kartu|Tabel`), `exportAllStudentsPDF()`, fitur Selesai Magang (`toggleStudentInternshipStatus`), Inbox Persetujuan (`handleApprovePermit`), dan pengingat hibrida WA (`wa.me` + `{link}`) & Email otomatis (`renderAdminAttendanceReminders` + `triggerAutoOverdueClockOutEmail`).
7. **`js/07-auth-crud-controls.js`:** Bangun `handleLoginSubmit()` (dengan animasi spinner loading), `handleRegisterSubmit()` (wajib WA & Email), CRUD tambah/hapus siswa, absensi manual HR, serta **Global Custom Dropdown** & **Custom Date/Time Picker**.

### LANGKAH 8: Membangun Vercel Serverless Proxy (`api/presensi.js` & `api/geocode.js`)
1. Buat `api/presensi.js` sebagai gerbang aman: validasi CORS origin resmi, validasi anti-SSRF whitelist `https://script.google.com/macros/s/`, ambil URL tujuan dari `process.env.GAS_URL`, dan suntikkan `process.env.GAS_SECRET_CODE` sebelum meneruskan body JSON ke Apps Script.
2. Buat `api/geocode.js` untuk mengubah koordinat `(lat, lng)` menjadi alamat jalan via OpenStreetMap Nominatim dengan fallback BigDataCloud API serta kalkulasi Google Plus Code.

### LANGKAH 9: Konfigurasi Progressive Web App (`manifest.json`, `sw.js`, `vercel.json`)
1. Konfigurasikan `manifest.json` (`display: "standalone"`, `theme_color: "#08132b"`, seluruh ukuran ikon PWA di `Image/`).
2. Buat `sw.js` (`CACHE_NAME = "presensi-pkl-v131"`) untuk pre-cache `index.html`, `css/styles.css`, seluruh 7 file `js/*.js`, dan `Image/*`, serta **membypass cache untuk seluruh rute `/api/`** agar data database selalu *real-time*.
3. Tambahkan `vercel.json` dengan header `Cache-Control: public, max-age=0, must-revalidate` untuk `/sw.js` dan `/manifest.json`.

### LANGKAH 10: Validasi Sintaks & Pembersihan Data Personal
1. Validasi seluruh 7 modul `js/*.js` dan `Code.gs` menggunakan Node.js `vm.Script`, periksa keseimbangan kurung kurawal `css/styles.css`, dan pastikan jumlah tag `<script>` di `index.html` seimbang.
2. Pastikan tidak ada data pribadi (nama asli, nomor telepon asli, email pribadi, atau token) yang tertinggal di file yang akan dipublikasikan ke GitHub.

### LANGKAH 11: Deployment Produksi ke Vercel
1. Push repositori (`index.html`, `css/`, `js/`, `api/`, `Image/`, `docs/`, `scripts/`, `manifest.json`, `sw.js`, `vercel.json`, `README.md`) ke cabang `main` GitHub.
2. Import repositori di **Vercel Dashboard** → buka **Settings → Environment Variables** → tambahkan:
   - `GAS_URL` = Web App URL dari Langkah 4.
   - `GAS_SECRET_CODE` = Token rahasia yang identik dengan `API_SECRET_TOKEN` di `Code.gs`.
   - `ALLOWED_ORIGIN` *(opsional)* = Domain produksi Vercel Anda.
3. Klik **Deploy** dan verifikasi status operasional melalui `GET /api/presensi`.

### LANGKAH 12: Pengujian Lapangan & Instalasi PWA di Perangkat Pengguna
1. Lakukan uji coba 22 skenario *Black Box Testing* (akun Siswa & akun Admin HRD) pada smartphone Android/iOS dan desktop.
2. Pasang aplikasi sebagai PWA di HP melalui Chrome (**Menu ⋮ → Instal Aplikasi / Tambahkan ke Layar Utama**) atau Safari iOS (**Share → Add to Home Screen**).

---

# 🤖 BAGIAN IV: TEMPLATE PROMPT RESMI UNTUK AI LAIN (*AI PROMPT TEMPLATES*)

### 📋 TEMPLATE PROMPT 1: Menulis Laporan Penelitian / PKL Lengkap (Bab I s.d. Bab V)
```text
Halo AI, saya sedang menyusun Laporan Penelitian / Praktik Kerja Lapangan (PKL) di PT Astra International Tbk - Daihatsu Sales Operation (DSO) Area Lampung.

Judul:
"Rancang Bangun Sistem Presensi Peserta PKL Berbasis Geofencing GPS, Evaluasi Ketepatan Waktu, dan Pengingat Otomatis Menggunakan Arsitektur Progressive Web App (PWA) Modular Serverless pada PT Astra International Tbk - Daihatsu DSO Lampung"

Saya melampirkan dokumen spesifikasi produk & blueprint teknis resmi (docs/spesifikasi-produk.md — Versi 3.0). Tolong susun naskah laporan akademis lengkap sesuai EYD dari Halaman Judul, Abstrak, Bab I Pendahuluan, Bab II Gambaran Umum Instansi (5 Cabang & Catur Dharma Astra), Bab III Analisis & Perancangan (Agile SDLC, Arsitektur Modular 7 Modul JS, Rumus Haversine, Formulasi Ketepatan Waktu 08:00/16:00/Sabtu 12:00, dan Skema 6 Sheet), Bab IV Implementasi & Pengujian (22 Skenario Black Box Testing & Evaluasi Efisiensi), hingga Bab V Penutup dan Daftar Pustaka.
```

### 📊 TEMPLATE PROMPT 2: Membuat Slide Presentasi Sidang (14 Slide + Speaker Notes)
```text
Berdasarkan dokumen docs/spesifikasi-produk.md (Versi 3.0) yang terlampir, buatkan naskah 14 slide presentasi sidang beserta Speaker Notes:
1. Judul & Identitas | 2. Latar Belakang & 5 Masalah Konvensional | 3. Solusi PWA Modular Zero-Cost Serverless | 4. Arsitektur 3 Lapis & 7 Modul JS | 5. Geofencing Haversine 5 Cabang (Client + Server) | 6. Evaluasi Ketepatan Waktu (08:00 / 16:00 / Sabtu 12:00 & Lupa Absen Pulang) | 7. Pengajuan Izin/Sakit & Inbox Persetujuan HRD | 8. Pengingat Hibrida WA (wa.me + Link PWA) & Email Otomatis (08:30 / 16:30 / Sabtu 12:30) | 9. Manajemen Data PKL (Kartu/Tabel) & Fitur Selesai Magang (Blokir Login + Retensi Data) | 10. Pelaporan 2 Jenis PDF Formal (jsPDF AutoTable) | 11. Skema Database 6 Sheet Google Sheets (Master_PKL 13 Kolom) | 12. Keamanan Aplikasi 10 Lapis | 13. Hasil 22 Skenario Black Box Testing & Efisiensi | 14. Kesimpulan, Saran, & Penutup.
```

### 💻 TEMPLATE PROMPT 3: Mengembangkan Fitur Baru pada Kode Program Modular
```text
Pelajari dokumen docs/spesifikasi-produk.md (Versi 3.0) mengenai Sistem Presensi PKL Astra Daihatsu DSO Lampung. Saya ingin menambahkan fitur [sebutkan fitur, misal: Sheet Hari_Libur Tanggal Merah atau Logbook Kegiatan Harian]. Pastikan implementasi:
1. Mengikuti struktur modular yang ada (index.html, css/styles.css, js/01..07, dan Code.gs) tanpa bundler berat.
2. Mempertahankan 10 kontrol keamanan (HMAC-SHA256 sessionToken, RBAC Admin, escapeHtml/escapeJsAttr/sanitizeMediaUrl, Server-Side Haversine, dan penulisan setValues() untuk Typed Table).
3. Memperbarui versi cache di sw.js dan tetap menjaga kebersihan repositori tanpa data personal atau secret hardcoded.
```
