    // --- 5. LOGIKA NAVIGASI TAB (SYNC SIDEBAR & MOBILE BOTTOM NAVBAR) ---
    function closeMobileSidebar() {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('mobile-sidebar-backdrop');
      if (sidebar) sidebar.classList.remove('mobile-drawer-open');
      if (backdrop) backdrop.classList.add('hidden');
    }

    function toggleDesktopSidebar(forceCollapsed) {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('mobile-sidebar-backdrop');
      const btn = document.getElementById('btn-toggle-sidebar');
      if (!sidebar) return;

      // Mode Mobile (< 768px): gunakan Navigation Drawer + Overlay
      if (window.innerWidth < 768 && typeof forceCollapsed !== 'boolean') {
        const isOpen = sidebar.classList.contains('mobile-drawer-open');
        if (isOpen) {
          closeMobileSidebar();
        } else {
          sidebar.classList.add('mobile-drawer-open');
          if (backdrop) backdrop.classList.remove('hidden');
        }
        return;
      }

      const willCollapse = (typeof forceCollapsed === 'boolean')
        ? forceCollapsed
        : !sidebar.classList.contains('sidebar-collapsed');

      sidebar.classList.toggle('sidebar-collapsed', willCollapse);
      try { localStorage.setItem('pkl_sidebar_collapsed', willCollapse ? '1' : '0'); } catch (e) {}

      if (btn) {
        btn.title = willCollapse ? 'Buka Sidebar' : 'Tutup Sidebar';
        btn.innerHTML = `<i id="icon-toggle-sidebar" data-lucide="${willCollapse ? 'panel-left-open' : 'panel-left-close'}" class="w-4 h-4"></i>`;
        if (window.lucide) lucide.createIcons();
      }

      // Sesuaikan ulang ukuran peta Leaflet setelah animasi transisi sidebar selesai
      setTimeout(() => {
        try { if (typeof liveMap !== 'undefined' && liveMap) liveMap.invalidateSize(); } catch (e) {}
        try { if (typeof clockFlowMap !== 'undefined' && clockFlowMap) clockFlowMap.invalidateSize(); } catch (e) {}
      }, 300);
    }

    function updateInboxSidebarBadge(count) {
      const n = Number(count) || 0;
      const label = n > 99 ? '99+' : String(n);
      const badge = document.getElementById('nav-izin-badge');
      if (badge) {
        if (currentUserRole === 'admin' && n > 0) {
          badge.innerText = label;
          badge.classList.remove('hidden');
        } else {
          badge.classList.add('hidden');
        }
      }
      const mobileBadge = document.getElementById('bnav-izin-badge');
      if (mobileBadge) {
        if (currentUserRole === 'admin' && n > 0) {
          mobileBadge.innerText = label;
          mobileBadge.classList.remove('hidden');
        } else {
          mobileBadge.classList.add('hidden');
        }
      }
    }

    // Pulihkan status sidebar (terbuka/tertutup) saat halaman dimuat
    (function restoreDesktopSidebarState() {
      try {
        if (window.innerWidth >= 768 && localStorage.getItem('pkl_sidebar_collapsed') === '1') {
          toggleDesktopSidebar(true);
        }
      } catch (e) {}
    })();

    function switchTab(tabId) {
      closeMobileSidebar();
      const tabs = ['dashboard', 'presensi', 'izin', 'rekap', 'pengaturan'];
      tabs.forEach(t => {
        const viewEl = document.getElementById(`view-${t}`);
        const navEl = document.getElementById(`nav-${t}`);
        const bnavEl = document.getElementById(`bnav-${t}`);

        if (viewEl) viewEl.classList.add('hidden');
        if (navEl) {
          navEl.classList.remove('bg-[#1d4ed8]', 'bg-[#1D4ED8]', 'bg-blue-600', 'text-white', 'font-bold', 'shadow-md', 'shadow-blue-600/30');
          navEl.classList.add('text-slate-300', 'font-semibold', 'hover:bg-white/8', 'hover:text-white');
        }
        if (bnavEl) {
          const centerTabId = (currentUserRole === 'admin') ? 'izin' : 'presensi';
          const isCenterFab = (t === centerTabId);
          const wrap = bnavEl.querySelector('.bnav-icon-wrap');
          const lbl = bnavEl.querySelector('.bnav-label');
          if (isCenterFab) {
            if (wrap) {
              wrap.classList.remove('scale-105', 'ring-blue-100');
              wrap.classList.add('ring-white/95');
            }
            if (lbl) {
              lbl.classList.remove('font-extrabold', 'text-[#1d4ed8]');
              lbl.classList.add('font-bold', 'text-[#0F172A]');
            }
          } else {
            bnavEl.classList.remove('text-[#1d4ed8]', 'text-blue-600');
            bnavEl.classList.add('text-slate-500');
            if (wrap) {
              wrap.classList.remove('bg-blue-600/12', 'bg-blue-50', 'text-[#1d4ed8]', 'text-blue-600');
              wrap.classList.add('text-slate-500');
            }
            if (lbl) {
              lbl.classList.remove('font-extrabold', 'text-[#1d4ed8]', 'text-blue-600');
              lbl.classList.add('font-medium', 'text-slate-500');
            }
          }
        }
      });

      // Activate selected in Desktop Sidebar & Mobile Bottom Nav
      const activeView = document.getElementById(`view-${tabId}`);
      const activeNav = document.getElementById(`nav-${tabId}`);
      const activeBnav = document.getElementById(`bnav-${tabId}`);

      if (activeView) activeView.classList.remove('hidden');
      if (activeNav) {
        activeNav.classList.remove('text-slate-300', 'font-semibold', 'hover:bg-white/8', 'hover:bg-slate-800/80', 'hover:text-white');
        activeNav.classList.add('bg-[#1d4ed8]', 'text-white', 'font-bold', 'shadow-md', 'shadow-blue-600/30');
      }
      if (activeBnav) {
        const centerTabId = (currentUserRole === 'admin') ? 'izin' : 'presensi';
        const isCenterFab = (tabId === centerTabId);
        const wrap = activeBnav.querySelector('.bnav-icon-wrap');
        const lbl = activeBnav.querySelector('.bnav-label');
        if (isCenterFab) {
          if (wrap) {
            wrap.classList.remove('ring-white/95');
            wrap.classList.add('scale-105', 'ring-blue-100');
          }
          if (lbl) {
            lbl.classList.remove('font-bold', 'text-[#0F172A]');
            lbl.classList.add('font-extrabold', 'text-[#1d4ed8]');
          }
        } else {
          activeBnav.classList.add('text-[#1d4ed8]');
          activeBnav.classList.remove('text-slate-500', 'text-slate-400');
          if (wrap) {
            wrap.classList.add('bg-blue-600/12', 'text-[#1d4ed8]');
            wrap.classList.remove('text-slate-500', 'text-slate-400');
          }
          if (lbl) {
            lbl.classList.add('font-extrabold', 'text-[#1d4ed8]');
            lbl.classList.remove('font-medium', 'text-slate-500', 'text-slate-400');
          }
        }
      }

      if (tabId === 'presensi') {
        if (currentUserRole === 'admin') {
          renderAdminStudentsTable();
        } else {
          backToAttendanceOverview();
          updateOnlineAttendanceUI();
          checkGPS(false);
        }
      }

      if (tabId === 'izin') {
        if (currentUserRole === 'admin') {
          renderInboxApprovals();
        }
      }

      if (tabId === 'rekap') {
        if (currentUserRole === 'admin') {
          populateRekapSiswaFilter();
          if (!window._keepSingleStudentRekap) {
            const selSiswa = document.getElementById('rekap-filter-siswa');
            if (selSiswa) {
              selSiswa.value = 'ALL';
              if (window.refreshCustomDropdownLabel) window.refreshCustomDropdownLabel(selSiswa);
            }
          }
          window._keepSingleStudentRekap = false;
        }
        renderRekapTable();
      }

      if (tabId === 'pengaturan') {
        closeEditProfilePage();
        updateProfileDisplay();
      }

      if (tabId === 'dashboard') {
        renderDashboardStats();
        if (liveMap) {
          setTimeout(() => {
            liveMap.invalidateSize();
            updateMapPositions();
          }, 200);
        }
      }

      // Selalu sinkronkan data terbaru dari database backend saat beralih tab
      syncDataFromDatabase(false);

      const isAdm = currentUserRole === 'admin';
      const titles = {
        dashboard: { 
          title: 'Dashboard Presensi', 
          sub: 'Sistem Monitoring & Geofencing PKL Astra Daihatsu' 
        },
        presensi: isAdm 
          ? { title: 'Data Siswa PKL', sub: 'Direktori & Manajemen Peserta PKL' }
          : { title: 'Presensi Online', sub: 'Presensi GPS Geofencing Mobile' },
        izin: isAdm
          ? { title: 'Inbox Persetujuan', sub: 'Verifikasi Pengajuan Izin & Berkas SKD' }
          : { title: 'Pengajuan Izin', sub: 'Formulir Izin & Sakit Siswa PKL' },
        rekap: isAdm
          ? { title: 'Rekap Presensi PKL', sub: 'Laporan Kehadiran Seluruh Siswa' }
          : { title: 'Rekap Kehadiran', sub: 'Laporan Kehadiran Bulanan Siswa PKL' },
        pengaturan: { 
          title: 'Pengaturan & Profil', 
          sub: 'Profil Akun, Geofence & Database' 
        }
      };
      document.getElementById('page-title').innerText = titles[tabId].title;
      document.getElementById('page-subtitle').innerText = titles[tabId].sub;

      window.scrollTo({ top: 0, behavior: 'smooth' });
      lucide.createIcons();
    }

    // --- 6. SWITCH ATTENDANCE TYPE (IN vs OUT) ---
    function setActiveAttendanceType(type) {
      activeAttendanceType = type;
      const inBtn = document.getElementById('type-btn-in');
      const outBtn = document.getElementById('type-btn-out');
      const blockerCallout = document.getElementById('clock-in-blocker-callout');

      if (type === 'IN') {
        inBtn.className = "flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all bg-blue-600 text-white shadow-sm flex items-center justify-center gap-2";
        outBtn.className = "flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2";
        if (!userLocation.isInside) {
          blockerCallout.classList.remove('hidden');
        } else {
          blockerCallout.classList.add('hidden');
        }
      } else {
        outBtn.className = "flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all bg-blue-600 text-white shadow-sm flex items-center justify-center gap-2";
        inBtn.className = "flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition-all flex items-center justify-center gap-2";
        // Clock OUT diizinkan saat meninggalkan perimeter
        blockerCallout.classList.add('hidden');
      }

      updateWatermarkLabels();
      lucide.createIcons();
    }

    // =======================================================================
    // ONLINE ATTENDANCE (NO-PHOTO ENTERPRISE HR MODULE)
    // Sesuai Spesifikasi Desain Klien (Image 1 & Image 2)
    // =======================================================================
    let clockFlowMap = null;

    // Helper tanggal Bahasa Inggris dengan akhiran 'th', 'st', 'nd', 'rd' (Image 2)
    function formatEnglishDateWithSuffix(date) {
      const d = date || new Date();
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const dayName = days[d.getDay()];
      const monthName = months[d.getMonth()];
      const dayNum = d.getDate();
      let suffix = 'th';
      if (dayNum % 10 === 1 && dayNum !== 11) suffix = 'st';
      else if (dayNum % 10 === 2 && dayNum !== 12) suffix = 'nd';
      else if (dayNum % 10 === 3 && dayNum !== 13) suffix = 'rd';
      return `${dayName}, ${monthName} ${dayNum}${suffix} ${d.getFullYear()}`;
    }

    // Helper tanggal ringkas: 'November 13, 2026' (Image 1)
    function formatEnglishDateShort(date) {
      const d = date || new Date();
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    }

    // Ambil log kehadiran hari ini milik pengguna aktif
    function getTodayAttendanceRecord() {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const curNim = String(currentUser.nim || '').trim();
      const logs = getAttendanceLogs().filter(l => {
        if (!curNim || curNim === '-') return true;
        if (!l.nim) return true;
        return String(l.nim).trim() === curNim;
      });
      const inLog = logs.find(l => l.tanggal === dateStr && l.tipe === 'IN');
      const outLog = logs.find(l => l.tanggal === dateStr && l.tipe === 'OUT');
      return { inLog, outLog, dateStr };
    }

    // Cek apakah siswa sudah mengajukan Izin / Sakit untuk hari ini (status Pending / Disetujui)
    function getTodayActiveIzinRecord() {
      if (currentUserRole === 'admin') return null;
      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const curNim = String(currentUser.nim || '').trim();

      const combinedIzin = [...getIzinLogs(), ...getInboxApprovals()];
      return combinedIzin.find(item => {
        if (!item) return false;
        const itemDate = normalizeSheetDate(item.tanggal);
        if (itemDate !== todayISO) return false;
        if (curNim && curNim !== '-' && item.nim && String(item.nim).trim() !== curNim) return false;
        const st = String(item.statusApproval || item.status || 'Pending').trim().toLowerCase();
        return st !== 'ditolak' && st !== 'rejected';
      }) || null;
    }

    // Update Tampilan Screen 1: Online Attendance Overview (Image 2)
    function updateOnlineAttendanceUI() {
      const now = new Date();
      
      // 1. Digital Clock & Date
      const timeEl = document.getElementById('online-att-time');
      if (timeEl) {
        timeEl.innerText = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
      }
      const dateEl = document.getElementById('online-att-date');
      if (dateEl) {
        dateEl.innerText = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      }

      // 2. Status Jam Masuk & Jam Selesai Hari Ini
      const { inLog, outLog } = getTodayAttendanceRecord();
      
      const inValEl = document.getElementById('online-att-in-val');
      if (inValEl) {
        inValEl.innerText = inLog ? inLog.waktu.slice(0, 5) : '--:--';
      }

      const outValEl = document.getElementById('online-att-out-val');
      if (outValEl) {
        outValEl.innerText = outLog ? outLog.waktu.slice(0, 5) : '--:--';
      }

      // 3. Status Geofence Pill
      const gpsPill = document.getElementById('online-att-gps-status');
      if (gpsPill) {
        const radStatus = userLocation.isInside 
          ? `Jarak: ${userLocation.distance} m • Dalam Radius Bengkel` 
          : `Jarak: ${userLocation.distance} m • Di Luar Radius`;
        gpsPill.innerText = radStatus;
      }

      // 4. Tombol Aksi Utama
      const activeIzin = getTodayActiveIzinRecord();
      const btnAction = document.getElementById('btn-online-att-action');
      const btnLabel = document.getElementById('btn-online-att-label');
      const desktopMirrors = document.querySelectorAll('.desktop-att-btn-mirror');
      if (btnAction && btnLabel) {
        if (activeIzin) {
          const jenisTxt = activeIzin.jenis || activeIzin.kategori || 'Izin';
          const statusTxt = activeIzin.statusApproval || activeIzin.status || 'Pending';
          const lbl = `Sedang ${jenisTxt} Hari Ini (${statusTxt})`;
          btnLabel.innerText = lbl;
          desktopMirrors.forEach(el => el.innerText = lbl);
          btnAction.className = "w-full h-12 bg-amber-50 text-amber-800 border border-amber-300 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 cursor-not-allowed";
        } else if (!inLog) {
          btnLabel.innerText = "Presensi Masuk";
          desktopMirrors.forEach(el => el.innerText = "Presensi Masuk");
          btnAction.className = "w-full h-12 bg-[#1d4ed8] hover:bg-[#1e40af] active:scale-[0.98] text-white rounded-xl font-bold text-sm shadow-md shadow-blue-700/20 transition flex items-center justify-center gap-2 cursor-pointer";
        } else if (!outLog) {
          btnLabel.innerText = "Presensi Selesai";
          desktopMirrors.forEach(el => el.innerText = "Presensi Selesai");
          btnAction.className = "w-full h-12 bg-[#1d4ed8] hover:bg-[#1e40af] active:scale-[0.98] text-white rounded-xl font-bold text-sm shadow-md shadow-blue-700/20 transition flex items-center justify-center gap-2 cursor-pointer";
        } else {
          btnLabel.innerText = "Presensi Hari Ini Selesai";
          desktopMirrors.forEach(el => el.innerText = "Presensi Hari Ini Selesai");
          btnAction.className = "w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-700/20 transition flex items-center justify-center gap-2 cursor-pointer";
        }
      }
    }

    // Handler klik tombol utama di Screen 1
    function handlePrimaryAttendanceAction() {
      const activeIzin = getTodayActiveIzinRecord();
      if (activeIzin) {
        const jenisTxt = activeIzin.jenis || activeIzin.kategori || 'Izin';
        const statusTxt = activeIzin.statusApproval || activeIzin.status || 'Pending';
        showAppAlert(
          `Anda sudah mengajukan ${jenisTxt} untuk hari ini (Status: ${statusTxt}).\n\nPeserta yang telah mengajukan izin/sakit 1 hari penuh tidak dapat melakukan presensi pada hari yang sama.`,
          "Presensi Dinonaktifkan",
          "warning"
        );
        return;
      }
      const { inLog, outLog } = getTodayAttendanceRecord();
      if (!inLog) {
        openClockFlow('IN');
      } else if (!outLog) {
        openClockFlow('OUT');
      } else {
        showAppAlert("Anda sudah melakukan Presensi Masuk dan Presensi Selesai untuk hari ini. Sampai jumpa di shift kerja berikutnya!", "Presensi Lengkap", "info");
      }
    }

    // Membuka Screen 2: Detail Presensi Masuk / Selesai
    function openClockFlow(type) {
      const activeIzin = getTodayActiveIzinRecord();
      if (activeIzin) {
        const jenisTxt = activeIzin.jenis || activeIzin.kategori || 'Izin';
        const statusTxt = activeIzin.statusApproval || activeIzin.status || 'Pending';
        showAppAlert(
          `Anda sudah mengajukan ${jenisTxt} untuk hari ini (Status: ${statusTxt}).\n\nPresensi tidak dapat dilakukan pada hari yang sama.`,
          "Presensi Dinonaktifkan",
          "warning"
        );
        return;
      }
      activeAttendanceType = type;
      
      const screenOverview = document.getElementById('presensi-screen-overview');
      const screenDetail = document.getElementById('presensi-screen-detail');
      if (screenOverview) screenOverview.classList.add('hidden');
      if (screenDetail) screenDetail.classList.remove('hidden');

      const isClockIn = type === 'IN';
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
      const idDateShort = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      // Update Text Header & Labels (Bahasa Indonesia Konsisten)
      const titleEl = document.getElementById('clock-flow-title');
      if (titleEl) titleEl.innerText = isClockIn ? "Presensi Masuk" : "Presensi Selesai";

      const typeLbl = document.getElementById('clock-flow-type-lbl');
      if (typeLbl) typeLbl.innerText = isClockIn ? "Presensi Masuk" : "Presensi Selesai";

      const timeLbl = document.getElementById('clock-flow-time-lbl');
      if (timeLbl) timeLbl.innerText = isClockIn ? "Waktu Masuk" : "Waktu Selesai";

      const datetimeEl = document.getElementById('clock-flow-datetime');
      if (datetimeEl) {
        datetimeEl.innerHTML = `${idDateShort}&nbsp;&nbsp;&bull;&nbsp;&nbsp;${timeStr} WIB`;
      }

      const workingDateEl = document.getElementById('clock-flow-working-date');
      if (workingDateEl) {
        workingDateEl.innerText = idDateShort;
      }

      const btnSubmit = document.getElementById('btn-submit-attendance');
      const btnSubmitLbl = document.getElementById('btn-submit-attendance-label');
      const desktopConfirmMirrors = document.querySelectorAll('.desktop-confirm-att-mirror');
      const confirmTxt = (isClockIn && !userLocation.isInside)
        ? `Di Luar Radius (${userLocation.distance} m) - Klik Kalibrasi`
        : (isClockIn ? "Konfirmasi Presensi Masuk" : "Konfirmasi Presensi Selesai");

      desktopConfirmMirrors.forEach(el => el.innerText = confirmTxt);

      if (btnSubmit && btnSubmitLbl) {
        if (isClockIn && !userLocation.isInside) {
          btnSubmit.className = "w-full h-12 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white rounded-xl font-bold text-sm shadow-md shadow-amber-600/20 transition flex items-center justify-center gap-2 cursor-pointer";
          btnSubmitLbl.innerText = confirmTxt;
        } else {
          btnSubmit.className = "w-full h-12 bg-[#1d4ed8] hover:bg-[#1e40af] active:scale-[0.98] text-white rounded-xl font-bold text-sm shadow-md shadow-blue-700/20 transition flex items-center justify-center gap-2 cursor-pointer";
          btnSubmitLbl.innerText = confirmTxt;
        }
      }

      // Update Alamat & Koordinat Riil
      const addrEl = document.getElementById('clock-flow-address-text');
      if (addrEl) {
        const pc = realLocationData.plusCode ? `${realLocationData.plusCode.toUpperCase()}, ` : '';
        addrEl.innerText = `${pc}${realLocationData.address} (${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(7)})`;
      }

      // Update Geofence Alert
      const geofenceAlert = document.getElementById('clock-flow-geofence-alert');
      const geofenceMsg = document.getElementById('clock-flow-geofence-msg');
      if (geofenceAlert && geofenceMsg) {
        if (isClockIn && !userLocation.isInside) {
          geofenceAlert.className = "p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center justify-between gap-2";
          geofenceMsg.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 text-red-600 flex-shrink-0"></i><span>Di luar radius bengkel (${userLocation.distance} m &gt; ${workshopConfig.radiusMeters} m).</span>`;
        } else {
          geofenceAlert.className = "p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2";
          geofenceMsg.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 flex-shrink-0"></i><span>Lokasi Valid: Terverifikasi di area workshop Astra Daihatsu (${userLocation.distance} m)</span>`;
        }
      }

      // Inisialisasi Peta Roadmap dengan Pin Google
      setTimeout(() => {
        initOrUpdateClockFlowMap();
      }, 100);

      lucide.createIcons();
    }

    // Kembali ke Screen 1: Online Attendance Overview
    function backToAttendanceOverview() {
      const screenOverview = document.getElementById('presensi-screen-overview');
      const screenDetail = document.getElementById('presensi-screen-detail');
      if (screenDetail) screenDetail.classList.add('hidden');
      if (screenOverview) screenOverview.classList.remove('hidden');

      updateOnlineAttendanceUI();
      lucide.createIcons();
    }

    // Inisialisasi Peta Roadmap Leaflet di Screen 2 beserta Lingkaran Radius Geofencing
    let clockFlowRadiusCircle = null;
    let clockFlowWorkshopDot = null;

    function initOrUpdateClockFlowMap() {
      const mapContainer = document.getElementById('clock-flow-leaflet-map');
      if (!mapContainer) return;

      const lat = userLocation.lat;
      const lng = userLocation.lng;
      const wLat = workshopConfig.lat;
      const wLng = workshopConfig.lng;
      const rad = workshopConfig.radiusMeters || 75;
      const isInside = userLocation.isInside;
      const circleColor = isInside ? '#10b981' : '#ef4444';

      if (!clockFlowMap) {
        clockFlowMap = L.map('clock-flow-leaflet-map', {
          zoomControl: false,
          attributionControl: false
        }).setView([lat, lng], 17);

        // Gunakan Tile Roadmap Google Maps Resmi (Bebas API Key)
        L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          maxZoom: 20,
          subdomains: ['0', '1', '2', '3']
        }).addTo(clockFlowMap);
      } else {
        // Hapus layer lama jika sebelumnya masih ter-cache CartoDB
        clockFlowMap.eachLayer((layer) => {
          if (layer._url && layer._url.includes('cartocdn')) {
            clockFlowMap.removeLayer(layer);
          }
        });
        let hasGoogle = false;
        clockFlowMap.eachLayer((layer) => {
          if (layer._url && layer._url.includes('google.com')) hasGoogle = true;
        });
        if (!hasGoogle) {
          L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            maxZoom: 20,
            subdomains: ['0', '1', '2', '3']
          }).addTo(clockFlowMap);
        }
        clockFlowMap.setView([lat, lng], 17);
      }

      // Gambar / perbarui Lingkaran Radius Geofencing & Titik Pusat Workshop
      if (clockFlowRadiusCircle) {
        clockFlowRadiusCircle.setLatLng([wLat, wLng]);
        clockFlowRadiusCircle.setRadius(rad);
        clockFlowRadiusCircle.setStyle({ color: circleColor, fillColor: circleColor });
      } else {
        clockFlowRadiusCircle = L.circle([wLat, wLng], {
          radius: rad,
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: 0.16,
          weight: 2,
          dashArray: '6 4'
        }).addTo(clockFlowMap);
      }

      if (clockFlowWorkshopDot) {
        clockFlowWorkshopDot.setLatLng([wLat, wLng]);
      } else {
        clockFlowWorkshopDot = L.circleMarker([wLat, wLng], {
          radius: 5,
          color: '#ffffff',
          weight: 2,
          fillColor: '#1d4ed8',
          fillOpacity: 1
        }).addTo(clockFlowMap);
      }

      setTimeout(() => {
        if (clockFlowMap) {
          clockFlowMap.invalidateSize();
        }
      }, 150);
    }

    // Buka langsung dari tombol Dashboard
    function openPresensiDirect(type) {
      switchTab('presensi');
      openClockFlow(type);
    }

    // --- SUBMIT PRESENSI ONLINE TANPA FOTO (SESUAI REQUEST KLIEN) ---
    async function submitAttendance() {
      if (activeAttendanceType === 'IN' && !userLocation.isInside) {
        const doCalibrate = await showAppConfirm(
          `Posisi Anda terdeteksi berjarak ${userLocation.distance} meter dari bengkel (Maksimal radius toleransi: ${workshopConfig.radiusMeters} meter).\n\nJika Anda saat ini sudah berada di area ${(getBranchConfig(currentUser.cabang)).name}, apakah Anda ingin mengkalibrasikan titik acuan bengkel ke posisi GPS Anda sekarang?`,
          "Di Luar Radius Bengkel",
          { okText: "Kalibrasi Titik Bengkel", cancelText: "Batal", isDanger: false }
        );
        if (doCalibrate) {
          calibrateCurrentLocation();
        }
        return;
      }

      const submitBtn = document.getElementById('btn-submit-attendance');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="animate-spin inline-block mr-2">⏳</span> Mengunggah ke Server...`;
      }

      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const timeShort = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
      const timeFormatted = now.toLocaleTimeString('id-ID');

      let statusRadiusValue = 'VALID_IN';
      if (activeAttendanceType === 'IN') {
        statusRadiusValue = userLocation.isInside ? 'VALID_IN' : 'INVALID_IN';
      } else {
        statusRadiusValue = userLocation.isInside ? 'VALID_OUT' : 'FLAG_OUT_RADIUS';
      }

      const fullAddr = (realLocationData.plusCode ? realLocationData.plusCode.toUpperCase() + ', ' : '') + (realLocationData.address || '');

      const payload = {
        action: 'presensi',
        tipe: activeAttendanceType,
        nim: currentUser.nim,
        nama: currentUser.nama,
        instansi: currentUser.instansi,
        cabang: currentUser.cabang || 'Ahmad Yani',
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        jarak: userLocation.distance,
        statusRadius: statusRadiusValue,
        deviceTimestamp: now.toISOString(),
        fotoBase64: "-",
        address: fullAddr,
        sessionToken: getAuthSessionToken(),
        directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
      };

      // 1. Transmisi ke Backend Vercel / Google Apps Script (dengan verifikasi geofencing server-side)
      let backendSuccess = false;
      let verifiedDistance = userLocation.distance;
      let verifiedStatus = statusRadiusValue;
      const targetApi = '/api/presensi';
      try {
        const res = await fetch(targetApi, {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const resJson = await res.json().catch(() => null);
          if (resJson && resJson.status === 'error' && (resJson.code === 'OUT_OF_RADIUS' || resJson.code === 'INVALID_COORDS' || resJson.code === 'IZIN_ACTIVE_TODAY')) {
            if (btnSubmit) {
              btnSubmit.disabled = false;
              btnSubmit.innerHTML = `<span id="btn-submit-attendance-label">${activeAttendanceType === 'IN' ? 'Konfirmasi Presensi Masuk' : 'Konfirmasi Presensi Selesai'}</span>`;
            }
            const errTitle = resJson.code === 'IZIN_ACTIVE_TODAY' ? "Presensi Dinonaktifkan" : "Validasi Radius Ditolak";
            showAppAlert(resJson.message || "Presensi ditolak oleh server.", errTitle, "error");
            return;
          }
          if (resJson && resJson.status === 'success') {
            backendSuccess = true;
            if (typeof resJson.serverDistance === 'number') verifiedDistance = resJson.serverDistance;
            if (resJson.statusRadius) verifiedStatus = resJson.statusRadius;
          }
        }
      } catch (err) {
        console.warn("GAS / Proxy Connection Error:", err);
      }

      // 2. Simpan Transaksi ke Local Storage Offline-First
      const newLog = {
        logId: `ABS-${dateStr.replace(/-/g,'')}-${currentUser.nim}-${activeAttendanceType}`,
        nim: String(currentUser.nim || '').trim(),
        nama: currentUser.nama || '-',
        tanggal: dateStr,
        waktu: timeShort,
        waktuFull: timeFormatted,
        tipe: activeAttendanceType,
        jarak: verifiedDistance,
        statusRadius: verifiedStatus,
        address: fullAddr,
        coords: `${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}`,
        photoUrl: "-"
      };

      const logs = getAttendanceLogs();
      logs.unshift(newLog);
      localStorage.setItem('pkl_logs_presensi', JSON.stringify(logs));

      // 3. Update Dashboard Stats
      if (activeAttendanceType === 'IN') {
        const inTimeEl = document.getElementById('today-in-time');
        const inStatusEl = document.getElementById('today-in-status');
        if (inTimeEl) inTimeEl.innerText = timeShort + ' WIB';
        if (inStatusEl) inStatusEl.innerText = `${statusRadiusValue} (${userLocation.distance}m)`;
      } else {
        const outTimeEl = document.getElementById('today-out-time');
        const outStatusEl = document.getElementById('today-out-status');
        if (outTimeEl) outTimeEl.innerText = timeShort + ' WIB';
        if (outStatusEl) outStatusEl.innerText = `${statusRadiusValue} (${userLocation.distance}m)`;
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Confirm ${activeAttendanceType === 'IN' ? 'Clock In' : 'Clock Out'}</span>`;
      }

      const serverMsg = currentUser.apiUrl ? (backendSuccess ? " & tersinkronisasi ke Google Spreadsheet!" : " (Disimpan secara lokal; periksa kembali URL Apps Script Anda)") : " (Tersimpan di perangkat lokal).";
      showAppAlert(`Berhasil ${activeAttendanceType === 'IN' ? 'Clock In' : 'Clock Out'} pukul ${timeShort}!${serverMsg}`, "Presensi Sukses", "success");
      showAppToast(`Berhasil ${activeAttendanceType === 'IN' ? 'Clock In' : 'Clock Out'} pukul ${timeShort}!`, "success");

      renderDashboardStats();
      renderRekapTable();

      // Kembali ke layar Online Attendance
      backToAttendanceOverview();
    }

