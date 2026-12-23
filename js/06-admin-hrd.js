    // ==================== 13. MULTI-ROLE & HR ADMIN SYSTEM ====================

    function applyUserRoleUI(newRole) {
      if (newRole) {
        currentUserRole = newRole;
        localStorage.setItem('pkl_user_role', newRole);
      } else {
        currentUserRole = localStorage.getItem('pkl_user_role') || 'student';
      }

      const isAdm = currentUserRole === 'admin';

      // 1. Sinkronisasi Data Identitas Pengguna & Cabang
      if (isAdm) {
        currentUser.nama = localStorage.getItem('pkl_admin_nama') || 'Admin HRD';
        currentUser.nim = localStorage.getItem('pkl_nim') || 'ADM-001';
        currentUser.username = localStorage.getItem('pkl_username') || 'admin';
        currentUser.instansi = 'PT. Astra International Tbk - Daihatsu';
        currentUser.jurusan = 'HRD';
      } else {
        currentUser.nama = localStorage.getItem('pkl_nama') || 'Peserta PKL';
        currentUser.nim = localStorage.getItem('pkl_nim') || '-';
        currentUser.username = localStorage.getItem('pkl_username') || currentUser.nama;
        currentUser.instansi = localStorage.getItem('pkl_instansi') || '-';
        currentUser.jurusan = localStorage.getItem('pkl_jurusan') || '-';
      }
      currentUser.cabang = localStorage.getItem('pkl_user_cabang') || 'Ahmad Yani';

      // Sinkronisasi Onboarding Notice Banner
      const onboardingBanner = document.getElementById('onboarding-notice-banner');
      if (onboardingBanner) {
        const profileCompleted = localStorage.getItem('pkl_profile_completed');
        if (isAdm || profileCompleted === 'true') {
          onboardingBanner.classList.add('hidden');
        } else {
          onboardingBanner.classList.remove('hidden');
        }
      }

      // Sinkronisasi Label Cabang & Selector Pengaturan
      const currentBranch = getBranchConfig(currentUser.cabang);
      document.querySelectorAll('.app-branch-name').forEach(el => {
        el.innerText = currentBranch.name;
      });
      const branchSel = document.getElementById('cfg-branch-select');
      if (branchSel) {
        for (let i = 0; i < branchSel.options.length; i++) {
          const optVal = branchSel.options[i].value;
          if (
            optVal === currentBranch.id ||
            optVal === currentBranch.code ||
            optVal === currentBranch.key ||
            optVal === currentBranch.shortName ||
            optVal === currentBranch.name
          ) {
            branchSel.selectedIndex = i;
            break;
          }
        }
      }
      const branchHint = document.getElementById('cfg-branch-address-hint');
      if (branchHint) {
        branchHint.innerText = `Alamat: ${currentBranch.address}`;
      }

      // 2. Update Topbar Role Badge
      const roleBadge = document.getElementById('topbar-role-badge');
      const roleIcon = document.getElementById('role-badge-icon');
      const roleText = document.getElementById('role-badge-text');

      if (roleBadge && roleIcon && roleText) {
        if (isAdm) {
          roleIcon.innerHTML = '<i data-lucide="briefcase" class="w-3.5 h-3.5"></i>';
          roleText.innerText = 'HRD Admin';
          roleBadge.className = "h-9 px-3 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs border bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 whitespace-nowrap active:scale-95 flex-shrink-0";
        } else {
          roleIcon.innerHTML = '<i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i>';
          roleText.innerText = 'Siswa PKL';
          roleBadge.className = "h-9 px-3 rounded-xl text-[11px] sm:text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs border bg-blue-50 text-[#1d4ed8] border-blue-200 hover:bg-blue-100 whitespace-nowrap active:scale-95 flex-shrink-0";
        }
      }

      // 3. Update Menu Sidebar Desktop & Dock Nav Mobile
      // Menu Tab 2: Presensi -> Data Siswa PKL (Admin) vs Presensi (Student)
      const navPresensi = document.getElementById('nav-presensi');
      if (navPresensi) {
        navPresensi.title = isAdm ? 'Data Siswa PKL' : 'Presensi';
        navPresensi.innerHTML = isAdm
          ? `<i data-lucide="users" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Data Siswa PKL</span>`
          : `<i data-lucide="clock" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Presensi</span>`;
      }
      const bnavPresensi = document.getElementById('bnav-presensi');
      if (bnavPresensi) {
        const iconWrap = bnavPresensi.querySelector('.bnav-icon-wrap') || bnavPresensi.querySelector('div');
        const spanTxt = bnavPresensi.querySelector('.bnav-label') || bnavPresensi.querySelector('span');
        if (iconWrap) {
          iconWrap.innerHTML = isAdm
            ? `<i data-lucide="users" class="w-5 h-5"></i>`
            : `<i data-lucide="clock" class="w-5 h-5"></i>`;
        }
        if (spanTxt) spanTxt.innerText = isAdm ? 'Data PKL' : 'Presensi';
      }

      // Menu Tab 3: Izin/Sakit -> Inbox (Admin + red notification counter) vs Pengajuan Izin/Sakit (Student)
      const navIzin = document.getElementById('nav-izin');
      if (navIzin) {
        navIzin.title = isAdm ? 'Inbox Persetujuan' : 'Pengajuan Izin/Sakit';
        navIzin.innerHTML = isAdm
          ? `<i data-lucide="inbox" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Inbox Persetujuan</span><span id="nav-izin-badge" class="hidden ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-[#E60012] text-white text-[10px] font-extrabold inline-flex items-center justify-center shadow-xs tabular-nums">0</span>`
          : `<i data-lucide="file-plus-2" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Pengajuan Izin/Sakit</span>`;
      }
      const bnavIzin = document.getElementById('bnav-izin');
      const bnavPresensiEl = document.getElementById('bnav-presensi');
      const fabBtnCls = "order-3 bnav-item flex-1 flex flex-col items-center justify-center -mt-6 pb-0.5 transition-all active:scale-95 group cursor-pointer";
      const fabWrapCls = "bnav-icon-wrap bnav-center-fab relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#0F1B35] text-white shadow-[0_8px_22px_rgba(29,78,216,0.42)] ring-4 ring-white/95 transition-all duration-200 group-hover:scale-105";
      const fabLblCls = "text-[10px] mt-1 tracking-tight font-bold text-[#0F172A] bnav-label";
      const sideBtnCls = "order-2 bnav-item flex-1 flex flex-col items-center justify-center py-1 text-slate-500 font-medium transition-all active:scale-95 group cursor-pointer";
      const sideWrapCls = "bnav-icon-wrap relative flex items-center justify-center w-10 h-8 rounded-xl text-slate-500 transition-all";
      const sideLblCls = "text-[10px] mt-0.5 tracking-tight font-medium text-slate-500 bnav-label";

      if (bnavIzin && bnavPresensiEl) {
        const izinWrap = bnavIzin.querySelector('.bnav-icon-wrap') || bnavIzin.querySelector('div');
        const izinLbl = bnavIzin.querySelector('.bnav-label') || bnavIzin.querySelector('span');
        const presWrap = bnavPresensiEl.querySelector('.bnav-icon-wrap') || bnavPresensiEl.querySelector('div');
        const presLbl = bnavPresensiEl.querySelector('.bnav-label') || bnavPresensiEl.querySelector('span');

        if (isAdm) {
          // Admin: Inbox di tengah menonjol (order-3 FAB), Data PKL di samping (order-2)
          bnavIzin.className = fabBtnCls;
          if (izinWrap) {
            izinWrap.className = fabWrapCls;
            izinWrap.innerHTML = `<i data-lucide="inbox" class="w-6 h-6"></i><span id="bnav-izin-badge" class="hidden absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#E60012] text-white text-[10px] font-extrabold ring-2 ring-white inline-flex items-center justify-center shadow-sm tabular-nums">0</span>`;
          }
          if (izinLbl) {
            izinLbl.className = fabLblCls;
            izinLbl.innerText = 'Inbox';
          }

          bnavPresensiEl.className = sideBtnCls;
          if (presWrap) {
            presWrap.className = sideWrapCls;
            presWrap.innerHTML = `<i data-lucide="users" class="w-[19px] h-[19px] transition-transform group-hover:scale-110"></i>`;
          }
          if (presLbl) {
            presLbl.className = sideLblCls;
            presLbl.innerText = 'Data PKL';
          }
        } else {
          // Siswa: Presensi di tengah menonjol (order-3 FAB), Izin/Sakit di samping (order-2)
          bnavPresensiEl.className = fabBtnCls;
          if (presWrap) {
            presWrap.className = fabWrapCls;
            presWrap.innerHTML = `<i data-lucide="clock" class="w-6 h-6"></i>`;
          }
          if (presLbl) {
            presLbl.className = fabLblCls;
            presLbl.innerText = 'Presensi';
          }

          bnavIzin.className = sideBtnCls;
          if (izinWrap) {
            izinWrap.className = sideWrapCls;
            izinWrap.innerHTML = `<i data-lucide="file-plus-2" class="w-[19px] h-[19px] transition-transform group-hover:scale-110"></i>`;
          }
          if (izinLbl) {
            izinLbl.className = sideLblCls;
            izinLbl.innerText = 'Izin/Sakit';
          }
        }
      }

      // Menu Tab 4: Rekap
      const navRekap = document.getElementById('nav-rekap');
      if (navRekap) {
        navRekap.title = isAdm ? 'Rekap Seluruh PKL' : 'Rekap Bulanan';
        navRekap.innerHTML = isAdm
          ? `<i data-lucide="clipboard-list" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Rekap Seluruh PKL</span>`
          : `<i data-lucide="calendar-check" class="w-[18px] h-[18px] flex-shrink-0"></i><span class="sidebar-label truncate">Rekap Bulanan</span>`;
      }
      const bnavRekap = document.getElementById('bnav-rekap');
      if (bnavRekap) {
        const spanTxt = bnavRekap.querySelector('.bnav-label') || bnavRekap.querySelector('span');
        if (spanTxt) {
          spanTxt.innerText = 'Rekap';
        }
      }

      // 4. Tampilan Dashboard (Box Presensi Hari Ini vs Riwayat Terkini Presensi PKL)
      const studentTodayBox = document.getElementById('box-student-today-attendance');
      const adminRecentBox = document.getElementById('box-admin-recent-attendance');
      if (studentTodayBox && adminRecentBox) {
        if (isAdm) {
          studentTodayBox.classList.add('hidden');
          adminRecentBox.classList.remove('hidden');
        } else {
          studentTodayBox.classList.remove('hidden');
          adminRecentBox.classList.add('hidden');
        }
      }

      // 5. Tampilan Tab 2: Presensi / Data PKL Flow
      const studentAttFlow = document.getElementById('student-attendance-flow');
      const adminPklFlow = document.getElementById('admin-data-pkl-flow');
      if (studentAttFlow && adminPklFlow) {
        if (isAdm) {
          studentAttFlow.classList.add('hidden');
          adminPklFlow.classList.remove('hidden');
        } else {
          studentAttFlow.classList.remove('hidden');
          adminPklFlow.classList.add('hidden');
        }
      }

      // 6. Tampilan Tab 3: Izin / Inbox Approvals
      const studentIzinFlow = document.getElementById('student-izin-form-container');
      const adminInboxFlow = document.getElementById('admin-inbox-approvals-container');
      if (studentIzinFlow && adminInboxFlow) {
        if (isAdm) {
          studentIzinFlow.classList.add('hidden');
          adminInboxFlow.classList.remove('hidden');
        } else {
          studentIzinFlow.classList.remove('hidden');
          adminInboxFlow.classList.add('hidden');
        }
      }

      // Render data panel Admin secara aman setelah seluruh visibilitas menu selesai diubah
      if (isAdm) {
        try { renderAdminRecentAttendance(); } catch (e) { console.warn('renderAdminRecentAttendance err:', e); }
        try { renderAdminStudentsTable(); } catch (e) { console.warn('renderAdminStudentsTable err:', e); }
        try { renderInboxApprovals(); } catch (e) { console.warn('renderInboxApprovals err:', e); }
      }

      // 7. Tampilan Tab 4: Rekap (Filter per siswa & tombol Download Rekap PDF/Excel HANYA untuk Admin)
      const rekapSiswaWrap = document.getElementById('rekap-filter-siswa-wrap');
      const rekapExportWrap = document.getElementById('rekap-export-actions');
      const btnExportPdf = document.getElementById('btn-export-pdf');
      const btnExportExcel = document.getElementById('btn-export-excel');
      if (rekapSiswaWrap) {
        if (isAdm) {
          rekapSiswaWrap.classList.remove('hidden');
          populateRekapSiswaFilter();
        } else {
          rekapSiswaWrap.classList.add('hidden');
        }
      }
      if (rekapExportWrap) {
        if (isAdm) rekapExportWrap.classList.remove('hidden');
        else rekapExportWrap.classList.add('hidden');
      }
      if (btnExportPdf) {
        if (isAdm) btnExportPdf.classList.remove('hidden');
        else btnExportPdf.classList.add('hidden');
      }
      if (btnExportExcel) {
        if (isAdm) btnExportExcel.classList.remove('hidden');
        else btnExportExcel.classList.add('hidden');
      }

      // 8. Update Tampilan Status Geofencing Dashboard (Monitoring Cabang vs Siswa Radius)
      const geoCardTitle = document.getElementById('geofence-card-title');
      const geoCardSub = document.getElementById('geofence-card-sub');
      const radiusDesc = document.getElementById('radius-desc-txt');
      const radiusBadge = document.getElementById('radius-badge');
      const geoIcon = document.getElementById('geofence-card-icon');

      if (isAdm) {
        if (geoCardTitle) geoCardTitle.innerText = "Monitoring Geofence Cabang";
        if (geoCardSub) geoCardSub.innerText = `${currentBranch.name} (Cabang Monitoring Aktif)`;
        if (geoIcon) geoIcon.className = "w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center";
        if (radiusBadge) {
          radiusBadge.className = "px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5 shadow-2xs";
          radiusBadge.innerHTML = `<i data-lucide="shield-check" class="w-3.5 h-3.5 text-indigo-600"></i> Monitoring Online`;
        }
        if (radiusDesc) {
          radiusDesc.innerHTML = `Pusat Geofence Workshop <strong>${currentBranch.name}</strong> aktif dengan radius <strong>${workshopConfig.radiusMeters} meter</strong>. Titik ini menjadi acuan validasi absensi anak PKL.`;
        }
      } else {
        if (geoCardTitle) geoCardTitle.innerText = "Status Geofencing Workshop";
        if (geoCardSub) geoCardSub.innerText = currentBranch.name;
        if (geoIcon) geoIcon.className = "w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center";
      }

      // 9. Akses Pengaturan Geofencing Bengkel (Hanya Bisa Diakses Admin, Dihapus dari Akun Anak PKL)
      const cardWorkshopAdmin = document.getElementById('card-workshop-geofence-admin-only');
      const cardInternBranchInfo = document.getElementById('card-intern-branch-info');
      const internRadiusTxt = document.getElementById('intern-view-radius-meters');
      const internAddrTxt = document.getElementById('intern-branch-address-display');

      if (cardWorkshopAdmin && cardInternBranchInfo) {
        if (isAdm) {
          cardWorkshopAdmin.classList.remove('hidden');
          cardInternBranchInfo.classList.add('hidden');
        } else {
          cardWorkshopAdmin.classList.add('hidden');
          cardInternBranchInfo.classList.remove('hidden');
          if (internRadiusTxt) internRadiusTxt.innerText = `${workshopConfig.radiusMeters} meter`;
          if (internAddrTxt) internAddrTxt.innerText = currentBranch.address;
        }
      }

      updateProfileDisplay();
      renderDashboardStats();
      renderRekapTable();
      if (window.lucide) lucide.createIcons();
    }

    // --- 13.1 Riwayat Terkini Presensi PKL (ADMIN DASHBOARD) ---
    function renderAdminRecentAttendance() {
      const container = document.getElementById('admin-recent-list');
      const badge = document.getElementById('admin-today-badge');
      if (!container) return;

      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

      const logs = getAttendanceLogs();
      const students = getStudentsList();
      const approvals = getInboxApprovals();

      const todayLogs = logs.filter(l => l.tanggal === todayISO);
      const uniqueInStudents = new Set(todayLogs.filter(l => l.tipe === 'IN').map(l => l.nim));

      if (badge) {
        badge.innerText = `${uniqueInStudents.size} Hadir Hari Ini`;
      }

      if (todayLogs.length === 0) {
        container.innerHTML = `
          <div class="py-6 px-4 text-center flex flex-col items-center justify-center">
            <div class="w-12 h-12 rounded-full bg-slate-100 border border-[#E2E8F0] flex items-center justify-center text-[#64748B] mb-3">
              <i data-lucide="clock" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-bold text-[#0F172A]">Belum Ada Presensi Hari Ini</p>
            <p class="text-xs text-[#64748B] mt-1 max-w-xs leading-relaxed">Presensi siswa PKL yang masuk hari ini akan tampil secara otomatis di sini.</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
      }

      // Urutkan berdasarkan waktu log terbaru
      todayLogs.sort((a, b) => (b.waktu || '').localeCompare(a.waktu || ''));

      container.innerHTML = todayLogs.map(log => {
        const st = students.find(s => s.nim === log.nim) || { nama: log.nama || 'Siswa PKL', instansi: 'SMKN 2 Bandar Lampung' };
        const isIn = log.tipe === 'IN';
        const badgeColor = isIn ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200';
        const badgeIcon = isIn ? 'check-circle-2' : 'log-out';
        const badgeText = isIn ? 'Clock IN' : 'Clock OUT';

        const safeStNama = escapeHtml(st.nama || '-');
        const safeStInit = escapeHtml((st.nama || 'P').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase());
        const safeLogNim = escapeHtml(log.nim || '-');
        const safeStInst = escapeHtml(st.instansi || '-');
        const safeLogWkt = escapeHtml(log.waktu || '--:--');

        return `
          <div class="p-3 bg-slate-50/90 hover:bg-slate-100/90 rounded-2xl border border-slate-200/80 transition flex items-center justify-between gap-3 shadow-2xs">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl ${isIn ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'} font-black text-xs flex items-center justify-center flex-shrink-0">
                ${safeStInit}
              </div>
              <div>
                <div class="flex items-center gap-1.5">
                  <p class="font-bold text-xs text-slate-900">${safeStNama}</p>
                  <span class="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-slate-200 text-slate-700">${safeLogNim}</span>
                </div>
                <p class="text-[10px] text-slate-500">${safeStInst} • Radius: <strong class="text-slate-700">${log.jarak !== undefined ? escapeHtml(log.jarak) + ' m' : 'Valid'}</strong></p>
              </div>
            </div>
            <div class="text-right flex flex-col items-end gap-1">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColor}">
                <i data-lucide="${badgeIcon}" class="w-3 h-3"></i> ${badgeText}
              </span>
              <span class="text-[10px] text-slate-500 font-mono font-bold tabular-nums">${safeLogWkt} WIB</span>
            </div>
          </div>
        `;
      }).join('');

      // Render Mobile Card List for Android Phone Screens
      const mobileCards = document.getElementById('admin-students-mobile-cards');
      if (mobileCards) {
        if (students.length === 0) {
          mobileCards.innerHTML = `<div class="p-6 text-center text-slate-500 text-xs">Belum ada siswa PKL terdaftar.</div>`;
        } else {
          mobileCards.innerHTML = students.map(s => {
            const sNim = String(s.nim || '').trim();
            const sLogsToday = logs.filter(l => l.tanggal === todayISO && String(l.nim || '').trim() === sNim);
            const hasIn = sLogsToday.find(l => l.tipe === 'IN');
            const hasOut = sLogsToday.find(l => l.tipe === 'OUT');
            const isPermit = approvals.find(a => a.tanggal === todayISO && String(a.nim || '').trim() === sNim && a.status === 'Disetujui');

            let statusBadge = '';
            if (hasIn && hasOut) {
              statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"><i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i> Lengkap (${escapeHtml(hasIn.waktu)} - ${escapeHtml(hasOut.waktu)})</span>`;
            } else if (hasIn) {
              statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200"><i data-lucide="clock" class="w-3 h-3 text-blue-600"></i> Sedang Shift (${escapeHtml(hasIn.waktu)})</span>`;
            } else if (isPermit) {
              statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200"><i data-lucide="file-text" class="w-3 h-3 text-amber-600"></i> ${escapeHtml(isPermit.jenis)}</span>`;
            } else {
              statusBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200"><i data-lucide="circle-dashed" class="w-3 h-3 text-slate-400"></i> Belum Masuk</span>`;
            }

            const initials = escapeHtml((s.nama || 'P').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase());
            const safeNama = escapeHtml(s.nama || '-');
            const safeNimHtml = escapeHtml(sNim);
            const safeNimAttr = escapeJsAttr(sNim);
            const safeInst = escapeHtml(s.instansi || '-');
            const safeStatus = escapeHtml(s.status || 'Aktif');

            return `
              <div class="p-3.5 space-y-2.5 hover:bg-slate-50 transition">
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-2xs">
                      ${initials}
                    </div>
                    <div>
                      <h5 class="font-extrabold text-slate-900 text-xs leading-tight">${safeNama}</h5>
                      <p class="text-[10px] text-slate-500 font-mono">NIM: ${safeNimHtml}</p>
                      <p class="text-[10px] text-slate-500">${safeInst}</p>
                    </div>
                  </div>
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ${safeStatus}
                  </span>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div>${statusBadge}</div>
                  <div class="flex items-center gap-1">
                    <button onclick="filterRekapByStudent('${safeNimAttr}')" class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold flex items-center gap-1 shadow-2xs active:scale-95" title="Lihat Rekap">
                      <i data-lucide="eye" class="w-3 h-3"></i> Detail
                    </button>
                    <button onclick="openManualAttendanceModal('${safeNimAttr}')" class="p-1 rounded-lg bg-amber-50 text-amber-700 shadow-2xs active:scale-95" title="Absen Manual">
                      <i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i>
                    </button>
                    <button onclick="deleteStudent('${safeNimAttr}')" class="p-1 rounded-lg bg-red-50 text-red-600 shadow-2xs active:scale-95" title="Hapus">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      if (window.lucide) lucide.createIcons();
    }

    // --- 13.2 DATA SISWA PKL (ADMIN MANAGEMENT) ---
    let currentAdminStudentsViewMode = (typeof window !== 'undefined' && window.innerWidth >= 768) ? 'table' : 'cards';

    function setAdminStudentsViewMode(mode) {
      currentAdminStudentsViewMode = mode === 'table' ? 'table' : 'cards';
      const tableWrap = document.getElementById('admin-students-table-wrap');
      const cardsWrap = document.getElementById('admin-students-mobile-cards');
      const btnCards = document.getElementById('btn-students-view-cards');
      const btnTable = document.getElementById('btn-students-view-table');

      if (currentAdminStudentsViewMode === 'table') {
        if (tableWrap) tableWrap.classList.remove('hidden');
        if (cardsWrap) cardsWrap.classList.add('hidden');
        if (btnTable) btnTable.className = "px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition bg-white text-[#2563EB] shadow-2xs cursor-pointer";
        if (btnCards) btnCards.className = "px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900 cursor-pointer";
      } else {
        if (tableWrap) tableWrap.classList.add('hidden');
        if (cardsWrap) cardsWrap.classList.remove('hidden');
        if (btnCards) btnCards.className = "px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition bg-white text-[#2563EB] shadow-2xs cursor-pointer";
        if (btnTable) btnTable.className = "px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900 cursor-pointer";
      }
      if (window.lucide) lucide.createIcons();
    }

    async function exportAllStudentsPDF() {
      const students = getStudentsList().filter(s => String(s.statusRole || '').toLowerCase() !== 'admin');
      if (students.length === 0) {
        showAppToast("Data Kosong", "Belum ada data siswa PKL untuk diunduh.", "warning");
        return;
      }

      const btn = document.getElementById('btn-export-students-pdf');
      const oldHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Menyiapkan PDF...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        if (!window.jspdf || !window.jspdf.jsPDF) {
          throw new Error("Library PDF belum termuat. Silakan refresh halaman.");
        }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const marginX = 14;

        // 1. KOP RESMI MONOKROM
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('PT. ASTRA INTERNATIONAL TBK - DAIHATSU SALES OPERATION', pageW / 2, 15, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.text('Cabang Lampung — Rekapitulasi Master Data Peserta Praktik Kerja Lapangan (PKL)', pageW / 2, 20, { align: 'center' });
        doc.setLineWidth(0.7);
        doc.line(marginX, 23, pageW - marginX, 23);
        doc.setLineWidth(0.2);
        doc.line(marginX, 24, pageW - marginX, 24);

        // 2. JUDUL & RINGKASAN
        const now = new Date();
        const monthsArr = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        const dateStr = `${now.getDate()} ${monthsArr[now.getMonth()]} ${now.getFullYear()}`;
        const totalSchools = new Set(students.map(s => String(s.instansi || '-').trim())).size;
        const logs = getAttendanceLogs();
        const approvals = getInboxApprovals();

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('DAFTAR REKAP DATA SELURUH PESERTA PKL / MAGANG', pageW / 2, 31, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.text(`Dicetak: ${dateStr}  |  Total Peserta: ${students.length} Siswa  |  Sekolah/Kampus Mitra: ${totalSchools} Instansi`, pageW / 2, 36, { align: 'center' });

        // 3. HITUNG RINGKASAN KEHADIRAN PER SISWA (Hadir / Sakit / Izin)
        const bodyRows = students.map((s, idx) => {
          const sNim = String(s.nim || '').trim();
          const hadirDays = new Set(
            logs.filter(l => String(l.nim || '').trim() === sNim && String(l.tipe || '').toUpperCase() === 'IN')
                .map(l => String(normalizeSheetDate(l.tanggal) || l.tanggal || '').slice(0, 10))
          ).size;
          const sakitDays = approvals.filter(a => String(a.nim || '').trim() === sNim && String(a.jenis || '').toLowerCase().includes('sakit') && String(a.status || '').toLowerCase() === 'disetujui').length;
          const izinDays = approvals.filter(a => String(a.nim || '').trim() === sNim && !String(a.jenis || '').toLowerCase().includes('sakit') && String(a.status || '').toLowerCase() === 'disetujui').length;
          const branchInfo = (typeof getBranchConfig === 'function') ? getBranchConfig(s.cabang || 'BDL_AYANI') : { shortName: s.cabang || '-' };

          return [
            String(idx + 1),
            sNim || '-',
            s.nama || '-',
            `${s.instansi || '-'}\n${s.jurusan || '-'}`,
            branchInfo.shortName || s.cabang || '-',
            (s.phone && s.phone !== '-') ? String(s.phone) : '-',
            (s.email && s.email !== '-') ? String(s.email) : '-',
            `H:${hadirDays}  S:${sakitDays}  I:${izinDays}`,
            s.status || 'Aktif'
          ];
        });

        doc.autoTable({
          startY: 41,
          head: [['No', 'NPK / NISN', 'Nama Lengkap', 'Instansi & Divisi / Jurusan', 'Cabang PKL', 'No. WhatsApp', 'Email Aktif', 'Rekap (H/S/I)', 'Status']],
          body: bodyRows,
          theme: 'grid',
          margin: { left: marginX, right: marginX },
          styles: {
            font: 'helvetica',
            fontSize: 8,
            textColor: [0, 0, 0],
            lineColor: [180, 180, 180],
            lineWidth: 0.2,
            cellPadding: 2.5,
            valign: 'middle'
          },
          headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
            halign: 'center'
          },
          columnStyles: {
            0: { cellWidth: 9, halign: 'center' },
            1: { cellWidth: 23, halign: 'center' },
            2: { cellWidth: 36, fontStyle: 'bold' },
            3: { cellWidth: 55 },
            4: { cellWidth: 28 },
            5: { cellWidth: 29 },
            6: { cellWidth: 46 },
            7: { cellWidth: 24, halign: 'center' },
            8: { cellWidth: 19, halign: 'center' }
          }
        });

        // 4. TANDA TANGAN 2 PIHAK
        let signY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 60) + 12;
        if (signY + 34 > pageH - 10) {
          doc.addPage();
          signY = 22;
        }
        const hrdName = (currentUser && currentUser.nama && currentUser.nama !== '-') ? currentUser.nama : 'HRD / Personalia';
        const leftX = marginX + 46;
        const rightX = pageW - marginX - 46;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('Mengetahui,', leftX, signY, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.text('Kepala Bengkel', leftX, signY + 5, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.text('( ________________________ )', leftX, signY + 25, { align: 'center' });

        doc.text(`Bandar Lampung, ${dateStr}`, rightX, signY, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.text('HRD / Personalia', rightX, signY + 5, { align: 'center' });
        doc.text(hrdName, rightX, signY + 25, { align: 'center' });
        const tw = doc.getTextWidth(hrdName);
        doc.setLineWidth(0.3);
        doc.line(rightX - tw / 2, signY + 26, rightX + tw / 2, signY + 26);

        const fileName = `Data_Seluruh_Siswa_PKL_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}.pdf`;
        doc.save(fileName);
        showAppToast("PDF Berhasil Diunduh", `Rekap seluruh data siswa PKL (${students.length} siswa) tersimpan.`, "success");
      } catch (err) {
        console.error('exportAllStudentsPDF error:', err);
        showAppToast("Gagal Export PDF", err.message, "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    function isStudentCompletedStatus(statusStr) {
      const st = String(statusStr || 'Aktif').trim().toLowerCase();
      return st === 'selesai' || st === 'selesai pkl' || st === 'non-aktif' || st === 'nonaktif' || st === 'alumni' || st === 'berakhir';
    }

    async function toggleStudentInternshipStatus(nim, newStatus) {
      const targetNim = String(nim || '').trim();
      const students = getStudentsList();
      const stIdx = students.findIndex(s => String(s.nim || '').trim() === targetNim);
      const stName = stIdx !== -1 ? (students[stIdx].nama || targetNim) : targetNim;
      const markingDone = isStudentCompletedStatus(newStatus);

      const confirmMsg = markingDone
        ? `Tandai ${stName} (#${targetNim}) sebagai SELESAI MAGANG?\n\n• Seluruh data & riwayat presensi tetap tersimpan di database.\n• Akun siswa otomatis dinonaktifkan sehingga tidak bisa login lagi ke aplikasi.`
        : `Aktifkan kembali akun PKL ${stName} (#${targetNim})?\n\nSiswa akan kembali memiliki akses login dan presensi.`;

      const confirmed = await showAppConfirm(
        confirmMsg,
        markingDone ? "Tandai Selesai Magang" : "Aktifkan Kembali Siswa",
        markingDone ? "warning" : "info"
      );
      if (!confirmed) return;

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'set_student_status',
            nim: targetNim,
            statusPKL: newStatus,
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });
        let result = null;
        try { result = await res.json(); } catch (e) {}

        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert(
            (result && result.message) || "Gagal memperbarui status PKL di database. Pastikan Code.gs terbaru sudah di-deploy.",
            "Gagal Ubah Status",
            "error"
          );
          return;
        }

        if (stIdx !== -1) {
          students[stIdx].status = newStatus;
          localStorage.setItem('pkl_students_list', JSON.stringify(students));
        }

        renderAdminStudentsTable();
        renderDashboardStats();
        if (typeof renderAdminAttendanceReminders === 'function') renderAdminAttendanceReminders();

        showAppToast(
          markingDone ? "Siswa Ditandai Selesai" : "Siswa Diaktifkan Kembali",
          markingDone
            ? `${stName} kini berstatus Selesai Magang (data tersimpan, akses login diblokir).`
            : `${stName} kini aktif kembali dan dapat login ke aplikasi.`,
          "success"
        );
      } catch (err) {
        showAppAlert("Gagal terhubung ke server: " + err.message, "Koneksi Bermasalah", "error");
      }
    }

    function renderAdminStudentsTable() {
      const tbody = document.getElementById('admin-students-table-body');
      const mobileCards = document.getElementById('admin-students-mobile-cards');
      if (!tbody && !mobileCards) return;

      const students = getStudentsList().filter(s => String(s.statusRole || '').toLowerCase() !== 'admin');
      const logs = getAttendanceLogs();
      const approvals = getInboxApprovals();

      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

      // Stat Calculation
      const totalStudents = students.length;
      const todayInStudents = new Set(logs.filter(l => String(normalizeSheetDate(l.tanggal) || l.tanggal || '').slice(0, 10) === todayISO && String(l.tipe || '').toUpperCase() === 'IN').map(l => String(l.nim || '').trim())).size;
      const todayPermitStudents = approvals.filter(a => String(normalizeSheetDate(a.tanggal) || a.tanggal || '').slice(0, 10) === todayISO && String(a.status || '').toLowerCase() === 'disetujui').length;
      const totalSchools = new Set(students.map(s => s.instansi)).size;

      const elTotal = document.getElementById('admin-stat-total-students');
      const elIn = document.getElementById('admin-stat-today-in');
      const elPermit = document.getElementById('admin-stat-today-permit');
      const elSchools = document.getElementById('admin-stat-total-schools');

      if (elTotal) elTotal.innerText = totalStudents;
      if (elIn) elIn.innerText = todayInStudents;
      if (elPermit) elPermit.innerText = todayPermitStudents;
      if (elSchools) elSchools.innerText = totalSchools;

      if (students.length === 0) {
        if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400 text-xs">Belum ada siswa PKL terdaftar. Klik tombol Tambah Siswa.</td></tr>`;
        if (mobileCards) mobileCards.innerHTML = `<div class="py-8 px-4 text-center text-slate-400 text-xs rounded-xl border border-dashed border-slate-200">Belum ada siswa PKL terdaftar. Klik tombol <strong>Tambah Siswa</strong> di atas.</div>`;
        setAdminStudentsViewMode(currentAdminStudentsViewMode);
        return;
      }

      const preparedRows = students.map((s, idx) => {
        const sNim = String(s.nim || '').trim();
        const sLogsToday = logs.filter(l => String(normalizeSheetDate(l.tanggal) || l.tanggal || '').slice(0, 10) === todayISO && String(l.nim || '').trim() === sNim);
        const hasIn = sLogsToday.find(l => String(l.tipe || '').toUpperCase() === 'IN');
        const hasOut = sLogsToday.find(l => String(l.tipe || '').toUpperCase() === 'OUT');
        const isPermit = approvals.find(a => String(normalizeSheetDate(a.tanggal) || a.tanggal || '').slice(0, 10) === todayISO && String(a.nim || '').trim() === sNim && String(a.status || '').toLowerCase() === 'disetujui');

        let statusBadge = '';
        let statusBadgeCompact = '';
        if (hasIn && hasOut) {
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 whitespace-nowrap"><i data-lucide="check-circle" class="w-3.5 h-3.5 text-[#059669]"></i> Lengkap (${hasIn.waktu} - ${hasOut.waktu})</span>`;
          statusBadgeCompact = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 whitespace-nowrap"><i data-lucide="check-circle" class="w-3 h-3 text-[#059669]"></i> Lengkap • ${hasIn.waktu}-${hasOut.waktu}</span>`;
        } else if (hasIn) {
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 whitespace-nowrap"><i data-lucide="clock" class="w-3.5 h-3.5 text-[#2563EB]"></i> Sedang Shift (IN: ${hasIn.waktu})</span>`;
          statusBadgeCompact = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 whitespace-nowrap"><i data-lucide="clock" class="w-3 h-3 text-[#2563EB]"></i> Shift • IN ${hasIn.waktu}</span>`;
        } else if (isPermit) {
          const jenisLabel = escapeHtml(isPermit.jenis || 'Izin');
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80 whitespace-nowrap"><i data-lucide="file-text" class="w-3.5 h-3.5 text-[#EA580C]"></i> ${jenisLabel} (Disetujui)</span>`;
          statusBadgeCompact = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80 whitespace-nowrap"><i data-lucide="file-text" class="w-3 h-3 text-[#EA580C]"></i> ${jenisLabel}</span>`;
        } else {
          statusBadge = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-[#475569] border border-[#E2E8F0] whitespace-nowrap"><i data-lucide="circle-dashed" class="w-3.5 h-3.5 text-slate-400"></i> Belum Masuk</span>`;
          statusBadgeCompact = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-[#475569] border border-[#E2E8F0] whitespace-nowrap"><i data-lucide="circle-dashed" class="w-3 h-3 text-slate-400"></i> Belum Masuk</span>`;
        }

        const initials = escapeHtml((s.nama || 'P').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase());
        const safeNama = escapeHtml(s.nama || '-');
        const safeNimHtml = escapeHtml(sNim);
        const safeNimAttr = escapeJsAttr(sNim);
        const safeInst = escapeHtml(s.instansi || '-');
        const safeJur = escapeHtml(s.jurusan || '-');
        const safeStatus = escapeHtml(s.status || 'Aktif');
        const isCompleted = isStudentCompletedStatus(s.status);
        const safePhone = (s.phone && s.phone !== '-') ? escapeHtml(s.phone) : '';
        const safeEmail = (s.email && s.email !== '-') ? escapeHtml(s.email) : '';
        const pklStatusBadge = isCompleted
          ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-300/80 flex-shrink-0 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Selesai PKL</span>`
          : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 flex-shrink-0 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-[#059669]"></span> ${safeStatus}</span>`;
        const toggleStatusBtn = isCompleted
          ? `<button type="button" onclick="toggleStudentInternshipStatus('${safeNimAttr}', 'Aktif')" class="w-8 h-8 rounded-full bg-[#ECFDF5] hover:bg-emerald-100 text-[#059669] flex items-center justify-center transition cursor-pointer active:scale-95" title="Aktifkan Kembali Akses PKL"><i data-lucide="user-check" class="w-4 h-4"></i></button>`
          : `<button type="button" onclick="toggleStudentInternshipStatus('${safeNimAttr}', 'Selesai')" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer active:scale-95" title="Tandai Selesai Magang (Blokir Login, Data Tetap Tersimpan)"><i data-lucide="user-x" class="w-4 h-4"></i></button>`;

        return { idx, initials, safeNama, safeNimHtml, safeNimAttr, safeInst, safeJur, safeStatus, isCompleted, pklStatusBadge, toggleStatusBtn, safePhone, safeEmail, statusBadge, statusBadgeCompact };
      });

      if (tbody) {
        tbody.innerHTML = preparedRows.map(r => `
          <tr class="${r.isCompleted ? 'bg-slate-50/70 opacity-85' : 'hover:bg-slate-50/80'} transition border-b border-slate-100">
            <td class="py-3 px-3.5 text-center font-bold text-[#0F172A] tabular-nums">${r.idx + 1}</td>
            <td class="py-3 px-3.5 whitespace-nowrap">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full ${r.isCompleted ? 'bg-slate-200 text-slate-600 border-slate-300' : 'bg-[#EFF6FF] text-[#1d4ed8] border-blue-100'} font-bold text-xs flex items-center justify-center flex-shrink-0 border">
                  ${r.initials}
                </div>
                <div>
                  <p class="font-bold text-[#0F172A] text-[13px] leading-tight">${r.safeNama}</p>
                  <p class="text-[11px] text-[#64748B] font-mono mt-0.5">NIM: ${r.safeNimHtml}</p>
                </div>
              </div>
            </td>
            <td class="py-3 px-3.5 whitespace-nowrap">
              <p class="font-bold text-[#0F172A] text-xs leading-tight">${r.safeInst}</p>
              <p class="text-[11px] text-[#64748B] mt-0.5">${r.safeJur}</p>
            </td>
            <td class="py-3 px-3.5 whitespace-nowrap">
              <p class="text-[11px] font-mono text-slate-700">${r.safePhone || '-'}</p>
              <p class="text-[10px] text-slate-500 mt-0.5">${r.safeEmail || '-'}</p>
            </td>
            <td class="py-3 px-3.5 whitespace-nowrap">
              ${r.isCompleted ? '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">Akses Login Nonaktif</span>' : r.statusBadge}
            </td>
            <td class="py-3 px-3.5 whitespace-nowrap">
              ${r.pklStatusBadge}
            </td>
            <td class="py-3 px-3.5 text-center whitespace-nowrap">
              <div class="flex items-center justify-center gap-1.5">
                <button onclick="filterRekapByStudent('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] flex items-center justify-center transition cursor-pointer active:scale-95" title="Lihat Rekap Presensi">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
                <button onclick="openManualAttendanceModal('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-[#FFF7ED] hover:bg-orange-100 text-[#EA580C] flex items-center justify-center transition cursor-pointer active:scale-95" title="Absensi Manual HR">
                  <i data-lucide="calendar-plus" class="w-4 h-4"></i>
                </button>
                ${r.toggleStatusBtn}
                <button onclick="deleteStudent('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-[#DC2626] flex items-center justify-center transition cursor-pointer active:scale-95" title="Hapus Siswa">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </td>
          </tr>
        `).join('');
      }

      if (mobileCards) {
        mobileCards.innerHTML = preparedRows.map(r => `
          <div class="p-3.5 rounded-2xl border ${r.isCompleted ? 'border-slate-200 bg-slate-50/70' : 'border-[#E2E8F0] bg-white'} shadow-[0_1px_6px_rgba(15,23,42,0.04)] space-y-2.5">
            <!-- Baris Atas: Avatar + Nama + NIM + Status PKL -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-full ${r.isCompleted ? 'bg-slate-200 text-slate-600 border-slate-300' : 'bg-[#EFF6FF] text-[#1d4ed8] border-blue-100'} font-bold text-xs flex items-center justify-center flex-shrink-0 border">
                  ${r.initials}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <p class="font-extrabold text-[#0F172A] text-[13px] leading-tight truncate">${r.safeNama}</p>
                    <span class="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[10px] font-bold flex-shrink-0">#${r.safeNimHtml}</span>
                  </div>
                  <p class="text-[11px] font-semibold text-slate-700 mt-0.5 leading-snug">${r.safeInst}</p>
                </div>
              </div>
              ${r.pklStatusBadge}
            </div>

            <!-- Jurusan & Kontak -->
            <div class="bg-slate-50/90 rounded-xl px-3 py-2 border border-slate-100 space-y-1">
              <p class="text-[11px] text-slate-600 font-medium flex items-center gap-1.5">
                <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-slate-400 flex-shrink-0"></i>
                <span>${r.safeJur}</span>
              </p>
              ${(r.safePhone || r.safeEmail) ? `
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 pt-0.5 border-t border-slate-200/60">
                ${r.safePhone ? `<span class="inline-flex items-center gap-1 font-mono"><i data-lucide="phone" class="w-3 h-3 text-emerald-600 flex-shrink-0"></i>${r.safePhone}</span>` : ''}
                ${r.safeEmail ? `<span class="inline-flex items-center gap-1 min-w-0"><i data-lucide="mail" class="w-3 h-3 text-blue-600 flex-shrink-0"></i><span class="truncate">${r.safeEmail}</span></span>` : ''}
              </div>` : ''}
            </div>

            <!-- Baris Bawah: Status Kehadiran 1 Baris + Aksi -->
            <div class="flex items-center justify-between gap-2 pt-0.5">
              <div class="min-w-0 overflow-hidden">${r.isCompleted ? '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap"><i data-lucide="lock" class="w-3 h-3"></i> Login Nonaktif</span>' : r.statusBadgeCompact}</div>
              <div class="flex items-center gap-1.5 flex-shrink-0">
                <button type="button" onclick="filterRekapByStudent('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] flex items-center justify-center transition cursor-pointer active:scale-95" title="Lihat Rekap Presensi">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
                <button type="button" onclick="openManualAttendanceModal('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-[#FFF7ED] hover:bg-orange-100 text-[#EA580C] flex items-center justify-center transition cursor-pointer active:scale-95" title="Absensi Manual HR">
                  <i data-lucide="calendar-plus" class="w-4 h-4"></i>
                </button>
                ${r.toggleStatusBtn}
                <button type="button" onclick="deleteStudent('${r.safeNimAttr}')" class="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-[#DC2626] flex items-center justify-center transition cursor-pointer active:scale-95" title="Hapus Siswa">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }

      setAdminStudentsViewMode(currentAdminStudentsViewMode);
    }

    // Populasikan Dropdown Siswa di Tab Rekap
    function populateRekapSiswaFilter() {
      const select = document.getElementById('rekap-filter-siswa');
      if (!select) return;
      const currentVal = select.value;
      const students = getStudentsList();

      let html = `<option value="ALL">Semua Siswa PKL (${students.length})</option>`;
      students.forEach(s => {
        html += `<option value="${escapeHtml(s.nim)}">${escapeHtml(s.nama)} (${escapeHtml(s.nim)})</option>`;
      });
      select.innerHTML = html;
      if (currentVal) select.value = currentVal;
    }

    function handleRekapSiswaFilterChange(val) {
      renderRekapTable();
    }

    function resetRekapStudentFilter() {
      const select = document.getElementById('rekap-filter-siswa');
      if (select) {
        select.value = 'ALL';
        if (window.refreshCustomDropdownLabel) window.refreshCustomDropdownLabel(select);
      }
      renderRekapTable();
    }

    function filterRekapByStudent(nim) {
      populateRekapSiswaFilter();
      const select = document.getElementById('rekap-filter-siswa');
      if (select) {
        const strNim = String(nim || '').trim();
        // Jika opsi belum ada, tambahkan sementara agar tetap bisa terfilter
        const exists = Array.from(select.options).some(o => String(o.value).trim() === strNim);
        if (!exists && strNim) {
          const opt = document.createElement('option');
          opt.value = strNim;
          opt.textContent = `Siswa (${strNim})`;
          select.appendChild(opt);
        }
        select.value = strNim;
        if (window.refreshCustomDropdownLabel) window.refreshCustomDropdownLabel(select);
      }
      window._keepSingleStudentRekap = true;
      switchTab('rekap');
    }

    // --- 13.3 INBOX PERSETUJUAN IZIN / SAKIT (HR ADMIN APPROVALS) ---
    let currentInboxApprovalFilter = 'ALL';

    function setInboxApprovalFilter(filter) {
      currentInboxApprovalFilter = filter;
      const tabs = ['all', 'pending', 'approved', 'rejected'];
      tabs.forEach(t => {
        const btn = document.getElementById(`btn-inbox-filter-${t}`);
        if (btn) {
          if ((t === 'all' && filter === 'ALL') || (t === 'pending' && filter === 'Pending') || (t === 'approved' && filter === 'Disetujui') || (t === 'rejected' && filter === 'Ditolak')) {
            btn.className = "px-4 py-2 rounded-full text-xs font-bold transition bg-[#1d4ed8] text-white shadow-sm shadow-blue-600/25 cursor-pointer whitespace-nowrap";
          } else {
            btn.className = "px-4 py-2 rounded-full text-xs font-semibold transition bg-white/85 hover:bg-blue-50 text-[#475569] border border-[#E2E8F0] cursor-pointer whitespace-nowrap";
          }
        }
      });
      renderInboxApprovals();
    }

    function renderInboxApprovals() {
      const container = document.getElementById('inbox-approvals-list');
      if (!container) return;

      const approvals = getInboxApprovals();

      // Update badge counts
      const countAll = approvals.length;
      const countPending = approvals.filter(a => a.status === 'Pending').length;
      if (typeof updateInboxSidebarBadge === 'function') updateInboxSidebarBadge(countPending);
      const countApproved = approvals.filter(a => a.status === 'Disetujui').length;
      const countRejected = approvals.filter(a => a.status === 'Ditolak').length;

      const elAll = document.getElementById('inbox-count-all');
      const elPending = document.getElementById('inbox-count-pending');
      const elApproved = document.getElementById('inbox-count-approved');
      const elRejected = document.getElementById('inbox-count-rejected');

      if (elAll) elAll.innerText = countAll;
      if (elPending) elPending.innerText = countPending;
      if (elApproved) elApproved.innerText = countApproved;
      if (elRejected) elRejected.innerText = countRejected;

      let filtered = approvals;
      if (currentInboxApprovalFilter !== 'ALL') {
        filtered = approvals.filter(a => a.status === currentInboxApprovalFilter);
      }

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="py-12 px-4 text-center bg-white rounded-3xl border border-slate-200">
            <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <i data-lucide="check-circle-2" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-bold text-slate-900">Tidak Ada Permohonan (${currentInboxApprovalFilter})</p>
            <p class="text-xs text-slate-400 mt-1">Semua permohonan izin dan sakit anak PKL telah diproses.</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
        if (typeof renderAdminAttendanceReminders === 'function') renderAdminAttendanceReminders();
        return;
      }

      // Sort by newest date
      filtered.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      container.innerHTML = filtered.map(item => {
        const isSakit = item.jenis === 'Sakit';
        const typeBadge = isSakit 
          ? `<span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-50 text-[#DC2626] border border-red-200/80"><i data-lucide="stethoscope" class="w-3.5 h-3.5 text-[#DC2626]"></i> Sakit</span>`
          : `<span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80"><i data-lucide="file-text" class="w-3.5 h-3.5 text-[#2563EB]"></i> Izin Keperluan</span>`;

        // Format Tanggal Tidak Hadir (Indonesia lengkap) & Label Pengajuan di Muka (H+N / Hari Ini / Besok)
        const normIzinISO = normalizeSheetDate(item.tanggal);
        let izinDateFormatted = normIzinISO || '-';
        let scheduleBadge = '';
        if (normIzinISO && /^\d{4}-\d{2}-\d{2}$/.test(normIzinISO)) {
          const [yy, mm, dd] = normIzinISO.split('-').map(Number);
          const izinDateObj = new Date(yy, mm - 1, dd);
          izinDateFormatted = izinDateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
          const diffDays = Math.round((izinDateObj.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays === 0) {
            scheduleBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100/90 text-amber-800 border border-amber-200/80">Hari Ini</span>`;
          } else if (diffDays === 1) {
            scheduleBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5] border border-indigo-200/80">Besok • Pengajuan di Muka</span>`;
          } else if (diffDays > 1) {
            scheduleBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF2FF] text-[#4F46E5] border border-indigo-200/80">H+${diffDays} • Pengajuan di Muka</span>`;
          } else {
            scheduleBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-[#475569] border border-[#E2E8F0]">Sudah Berlalu</span>`;
          }
        }

        // Format Waktu Pengajuan Masuk (createdAt) terpisah dari Tanggal Tidak Hadir
        let submittedAtStr = '-';
        if (item.createdAt) {
          const cDate = new Date(item.createdAt);
          if (!isNaN(cDate.getTime())) {
            const dPart = cDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
            const tPart = cDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
            submittedAtStr = `${dPart}, ${tPart} WIB`;
          } else {
            submittedAtStr = String(item.createdAt);
          }
        }

        const safeIzinIdAttr = escapeJsAttr(item.izinId);
        const safeTglAttr = escapeJsAttr(normIzinISO || item.tanggal || '');
        const safeNimAttr = escapeJsAttr(item.nim || '');
        let statusDisplay = '';
        if (item.status === 'Pending') {
          statusDisplay = `
            <div class="flex items-center gap-2">
              <button type="button" onclick="handleApprovePermit('${safeIzinIdAttr}', 'Disetujui', this, '${safeTglAttr}', '${safeNimAttr}')" class="h-9 px-5 bg-[#059669] hover:bg-emerald-700 active:scale-95 text-white rounded-full text-xs font-bold transition flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer disabled:opacity-60 disabled:cursor-wait">
                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                <span>Setujui</span>
              </button>
              <button type="button" onclick="handleApprovePermit('${safeIzinIdAttr}', 'Ditolak', this, '${safeTglAttr}', '${safeNimAttr}')" class="h-9 px-5 bg-red-50 hover:bg-red-100 text-[#DC2626] border border-red-200/80 active:scale-95 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-wait">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
                <span>Tolak</span>
              </button>
            </div>
          `;
        } else if (item.status === 'Disetujui') {
          statusDisplay = `
            <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80">
              <i data-lucide="check-circle" class="w-3.5 h-3.5 text-[#059669]"></i> Disetujui HRD (${escapeHtml(item.approvedAt || 'Tervalidasi')})
            </span>
          `;
        } else {
          statusDisplay = `
            <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-50 text-[#DC2626] border border-red-200/80">
              <i data-lucide="x-circle" class="w-3.5 h-3.5 text-[#DC2626]"></i> Ditolak HRD
            </span>
          `;
        }

        const safeDocUrl = sanitizeMediaUrl(item.buktiUrl || item.docUrl);
        const docBtn = safeDocUrl
          ? `<button onclick="previewPhotoModal('${escapeJsAttr(safeDocUrl)}', '${escapeJsAttr((item.jenis || 'Izin') + ' - ' + (item.nama || '-'))}', '${escapeJsAttr(item.tanggal || '-')}')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 hover:bg-blue-100 transition cursor-pointer">
               <i data-lucide="paperclip" class="w-3.5 h-3.5 text-[#2563EB]"></i> Lampiran Berkas / SKD
             </button>`
          : `<span class="text-xs text-[#64748B] italic">Tanpa lampiran berkas</span>`;

        const initials = escapeHtml((item.nama || 'P').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase());

        return `
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.07)] transition space-y-3.5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div class="flex items-center gap-3.5 min-w-0">
                <div class="w-11 h-11 rounded-full bg-[#0F1B35] text-white flex items-center justify-center font-bold text-sm flex-shrink-0 shadow-xs">
                  ${initials}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h4 class="font-extrabold text-[#0F172A] text-[15px] leading-tight">${escapeHtml(item.nama || '-')}</h4>
                    <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB]">#${escapeHtml(item.nim || '-')}</span>
                  </div>
                  <p class="text-xs text-[#64748B] font-medium mt-0.5 truncate">${escapeHtml(item.instansi || 'SMKN 2 Bandar Lampung')}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-wrap flex-shrink-0">
                ${typeBadge}
              </div>
            </div>

            <!-- 2 Box Terpisah: Tanggal Tidak Hadir & Waktu Pengajuan Masuk -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="p-3 sm:px-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <p class="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#2563EB]"></i> Tanggal Tidak Hadir (${isSakit ? 'Sakit' : 'Izin'})
                </p>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs sm:text-[13px] font-bold text-[#0F172A]">${escapeHtml(izinDateFormatted)}</span>
                  ${scheduleBadge}
                </div>
              </div>
              <div class="p-3 sm:px-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <p class="text-[10px] font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="clock" class="w-3.5 h-3.5 text-[#475569]"></i> Waktu Pengajuan Masuk
                </p>
                <p class="text-xs sm:text-[13px] font-bold text-[#0F172A] tabular-nums">${escapeHtml(submittedAtStr)}</p>
              </div>
            </div>

            <!-- Box Alasan Ketidakhadiran -->
            <div class="p-3 sm:px-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p class="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <i data-lucide="file-text" class="w-3.5 h-3.5 text-[#2563EB]"></i> Alasan Ketidakhadiran
              </p>
              <p class="text-xs sm:text-[13px] font-medium text-[#0F172A] leading-relaxed">${escapeHtml(item.alasan || '-')}</p>
            </div>

            <!-- Footer: Berkas Lampiran & Tombol Approval -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div>
                ${docBtn}
              </div>
              <div>
                ${statusDisplay}
              </div>
            </div>
          </div>
        `;
      }).join('');

      if (window.lucide) lucide.createIcons();
      if (typeof renderAdminAttendanceReminders === 'function') renderAdminAttendanceReminders();
    }

    // --- 13.3B PENGINGAT PRESENSI HARI INI & TEMPLATE WHATSAPP OTOMATIS (ADMIN HRD) ---
    const DEFAULT_WA_TPL_IN = "Halo *{nama}* 👋\n\nIni pengingat presensi dari *HRD {cabang}*.\nHari ini (*{tanggal}*), Anda tercatat *belum melakukan Presensi Masuk (Clock IN)*.\n\nMohon segera melakukan presensi melalui aplikasi *Presensi PKL* di link berikut:\n🔗 {link}\n\n_(Jika aplikasi belum terpasang di HP, buka link di atas lalu pilih \"Tambahkan ke Layar Utama\" / Install Aplikasi)_\n\nTerima kasih atas perhatiannya 🙏";
    const DEFAULT_WA_TPL_OUT = "Halo *{nama}* 👋\n\nIni pengingat presensi dari *HRD {cabang}*.\nHari ini (*{tanggal}*), Anda sudah Presensi Masuk pukul *{jam_masuk} WIB*, namun tercatat *belum melakukan Presensi Pulang (Clock OUT)*.\n\nMohon segera melakukan presensi pulang melalui aplikasi *Presensi PKL* di link berikut:\n🔗 {link}\n\nTerima kasih atas kerja samanya hari ini 🙏";

    function getWaReminderTemplates() {
      let tplIn = DEFAULT_WA_TPL_IN;
      let tplOut = DEFAULT_WA_TPL_OUT;
      try {
        const saved = JSON.parse(localStorage.getItem('pkl_wa_reminder_templates') || '{}');
        if (saved.belumMasuk) tplIn = saved.belumMasuk;
        if (saved.belumPulang) tplOut = saved.belumPulang;
      } catch (e) {}
      return { belumMasuk: tplIn, belumPulang: tplOut };
    }

    function toggleWaTemplateEditor() {
      const box = document.getElementById('wa-template-editor-box');
      if (!box) return;
      const isHidden = box.classList.contains('hidden');
      if (isHidden) {
        const tpls = getWaReminderTemplates();
        const elIn = document.getElementById('wa-tpl-belum-masuk');
        const elOut = document.getElementById('wa-tpl-belum-pulang');
        if (elIn) elIn.value = tpls.belumMasuk;
        if (elOut) elOut.value = tpls.belumPulang;
        box.classList.remove('hidden');
      } else {
        box.classList.add('hidden');
      }
    }

    function saveWaReminderTemplates() {
      const elIn = document.getElementById('wa-tpl-belum-masuk');
      const elOut = document.getElementById('wa-tpl-belum-pulang');
      const belumMasuk = (elIn && elIn.value.trim()) || DEFAULT_WA_TPL_IN;
      const belumPulang = (elOut && elOut.value.trim()) || DEFAULT_WA_TPL_OUT;
      localStorage.setItem('pkl_wa_reminder_templates', JSON.stringify({ belumMasuk, belumPulang }));
      const box = document.getElementById('wa-template-editor-box');
      if (box) box.classList.add('hidden');
      showAppToast("Template Tersimpan", "Template pesan pengingat WhatsApp berhasil diperbarui.", "success");
    }

    function resetWaReminderTemplates() {
      localStorage.removeItem('pkl_wa_reminder_templates');
      const elIn = document.getElementById('wa-tpl-belum-masuk');
      const elOut = document.getElementById('wa-tpl-belum-pulang');
      if (elIn) elIn.value = DEFAULT_WA_TPL_IN;
      if (elOut) elOut.value = DEFAULT_WA_TPL_OUT;
      showAppToast("Template Direset", "Template WhatsApp dikembalikan ke teks bawaan.", "info");
    }

    function buildWaReminderMessage(studentObj, reminderType, jamMasukStr) {
      const tpls = getWaReminderTemplates();
      const rawTpl = (reminderType === 'BELUM_PULANG') ? tpls.belumPulang : tpls.belumMasuk;
      const now = new Date();
      const tglIndo = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const activeBranch = (typeof getCurrentBranchInfo === 'function') ? getCurrentBranchInfo() : { name: 'Astra Daihatsu Ahmad Yani' };
      const appLink = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin.startsWith('http'))
        ? window.location.origin
        : 'https://presensi-pkl-frontend.vercel.app';

      return rawTpl
        .replace(/\{nama\}/gi, studentObj.nama || 'Peserta PKL')
        .replace(/\{nim\}/gi, studentObj.nim || '-')
        .replace(/\{cabang\}/gi, activeBranch.name || 'Astra Daihatsu')
        .replace(/\{tanggal\}/gi, tglIndo)
        .replace(/\{jam_masuk\}/gi, jamMasukStr || '-')
        .replace(/\{link\}/gi, appLink);
    }

    function formatWaPhone(rawPhone) {
      let digits = String(rawPhone || '').replace(/[^0-9]/g, '');
      if (!digits || digits.length < 8) return '';
      if (digits.startsWith('0')) digits = '62' + digits.slice(1);
      else if (digits.startsWith('8')) digits = '62' + digits;
      return digits;
    }

    function sendWaAttendanceReminder(nim, reminderType, jamMasukStr) {
      const targetNim = String(nim || '').trim();
      const student = getStudentsList().find(s => String(s.nim || '').trim() === targetNim) || { nama: 'Siswa PKL', nim: targetNim, phone: '' };
      const msgText = buildWaReminderMessage(student, reminderType, jamMasukStr);
      const waPhone = formatWaPhone(student.phone);
      const waUrl = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msgText)}`
        : `https://wa.me/?text=${encodeURIComponent(msgText)}`;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!waPhone) {
        showAppToast("Nomor WA Belum Diisi", `Pesan sudah disiapkan di WhatsApp — silakan pilih kontak ${student.nama} secara manual.`, "info");
      }
    }

    async function sendEmailAttendanceReminder(nim, reminderType, jamMasukStr, btnEl) {
      const targetNim = String(nim || '').trim();
      const students = getStudentsList();
      const stIdx = students.findIndex(s => String(s.nim || '').trim() === targetNim);
      const student = stIdx !== -1 ? students[stIdx] : { nama: 'Siswa PKL', nim: targetNim, email: '' };

      let targetEmail = String(student.email || '').trim();
      if (!targetEmail || !targetEmail.includes('@')) {
        const entered = window.prompt(`Masukkan alamat Email untuk ${student.nama} (${student.nim}):`, '');
        if (!entered || !entered.trim().includes('@')) {
          if (entered !== null) showAppToast("Email Tidak Valid", "Masukkan alamat email yang valid untuk mengirim pengingat.", "warning");
          return;
        }
        targetEmail = entered.trim();
      }

      const sessionToken = getAuthSessionToken();
      if (!sessionToken) {
        showAppAlert("Sesi Admin belum aktif. Silakan login ulang sebagai HRD Admin.", "Sesi Admin Diperlukan", "warning");
        return;
      }

      const msgText = buildWaReminderMessage(student, reminderType, jamMasukStr);
      const activeBranch = (typeof getCurrentBranchInfo === 'function') ? getCurrentBranchInfo() : { name: 'Astra Daihatsu Ahmad Yani' };
      const appLink = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin.startsWith('http'))
        ? window.location.origin
        : '';
      const oldHtml = btnEl ? btnEl.innerHTML : '';
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Mengirim...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send_email_reminder',
            nim: targetNim,
            nama: student.nama || 'Peserta PKL',
            toEmail: targetEmail,
            reminderType: reminderType,
            message: msgText,
            appUrl: appLink,
            cabang: activeBranch.name || 'Astra Daihatsu',
            sessionToken: sessionToken,
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });
        let result = null;
        try { result = await res.json(); } catch (e) {}

        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert((result && result.message) || "Gagal mengirim email pengingat. Pastikan Code.gs sudah di-deploy versi terbaru.", "Gagal Kirim Email", "error");
          return;
        }

        if (stIdx !== -1 && targetEmail) {
          students[stIdx].email = targetEmail;
          localStorage.setItem('pkl_students_list', JSON.stringify(students));
        }
        showAppToast("Email Pengingat Terkirim", `Pengingat otomatis berhasil dikirim ke ${targetEmail}.`, "success");
      } catch (err) {
        showAppAlert("Gagal terhubung ke server: " + err.message, "Koneksi Bermasalah", "error");
      } finally {
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.innerHTML = oldHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    function copyWaAttendanceReminder(nim, reminderType, jamMasukStr) {
      const targetNim = String(nim || '').trim();
      const student = getStudentsList().find(s => String(s.nim || '').trim() === targetNim) || { nama: 'Siswa PKL', nim: targetNim };
      const msgText = buildWaReminderMessage(student, reminderType, jamMasukStr);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msgText).then(() => {
          showAppToast("Teks Disalin", `Pesan pengingat untuk ${student.nama} berhasil disalin.`, "success");
        }).catch(() => {});
      }
    }

    function triggerAutoOverdueClockOutEmail(student, jamMasukStr, todayISO) {
      if (currentUserRole !== 'admin') return;
      const sNim = String(student.nim || '').trim();
      const sEmail = String(student.email || '').trim();
      if (!sNim || !sEmail || !sEmail.includes('@')) return;
      const sessionToken = getAuthSessionToken();
      if (!sessionToken) return;

      const sentKey = 'pkl_auto_out_email_' + todayISO;
      let sentMap = {};
      try { sentMap = JSON.parse(localStorage.getItem(sentKey) || '{}'); } catch (e) { sentMap = {}; }
      if (sentMap[sNim]) return;

      // Tandai segera agar tidak mengirim ganda saat re-render cepat
      sentMap[sNim] = true;
      localStorage.setItem(sentKey, JSON.stringify(sentMap));

      const msgText = buildWaReminderMessage(student, 'BELUM_PULANG', jamMasukStr);
      const activeBranch = (typeof getCurrentBranchInfo === 'function') ? getCurrentBranchInfo() : { name: 'Astra Daihatsu Ahmad Yani' };
      const appLink = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin.startsWith('http'))
        ? window.location.origin
        : '';

      fetch('/api/presensi', {
        method: 'POST',
        mode: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_email_reminder',
          nim: sNim,
          nama: student.nama || 'Peserta PKL',
          toEmail: sEmail,
          reminderType: 'BELUM_PULANG',
          message: msgText,
          appUrl: appLink,
          cabang: activeBranch.name || 'Astra Daihatsu',
          sessionToken: sessionToken,
          directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
        })
      }).then(async res => {
        let result = null;
        try { result = await res.json(); } catch (e) {}
        if (res.ok && result && result.status === 'success') {
          showAppToast("Email Pengingat Pulang Otomatis", `Terkirim otomatis ke ${student.nama} (${sEmail}).`, "info");
        } else {
          // Reset flag jika gagal agar bisa dicoba lagi nanti
          delete sentMap[sNim];
          localStorage.setItem(sentKey, JSON.stringify(sentMap));
        }
      }).catch(() => {
        delete sentMap[sNim];
        localStorage.setItem(sentKey, JSON.stringify(sentMap));
      });
    }

    function renderAdminAttendanceReminders() {
      const container = document.getElementById('inbox-attendance-reminders-list');
      const countBadge = document.getElementById('inbox-reminder-count-badge');
      if (!container) return;

      const students = getStudentsList();
      const logs = getAttendanceLogs();
      const approvals = getInboxApprovals();
      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const isSunday = (now.getDay() === 0);
      const isSaturday = (now.getDay() === 6);
      if (isSunday) {
        if (countBadge) {
          countBadge.innerText = "Libur";
          countBadge.className = "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80";
        }
        container.innerHTML = `
          <div class="py-6 px-4 text-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p class="text-xs font-bold text-[#059669]">Hari Minggu — Libur Operasional</p>
            <p class="text-[11px] text-[#64748B] mt-0.5">Pengingat presensi harian dinonaktifkan otomatis di hari Minggu.</p>
          </div>
        `;
        return;
      }
      const nowMins = now.getHours() * 60 + now.getMinutes();
      // Pengingat pulang muncul otomatis 30 menit setelah jam pulang: Senin-Jumat 16:30, Sabtu 12:30
      const overdueOutThreshold = isSaturday ? (12 * 60 + 30) : (16 * 60 + 30);
      const isPastClockOutGrace = nowMins >= overdueOutThreshold;

      const reminders = [];
      students.forEach(s => {
        const sNim = String(s.nim || '').trim();
        if (!sNim || String(s.statusRole || '').toLowerCase() === 'admin' || isStudentCompletedStatus(s.status)) return;

        // Lewati siswa yang hari ini memiliki izin/sakit aktif (Pending/Disetujui)
        const hasActivePermitToday = approvals.some(a => {
          const aNim = String(a.nim || '').trim();
          const aTgl = String(normalizeSheetDate(a.tanggal) || a.tanggal || '').trim().slice(0, 10);
          const aSt = String(a.status || 'Pending').trim().toLowerCase();
          return aNim === sNim && aTgl === todayISO && aSt !== 'ditolak' && aSt !== 'rejected';
        });
        if (hasActivePermitToday) return;

        const sLogsToday = logs.filter(l => String(normalizeSheetDate(l.tanggal) || l.tanggal || '').slice(0, 10) === todayISO && String(l.nim || '').trim() === sNim);
        const hasIn = sLogsToday.find(l => String(l.tipe || '').trim().toUpperCase() === 'IN');
        const hasOut = sLogsToday.find(l => String(l.tipe || '').trim().toUpperCase() === 'OUT');

        if (!hasIn) {
          // Belum absen masuk -> tampilkan pengingat masuk
          reminders.push({ student: s, type: 'BELUM_MASUK', jamMasuk: '' });
        } else if (hasIn && !hasOut && isPastClockOutGrace) {
          // Sudah absen masuk, tapi sudah lewat 30 menit dari jam pulang dan belum Clock OUT -> tampilkan pengingat pulang + kirim email otomatis
          reminders.push({ student: s, type: 'BELUM_PULANG', jamMasuk: hasIn.waktu || '' });
          triggerAutoOverdueClockOutEmail(s, hasIn.waktu || '', todayISO);
        }
        // Jika sudah absen masuk (dan belum lewat 30 mnt jam pulang) ATAU sudah lengkap IN & OUT -> tidak masuk daftar pengingat!
      });

      if (countBadge) {
        countBadge.innerText = `${reminders.length} Siswa`;
        countBadge.className = reminders.length > 0
          ? "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-amber-200/80 tabular-nums"
          : "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 tabular-nums";
      }

      if (reminders.length === 0) {
        const emptyTitle = isPastClockOutGrace
          ? "Semua Siswa Sudah Lengkap Presensi Hari Ini"
          : "Semua Siswa Sudah Absen Masuk Hari Ini";
        const emptySub = isPastClockOutGrace
          ? "Tidak ada siswa PKL yang perlu diingatkan saat ini."
          : `Pengingat pulang otomatis muncul 30 menit setelah jam pulang (${isSaturday ? 'Sabtu 12:30 WIB' : '16:30 WIB'}).`;
        container.innerHTML = `
          <div class="py-6 px-4 text-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p class="text-xs font-bold text-[#059669]">${emptyTitle}</p>
            <p class="text-[11px] text-[#64748B] mt-0.5">${emptySub}</p>
          </div>
        `;
        return;
      }

      container.innerHTML = reminders.map(r => {
        const s = r.student;
        const safeNimAttr = escapeJsAttr(s.nim || '');
        const safeJamAttr = escapeJsAttr(r.jamMasuk || '');
        const initials = escapeHtml((s.nama || 'P').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase());
        const statusPill = r.type === 'BELUM_MASUK'
          ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-amber-200/80 whitespace-nowrap"><i data-lucide="alert-circle" class="w-3 h-3"></i> Belum Absen Masuk</span>`
          : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#DC2626] border border-red-200/80 whitespace-nowrap"><i data-lucide="clock" class="w-3 h-3"></i> Belum Pulang +30 mnt (IN: ${escapeHtml(r.jamMasuk)})</span>`;

        return `
          <div class="p-3 sm:px-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-full bg-[#0F1B35] text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                ${initials}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <p class="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate">${escapeHtml(s.nama || '-')}</p>
                  <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB]">#${escapeHtml(s.nim || '-')}</span>
                  ${statusPill}
                </div>
                <p class="text-[11px] text-[#64748B] truncate mt-0.5">${escapeHtml(s.instansi || '-')}${s.phone && s.phone !== '-' ? ' • WA: ' + escapeHtml(s.phone) : ''}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 flex-shrink-0">
              <button type="button" onclick="sendEmailAttendanceReminder('${safeNimAttr}', '${r.type}', '${safeJamAttr}', this)" class="h-8 px-3 rounded-full bg-[#EFF6FF] hover:bg-blue-100 text-[#1d4ed8] border border-blue-200/80 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap disabled:opacity-60" title="Kirim pengingat otomatis via Email (Gratis)">
                <i data-lucide="mail" class="w-3.5 h-3.5"></i>
                <span>Email</span>
              </button>
              <button type="button" onclick="sendWaAttendanceReminder('${safeNimAttr}', '${r.type}', '${safeJamAttr}')" class="flex-1 sm:flex-none h-8 px-3.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] active:scale-95 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer whitespace-nowrap">
                <i data-lucide="send" class="w-3.5 h-3.5"></i>
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        `;
      }).join('');

      if (window.lucide) lucide.createIcons();
    }

    async function handleApprovePermit(izinId, newStatus, btnEl, tanggalTarget, nimTarget) {
      let approvals = getInboxApprovals();
      const targetIdStr = String(izinId || '').trim();
      const targetTglStr = String(tanggalTarget || '').trim().slice(0, 10);
      const targetNimStr = String(nimTarget || '').trim();

      // Cocokkan izinId + tanggal (agar pengajuan di hari yang sama tidak tertukar!)
      let idx = approvals.findIndex(a => {
        const aId = String(a.izinId || '').trim();
        const aTgl = String(normalizeSheetDate(a.tanggal) || a.tanggal || '').trim().slice(0, 10);
        const aNim = String(a.nim || '').trim();
        return aId === targetIdStr && (!targetTglStr || aTgl === targetTglStr) && (!targetNimStr || aNim === targetNimStr);
      });
      if (idx === -1) {
        idx = approvals.findIndex(a => String(a.izinId || '').trim() === targetIdStr);
      }
      if (idx === -1) {
        showAppToast("Data Tidak Ditemukan", "ID pengajuan tidak ditemukan. Memuat ulang data terbaru...", "warning");
        syncDataFromDatabase(false);
        return;
      }

      const item = approvals[idx];
      const sessionToken = getAuthSessionToken();
      if (!sessionToken) {
        showAppAlert("Sesi autentikasi Admin belum aktif atau sudah kedaluwarsa. Silakan login ulang sebagai HRD Admin agar persetujuan tersimpan ke database.", "Sesi Admin Diperlukan", "warning");
        showLoginModal('admin');
        return;
      }

      const oldHtml = btnEl ? btnEl.innerHTML : '';
      const parentWrap = btnEl ? btnEl.parentElement : null;
      const siblingBtns = parentWrap ? Array.from(parentWrap.querySelectorAll('button')) : [];
      siblingBtns.forEach(b => { b.disabled = true; });
      if (btnEl) {
        btnEl.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Menyimpan...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'approve_izin',
            izinId: targetIdStr,
            nim: String(item.nim || '').trim(),
            tanggal: item.tanggal || '',
            status: newStatus,
            approvedBy: currentUser.nama || 'HRD Admin',
            sessionToken: sessionToken,
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });

        let result = null;
        try { result = await res.json(); } catch (e) {}

        if (res.status === 401 || (result && (result.code === 'UNAUTHORIZED' || String(result.message || '').toLowerCase().includes('akses ditolak')))) {
          showAppAlert(
            (result && result.message) || "Sesi login Admin sudah kedaluwarsa. Silakan login ulang sebagai HRD Admin lalu coba lagi.",
            "Sesi Admin Kedaluwarsa",
            "warning"
          );
          if (btnEl) btnEl.innerHTML = oldHtml;
          siblingBtns.forEach(b => { b.disabled = false; });
          if (window.lucide) lucide.createIcons();
          return;
        }

        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert(
            (result && result.message) || `Gagal menyimpan status ke database (HTTP ${res.status}). Silakan coba lagi.`,
            "Gagal Menyimpan Persetujuan",
            "error"
          );
          if (btnEl) btnEl.innerHTML = oldHtml;
          siblingBtns.forEach(b => { b.disabled = false; });
          if (window.lucide) lucide.createIcons();
          return;
        }

        // Hanya perbarui state lokal setelah database benar-benar mengonfirmasi sukses
        item.status = newStatus;
        item.approvedBy = currentUser.nama || 'HRD Admin';
        item.approvedAt = new Date().toLocaleDateString('id-ID');
        localStorage.setItem('pkl_inbox_approvals', JSON.stringify(approvals));

        renderInboxApprovals();
        renderRekapTable();
        renderDashboardStats();
        showAppToast("Status Izin Tersimpan", `Pengajuan dari ${item.nama} berhasil ${newStatus === 'Disetujui' ? 'disetujui' : 'ditolak'} dan tersimpan di database.`, newStatus === 'Disetujui' ? 'success' : 'info');
      } catch (err) {
        console.error('GAS approve sync error:', err);
        showAppAlert("Gagal terhubung ke server untuk menyimpan persetujuan: " + err.message, "Koneksi Bermasalah", "error");
        if (btnEl) btnEl.innerHTML = oldHtml;
        siblingBtns.forEach(b => { b.disabled = false; });
        if (window.lucide) lucide.createIcons();
      }
    }

