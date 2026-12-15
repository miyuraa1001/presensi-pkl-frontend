    // --- 9. MODUL PENGAJUAN IZIN / SAKIT (PRD SEKSI 4.3 & 5.B) ---
    function updateFormIzinType() {
      const jenis = document.querySelector('input[name="jenis_izin"]:checked').value;
      const reqBadge = document.getElementById('doc-req-badge');
      if (!reqBadge) return;
      reqBadge.className = "text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200";
      if (jenis === 'Sakit') {
        reqBadge.innerText = "SKD / Bukti (Opsional)";
      } else {
        reqBadge.innerText = "Dispensasi / Bukti (Opsional)";
      }
    }

    function previewUploadDoc(input) {
      if (input.files && input.files[0]) {
        const file = input.files[0];
        document.getElementById('file-name-preview').innerText = `Terpilih: ${file.name} (${Math.round(file.size/1024)} KB)`;
      }
    }

    async function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
      });
    }

    async function submitPerizinan(e) {
      e.preventDefault();
      const jenis = document.querySelector('input[name="jenis_izin"]:checked').value;
      const tanggal = document.getElementById('izin-tanggal').value;
      const alasan = document.getElementById('izin-alasan').value;
      const fileInput = document.getElementById('file-dokumen');
      const hasAttachment = Boolean(fileInput.files && fileInput.files.length > 0);

      const btn = document.getElementById('btn-submit-izin');
      btn.disabled = true;
      btn.innerHTML = `<span class="animate-spin inline-block mr-2">⏳</span> ${hasAttachment ? 'Mengunggah Dokumen & Mengirim Formulir...' : 'Mengirim Formulir...'}`;

      let fileBase64Data = "";
      let fileNameData = "";
      let fileTypeData = "";
      if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        fileNameData = file.name;
        fileTypeData = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
        fileBase64Data = await fileToBase64(file);
      }

      // Payload JSON PRD Seksi 5.B (kompatibel dengan kategori & jenis)
      const payload = {
        action: 'izin_sakit',
        nim: String(currentUser.nim || '').trim(),
        nama: currentUser.nama,
        kategori: jenis,
        jenis: jenis,
        tanggal: tanggal,
        alasan: alasan,
        fileBase64: fileBase64Data,
        fileName: fileNameData,
        fileType: fileTypeData,
        sessionToken: getAuthSessionToken(),
        directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
      };

      // Transmisi ke GAS / Vercel Proxy
      try {
        await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn("GAS / Proxy Izin Sync Error:", err);
      }

      // Simpan ke Local Storage
      const izinLogs = getIzinLogs();
      izinLogs.unshift({
        izinId: `IZN-${tanggal.replace(/-/g,'')}-${currentUser.nim}`,
        nim: String(currentUser.nim || '').trim(),
        tanggal: tanggal,
        jenis: jenis,
        alasan: alasan,
        docUrl: fileBase64Data,
        statusApproval: "Pending"
      });
      localStorage.setItem('pkl_logs_izin', JSON.stringify(izinLogs));

      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i><span>Kirim Permohonan Izin / Sakit</span>`;
      if (window.lucide) lucide.createIcons();
      showAppAlert(
        hasAttachment
          ? `Permohonan ${jenis} beserta lampiran dokumen berhasil dikirim dan tersimpan di database!`
          : `Permohonan ${jenis} berhasil dikirim dan tersimpan di database!`,
        "Permohonan Terkirim",
        "success"
      );
      showAppToast(`Pengajuan ${jenis} berhasil dikirim!`, "success");
      
      e.target.reset();
      document.getElementById('file-name-preview').innerText = "Opsional: Klik untuk unggah foto / dokumen pendukung";
      updateFormIzinType();
      initDates();
      renderDashboardStats();
      renderRekapTable();
      switchTab('dashboard');
    }

    // --- 10. REKAP BULANAN & DASHBOARD STATS CALCULATION ---
    function renderDashboardStats() {
      const isAdm = currentUserRole === 'admin';
      let presensiLogs = getAttendanceLogs();
      let izinLogs = getIzinLogs();
      const studentsList = getStudentsList();
      const inboxList = getInboxApprovals();

      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

      if (isAdm) {
        // --- A. METRIK DASHBOARD KHUSUS HRD / ADMIN ---
        // 1. Total Siswa PKL Terdaftar (Tanpa Akun Admin)
        const internStudents = studentsList.filter(s => String(s.statusRole || '').toLowerCase() !== 'admin');
        const totalInterns = internStudents.length > 0 ? internStudents.length : studentsList.length;

        // 2. Jumlah Siswa Hadir Hari Ini (Clock IN pada hari ini)
        const todayPresentNims = new Set();
        presensiLogs.forEach(l => {
          if (l.tanggal === todayISO && l.tipe === 'IN') {
            todayPresentNims.add(l.nim);
          }
        });
        const todayHadir = todayPresentNims.size;

        // 3. Inbox Menunggu Persetujuan HRD
        const pendingApprovals = inboxList.filter(a => a.status === 'Menunggu Persetujuan' || a.status === 'Pending').length;

        // 4. Jumlah Cabang PKL Aktif (hitung cabang resmi saja, tanpa alias)
        const totalBranches = typeof DAIHATSU_BRANCHES_DEFAULT !== 'undefined' ? Object.keys(DAIHATSU_BRANCHES_DEFAULT).length : 5;

        // Update Card 1: Total Siswa PKL
        const title1 = document.getElementById('stat-title-1');
        const sub1 = document.getElementById('stat-sub-1');
        const val1 = document.getElementById('stat-hadir');
        const unit1 = document.getElementById('stat-unit-1');
        const foot1 = document.getElementById('stat-footer-1');
        const iconWrap1 = document.getElementById('stat-icon-wrap-1');
        if (title1) title1.innerText = "Total Siswa PKL";
        if (sub1) sub1.innerText = "(Database Master)";
        if (val1) val1.innerText = totalInterns;
        if (unit1) unit1.innerText = "Peserta";
        if (foot1) foot1.innerHTML = `<span class="text-[#2563EB] font-semibold truncate">Terdaftar di Master PKL</span><i data-lucide="chevron-right" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB] flex-shrink-0"></i>`;
        if (iconWrap1) {
          iconWrap1.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center flex-shrink-0";
          iconWrap1.innerHTML = `<i data-lucide="users" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

        // Update Card 2: Hadir Hari Ini
        const title2 = document.getElementById('stat-title-2');
        const sub2 = document.getElementById('stat-sub-2');
        const val2 = document.getElementById('stat-sakit');
        const unit2 = document.getElementById('stat-unit-2');
        const foot2 = document.getElementById('stat-footer-2');
        const iconWrap2 = document.getElementById('stat-icon-wrap-2');
        if (title2) title2.innerText = "Hadir Hari Ini";
        if (sub2) sub2.innerText = "(Presensi Masuk)";
        if (val2) val2.innerText = todayHadir;
        if (unit2) unit2.innerText = "Siswa";
        if (foot2) foot2.innerHTML = `<span class="text-[#059669] font-semibold truncate">Clock IN Terverifikasi</span><i data-lucide="chevron-right" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#059669] flex-shrink-0"></i>`;
        if (iconWrap2) {
          iconWrap2.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center flex-shrink-0";
          iconWrap2.innerHTML = `<i data-lucide="user-check" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

        // Update Card 3: Inbox Persetujuan + Sidebar Counter Badge
        const title3 = document.getElementById('stat-title-3');
        const sub3 = document.getElementById('stat-sub-3');
        const val3 = document.getElementById('stat-izin');
        const unit3 = document.getElementById('stat-unit-3');
        const foot3 = document.getElementById('stat-footer-3');
        const iconWrap3 = document.getElementById('stat-icon-wrap-3');
        if (title3) title3.innerText = "Inbox Persetujuan";
        if (sub3) sub3.innerText = "(Izin & Sakit)";
        if (val3) val3.innerText = pendingApprovals;
        if (unit3) unit3.innerText = "Pengajuan";
        if (foot3) foot3.innerHTML = pendingApprovals > 0 
          ? `<span class="text-[#EA580C] font-semibold truncate">Perlu Review HRD</span><i data-lucide="chevron-right" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EA580C] flex-shrink-0"></i>` 
          : `<span class="text-[#64748B] font-semibold truncate">Semua Telah Diproses</span><i data-lucide="chevron-right" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#64748B] flex-shrink-0"></i>`;
        if (iconWrap3) {
          iconWrap3.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center flex-shrink-0";
          iconWrap3.innerHTML = `<i data-lucide="inbox" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }
        if (typeof updateInboxSidebarBadge === 'function') updateInboxSidebarBadge(pendingApprovals);

        // Update Card 4: Cabang Operasional
        const title4 = document.getElementById('stat-title-4');
        const sub4 = document.getElementById('stat-sub-4');
        const val4 = document.getElementById('stat-jam');
        const unit4 = document.getElementById('stat-unit-4');
        const foot4 = document.getElementById('stat-footer-4');
        const iconWrap4 = document.getElementById('stat-icon-wrap-4');
        if (title4) title4.innerText = "Cabang PKL";
        if (sub4) sub4.innerText = "(Multi-Cabang PKL)";
        if (val4) val4.innerText = totalBranches;
        if (unit4) unit4.innerText = "Cabang";
        if (foot4) foot4.innerHTML = `<span class="text-[#4F46E5] font-semibold truncate">Astra Daihatsu Lampung</span><i data-lucide="chevron-right" class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4F46E5] flex-shrink-0"></i>`;
        if (iconWrap4) {
          iconWrap4.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center flex-shrink-0";
          iconWrap4.innerHTML = `<i data-lucide="building-2" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

      } else {
        // --- B. METRIK DASHBOARD KHUSUS SISWA PKL ---
        if (currentUser.nim && currentUser.nim !== '-') {
          const targetNim = String(currentUser.nim).trim();
          presensiLogs = presensiLogs.filter(l => String(l.nim || '').trim() === targetNim);
          izinLogs = izinLogs.filter(l => String(l.nim || '').trim() === targetNim);
        }

        const uniqueHadirDates = new Set();
        presensiLogs.forEach(l => {
          if (l.tipe === 'IN') uniqueHadirDates.add(l.tanggal);
        });
        const totalHadir = uniqueHadirDates.size;

        let totalSakit = 0;
        let totalIzin = 0;
        izinLogs.forEach(l => {
          const j = l.jenis || l.kategori;
          if (j === 'Sakit') totalSakit++;
          if (j === 'Izin') totalIzin++;
        });

        const totalJam = totalHadir * 8;

        const title1 = document.getElementById('stat-title-1');
        const sub1 = document.getElementById('stat-sub-1');
        const val1 = document.getElementById('stat-hadir');
        const unit1 = document.getElementById('stat-unit-1');
        const foot1 = document.getElementById('stat-footer-1');
        const iconWrap1 = document.getElementById('stat-icon-wrap-1');
        if (title1) title1.innerText = "Total Hadir";
        if (sub1) sub1.innerText = "(Bulan Ini)";
        if (val1) val1.innerText = totalHadir;
        if (unit1) unit1.innerText = "Hari";
        if (foot1) foot1.innerHTML = `<span class="text-[#059669] font-semibold truncate">Presensi Valid Masuk</span>`;
        if (iconWrap1) {
          iconWrap1.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center flex-shrink-0";
          iconWrap1.innerHTML = `<i data-lucide="calendar-check-2" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

        const title2 = document.getElementById('stat-title-2');
        const sub2 = document.getElementById('stat-sub-2');
        const val2 = document.getElementById('stat-sakit');
        const unit2 = document.getElementById('stat-unit-2');
        const foot2 = document.getElementById('stat-footer-2');
        const iconWrap2 = document.getElementById('stat-icon-wrap-2');
        if (title2) title2.innerText = "Total Sakit";
        if (sub2) sub2.innerText = "(SKD Dokter)";
        if (val2) val2.innerText = totalSakit;
        if (unit2) unit2.innerText = "Hari";
        if (foot2) foot2.innerHTML = `<span class="text-[#64748B] font-medium truncate">SKD Terverifikasi</span>`;
        if (iconWrap2) {
          iconWrap2.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center flex-shrink-0";
          iconWrap2.innerHTML = `<i data-lucide="activity" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

        const title3 = document.getElementById('stat-title-3');
        const sub3 = document.getElementById('stat-sub-3');
        const val3 = document.getElementById('stat-izin');
        const unit3 = document.getElementById('stat-unit-3');
        const foot3 = document.getElementById('stat-footer-3');
        const iconWrap3 = document.getElementById('stat-icon-wrap-3');
        if (title3) title3.innerText = "Total Izin";
        if (sub3) sub3.innerText = "(Dispensasi)";
        if (val3) val3.innerText = totalIzin;
        if (unit3) unit3.innerText = "Hari";
        if (foot3) foot3.innerHTML = `<span class="text-[#64748B] font-medium truncate">Dispensasi Disetujui</span>`;
        if (iconWrap3) {
          iconWrap3.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center flex-shrink-0";
          iconWrap3.innerHTML = `<i data-lucide="file-text" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }

        const title4 = document.getElementById('stat-title-4');
        const sub4 = document.getElementById('stat-sub-4');
        const val4 = document.getElementById('stat-jam');
        const unit4 = document.getElementById('stat-unit-4');
        const foot4 = document.getElementById('stat-footer-4');
        const iconWrap4 = document.getElementById('stat-icon-wrap-4');
        if (title4) title4.innerText = "Total Jam Kerja";
        if (sub4) sub4.innerText = "(Akumulasi)";
        if (val4) val4.innerText = totalJam;
        if (unit4) unit4.innerText = "Jam";
        if (foot4) foot4.innerHTML = `<span class="text-[#64748B] font-medium truncate">8 Jam / Shift</span>`;
        if (iconWrap4) {
          iconWrap4.className = "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center flex-shrink-0";
          iconWrap4.innerHTML = `<i data-lucide="clock" class="w-4 h-4 sm:w-5 sm:h-5"></i>`;
        }
      }

      // Hitung metrik tabel Rekap
      const uniqueDatesRekap = new Set();
      presensiLogs.forEach(l => {
        if (l.tipe === 'IN') uniqueDatesRekap.add(l.tanggal);
      });
      const rHadir = document.getElementById('rekap-metric-hadir');
      const rSakit = document.getElementById('rekap-metric-sakit');
      const rIzin = document.getElementById('rekap-metric-izin');
      const rJam = document.getElementById('rekap-metric-jam');
      let rekapSakit = 0, rekapIzin = 0;
      izinLogs.forEach(l => {
        const j = l.jenis || l.kategori;
        if (j === 'Sakit') rekapSakit++;
        if (j === 'Izin') rekapIzin++;
      });
      if (rHadir) rHadir.innerText = `${uniqueDatesRekap.size} Hari`;
      if (rSakit) rSakit.innerText = `${rekapSakit} Hari`;
      if (rIzin) rIzin.innerText = `${rekapIzin} Hari`;
      if (rJam) rJam.innerText = `${uniqueDatesRekap.size * 8} Jam`;

      // Update Status Presensi Hari Ini (Clock IN & Clock OUT) Murni Berdasarkan Data Nyata
      const todayIn = presensiLogs.find(l => l.tanggal === todayISO && l.tipe === 'IN');
      const todayOut = presensiLogs.find(l => l.tanggal === todayISO && l.tipe === 'OUT');

      // Update Clock IN UI
      const inBox = document.getElementById('today-in-box');
      const inIndicator = document.getElementById('today-in-indicator');
      const inTime = document.getElementById('today-in-time');
      const inStatus = document.getElementById('today-in-status');
      const inThumb = document.getElementById('today-in-thumb');
      const inCamIcon = document.getElementById('today-in-cam-icon');

      if (todayIn) {
        if (inBox) inBox.className = "cursor-pointer p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between transition hover:border-emerald-300 group";
        if (inIndicator) inIndicator.className = "w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-xs";
        if (inTime) {
          inTime.className = "text-sm font-extrabold text-slate-900";
          inTime.innerText = `${todayIn.waktu} WIB`;
        }
        if (inStatus) {
          inStatus.className = "text-[10px] text-emerald-700 font-semibold";
          inStatus.innerText = `${todayIn.statusRadius} (${todayIn.jarak}m)`;
        }
        if (todayIn.photoUrl && todayIn.photoUrl !== '-' && todayIn.photoUrl.length > 5 && inThumb) {
          inThumb.src = todayIn.photoUrl;
          inThumb.classList.remove('hidden');
          if (inCamIcon) inCamIcon.classList.add('hidden');
        } else {
          if (inThumb) inThumb.classList.add('hidden');
          if (inCamIcon) {
            inCamIcon.classList.remove('hidden');
            inCamIcon.setAttribute('data-lucide', 'check-circle-2');
            inCamIcon.className = "w-5 h-5 text-emerald-600";
          }
        }
      } else {
        if (inBox) inBox.className = "cursor-pointer p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between transition hover:border-emerald-300 group";
        if (inIndicator) inIndicator.className = "w-9 h-9 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center flex-shrink-0";
        if (inTime) {
          inTime.className = "text-xs font-semibold text-slate-500";
          inTime.innerText = "Belum presensi masuk";
        }
        if (inStatus) {
          inStatus.className = "text-[10px] text-slate-400 font-medium";
          inStatus.innerText = "Klik untuk Clock In";
        }
        if (inThumb) inThumb.classList.add('hidden');
        if (inCamIcon) {
          inCamIcon.classList.remove('hidden');
          inCamIcon.setAttribute('data-lucide', 'clock');
          inCamIcon.className = "w-5 h-5 text-slate-400";
        }
      }

      // Update Clock OUT UI
      const outBox = document.getElementById('today-out-box');
      const outIndicator = document.getElementById('today-out-indicator');
      const outTime = document.getElementById('today-out-time');
      const outStatus = document.getElementById('today-out-status');
      const outThumb = document.getElementById('today-out-thumb');
      const outCamIcon = document.getElementById('today-out-cam-icon');

      if (todayOut) {
        if (outBox) outBox.className = "cursor-pointer p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between transition hover:border-blue-300 group";
        if (outIndicator) outIndicator.className = "w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs";
        if (outTime) {
          outTime.className = "text-sm font-extrabold text-slate-900";
          outTime.innerText = `${todayOut.waktu} WIB`;
        }
        if (outStatus) {
          outStatus.className = "text-[10px] text-blue-700 font-semibold";
          outStatus.innerText = `${todayOut.statusRadius} (${todayOut.jarak}m)`;
        }
        if (todayOut.photoUrl && todayOut.photoUrl !== '-' && todayOut.photoUrl.length > 5 && outThumb) {
          outThumb.src = todayOut.photoUrl;
          outThumb.classList.remove('hidden');
          if (outCamIcon) outCamIcon.classList.add('hidden');
        } else {
          if (outThumb) outThumb.classList.add('hidden');
          if (outCamIcon) {
            outCamIcon.classList.remove('hidden');
            outCamIcon.setAttribute('data-lucide', 'check-circle-2');
            outCamIcon.className = "w-5 h-5 text-blue-600";
          }
        }
      } else {
        if (outBox) outBox.className = "cursor-pointer p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between transition hover:border-blue-300 group";
        if (outIndicator) outIndicator.className = "w-9 h-9 rounded-full border-2 border-slate-300 text-slate-400 flex items-center justify-center flex-shrink-0";
        if (outTime) {
          outTime.className = "text-xs font-semibold text-slate-500";
          outTime.innerText = "Belum presensi pulang";
        }
        if (outStatus) {
          outStatus.className = "text-[10px] text-slate-400 font-medium";
          outStatus.innerText = "Klik untuk Clock Out";
        }
        if (outThumb) outThumb.classList.add('hidden');
        if (outCamIcon) {
          outCamIcon.classList.remove('hidden');
          outCamIcon.setAttribute('data-lucide', 'clock');
          outCamIcon.className = "w-5 h-5 text-slate-400";
        }
      }

      if (currentUserRole === 'admin') {
        renderAdminRecentAttendance();
      }

      lucide.createIcons();
    }

    // Hitung durasi jam kerja antara Clock In dan Clock Out
    function calculateWorkDuration(timeIn, timeOut) {
      if (!timeIn || !timeOut || timeIn === '-' || timeOut === '-') return '-';
      const [h1, m1] = timeIn.split(':').map(Number);
      const [h2, m2] = timeOut.split(':').map(Number);
      if (isNaN(h1) || isNaN(m1) || isNaN(h2) || isNaN(m2)) return '-';
      let diffMin = (h2 * 60 + m2) - (h1 * 60 + m1);
      if (diffMin < 0) diffMin += 24 * 60; // Antisipasi pergantian shift malam
      const hours = Math.floor(diffMin / 60);
      const mins = diffMin % 60;
      if (hours > 0 && mins > 0) return `${hours}j ${mins}m`;
      if (hours > 0) return `${hours} Jam`;
      return `${mins} Menit`;
    }

    // --- 10.1 REKAP VIEW MODE SWITCHER (KARTU vs TABEL) ---
    let currentRekapViewMode = localStorage.getItem('pkl_rekap_view_mode') || (window.innerWidth >= 768 ? 'table' : 'card');

    function setRekapViewMode(mode) {
      currentRekapViewMode = mode;
      localStorage.setItem('pkl_rekap_view_mode', mode);

      const cardContainer = document.getElementById('rekap-mobile-cards');
      const tableContainer = document.getElementById('rekap-table-container');
      const btnCard = document.getElementById('btn-view-card');
      const btnTable = document.getElementById('btn-view-table');

      if (mode === 'table') {
        if (tableContainer) tableContainer.classList.remove('hidden');
        if (cardContainer) cardContainer.classList.add('hidden');

        if (btnTable) {
          btnTable.className = "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition text-blue-700 bg-white shadow-xs cursor-pointer";
        }
        if (btnCard) {
          btnCard.className = "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900 cursor-pointer";
        }
      } else {
        if (cardContainer) cardContainer.classList.remove('hidden');
        if (tableContainer) tableContainer.classList.add('hidden');

        if (btnCard) {
          btnCard.className = "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition text-blue-700 bg-white shadow-xs cursor-pointer";
        }
        if (btnTable) {
          btnTable.className = "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900 cursor-pointer";
        }
      }

      if (window.lucide) lucide.createIcons();
    }

    function formatDiffMinutesIndo(totalMins) {
      const absM = Math.abs(Math.round(totalMins));
      const h = Math.floor(absM / 60);
      const m = absM % 60;
      if (h > 0 && m > 0) return `${h} jam ${m} mnt`;
      if (h > 0) return `${h} jam`;
      return `${m} mnt`;
    }

    function parseHHMMToMinutes(timeStr) {
      if (!timeStr || timeStr === '-' || timeStr === '--:--') return null;
      const m = String(timeStr).trim().match(/(\d{1,2})[:.](\d{2})/);
      if (!m) return null;
      const hh = parseInt(m[1], 10);
      const mm = parseInt(m[2], 10);
      if (isNaN(hh) || isNaN(mm)) return null;
      return hh * 60 + mm;
    }

    /**
     * Evaluasi ketepatan waktu kehadiran PKL:
     * - Jam Masuk patokan: 08:00 (Senin–Sabtu)
     * - Jam Pulang patokan: 16:00 (Senin–Jumat), 12:00 (Sabtu)
     */
    function evaluateAttendancePunctuality(tanggalISO, inTime, outTime, kategori) {
      if (kategori !== 'Hadir') {
        return {
          inStatus: 'NONE', inLabel: '-', inBadgeHtml: '<span class="text-xs font-semibold text-slate-400">-</span>',
          outStatus: 'NONE', outLabel: '', outBadgeHtml: '',
          pdfText: '-', targetOutStr: '16:00', isSaturday: false
        };
      }

      let isSaturday = false;
      if (tanggalISO && /^\d{4}-\d{2}-\d{2}/.test(String(tanggalISO))) {
        const parts = String(tanggalISO).slice(0, 10).split('-').map(Number);
        const dt = new Date(parts[0], parts[1] - 1, parts[2]);
        if (!isNaN(dt.getTime())) isSaturday = (dt.getDay() === 6);
      } else {
        const dt = new Date(tanggalISO);
        if (!isNaN(dt.getTime())) isSaturday = (dt.getDay() === 6);
      }

      const TARGET_IN = 8 * 60; // 08:00
      const TARGET_OUT = isSaturday ? (12 * 60) : (16 * 60); // Sabtu 12:00, hari lain 16:00
      const targetOutStr = isSaturday ? '12:00' : '16:00';

      const inMins = parseHHMMToMinutes(inTime);
      const outMins = parseHHMMToMinutes(outTime);

      let inStatus = 'NONE', inLabel = '-', inBadgeHtml = '<span class="text-xs text-slate-400">-</span>';
      if (inMins !== null) {
        const diffIn = inMins - TARGET_IN; // >0 telat, <0 lebih awal, 0 tepat waktu
        if (diffIn > 0) {
          inStatus = 'TELAT';
          inLabel = `Telat ${formatDiffMinutesIndo(diffIn)}`;
          inBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-[#DC2626] border border-red-200/80 whitespace-nowrap"><i data-lucide="alarm-clock" class="w-3 h-3 text-[#DC2626]"></i> ${inLabel}</span>`;
        } else if (diffIn < 0) {
          inStatus = 'AWAL';
          inLabel = `Lebih Awal ${formatDiffMinutesIndo(diffIn)}`;
          inBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 whitespace-nowrap"><i data-lucide="zap" class="w-3 h-3 text-[#059669]"></i> ${inLabel}</span>`;
        } else {
          inStatus = 'TEPAT';
          inLabel = 'Tepat Waktu';
          inBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 whitespace-nowrap"><i data-lucide="check-circle-2" class="w-3 h-3 text-[#2563EB]"></i> Tepat Waktu</span>`;
        }
      }

      let outStatus = 'NONE', outLabel = '', outBadgeHtml = '';
      if (outMins !== null) {
        const diffOut = outMins - TARGET_OUT; // <0 pulang lebih awal, >=0 sesuai jadwal
        if (diffOut < 0) {
          outStatus = 'PULANG_AWAL';
          outLabel = `Pulang Awal ${formatDiffMinutesIndo(diffOut)}`;
          outBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80 whitespace-nowrap"><i data-lucide="log-out" class="w-3 h-3 text-[#EA580C]"></i> ${outLabel}</span>`;
        } else if (diffOut > 0) {
          outStatus = 'PULANG_LEBIH';
          outLabel = `Pulang Tepat (+${formatDiffMinutesIndo(diffOut)})`;
          outBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200/80 whitespace-nowrap">Pulang Tepat (+${formatDiffMinutesIndo(diffOut)})</span>`;
        } else {
          outStatus = 'PULANG_TEPAT';
          outLabel = `Pulang Tepat (${targetOutStr})`;
          outBadgeHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200/80 whitespace-nowrap">Pulang Tepat (${targetOutStr})</span>`;
        }
      }

      const pdfParts = [];
      if (inLabel && inLabel !== '-') pdfParts.push(inLabel);
      if (outLabel) pdfParts.push(outLabel);

      return {
        inStatus, inLabel, inBadgeHtml,
        outStatus, outLabel, outBadgeHtml,
        pdfText: pdfParts.length > 0 ? pdfParts.join('\n') : '-',
        targetOutStr, isSaturday
      };
    }

    function renderRekapTable() {
      const filterEl = document.getElementById('rekap-filter-kategori');
      const filter = filterEl ? filterEl.value : 'ALL';
      const filterSiswaEl = document.getElementById('rekap-filter-siswa');
      const filterSiswa = (filterSiswaEl && currentUserRole === 'admin') ? filterSiswaEl.value : 'ALL';
      const tbody = document.getElementById('rekap-table-body');
      const mobileCards = document.getElementById('rekap-mobile-cards');
      const badgeCount = document.getElementById('rekap-total-rows-badge');

      if (tbody) tbody.innerHTML = '';
      if (mobileCards) mobileCards.innerHTML = '';

      const presensiLogs = getAttendanceLogs();
      const izinLogs = (currentUserRole === 'admin') ? getInboxApprovals() : getIzinLogs();

      // 1. Group presensi kehadiran berdasarkan tanggal & siswa
      const dailyMap = {};

      presensiLogs.forEach(p => {
        const pNim = String(p.nim || '').trim();
        const pTgl = String(normalizeSheetDate(p.tanggal) || p.tanggal || '').trim().slice(0, 10);
        const pTipe = String(p.tipe || '').trim().toUpperCase();
        const pWaktu = normalizeSheetTime(p.waktu);
        if (!pTgl) return;
        if (currentUserRole !== 'admin' && pNim && currentUser.nim && currentUser.nim !== '-' && pNim !== String(currentUser.nim).trim()) {
          return;
        }
        const groupKey = (currentUserRole === 'admin' ? (pNim || 'self') : 'self') + '_' + pTgl;
        if (!dailyMap[groupKey]) {
          dailyMap[groupKey] = {
            tanggal: pTgl,
            nim: pNim || currentUser.nim,
            nama: p.nama || currentUser.nama,
            kategori: 'Hadir',
            inLog: null,
            outLog: null
          };
        }
        const normLog = { ...p, nim: pNim, tanggal: pTgl, tipe: pTipe, waktu: pWaktu };
        if (pTipe === 'IN') {
          if (!dailyMap[groupKey].inLog || pWaktu < dailyMap[groupKey].inLog.waktu) {
            dailyMap[groupKey].inLog = normLog;
          }
        } else if (pTipe === 'OUT') {
          if (!dailyMap[groupKey].outLog || pWaktu > dailyMap[groupKey].outLog.waktu) {
            dailyMap[groupKey].outLog = normLog;
          }
        }
      });

      // 2. Format setiap hari kehadiran menjadi 1 entri baris
      let combined = [];
      const _nowRekap = new Date();
      const todayISO = `${_nowRekap.getFullYear()}-${String(_nowRekap.getMonth() + 1).padStart(2, '0')}-${String(_nowRekap.getDate()).padStart(2, '0')}`;

      Object.values(dailyMap).forEach(day => {
        const inLog = day.inLog;
        const outLog = day.outLog;

        const inTime = inLog ? inLog.waktu : '-';
        const outTime = outLog ? outLog.waktu : '-';
        const dayISO = String(day.tanggal || '').slice(0, 10);
        const isPastDay = Boolean(dayISO && /^\d{4}-\d{2}-\d{2}$/.test(dayISO) && dayISO < todayISO);

        let duration = '-';
        let statusText = 'Hadir Lengkap';
        let statusTipe = 'LENGKAP';
        if (inLog && outLog) {
          duration = calculateWorkDuration(inTime, outTime);
          statusText = 'Hadir Lengkap';
          statusTipe = 'LENGKAP';
        } else if (inLog && !outLog) {
          if (isPastDay) {
            duration = 'Tidak Lengkap';
            statusText = 'Lupa Absen Pulang';
            statusTipe = 'LUPA_OUT';
          } else {
            duration = 'Shift Berjalan';
            statusText = 'Sedang Shift';
            statusTipe = 'IN_ONLY';
          }
        } else if (!inLog && outLog) {
          statusText = 'Clock Out Saja';
          statusTipe = 'OUT_ONLY';
        }

        combined.push({
          tanggal: day.tanggal,
          nim: day.nim,
          nama: day.nama,
          kategori: 'Hadir',
          statusTipe: statusTipe,
          statusText: statusText,
          inLog: inLog,
          outLog: outLog,
          inTime: inTime,
          outTime: outTime,
          duration: duration,
          inJarak: inLog && inLog.jarak !== undefined ? inLog.jarak : null,
          outJarak: outLog && outLog.jarak !== undefined ? outLog.jarak : null,
          address: (inLog && inLog.address) || (outLog && outLog.address) || 'Workshop Astra Daihatsu A. Yani',
          buktiUrl: (inLog && inLog.photoUrl) || (outLog && outLog.photoUrl) || '-'
        });
      });

      // 3. Tambahkan log pengajuan izin dan sakit (lengkap dengan status verifikasi HRD)
      izinLogs.forEach(i => {
        if (currentUserRole !== 'admin' && i.nim && currentUser.nim && currentUser.nim !== '-' && String(i.nim).trim() !== String(currentUser.nim).trim()) {
          return;
        }
        combined.push({
          tanggal: i.tanggal,
          nim: i.nim || currentUser.nim,
          nama: i.nama || currentUser.nama,
          kategori: i.jenis || i.kategori || 'Izin',
          statusTipe: (i.jenis === 'Sakit' || i.kategori === 'Sakit') ? 'SAKIT' : 'IZIN',
          statusText: (i.jenis === 'Sakit' || i.kategori === 'Sakit') ? 'Sakit (SKD)' : 'Izin Dispensasi',
          approvalStatus: i.status || 'Pending',
          inLog: null,
          outLog: null,
          inTime: '-',
          outTime: '-',
          duration: '1 Hari',
          inJarak: null,
          outJarak: null,
          keterangan: i.alasan || '-',
          address: 'Surat Keterangan PKL',
          buktiUrl: i.docUrl || i.dokumenUrl || i.buktiUrl || '-'
        });
      });

      // Filter Siswa jika admin (pencocokan string NIM agar akurat)
      if (currentUserRole === 'admin' && filterSiswa && filterSiswa !== 'ALL') {
        const targetNim = String(filterSiswa).trim();
        combined = combined.filter(c => String(c.nim || '').trim() === targetNim);
      }

      // Filter Bulan & Tahun
      const filterBulanEl = document.getElementById('rekap-filter-bulan');
      const filterTahunEl = document.getElementById('rekap-filter-tahun');
      const filterBulan = filterBulanEl ? filterBulanEl.value : 'ALL';
      const filterTahun = filterTahunEl ? filterTahunEl.value : 'ALL';

      if (filterBulan && filterBulan !== 'ALL') {
        combined = combined.filter(c => String(c.tanggal || '').slice(5, 7) === filterBulan);
      }
      if (filterTahun && filterTahun !== 'ALL') {
        combined = combined.filter(c => String(c.tanggal || '').slice(0, 4) === filterTahun);
      }

      // Hitung metrik ringkasan sesuai filter Siswa + Bulan + Tahun (sebelum filter kategori agar akurat)
      let mHadir = 0, mSakit = 0, mIzin = 0, mTotalMinutes = 0;
      combined.forEach(c => {
        if (c.kategori === 'Hadir') {
          mHadir++;
          if (c.inTime !== '-' && c.outTime !== '-') {
            const pIn = String(c.inTime).split(':').map(Number);
            const pOut = String(c.outTime).split(':').map(Number);
            if (pIn.length >= 2 && pOut.length >= 2 && !isNaN(pIn[0]) && !isNaN(pOut[0])) {
              const diffM = (pOut[0] * 60 + pOut[1]) - (pIn[0] * 60 + pIn[1]);
              if (diffM > 0) mTotalMinutes += diffM;
            }
          }
        } else if (c.kategori === 'Sakit') {
          mSakit++;
        } else {
          mIzin++;
        }
      });
      const mTotalJam = mTotalMinutes > 0 ? Math.round((mTotalMinutes / 60) * 10) / 10 : (mHadir * 8);

      const elMHadir = document.getElementById('rekap-metric-hadir');
      const elMSakit = document.getElementById('rekap-metric-sakit');
      const elMIzin = document.getElementById('rekap-metric-izin');
      const elMJam = document.getElementById('rekap-metric-jam');
      if (elMHadir) elMHadir.innerText = `${mHadir} Hari`;
      if (elMSakit) elMSakit.innerText = `${mSakit} Hari`;
      if (elMIzin) elMIzin.innerText = `${mIzin} Hari`;
      if (elMJam) elMJam.innerText = `${mTotalJam} Jam`;

      // Update Banner Fokus 1 Siswa (khusus Admin)
      const focusBanner = document.getElementById('rekap-student-focus-banner');
      const rekapHeading = document.getElementById('rekap-page-heading');
      const rekapSub = document.getElementById('rekap-page-subheading');
      let selectedStudentObj = null;
      if (currentUserRole === 'admin' && filterSiswa && filterSiswa !== 'ALL') {
        const allStudents = getStudentsList();
        selectedStudentObj = allStudents.find(s => String(s.nim || '').trim() === String(filterSiswa).trim()) || {
          nama: (combined[0] && combined[0].nama) || 'Siswa PKL',
          nim: filterSiswa,
          instansi: '-',
          jurusan: '-'
        };
        if (focusBanner) {
          focusBanner.classList.remove('hidden');
          const fAvatar = document.getElementById('rekap-focus-avatar');
          const fName = document.getElementById('rekap-focus-name');
          const fMeta = document.getElementById('rekap-focus-meta');
          if (fAvatar) fAvatar.innerText = String(selectedStudentObj.nama || 'S').charAt(0).toUpperCase();
          if (fName) fName.innerText = `${selectedStudentObj.nama} (NIM: ${selectedStudentObj.nim})`;
          if (fMeta) fMeta.innerText = `${selectedStudentObj.instansi || '-'} • ${selectedStudentObj.jurusan || '-'}`;
        }
        if (rekapHeading) rekapHeading.innerText = `Rekap Presensi — ${selectedStudentObj.nama}`;
        if (rekapSub) rekapSub.innerText = `Riwayat kehadiran individu siswa PKL (${selectedStudentObj.instansi || '-'})`;
      } else {
        if (focusBanner) focusBanner.classList.add('hidden');
        if (rekapHeading) rekapHeading.innerText = currentUserRole === 'admin' ? 'Rekapitulasi Seluruh Siswa PKL' : 'Rekapitulasi Kehadiran';
        if (rekapSub) rekapSub.innerText = 'Daftar kehadiran & perizinan PKL teknisi bengkel';
      }

      // Filter Kategori
      if (filter !== 'ALL') {
        combined = combined.filter(c => c.kategori === filter);
      }

      // 4. Urutkan berdasarkan tanggal terbaru
      combined.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

      // Simpan snapshot data terfilter untuk Download Rekap PDF
      window._lastRekapRenderData = {
        rows: combined,
        filterSiswa: filterSiswa,
        filterBulan: filterBulan,
        filterTahun: filterTahun,
        filterKategori: filter,
        studentObj: selectedStudentObj,
        stats: { hadir: mHadir, sakit: mSakit, izin: mIzin, totalJam: mTotalJam }
      };

      if (badgeCount) {
        badgeCount.innerText = `${combined.length} Hari Catatan`;
      }

      const emptyHtml = `
        <div class="py-6 px-4 text-center">
          <div class="flex flex-col items-center justify-center text-slate-400 space-y-2">
            <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
              <i data-lucide="clipboard-list" class="w-5 h-5"></i>
            </div>
            <p class="text-sm font-bold text-slate-800">Belum Ada Riwayat Presensi</p>
            <p class="text-xs text-slate-400 max-w-sm">Data presensi Jam Masuk dan Jam Selesai Anda per hari akan otomatis tertata rapi di sini.</p>
            <button onclick="switchTab('presensi')" class="mt-1.5 h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer">
              <i data-lucide="clock" class="w-3.5 h-3.5"></i> Lakukan Presensi Sekarang
            </button>
          </div>
        </div>
      `;

      if (combined.length === 0) {
        if (tbody) {
          tbody.innerHTML = `<tr><td colspan="8">${emptyHtml}</td></tr>`;
        }
        if (mobileCards) {
          mobileCards.innerHTML = emptyHtml;
        }
        setRekapViewMode(currentRekapViewMode);
        lucide.createIcons();
        return;
      }

      const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const monthsIndo = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const fullMonthsIndo = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

      combined.forEach(item => {
        let d = new Date(item.tanggal);
        if (isNaN(d.getTime())) d = new Date();

        const dayName = daysIndo[d.getDay()];
        const shortMonth = monthsIndo[d.getMonth()];
        const fullMonth = fullMonthsIndo[d.getMonth()];
        const dayNum = d.getDate();
        const year = d.getFullYear();

        // 1. Status Badge & Aksen Warna
        let statusBadge = '';
        let accentBorder = 'border-l-blue-600';
        let accentHex = '#2563EB';
        let dateBoxBg = 'bg-blue-50';
        let dateBoxBorder = 'border-blue-200';
        let dateColor = 'text-blue-700';

        if (item.kategori === 'Hadir') {
          if (item.statusTipe === 'LENGKAP') {
            statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600"></i> Hadir Lengkap</span>`;
            accentBorder = 'border-l-emerald-500';
            accentHex = '#10B981';
            dateBoxBg = 'bg-emerald-50';
            dateBoxBorder = 'border-emerald-200';
            dateColor = 'text-emerald-700';
          } else if (item.statusTipe === 'LUPA_OUT') {
            statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 shadow-2xs"><i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-orange-600"></i> Lupa Absen Pulang</span>`;
            accentBorder = 'border-l-orange-500';
            accentHex = '#F97316';
            dateBoxBg = 'bg-orange-50';
            dateBoxBorder = 'border-orange-200';
            dateColor = 'text-orange-700';
          } else if (item.statusTipe === 'IN_ONLY') {
            statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs"><i data-lucide="clock" class="w-3.5 h-3.5 text-amber-600"></i> Sedang Shift</span>`;
            accentBorder = 'border-l-amber-500';
            accentHex = '#F59E0B';
            dateBoxBg = 'bg-amber-50';
            dateBoxBorder = 'border-amber-200';
            dateColor = 'text-amber-700';
          } else {
            statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs"><i data-lucide="log-out" class="w-3.5 h-3.5 text-blue-600"></i> Clock Out Saja</span>`;
            accentBorder = 'border-l-blue-500';
            accentHex = '#3B82F6';
            dateBoxBg = 'bg-blue-50';
            dateBoxBorder = 'border-blue-200';
            dateColor = 'text-blue-700';
          }
        } else if (item.kategori === 'Sakit') {
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 shadow-2xs"><i data-lucide="stethoscope" class="w-3.5 h-3.5 text-red-600"></i> Sakit (SKD)</span>`;
          accentBorder = 'border-l-red-500';
          accentHex = '#EF4444';
          dateBoxBg = 'bg-red-50';
          dateBoxBorder = 'border-red-200';
          dateColor = 'text-red-700';
        } else {
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200 shadow-2xs"><i data-lucide="file-text" class="w-3.5 h-3.5 text-purple-600"></i> Izin Dispensasi</span>`;
          accentBorder = 'border-l-purple-500';
          accentHex = '#A855F7';
          dateBoxBg = 'bg-purple-50';
          dateBoxBorder = 'border-purple-200';
          dateColor = 'text-purple-700';
        }

        // 2. Clock IN Display
        let clockInDesktop = '';
        if (item.kategori === 'Hadir') {
          if (item.inTime !== '-') {
            clockInDesktop = `
              <div class="space-y-0.5">
                <div class="inline-flex items-center gap-1.5 font-bold font-mono text-emerald-800 text-xs bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  ${item.inTime} WIB
                </div>
                <p class="text-[10px] text-slate-400 font-medium">
                  ${item.inJarak !== null ? item.inJarak + ' m • Valid Bengkel' : 'Workshop'}
                </p>
              </div>
            `;
          } else {
            clockInDesktop = `<span class="text-xs font-semibold text-slate-400">--:--</span>`;
          }
        } else {
          clockInDesktop = `<span class="text-xs font-semibold text-slate-400">-</span>`;
        }

        // 3. Clock OUT Display
        let clockOutDesktop = '';
        if (item.kategori === 'Hadir') {
          if (item.outTime !== '-') {
            clockOutDesktop = `
              <div class="space-y-0.5">
                <div class="inline-flex items-center gap-1.5 font-bold font-mono text-blue-800 text-xs bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200">
                  <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                  ${item.outTime} WIB
                </div>
                <p class="text-[10px] text-slate-400 font-medium">
                  ${item.outJarak !== null ? item.outJarak + ' m • Valid Bengkel' : 'Workshop'}
                </p>
              </div>
            `;
          } else if (item.statusTipe === 'LUPA_OUT') {
            clockOutDesktop = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-200"><i data-lucide="alert-circle" class="w-3 h-3"></i> Tanpa Clock OUT</span>`;
          } else if (item.inTime !== '-') {
            clockOutDesktop = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200"><i data-lucide="clock" class="w-3 h-3"></i> Belum Pulang</span>`;
          } else {
            clockOutDesktop = `<span class="text-xs font-semibold text-slate-400">--:--</span>`;
          }
        } else {
          clockOutDesktop = `<span class="text-xs font-semibold text-slate-400">-</span>`;
        }

        // 4. Durasi Kerja
        let durationDesktop = '';
        if (item.kategori === 'Hadir') {
          if (item.inTime !== '-' && item.outTime !== '-') {
            durationDesktop = `<span class="inline-flex items-center gap-1 font-bold text-xs text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200"><i data-lucide="timer" class="w-3.5 h-3.5 text-blue-600"></i> ${item.duration}</span>`;
          } else if (item.statusTipe === 'LUPA_OUT') {
            durationDesktop = `<span class="text-xs text-orange-600 font-semibold italic">Tidak Lengkap</span>`;
          } else if (item.inTime !== '-') {
            durationDesktop = `<span class="text-xs text-amber-600 font-semibold italic">Shift Berjalan</span>`;
          } else {
            durationDesktop = `<span class="text-xs font-semibold text-slate-400">-</span>`;
          }
        } else {
          durationDesktop = `<span class="text-xs font-semibold text-slate-400">1 Hari Penuh</span>`;
        }

        // 5. Radius Presensi Display (Dedicated Column)
        let radiusDesktop = '';
        const maxRad = (typeof workshopConfig !== 'undefined' && workshopConfig.radiusMeters) ? workshopConfig.radiusMeters : 100;

        if (item.kategori === 'Hadir') {
          let inRadiusBadge = '';
          if (item.inJarak !== null) {
            const inValid = item.inJarak <= maxRad;
            inRadiusBadge = `
              <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold ${inValid ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80' : 'bg-red-50 text-red-800 border border-red-200/80'} shadow-2xs">
                <span class="w-1.5 h-1.5 rounded-full ${inValid ? 'bg-emerald-500' : 'bg-red-500'}"></span>
                <span class="text-[9px] font-sans font-bold text-slate-500 uppercase">IN:</span>
                <span>${item.inJarak} m</span>
              </div>
            `;
          } else if (item.inTime !== '-') {
            inRadiusBadge = `
              <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-mono text-slate-600 bg-slate-50 border border-slate-200">
                <span class="text-[9px] font-sans font-bold text-slate-400 uppercase">IN:</span>
                <span>~0 m</span>
              </div>
            `;
          } else {
            inRadiusBadge = `<span class="text-xs text-slate-400 font-mono">IN: --</span>`;
          }

          let outRadiusBadge = '';
          if (item.outJarak !== null) {
            const outValid = item.outJarak <= maxRad;
            outRadiusBadge = `
              <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold ${outValid ? 'bg-blue-50 text-blue-800 border border-blue-200/80' : 'bg-red-50 text-red-800 border border-red-200/80'} shadow-2xs">
                <span class="w-1.5 h-1.5 rounded-full ${outValid ? 'bg-blue-500' : 'bg-red-500'}"></span>
                <span class="text-[9px] font-sans font-bold text-slate-500 uppercase">OUT:</span>
                <span>${item.outJarak} m</span>
              </div>
            `;
          } else if (item.outTime !== '-' && item.outTime !== '--:--') {
            outRadiusBadge = `
              <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-mono text-slate-600 bg-slate-50 border border-slate-200">
                <span class="text-[9px] font-sans font-bold text-slate-400 uppercase">OUT:</span>
                <span>~0 m</span>
              </div>
            `;
          } else if (item.statusTipe === 'LUPA_OUT') {
            outRadiusBadge = `<span class="text-[10px] text-orange-500 font-medium italic pl-1">OUT: Lupa Absen</span>`;
          } else if (item.inTime !== '-') {
            outRadiusBadge = `<span class="text-[10px] text-slate-400 font-medium italic pl-1">OUT: Belum Pulang</span>`;
          } else {
            outRadiusBadge = `<span class="text-xs text-slate-400 font-mono">OUT: --</span>`;
          }

          radiusDesktop = `
            <div class="flex flex-col gap-1 items-start">
              ${inRadiusBadge}
              ${outRadiusBadge}
            </div>
          `;
        } else {
          radiusDesktop = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold text-slate-400 bg-slate-50 border border-slate-200">Dispensasi</span>`;
        }

        // 6. Verifikasi & Berkas (GPS Valid untuk Hadir; Status Persetujuan HRD untuk Sakit/Izin)
        let verificationBadge = '';
        if (item.kategori === 'Hadir') {
          verificationBadge = `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 shadow-2xs">
              <i data-lucide="shield-check" class="w-3.5 h-3.5 text-[#059669]"></i> GPS Valid
            </span>
          `;
        } else {
          const stVerif = String(item.approvalStatus || 'Pending').trim().toLowerCase();
          let hrdBadge = '';
          if (stVerif === 'disetujui' || stVerif === 'approved') {
            hrdBadge = `
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 shadow-2xs whitespace-nowrap">
                <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-[#059669]"></i> Disetujui HRD
              </span>
            `;
          } else if (stVerif === 'ditolak' || stVerif === 'rejected') {
            hrdBadge = `
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-[#DC2626] border border-red-200/80 shadow-2xs whitespace-nowrap">
                <i data-lucide="x-circle" class="w-3.5 h-3.5 text-[#DC2626]"></i> Ditolak HRD
              </span>
            `;
          } else {
            hrdBadge = `
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-amber-200/80 shadow-2xs whitespace-nowrap">
                <i data-lucide="clock" class="w-3.5 h-3.5 text-[#EA580C]"></i> Menunggu HRD
              </span>
            `;
          }

          const safeBuktiUrl = (item.buktiUrl && item.buktiUrl.length > 5 && item.buktiUrl !== '-') ? sanitizeMediaUrl(item.buktiUrl) : '';
          const docLink = safeBuktiUrl ? `
            <button type="button" onclick="previewPhotoModal('${escapeJsAttr(safeBuktiUrl)}', '${escapeJsAttr(item.statusText)}', '${escapeJsAttr(item.tanggal)}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200 hover:bg-blue-100 transition cursor-pointer" title="Lihat Lampiran Berkas">
              <i data-lucide="paperclip" class="w-3 h-3"></i> Berkas
            </button>
          ` : '';

          verificationBadge = docLink
            ? `<div class="flex flex-col items-center gap-1">${hrdBadge}${docLink}</div>`
            : hrdBadge;
        }

        const safeItemNama = escapeHtml(item.nama || '');
        const safeItemNim = escapeHtml(item.nim || '');
        const safeItemKet = escapeHtml(item.keterangan || '-');

        // 7. Evaluasi Ketepatan Waktu (Patokan Masuk 08:00; Pulang 16:00 Senin–Jumat / 12:00 Sabtu)
        const punct = evaluateAttendancePunctuality(item.tanggal, item.inTime, item.outTime, item.kategori);
        const punctualityDesktop = item.kategori === 'Hadir'
          ? `<div class="flex flex-col gap-1 items-start">${punct.inBadgeHtml}${punct.outBadgeHtml ? punct.outBadgeHtml : ''}</div>`
          : `<span class="text-xs font-semibold text-slate-400">-</span>`;

        // A. Render Desktop Table Row (Clock In & Clock Out Berdampingan 1 Baris)
        if (tbody) {
          const tr = document.createElement('tr');
          tr.className = "hover:bg-slate-50/80 transition-colors border-b border-slate-100";
          tr.innerHTML = `
            <td class="py-3.5 px-4 whitespace-nowrap">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl ${dateBoxBg} flex flex-col items-center justify-center flex-shrink-0 font-bold leading-none border ${dateBoxBorder}">
                  <span class="text-[9px] uppercase ${dateColor}">${shortMonth}</span>
                  <span class="text-xs ${dateColor} font-black mt-0.5">${dayNum}</span>
                </div>
                <div>
                  <p class="font-bold text-slate-800 text-xs">${dayName}, ${dayNum} ${fullMonth} ${year}</p>
                  <p class="text-[10px] text-slate-500 font-medium">${(currentUserRole === 'admin' && item.nama) ? `<span class="text-blue-600 font-bold">${safeItemNama} (${safeItemNim})</span>` : 'Astra Daihatsu A. Yani'}</p>
                </div>
              </div>
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${statusBadge}
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${clockInDesktop}
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${clockOutDesktop}
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${punctualityDesktop}
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${durationDesktop}
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
              ${radiusDesktop}
            </td>
            <td class="py-3.5 px-4 text-center whitespace-nowrap">
              ${verificationBadge}
            </td>
          `;
          tbody.appendChild(tr);
        }

        // B. Render Mobile Card (Compact, Padat, Setiap Kartu Punya List Warna Kiri)
        if (mobileCards) {
          const card = document.createElement('div');
          card.className = `p-3.5 rounded-2xl border border-[#E2E8F0] shadow-[0_1px_6px_rgba(15,23,42,0.04)] hover:bg-slate-50/60 transition bg-white space-y-2.5`;
          card.style.borderLeft = `4px solid ${accentHex}`;
          card.innerHTML = `
            <!-- Header Kartu: Tanggal & Status -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <div class="w-8 h-8 rounded-lg ${dateBoxBg} flex flex-col items-center justify-center font-bold border ${dateBoxBorder} ${dateColor} leading-none flex-shrink-0">
                  <span class="text-[8px] uppercase font-bold">${shortMonth}</span>
                  <span class="text-xs font-black">${dayNum}</span>
                </div>
                <div class="min-w-0">
                  <span class="text-xs font-bold text-slate-900 block leading-tight truncate">${dayName}, ${dayNum} ${shortMonth} ${year}</span>
                  <span class="text-[10px] text-slate-500 truncate block">${(currentUserRole === 'admin' && item.nama) ? `<strong class="text-blue-600 font-bold">${safeItemNama}</strong>` : 'Shift Kerja Bengkel'}</span>
                </div>
              </div>
              <div class="flex-shrink-0">${statusBadge}</div>
            </div>

            <!-- Blok Tengah: Jam Masuk & Jam Selesai Berdampingan (Padat) -->
            <div class="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2 rounded-xl border border-slate-100">
              <!-- Box Jam Masuk -->
              <div class="bg-white px-2.5 py-2 rounded-lg border border-slate-200/70">
                <div class="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Jam Masuk</span>
                </div>
                <p class="font-black font-mono text-xs sm:text-sm text-slate-900 mt-0.5 tabular-nums">
                  ${item.inTime !== '-' ? escapeHtml(item.inTime) + ' WIB' : '--:--'}
                </p>
                <p class="text-[10px] text-slate-500 truncate">
                  ${item.inJarak !== null ? escapeHtml(item.inJarak) + ' m • Valid' : (item.kategori === 'Hadir' ? 'Belum masuk' : safeItemKet)}
                </p>
              </div>

              <!-- Box Jam Selesai -->
              <div class="bg-white px-2.5 py-2 rounded-lg border border-slate-200/70">
                <div class="flex items-center gap-1.5 text-[10px] font-bold text-blue-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  <span>Jam Selesai</span>
                </div>
                <p class="font-black font-mono text-xs sm:text-sm ${item.statusTipe === 'LUPA_OUT' ? 'text-orange-700' : 'text-slate-900'} mt-0.5">
                  ${item.outTime !== '-' ? escapeHtml(item.outTime) + ' WIB' : (item.statusTipe === 'LUPA_OUT' ? 'Tanpa Clock OUT' : (item.inTime !== '-' ? 'Belum Pulang' : '--:--'))}
                </p>
                <p class="text-[10px] ${item.statusTipe === 'LUPA_OUT' ? 'text-orange-500 font-semibold' : 'text-slate-400'} truncate">
                  ${item.outJarak !== null ? escapeHtml(item.outJarak) + ' m • Valid' : (item.statusTipe === 'LUPA_OUT' ? 'Lupa Absen Pulang' : (item.inTime !== '-' ? 'Shift Berjalan' : '-'))}
                </p>
              </div>
            </div>

            ${item.kategori === 'Hadir' ? `
            <!-- Badge Ketepatan Waktu (Masuk 08:00 / Pulang 16:00 | Sabtu 12:00) -->
            <div class="flex flex-wrap items-center gap-1.5">
              ${punct.inBadgeHtml}
              ${punct.outBadgeHtml ? punct.outBadgeHtml : ''}
            </div>` : ''}

            <!-- Footer Kartu: Durasi Total & Verifikasi -->
            <div class="flex items-center justify-between text-xs">
              <div class="flex items-center gap-1.5 text-slate-600 font-semibold text-[11px]">
                <i data-lucide="timer" class="w-3.5 h-3.5 text-slate-400"></i>
                <span>Durasi: <strong class="text-slate-900 font-bold">${item.duration}</strong></span>
              </div>
              <div>${verificationBadge}</div>
            </div>
          `;
          mobileCards.appendChild(card);
        }
      });

      setRekapViewMode(currentRekapViewMode);
      lucide.createIcons();
    }

