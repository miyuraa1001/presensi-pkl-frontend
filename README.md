# Sistem Presensi PKL Online — Astra Daihatsu Lampung

Aplikasi web progresif (PWA) untuk presensi berbasis GPS geofencing, pengajuan izin/sakit, manajemen peserta PKL, pengingat WhatsApp & Email otomatis, serta rekapitulasi laporan PDF resmi.

## Struktur Proyek

```text
presensi-pkl/
├── api/                         # Vercel Serverless Proxy (Backend API)
│   ├── geocode.js               # Reverse geocoding alamat GPS
│   └── presensi.js              # Proxy aman ke Google Apps Script
├── css/
│   └── styles.css               # Custom styling, glassmorphism navbar & print CSS
├── docs/
│   └── spesifikasi-produk.md    # Dokumen spesifikasi produk (PRD)
├── Image/                       # Ikon PWA, logo resmi, dan hero banner
├── js/                          # Modul JavaScript frontend (urutan muat berurutan)
│   ├── 01-config-state.js       # Dialog/Toast, helper keamanan, konfigurasi 5 cabang, sync DB
│   ├── 02-init-map-gps.js       # Inisialisasi halaman, peta Leaflet, Haversine & GPS
│   ├── 03-navigation-camera.js  # Navigasi sidebar/navbar, kamera selfie & submit presensi
│   ├── 04-izin-rekap.js         # Pengajuan Izin/Sakit, evaluasi ketepatan waktu & Rekap
│   ├── 05-settings-pdf.js       # Kalibrasi geofence, profil/sandi & Export Rekap PDF
│   ├── 06-admin-hrd.js          # Multi-role HRD, Data Siswa PKL, Inbox & Pengingat WA/Email
│   └── 07-auth-crud-controls.js # Login, Registrasi, CRUD siswa & Custom Dropdown/DatePicker
├── scripts/
│   └── process-icons.cs         # Skrip utilitas pemrosesan ikon PWA
├── index.html                   # Struktur utama UI & modal aplikasi
├── manifest.json                # Konfigurasi Web App Manifest (PWA)
├── sw.js                        # Service Worker caching aset offline
└── vercel.json                  # Konfigurasi routing & header Vercel
```

## Fitur Utama

- **Presensi GPS Geofencing & Selfie:** Verifikasi radius bengkel otomatis untuk 5 cabang resmi Astra Daihatsu Lampung.
- **Ketepatan Waktu Otomatis:** Kalkulasi *Lebih Awal*, *Tepat Waktu*, *Telat* (patokan masuk `08:00`), serta *Pulang Awal* / *Pulang Tepat* (`16:00` Senin–Jumat, `12:00` Sabtu).
- **Manajemen HRD & Inbox Persetujuan:** Persetujuan Izin/Sakit, pengingat WhatsApp (`wa.me`) & Email otomatis, status *Selesai Magang* (data tersimpan, akses login diblokir), serta tampilan **Kartu / Tabel**.
- **Laporan PDF Resmi:** Export Rekap Presensi (per siswa / seluruh siswa) dan Rekap Master Data Siswa PKL dalam format A4 monokrom siap cetak.

## Deployment

- **Frontend & Proxy:** Deploy otomatis melalui Vercel (`main` branch) dengan environment variable `GAS_WEBAPP_URL` dan `GAS_SECRET_TOKEN`.
- **Database & Automasi:** Google Sheets + Google Apps Script (`Code.gs`, disimpan lokal/privat di Apps Script Editor).
