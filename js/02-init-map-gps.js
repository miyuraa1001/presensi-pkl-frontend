    // --- 3. INISIALISASI HALAMAN ---
    document.addEventListener('DOMContentLoaded', () => {
      // Pembersihan otomatis data dummy/palsu lama dari localStorage browser
      try {
        const dummyNims = ['210103045', '210103050', '220401012', '210103061', '12345678'];
        const dummyNames = ['Budi Santoso', 'Rizky Pratama', 'Siti Nurhaliza', 'Dimas Setiawan', 'Andi Pratama'];

        // Bersihkan logs presensi dummy
        const pLogs = localStorage.getItem('pkl_logs_presensi');
        if (pLogs) {
          const parsed = JSON.parse(pLogs);
          if (Array.isArray(parsed)) {
            const filtered = parsed.filter(l => !dummyNims.includes(l.nim) && !dummyNames.includes(l.nama) && !(l.logId && l.logId.includes('202510')) && !(l.logId && l.logId.includes('210103045')));
            localStorage.setItem('pkl_logs_presensi', JSON.stringify(filtered));
          }
        }

        // Bersihkan logs izin dummy
        const iLogs = localStorage.getItem('pkl_logs_izin');
        if (iLogs) {
          const parsedI = JSON.parse(iLogs);
          if (Array.isArray(parsedI)) {
            const filteredI = parsedI.filter(i => !dummyNims.includes(i.nim) && !dummyNames.includes(i.nama));
            localStorage.setItem('pkl_logs_izin', JSON.stringify(filteredI));
          }
        }

        // Bersihkan inbox approvals dummy
        const inb = localStorage.getItem('pkl_inbox_approvals');
        if (inb) {
          const parsedInb = JSON.parse(inb);
          if (Array.isArray(parsedInb)) {
            const filteredInb = parsedInb.filter(a => !dummyNims.includes(a.nim) && !dummyNames.includes(a.nama));
            localStorage.setItem('pkl_inbox_approvals', JSON.stringify(filteredInb));
          }
        }

        // Bersihkan students list dummy
        const sList = localStorage.getItem('pkl_students_list');
        if (sList) {
          const parsedS = JSON.parse(sList);
          if (Array.isArray(parsedS)) {
            const filteredS = parsedS.filter(s => !dummyNims.includes(s.nim) && !dummyNames.includes(s.nama));
            if (filteredS.length > 0) {
              localStorage.setItem('pkl_students_list', JSON.stringify(filteredS));
            } else {
              localStorage.setItem('pkl_students_list', JSON.stringify(DEFAULT_STUDENTS));
            }
          }
        }

        if (localStorage.getItem('pkl_nama') === 'Budi Santoso' || localStorage.getItem('pkl_nama') === 'Andi Pratama') {
          localStorage.removeItem('pkl_nama');
          localStorage.removeItem('pkl_nim');
          localStorage.removeItem('pkl_username');
        }
      } catch(e) {}

      lucide.createIcons();
      applyUserRoleUI();
      updateProfileDisplay();
      checkLoginSession();
      initDates();
      initLiveMap();
      checkGPS(false);
      setInterval(updateLiveClock, 1000);
      updateLiveClock();
      setInterval(updateOnlineAttendanceUI, 1000);
      updateOnlineAttendanceUI();
      renderDashboardStats();
      renderRekapTable();

      // Sinkronkan data real langsung dari Google Sheets / Database backend
      syncDataFromDatabase(false);
    });

    // --- 3.1 REAL INTERACTIVE MAP (LEAFLET + OPENSTREETMAP) ---
    function initLiveMap() {
      const mapContainer = document.getElementById('live-geofence-map');
      if (!mapContainer || liveMap) return;

      try {
        liveMap = L.map('live-geofence-map', {
          center: [workshopConfig.lat, workshopConfig.lng],
          zoom: 17,
          zoomControl: false,
          attributionControl: false
        });

        // OpenStreetMap Tile Layer Resmi & Gratis (Jalanan Nyata Bandar Lampung)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        }).addTo(liveMap);

        // Zoom Controls di sudut kiri bawah
        L.control.zoom({ position: 'bottomleft' }).addTo(liveMap);

        // Custom Icon Daihatsu Workshop (Pin Merah dengan Logo Daihatsu)
        const workshopIcon = L.divIcon({
          className: 'custom-workshop-icon',
          html: `
            <div style="background-color: #dc2626; color: white; width: 36px; height: 36px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(220,38,38,0.45); border: 2.5px solid white;">
              <div style="transform: rotate(45deg); width: 22px; height: 22px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; padding: 2px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,0.15);">
                <img src="Image/Logo-PWA.png" style="width: 100%; height: 100%; object-fit: contain;" alt="Daihatsu">
              </div>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          popupAnchor: [0, -34]
        });

        const activeBranch = getBranchConfig(currentUser.cabang);
        const workshopPopupHtml = `
            <div style="font-family: inherit; font-size: 11.5px; line-height: 1.4;">
              <strong style="color: #dc2626; font-size: 12.5px; display: block; margin-bottom: 2px;">${escapeHtml(activeBranch.name)}</strong>
              <span style="color: #334155; display: block;">${escapeHtml(activeBranch.address)}</span>
              <span style="color: #64748b; font-size: 10.5px; display: block; margin-top: 4px; font-weight: 600;">Radius Geofence: ${escapeHtml(workshopConfig.radiusMeters || activeBranch.radiusMeters)} meter</span>
            </div>
          `;

        workshopMarker = L.marker([workshopConfig.lat, workshopConfig.lng], { icon: workshopIcon })
          .addTo(liveMap)
          .bindPopup(workshopPopupHtml, { minWidth: 215, maxWidth: 260, autoPanPaddingTopLeft: [12, 48], autoPanPaddingBottomRight: [12, 16] });

        // Lingkaran Radius Geofence (150m)
        geofenceCircle = L.circle([workshopConfig.lat, workshopConfig.lng], {
          radius: workshopConfig.radiusMeters,
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.18,
          weight: 2,
          dashArray: '5, 5'
        }).addTo(liveMap).bindPopup(`Radius Geofence: ${workshopConfig.radiusMeters} meter`);

        // Custom User Location Pin Marker (Blue dot with pulse animation)
        const userDotIcon = L.divIcon({
          className: 'user-pulse-marker',
          html: `
            <div style="width: 14px; height: 14px; border-radius: 50%; background: #2563eb; border: 2.5px solid #ffffff; box-shadow: 0 2px 6px rgba(37,99,235,0.6);"></div>
          `,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });

        userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userDotIcon })
          .addTo(liveMap)
          .bindPopup(`
            <div style="font-family: inherit; font-size: 11.5px; line-height: 1.4;">
              <strong style="color: #1d4ed8; display: block; margin-bottom: 2px;">Posisi Anda Saat Ini</strong>
              Jarak ke Bengkel: <b>${userLocation.distance} meter</b>
            </div>
          `, { minWidth: 195, maxWidth: 250, autoPanPaddingTopLeft: [12, 48], autoPanPaddingBottomRight: [12, 16] });

        updateMapPositions();
      } catch (err) {
        console.warn("Leaflet map initialization warning:", err);
      }
    }

    function updateMapPositions() {
      if (!liveMap) return;

      // Update Workshop Marker, Popup Cabang Aktif & Circle
      if (workshopMarker) {
        workshopMarker.setLatLng([workshopConfig.lat, workshopConfig.lng]);
        const curBranch = getBranchConfig(currentUser.cabang);
        workshopMarker.setPopupContent(`
          <div style="font-family: inherit; font-size: 11.5px; line-height: 1.4;">
            <strong style="color: #dc2626; font-size: 12.5px; display: block; margin-bottom: 2px;">${escapeHtml(curBranch.name)}</strong>
            <span style="color: #334155; display: block;">${escapeHtml(curBranch.address)}</span>
            <span style="color: #64748b; font-size: 10.5px; display: block; margin-top: 4px; font-weight: 600;">Radius Geofence: ${escapeHtml(workshopConfig.radiusMeters || curBranch.radiusMeters)} meter</span>
          </div>
        `);
      }

      if (geofenceCircle) {
        geofenceCircle.setLatLng([workshopConfig.lat, workshopConfig.lng]);
        geofenceCircle.setRadius(workshopConfig.radiusMeters);
        geofenceCircle.setPopupContent(`Radius Geofence: ${escapeHtml(workshopConfig.radiusMeters)} meter`);

        // Hijau jika dalam radius, Merah jika di luar
        if (userLocation.isInside) {
          geofenceCircle.setStyle({ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.18 });
        } else {
          geofenceCircle.setStyle({ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.22 });
        }
      }

      // Update User Marker
      if (userMarker) {
        userMarker.setLatLng([userLocation.lat, userLocation.lng]);
        userMarker.setPopupContent(`
          <div style="font-family: inherit; font-size: 11px; line-height: 1.4;">
            <strong style="color: #2563eb;">Posisi Anda Saat Ini</strong><br>
            Jarak: <b>${userLocation.distance} meter</b><br>
            Akurasi GPS: &plusmn;${userLocation.accuracy} m<br>
            Status: <b style="color: ${userLocation.isInside ? '#16a34a' : '#dc2626'};">${userLocation.isInside ? 'Dalam Radius Bengkel' : 'Di Luar Radius Bengkel'}</b>
          </div>
        `);
      }

      // Fit bounds agar Workshop dan Posisi User terlihat berdampingan
      try {
        const bounds = L.latLngBounds([
          [workshopConfig.lat, workshopConfig.lng],
          [userLocation.lat, userLocation.lng]
        ]);
        liveMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
      } catch (e) {
        liveMap.setView([workshopConfig.lat, workshopConfig.lng], 16);
      }
    }

    function recenterMap() {
      if (!liveMap) return;
      liveMap.setView([userLocation.lat, userLocation.lng], 17, { animate: true });
      if (userMarker) userMarker.openPopup();
    }

    function focusOnWorkshop() {
      if (!liveMap) return;
      liveMap.setView([workshopConfig.lat, workshopConfig.lng], 17, { animate: true });
      if (workshopMarker) workshopMarker.openPopup();
    }

    function initDates() {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const todayISO = `${yyyy}-${mm}-${dd}`;

      const izinTanggalInput = document.getElementById('izin-tanggal');
      if (izinTanggalInput) izinTanggalInput.value = todayISO;

      const bannerDate = document.getElementById('banner-date');
      const todayFullDate = document.getElementById('today-full-date');
      const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      const formatted = now.toLocaleDateString('id-ID', options);
      if (bannerDate) bannerDate.innerText = formatted;
      if (todayFullDate) todayFullDate.innerText = formatted;
    }

    function toggleSidebar(open) {
      // Kept for backward compatibility
    }

    function updateProfileDisplay() {
      const isAdm = currentUserRole === 'admin';
      document.getElementById('user-display-name').innerText = currentUser.nama;
      document.getElementById('user-display-nim').innerText = (isAdm ? 'NPK: ' : 'NIM: ') + (currentUser.nim || '-');
      
      const printMeta = document.getElementById('print-user-meta');
      if (printMeta) {
        printMeta.innerText = isAdm
          ? `Pembimbing: ${currentUser.nama} | NPK: ${currentUser.nim} | Divisi: ${currentUser.jurusan}`
          : `Nama: ${currentUser.nama} | NPK/NISN: ${currentUser.nim} | Divisi/Jurusan: ${currentUser.jurusan}`;
      }

      const printNama = document.getElementById('print-nama');
      if (printNama) printNama.innerText = currentUser.nama;
      const printNim = document.getElementById('print-nim');
      if (printNim) printNim.innerText = currentUser.nim;
      const printInstansi = document.getElementById('print-instansi');
      if (printInstansi) printInstansi.innerText = currentUser.instansi;
      const printJurusan = document.getElementById('print-jurusan');
      if (printJurusan) printJurusan.innerText = currentUser.jurusan;
      const printSignStudent = document.getElementById('print-sign-student');
      if (printSignStudent) printSignStudent.innerText = currentUser.nama;
      const printSignNim = document.getElementById('print-sign-nim');
      if (printSignNim) printSignNim.innerText = currentUser.nim;

      // Avatar & Inisial Handling (Topbar + Settings Overview + Settings Edit)
      const initials = currentUser.nama ? currentUser.nama.split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() : (isAdm ? 'HR' : 'M');
      const topbarInitials = document.getElementById('topbar-avatar-initials');
      const topbarImg = document.getElementById('topbar-avatar-img');
      const settingsInitials = document.getElementById('settings-avatar-initials');
      const settingsImg = document.getElementById('settings-avatar-img');
      const infoInitials = document.getElementById('info-avatar-initials');
      const infoImg = document.getElementById('info-avatar-img');
      const btnDeleteAvatar = document.getElementById('btn-delete-avatar');

      if (topbarInitials) topbarInitials.innerText = initials;
      if (settingsInitials) settingsInitials.innerText = initials;
      if (infoInitials) infoInitials.innerText = initials;

      const resolvedFoto = normalizeDriveImageUrl(currentUser.foto);
      if (resolvedFoto) {
        const setupAvatarImg = (imgEl, initEl) => {
          if (!imgEl) return;
          imgEl.onerror = function() {
            this.classList.add('hidden');
            if (initEl) initEl.classList.remove('hidden');
          };
          imgEl.src = resolvedFoto;
          imgEl.classList.remove('hidden');
          if (initEl) initEl.classList.add('hidden');
        };
        setupAvatarImg(topbarImg, topbarInitials);
        setupAvatarImg(settingsImg, settingsInitials);
        setupAvatarImg(infoImg, infoInitials);
        if (btnDeleteAvatar) btnDeleteAvatar.classList.remove('hidden');
      } else {
        if (topbarImg) topbarImg.classList.add('hidden');
        if (topbarInitials) topbarInitials.classList.remove('hidden');

        if (settingsImg) settingsImg.classList.add('hidden');
        if (settingsInitials) settingsInitials.classList.remove('hidden');

        if (infoImg) infoImg.classList.add('hidden');
        if (infoInitials) infoInitials.classList.remove('hidden');

        if (btnDeleteAvatar) btnDeleteAvatar.classList.add('hidden');
      }

      // Display Info Card Elements (Settings Screen A)
      const infoNama = document.getElementById('info-profile-nama');
      if (infoNama) infoNama.innerText = currentUser.nama || '-';
      const infoNim = document.getElementById('info-profile-nim');
      if (infoNim) infoNim.innerText = (currentUser.nim && currentUser.nim !== '-') ? currentUser.nim : '-';
      const infoInstansi = document.getElementById('info-profile-instansi');
      const infoJurusan = document.getElementById('info-profile-jurusan');
      const infoCabang = document.getElementById('info-profile-cabang');
      const infoPhone = document.getElementById('info-profile-phone');
      const infoEmail = document.getElementById('info-profile-email');
      const currentBranch = getBranchConfig(currentUser.cabang);

      if (isAdm) {
        if (infoInstansi) infoInstansi.innerText = currentUser.divisi || 'Human Capital & General Affair';
        if (infoJurusan) infoJurusan.innerText = currentUser.jabatan || 'HRD & Personalia (PIC PKL)';
        if (infoCabang) infoCabang.innerText = currentUser.cabang || 'Semua Cabang (Pusat)';
        if (infoPhone) infoPhone.innerText = (currentUser.phone && currentUser.phone !== '-') ? currentUser.phone : '-';
        if (infoEmail) infoEmail.innerText = (currentUser.email && currentUser.email !== '-') ? currentUser.email : '-';
      } else {
        if (infoInstansi) infoInstansi.innerText = currentUser.instansi || '-';
        if (infoJurusan) infoJurusan.innerText = currentUser.jurusan || '-';
        if (infoCabang) infoCabang.innerText = currentBranch.name;
        if (infoPhone) infoPhone.innerText = currentUser.phone || '-';
        if (infoEmail) infoEmail.innerText = currentUser.email || '-';
      }

      // Adaptasi Informasi Profil Khusus Admin vs Anak PKL
      const infoTitle = document.getElementById('info-card-title');
      const infoIcon = document.getElementById('info-card-icon');
      const infoRolePill = document.getElementById('info-profile-role-badge');
      const infoSubrolePill = document.getElementById('info-profile-sub-badge');
      const infoNimLabel = document.getElementById('info-profile-nim-label');
      const infoLblCol1 = document.getElementById('info-profile-lbl-col1');
      const infoLblCol2 = document.getElementById('info-profile-lbl-col2');
      const infoLblCol3 = document.getElementById('info-profile-lbl-col3');
      const infoTagCol3 = document.getElementById('info-profile-tag-col3');

      const editTitle = document.getElementById('edit-profile-header-title');
      const editSub = document.getElementById('edit-profile-header-sub');
      const editAvatarTitle = document.getElementById('edit-profile-avatar-title');
      const editLblNama = document.getElementById('edit-profile-lbl-nama');
      const editLblNim = document.getElementById('edit-profile-lbl-nim');
      const editLblInstansi = document.getElementById('edit-profile-lbl-instansi');
      const editLblJurusan = document.getElementById('edit-profile-lbl-jurusan');
      const editLblPhone = document.getElementById('edit-profile-lbl-phone');
      const editLblEmail = document.getElementById('edit-profile-lbl-email');

      if (isAdm) {
        if (infoTitle) infoTitle.innerText = "Informasi Profil Pembimbing & HRD";
        if (infoIcon) infoIcon.setAttribute('data-lucide', 'briefcase');
        if (infoRolePill) {
          infoRolePill.innerText = currentUser.roleAkses || "Super Admin HRD";
          infoRolePill.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/30";
        }
        if (infoSubrolePill) infoSubrolePill.innerText = "PT Astra International Tbk - Daihatsu";
        if (infoNimLabel) infoNimLabel.innerText = "NPK / ID Karyawan:";
        if (infoLblCol1) infoLblCol1.innerText = "Divisi / Bagian";
        if (infoLblCol2) infoLblCol2.innerText = "Jabatan Resmi";
        if (infoLblCol3) infoLblCol3.innerText = "Wilayah Penugasan";
        if (infoTagCol3) infoTagCol3.innerText = "Astra Daihatsu";

        if (editTitle) editTitle.innerText = "Edit Profil Administrator & HRD";
        if (editSub) editSub.innerText = "Ubah identitas resmi pembimbing PKL (sinkron otomatis ke database sheet Admin)";
        if (editAvatarTitle) editAvatarTitle.innerText = "Foto Profil Pembimbing / HRD";
        if (editLblNama) editLblNama.innerHTML = `Nama Lengkap HRD / Pembimbing <span class="text-red-500">*</span>`;
        if (editLblNim) editLblNim.innerText = "NPK / ID Karyawan";
        if (editLblInstansi) editLblInstansi.innerText = "Divisi / Bagian Kerja";
        if (editLblJurusan) editLblJurusan.innerText = "Jabatan Resmi (PIC PKL)";
        if (editLblPhone) editLblPhone.innerText = "No. WhatsApp HRD";
        if (editLblEmail) editLblEmail.innerText = "Email Resmi Daihatsu";
      } else {
        if (infoTitle) infoTitle.innerText = "Informasi Peserta PKL";
        if (infoIcon) infoIcon.setAttribute('data-lucide', 'user-check');
        if (infoRolePill) {
          infoRolePill.innerText = "Siswa PKL Teknisi";
          infoRolePill.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400/20 text-cyan-200 border border-cyan-300/30";
        }
        if (infoSubrolePill) infoSubrolePill.innerText = "Workshop Astra Daihatsu";
        if (infoNimLabel) infoNimLabel.innerText = "NPK / NISN:";
        if (infoLblCol1) infoLblCol1.innerText = "Asal Sekolah / Instansi";
        if (infoLblCol2) infoLblCol2.innerText = "Divisi / Posisi / Jurusan";
        if (infoLblCol3) infoLblCol3.innerText = "Penempatan Praktik (PKL)";
        if (infoTagCol3) infoTagCol3.innerText = "Cabang Resmi";

        if (editTitle) editTitle.innerText = "Edit Profil Peserta PKL";
        if (editSub) editSub.innerText = "Ubah identitas dan foto profil siswa PKL";
        if (editAvatarTitle) editAvatarTitle.innerText = "Foto Profil Peserta PKL";
        if (editLblNama) editLblNama.innerHTML = `Nama Lengkap Siswa <span class="text-red-500">*</span>`;
        if (editLblNim) editLblNim.innerText = "NPK / NISN";
        if (editLblInstansi) editLblInstansi.innerText = "Asal Sekolah / Instansi (Opsional)";
        if (editLblJurusan) editLblJurusan.innerText = "Divisi / Posisi / Jurusan (Opsional)";
        if (editLblPhone) editLblPhone.innerText = "No. WhatsApp Siswa";
        if (editLblEmail) editLblEmail.innerText = "Alamat Email";
      }

      const branchSel = document.getElementById('cfg-branch-select');
      if (branchSel && currentUser.cabang) branchSel.value = currentUser.cabang;
      const branchHint = document.getElementById('cfg-branch-address-hint');
      if (branchHint) branchHint.innerText = `Alamat: ${currentBranch.address}`;

      const cfgNama = document.getElementById('cfg-nama');
      if (cfgNama) cfgNama.value = currentUser.nama;
      const cfgNim = document.getElementById('cfg-nim');
      if (cfgNim) cfgNim.value = (currentUser.nim && currentUser.nim !== '-') ? currentUser.nim : '';
      const cfgInstansi = document.getElementById('cfg-instansi');
      if (cfgInstansi) cfgInstansi.value = currentUser.instansi;
      const cfgJurusan = document.getElementById('cfg-jurusan');
      if (cfgJurusan) cfgJurusan.value = currentUser.jurusan;
      const cfgScript = document.getElementById('cfg-script-url');
      if (cfgScript) cfgScript.value = currentUser.apiUrl;
      const cfgSecret = document.getElementById('cfg-script-secret');
      if (cfgSecret) cfgSecret.value = currentUser.apiSecret;
      const cfgGps = document.getElementById('cfg-gps-mode');
      if (cfgGps) cfgGps.value = currentUser.gpsMode;

      // Workshop Settings Inputs
      const cfgWLat = document.getElementById('cfg-workshop-lat');
      if (cfgWLat) cfgWLat.value = workshopConfig.lat;
      const cfgWLng = document.getElementById('cfg-workshop-lng');
      if (cfgWLng) cfgWLng.value = workshopConfig.lng;
      const cfgWRad = document.getElementById('cfg-workshop-radius');
      if (cfgWRad) cfgWRad.value = workshopConfig.radiusMeters;
      const radDisplay = document.getElementById('radius-val-display');
      if (radDisplay) radDisplay.innerText = workshopConfig.radiusMeters + ' meter';
      if (typeof updateRadiusPresetActiveUI === 'function') updateRadiusPresetActiveUI(workshopConfig.radiusMeters);

      // Dashboard Labels
      const lblCoords = document.getElementById('lbl-workshop-coords');
      if (lblCoords) lblCoords.innerText = `${workshopConfig.lat.toFixed(4)}, ${workshopConfig.lng.toFixed(4)}`;
      const lblRad = document.getElementById('lbl-workshop-radius');
      if (lblRad) lblRad.innerText = `${workshopConfig.radiusMeters} meter`;

      updateWatermarkLabels();
    }

    function updateLiveClock() {
      updateWatermarkLabels();
    }

    function updateWatermarkLabels() {
      const isClockIn = activeAttendanceType === 'IN';
      
      const badge = document.getElementById('wm-badge');
      if (badge) {
        badge.innerText = isClockIn ? 'CLOCK IN' : 'CLOCK OUT';
        badge.className = isClockIn 
          ? 'px-2 py-0.5 rounded text-[8.5px] font-black bg-emerald-500 text-white tracking-wider'
          : 'px-2 py-0.5 rounded text-[8.5px] font-black bg-red-600 text-white tracking-wider';
      }

      const userTag = document.getElementById('wm-user-tag');
      if (userTag) {
        const nimText = (currentUser.nim && currentUser.nim !== '-') ? ` (${currentUser.nim})` : '';
        const radStatus = userLocation.isInside ? `Radius: ${Math.round(userLocation.distance)}m Valid` : `Luar Radius: ${Math.round(userLocation.distance)}m`;
        userTag.innerText = `${currentUser.nama}${nimText} • ${radStatus}`;
      }

      const geoTitle = document.getElementById('wm-geo-title');
      if (geoTitle) {
        geoTitle.innerText = realLocationData.title || 'Kecamatan Tanjung Karang Pusat, Lampung, Indonesia';
      }

      const geoAddr = document.getElementById('wm-geo-address');
      if (geoAddr) {
        const pc = realLocationData.plusCode ? `${realLocationData.plusCode.toUpperCase()}, ` : '';
        geoAddr.innerText = `${pc}${realLocationData.address}`;
      }

      const geoCoords = document.getElementById('wm-geo-coords');
      if (geoCoords) {
        geoCoords.innerText = `Lat ${userLocation.lat.toFixed(6)}° Long ${userLocation.lng.toFixed(6)}°`;
      }

      const geoTime = document.getElementById('wm-geo-time');
      if (geoTime) {
        geoTime.innerText = formatGpsTimestamp(new Date());
      }

      const clockAddrEl = document.getElementById('clock-flow-address-text');
      if (clockAddrEl && realLocationData.address) {
        const pc = realLocationData.plusCode ? `${realLocationData.plusCode.toUpperCase()}, ` : '';
        clockAddrEl.innerText = `${pc}${realLocationData.address} (${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(7)})`;
      }
    }

    // --- 4. FORMULA HAVERSINE SESUAI PRD SEKSI 2 & 4.1 ---
    function calculateHaversine(lat1, lon1, lat2, lon2) {
      const R = 6371000; // Radius bumi dalam meter (PRD Seksi 2)
      const rad = Math.PI / 180;
      const dLat = (lat2 - lat1) * rad;
      const dLon = (lon2 - lon1) * rad;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return Math.round(R * c);
    }

    function checkGPS(manualAlert = false) {
      // Gunakan Sensor GPS Asli Perangkat (Strict High-Accuracy Geolocation)
      if (!navigator.geolocation) {
        showAppAlert("Browser atau perangkat tidak mendukung sensor Geolocation.", "Sensor GPS Tidak Tersedia", "error");
        updateRadiusUI(userLocation.distance, userLocation.isInside);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          userLocation.lat = pos.coords.latitude;
          userLocation.lng = pos.coords.longitude;
          userLocation.accuracy = Math.round(pos.coords.accuracy);

          // Muat Satellite Tile & Reverse Geocode Alamat Riil
          loadSatelliteTile(userLocation.lat, userLocation.lng);
          fetchRealAddress(userLocation.lat, userLocation.lng);

          const dist = calculateHaversine(
            userLocation.lat, userLocation.lng,
            workshopConfig.lat, workshopConfig.lng
          );
          userLocation.distance = dist;

          // Toleransi Cerdas Sensor Smartphone di Dalam Bengkel/Gedung Baja:
          const accuracyBuffer = Math.min(25, Math.round(userLocation.accuracy / 2));
          const effectiveDist = Math.max(0, dist - accuracyBuffer);
          userLocation.isInside = (dist <= workshopConfig.radiusMeters) || (effectiveDist <= workshopConfig.radiusMeters);

          updateRadiusUI(dist, userLocation.isInside);
          if (manualAlert) {
            showAppAlert(
              `Posisi Anda: ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}\nPusat Bengkel: ${workshopConfig.lat.toFixed(6)}, ${workshopConfig.lng.toFixed(6)}\nJarak: ${dist} meter (Radius: ${workshopConfig.radiusMeters} m, Akurasi: ±${userLocation.accuracy}m).`,
              "GPS Terkunci",
              "success"
            );
          }
        },
        (err) => {
          console.warn("Sensor GPS gagal membaca posisi:", err);
          if (manualAlert) {
            showAppAlert(
              `Gagal membaca sinyal GPS: ${err.message}.\nPastikan izin lokasi telah diizinkan di browser Anda.`,
              "Gagal Membaca GPS",
              "error"
            );
          }
          updateRadiusUI(userLocation.distance, userLocation.isInside);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    }

    function updateRadiusUI(distance, isInside) {
      const badge = document.getElementById('radius-badge');
      const distTxt = document.getElementById('live-distance-txt');
      const camDistTxt = document.getElementById('cam-distance-text');
      const camStatusStrip = document.getElementById('camera-radius-status');
      const topbarGpsText = document.getElementById('topbar-gps-text');
      const topbarGpsPill = document.getElementById('topbar-gps-pill');
      const radiusDescTxt = document.getElementById('radius-desc-txt');
      const radiusIconBox = document.getElementById('radius-icon-box');
      const blockerCallout = document.getElementById('clock-in-blocker-callout');
      const blockerDistVal = document.getElementById('blocker-dist-val');
      const btnCaptureAction = document.getElementById('btn-capture-action');

      // Update Live Displays
      if (distTxt) distTxt.innerText = `${distance} m`;
      if (camDistTxt) camDistTxt.innerText = `${distance} m`;
      if (topbarGpsText) topbarGpsText.innerText = `Radius Workshop: ${distance} m`;
      if (blockerDistVal) blockerDistVal.innerText = `${distance}`;

      const lblUserCoords = document.getElementById('lbl-user-coords');
      const lblWorkshopCoords = document.getElementById('lbl-workshop-coords');
      const lblWorkshopRadius = document.getElementById('lbl-workshop-radius');
      if (lblUserCoords) lblUserCoords.innerText = `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`;
      if (lblWorkshopCoords) lblWorkshopCoords.innerText = `${workshopConfig.lat.toFixed(4)}, ${workshopConfig.lng.toFixed(4)}`;
      if (lblWorkshopRadius) lblWorkshopRadius.innerText = `${workshopConfig.radiusMeters} meter`;

      if (isInside) {
        // Status HIJAU (Dalam area bengkel <= radius)
        if (badge) {
          badge.className = "px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 flex items-center gap-1.5";
          badge.innerHTML = `Dalam Area Bengkel <i data-lucide="check" class="w-3.5 h-3.5"></i>`;
        }
        if (radiusDescTxt) {
          radiusDescTxt.innerText = `Anda berada di dalam radius workshop (${distance} m ≤ ${workshopConfig.radiusMeters} m).`;
        }
        if (radiusIconBox) {
          radiusIconBox.className = "w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5";
          radiusIconBox.innerHTML = `<i data-lucide="check" class="w-3 h-3"></i>`;
        }
        if (camStatusStrip) {
          camStatusStrip.className = "p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs font-bold";
          camStatusStrip.innerHTML = `<div class="flex items-center gap-2"><i data-lucide="map-pin" class="w-4 h-4 text-emerald-600"></i><span>Dalam radius workshop (${distance} m ≤ ${workshopConfig.radiusMeters} m)</span></div><span class="px-2 py-0.5 rounded-md bg-emerald-200/60 text-emerald-800 text-[10px] uppercase font-bold">Valid IN</span>`;
        }
        if (topbarGpsPill) {
          topbarGpsPill.className = "hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs whitespace-nowrap flex-shrink-0";
        }
        if (blockerCallout) {
          blockerCallout.classList.add('hidden');
        }
        if (btnCaptureAction) {
          btnCaptureAction.classList.remove('opacity-50', 'cursor-not-allowed');
          btnCaptureAction.removeAttribute('disabled');
        }
      } else {
        // Status MERAH (Di luar bengkel > radius)
        if (badge) {
          badge.className = "px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 flex items-center gap-1.5";
          badge.innerHTML = `Di Luar Bengkel <i data-lucide="x" class="w-3.5 h-3.5"></i>`;
        }
        if (radiusDescTxt) {
          radiusDescTxt.innerText = `Anda berada di luar perimeter workshop (${distance} m > ${workshopConfig.radiusMeters} m). Clock IN diblokir.`;
        }
        if (radiusIconBox) {
          radiusIconBox.className = "w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5";
          radiusIconBox.innerHTML = `<i data-lucide="x" class="w-3.5 h-3.5"></i>`;
        }
        if (camStatusStrip) {
          camStatusStrip.className = "p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 flex items-center justify-between text-xs font-bold";
          camStatusStrip.innerHTML = `<div class="flex items-center gap-2"><i data-lucide="alert-octagon" class="w-4 h-4 text-red-600"></i><span>Di luar area (${distance} m). Maks radius ${workshopConfig.radiusMeters} m!</span></div><span class="px-2 py-0.5 rounded-md bg-red-200 text-red-800 text-[10px] uppercase font-bold">Luar Area</span>`;
        }
        if (topbarGpsPill) {
          topbarGpsPill.className = "hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-xl text-[11px] font-bold bg-red-50 text-red-700 border border-red-200/80 shadow-2xs whitespace-nowrap flex-shrink-0";
        }

        // Jika user memilih Clock IN tapi di luar radius: Tampilkan peringatan pemblokir
        if (activeAttendanceType === 'IN') {
          if (blockerCallout) blockerCallout.classList.remove('hidden');
        }
      }

      // Update Online Attendance Overview Pill (Screen 1)
      const onlineGpsPill = document.getElementById('online-att-gps-status');
      if (onlineGpsPill) {
        onlineGpsPill.innerText = isInside 
          ? `Jarak: ${distance} m • Dalam Radius Bengkel` 
          : `Jarak: ${distance} m • Di Luar Radius Bengkel`;
      }

      // Update Geofence Alert in Screen 2
      const geofenceAlert = document.getElementById('clock-flow-geofence-alert');
      const geofenceMsg = document.getElementById('clock-flow-geofence-msg');
      if (geofenceAlert && geofenceMsg) {
        if (activeAttendanceType === 'IN' && !isInside) {
          geofenceAlert.className = "p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center justify-between gap-2";
          geofenceMsg.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 text-red-600 flex-shrink-0"></i><span>Di luar radius bengkel (${distance} m &gt; ${workshopConfig.radiusMeters} m).</span>`;
        } else {
          geofenceAlert.className = "p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2";
          geofenceMsg.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 flex-shrink-0"></i><span>Lokasi Valid: Terverifikasi di area workshop Astra Daihatsu (${distance} m)</span>`;
        }
        if (window.lucide) lucide.createIcons();
      }

      // Dynamic Submit Button Appearance based on radius
      const btnSubmit = document.getElementById('btn-submit-attendance');
      const btnSubmitLbl = document.getElementById('btn-submit-attendance-label');
      if (btnSubmit && btnSubmitLbl) {
        if (activeAttendanceType === 'IN' && !isInside) {
          btnSubmit.className = "w-full py-4 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white rounded-2xl font-bold text-base shadow-lg shadow-amber-600/25 transition flex items-center justify-center gap-2 cursor-pointer";
          btnSubmitLbl.innerText = `Di Luar Radius (${distance} m) - Klik Kalibrasi`;
        } else {
          btnSubmit.className = "w-full py-4 bg-[#0d59a8] hover:bg-[#0b4a8c] active:scale-[0.98] text-white rounded-2xl font-bold text-base shadow-lg shadow-blue-700/25 transition flex items-center justify-center gap-2 cursor-pointer";
          btnSubmitLbl.innerText = `Confirm ${activeAttendanceType === 'IN' ? 'Clock In' : 'Clock Out'}`;
        }
      }

      if (clockFlowMap) {
        clockFlowMap.setView([userLocation.lat, userLocation.lng], 17);
      }

      updateWatermarkLabels();
      updateMapPositions();
      lucide.createIcons();
    }

