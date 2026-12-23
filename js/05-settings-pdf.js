    // --- 11. KALIBRASI LOKASI & PENGATURAN BENGKEL (KHUSUS ADMIN) ---
    function calibrateCurrentLocation() {
      if (currentUserRole !== 'admin') {
        checkGPS(true);
        return;
      }
      if (!navigator.geolocation) {
        showAppAlert("Sensor Geolocation tidak didukung pada browser ini.", "Sensor GPS", "error");
        return;
      }

      const branchSel = document.getElementById('cfg-branch-select');
      const curBranchKey = branchSel ? branchSel.value : (currentUser.cabang || 'Ahmad Yani');
      const curBranchObj = getBranchConfig(curBranchKey);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const curLat = parseFloat(pos.coords.latitude.toFixed(6));
          const curLng = parseFloat(pos.coords.longitude.toFixed(6));
          const acc = Math.round(pos.coords.accuracy);

          const ok = await showAppConfirm(
            `Jadikan posisi GPS Anda saat ini:\n\n• Latitude: ${curLat}\n• Longitude: ${curLng}\n• Akurasi: ±${acc} meter\n\nsebagai TITIK PUSAT Workshop ${curBranchObj.name}?`,
            `Kalibrasi Titik ${curBranchObj.name}`,
            { okText: "Gunakan Titik Ini", isDanger: false }
          );
          if (ok) {
            workshopConfig.lat = curLat;
            workshopConfig.lng = curLng;
            if (DAIHATSU_BRANCHES[curBranchKey]) {
              DAIHATSU_BRANCHES[curBranchKey].lat = curLat;
              DAIHATSU_BRANCHES[curBranchKey].lng = curLng;
            }

            document.getElementById('cfg-workshop-lat').value = curLat;
            document.getElementById('cfg-workshop-lng').value = curLng;

            // Recalculate & Reset Live State
            userLocation.lat = curLat;
            userLocation.lng = curLng;
            userLocation.accuracy = acc;
            userLocation.distance = 0;
            userLocation.isInside = true;

            updateRadiusUI(0, true);
            showAppAlert(
              `Kalibrasi Berhasil!\n\nKoordinat ${curBranchObj.name} diisi dengan posisi Anda saat ini (${curLat}, ${curLng}).\n\nSilakan klik tombol "Simpan Parameter Geofencing (Sinkronkan ke Siswa)" di bawah untuk menyimpan dan menyinkronkan ke seluruh siswa cabang ini.`,
              "Kalibrasi Berhasil",
              "success"
            );
          }
        },
        (err) => {
          showAppAlert(`Gagal mengambil koordinat saat ini: ${err.message}\nPastikan GPS perangkat dan izin lokasi browser aktif.`, "Gagal GPS", "error");
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    }

    function updateRadiusPresetActiveUI(val) {
      const numVal = parseInt(val, 10);
      document.querySelectorAll('.radius-preset-btn').forEach(btn => {
        const presetVal = parseInt(btn.getAttribute('data-radius-preset'), 10);
        if (presetVal === numVal) {
          btn.className = "radius-preset-btn h-10 bg-blue-50 hover:bg-blue-100 border border-[#1d4ed8] text-xs font-bold rounded-xl text-[#1d4ed8] ring-1 ring-blue-500/20 transition active:scale-95 text-center shadow-2xs cursor-pointer tabular-nums";
        } else {
          btn.className = "radius-preset-btn h-10 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 transition active:scale-95 text-center shadow-2xs cursor-pointer tabular-nums";
        }
      });
    }

    function setRadiusPreset(val) {
      const slider = document.getElementById('cfg-workshop-radius');
      const disp = document.getElementById('radius-val-display');
      if (slider) slider.value = val;
      if (disp) disp.innerText = val + ' meter';
      updateRadiusPresetActiveUI(val);
    }

    async function resetWorkshopLocationDefault() {
      const branchSel = document.getElementById('cfg-branch-select');
      const curBranchKey = branchSel ? branchSel.value : (currentUser.cabang || 'Ahmad Yani');
      const defaultBranch = (typeof DAIHATSU_BRANCHES_DEFAULT !== 'undefined' && DAIHATSU_BRANCHES_DEFAULT[curBranchKey])
        ? DAIHATSU_BRANCHES_DEFAULT[curBranchKey]
        : DAIHATSU_BRANCHES[curBranchKey];

      const ok = await showAppConfirm(
        `Kembalikan koordinat pusat bengkel ${defaultBranch.name} ke titik default (${defaultBranch.lat}, ${defaultBranch.lng}, radius ${defaultBranch.radiusMeters}m)?`,
        "Reset Titik Bengkel",
        { okText: "Reset ke Default", isDanger: false }
      );
      if (ok) {
        if (DAIHATSU_BRANCHES[curBranchKey]) {
          DAIHATSU_BRANCHES[curBranchKey].lat = defaultBranch.lat;
          DAIHATSU_BRANCHES[curBranchKey].lng = defaultBranch.lng;
          DAIHATSU_BRANCHES[curBranchKey].radiusMeters = defaultBranch.radiusMeters;
        }

        workshopConfig.lat = defaultBranch.lat;
        workshopConfig.lng = defaultBranch.lng;
        workshopConfig.radiusMeters = defaultBranch.radiusMeters;

        localStorage.setItem('pkl_workshop_lat', defaultBranch.lat);
        localStorage.setItem('pkl_workshop_lng', defaultBranch.lng);
        localStorage.setItem('pkl_workshop_radius', defaultBranch.radiusMeters);

        document.getElementById('cfg-workshop-lat').value = defaultBranch.lat;
        document.getElementById('cfg-workshop-lng').value = defaultBranch.lng;
        document.getElementById('cfg-workshop-radius').value = defaultBranch.radiusMeters;
        document.getElementById('radius-val-display').innerText = defaultBranch.radiusMeters + ' meter';

        checkGPS(false);
        showAppToast("Reset Default", `Koordinat ${defaultBranch.name} dikembalikan ke default. Klik simpan jika ingin menyinkronkan ke cloud database.`, "info");
      }
    }

    // --- 12. PENGATURAN UMUM, PROFIL, PASSWORD & SESI AKUN ---
    function handleAvatarUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showAppAlert("Pilih file foto yang valid (JPG, PNG, atau WebP)!", "Format Tidak Didukung", "warning");
        return;
      }

      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxDim = 256;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          currentUser.foto = dataUrl;
          localStorage.setItem('pkl_foto_profil', dataUrl);
          updateProfileDisplay();
          
          // Sinkronisasi otomatis foto profil ke Google Drive melalui Vercel Proxy
          const isAdm = currentUserRole === 'admin';
          fetch('/api/presensi', {
            method: 'POST',
            mode: 'same-origin',
            cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'update_profil',
              role: isAdm ? 'admin' : 'student',
              statusRole: isAdm ? 'Admin' : 'anak PKL',
              nim: String(currentUser.nim || '').trim(),
              nama: currentUser.nama,
              username: currentUser.username || currentUser.nama,
              instansi: currentUser.instansi,
              jurusan: currentUser.jurusan,
              fotoBase64: dataUrl,
              sessionToken: getAuthSessionToken(),
              directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
            })
          }).catch(e => console.warn('GAS avatar sync:', e));

          showAppAlert(
            isAdm ? "Foto profil Admin berhasil diperbarui!" : "Foto profil peserta PKL berhasil diperbarui!",
            "Profil Diperbarui",
            "success"
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    async function deleteAvatar() {
      const ok = await showAppConfirm(
        "Hapus foto profil dan gunakan inisial nama?",
        "Hapus Foto Profil",
        { okText: "Hapus Foto", isDanger: true }
      );
      if (ok) {
        currentUser.foto = '';
        localStorage.removeItem('pkl_foto_profil');
        const fileInput = document.getElementById('avatar-file-input');
        if (fileInput) fileInput.value = '';
        updateProfileDisplay();
        showToast("Foto profil berhasil dihapus.", "info");
      }
    }

    function openEditProfilePage() {
      const isAdm = currentUserRole === 'admin';
      const cfgNama = document.getElementById('cfg-nama');
      if (cfgNama) cfgNama.value = currentUser.nama || '';
      const cfgNim = document.getElementById('cfg-nim');
      if (cfgNim) cfgNim.value = (currentUser.nim && currentUser.nim !== '-') ? currentUser.nim : '';
      const cfgInstansi = document.getElementById('cfg-instansi');
      if (cfgInstansi) cfgInstansi.value = isAdm ? (currentUser.divisi || 'Human Capital & General Affair') : (currentUser.instansi || '');
      const cfgJurusan = document.getElementById('cfg-jurusan');
      if (cfgJurusan) cfgJurusan.value = isAdm ? (currentUser.jabatan || 'HRD & Personalia (PIC PKL)') : (currentUser.jurusan || '');
      const cfgPhone = document.getElementById('cfg-phone');
      if (cfgPhone) cfgPhone.value = (currentUser.phone && currentUser.phone !== '-') ? currentUser.phone : '';
      const cfgEmail = document.getElementById('cfg-email');
      if (cfgEmail) cfgEmail.value = (currentUser.email && currentUser.email !== '-') ? currentUser.email : '';

      const mainScreen = document.getElementById('settings-main-screen');
      const editScreen = document.getElementById('settings-edit-profile-screen');
      if (mainScreen && editScreen) {
        mainScreen.classList.add('hidden');
        editScreen.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeEditProfilePage() {
      const mainScreen = document.getElementById('settings-main-screen');
      const editScreen = document.getElementById('settings-edit-profile-screen');
      const pwdScreen = document.getElementById('settings-change-password-screen');
      if (mainScreen) {
        if (editScreen) editScreen.classList.add('hidden');
        if (pwdScreen) pwdScreen.classList.add('hidden');
        mainScreen.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.lucide) lucide.createIcons();
      }
    }

    function openChangePasswordPage() {
      const isAdm = currentUserRole === 'admin';
      const oldInput = document.getElementById('cfg-old-pwd');
      const newInput = document.getElementById('cfg-new-pwd');
      const confirmInput = document.getElementById('cfg-confirm-pwd');
      const tipsEl = document.getElementById('pwd-tips-text');
      if (oldInput) { oldInput.value = ''; oldInput.type = 'password'; }
      if (newInput) {
        newInput.value = '';
        newInput.type = 'password';
        newInput.placeholder = isAdm ? 'Masukkan kata sandi baru (bebas panjang karakter)' : 'Minimal 6 karakter';
      }
      if (confirmInput) { confirmInput.value = ''; confirmInput.type = 'password'; }
      if (tipsEl) {
        tipsEl.innerText = isAdm
          ? 'Sebagai HRD Admin, Anda bebas menentukan panjang kata sandi sesuai kebutuhan operasional. Jangan bagikan kata sandi Anda kepada orang lain.'
          : 'Gunakan minimal 6 karakter kombinasi huruf & angka, dan jangan bagikan kata sandi Anda kepada orang lain.';
      }

      const mainScreen = document.getElementById('settings-main-screen');
      const editScreen = document.getElementById('settings-edit-profile-screen');
      const pwdScreen = document.getElementById('settings-change-password-screen');
      if (mainScreen && pwdScreen) {
        mainScreen.classList.add('hidden');
        if (editScreen) editScreen.classList.add('hidden');
        pwdScreen.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeChangePasswordPage() {
      const mainScreen = document.getElementById('settings-main-screen');
      const pwdScreen = document.getElementById('settings-change-password-screen');
      if (mainScreen && pwdScreen) {
        pwdScreen.classList.add('hidden');
        mainScreen.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (window.lucide) lucide.createIcons();
      }
    }

    function saveProfileAndReturn() {
      const isAdm = currentUserRole === 'admin';
      const success = saveProfile(false);
      if (success) {
        closeEditProfilePage();
        showAppToast("Profil Berhasil Disimpan", isAdm ? "Data identitas Admin & HRD telah diperbarui dan disinkronkan ke database sheet Admin." : "Data identitas peserta PKL telah diperbarui di sistem.", "success");
      }
    }

    function saveProfile(showAlert = true) {
      const isAdm = currentUserRole === 'admin';
      const nama = document.getElementById('cfg-nama').value.trim();
      const nim = document.getElementById('cfg-nim').value.trim();
      const valInstansi = document.getElementById('cfg-instansi').value.trim();
      const valJurusan = document.getElementById('cfg-jurusan').value.trim();
      const phoneInput = document.getElementById('cfg-phone');
      const emailInput = document.getElementById('cfg-email');
      const phone = phoneInput ? phoneInput.value.trim() : (currentUser.phone || '-');
      const email = emailInput ? emailInput.value.trim() : (currentUser.email || '-');

      if (!nama) {
        showAppAlert(isAdm ? "Nama lengkap Admin / HRD wajib diisi!" : "Nama lengkap siswa wajib diisi!", "Perhatian", "warning");
        return false;
      }

      currentUser.nama = nama;
      currentUser.nim = nim || '-';
      currentUser.phone = phone || '-';
      currentUser.email = email || '-';

      if (isAdm) {
        currentUser.divisi = valInstansi || 'Human Capital & General Affair';
        currentUser.jabatan = valJurusan || 'HRD & Personalia (PIC PKL)';
        currentUser.jurusan = currentUser.jabatan;
        currentUser.instansi = 'PT. Astra International Tbk - Daihatsu';

        localStorage.setItem('pkl_admin_nama', currentUser.nama);
        localStorage.setItem('pkl_nama', currentUser.nama);
        localStorage.setItem('pkl_nim', currentUser.nim);
        localStorage.setItem('pkl_admin_divisi', currentUser.divisi);
        localStorage.setItem('pkl_admin_jabatan', currentUser.jabatan);
        localStorage.setItem('pkl_admin_phone', currentUser.phone);
        localStorage.setItem('pkl_admin_email', currentUser.email);
      } else {
        currentUser.instansi = valInstansi;
        currentUser.jurusan = valJurusan;

        localStorage.setItem('pkl_nama', currentUser.nama);
        localStorage.setItem('pkl_nim', currentUser.nim);
        localStorage.setItem('pkl_instansi', currentUser.instansi);
        localStorage.setItem('pkl_jurusan', currentUser.jurusan);
        localStorage.setItem('pkl_phone', currentUser.phone);
        localStorage.setItem('pkl_email', currentUser.email);
      }

      // Sinkronisasi data profil ke Google Spreadsheet (sheet Admin atau Master_PKL)
      const targetApi = currentUser.apiUrl || '/api/presensi';
      if (targetApi && (targetApi.startsWith('http') || targetApi.startsWith('/'))) {
        const isProxy = targetApi.startsWith('/');
        fetch(targetApi, {
          method: 'POST',
          mode: isProxy ? 'same-origin' : 'no-cors',
          cache: 'no-store',
          headers: { 'Content-Type': isProxy ? 'application/json' : 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'update_profil',
            sessionToken: getAuthSessionToken(),
            role: isAdm ? 'admin' : 'student',
            statusRole: isAdm ? 'Admin' : 'anak PKL',
            nim: currentUser.nim,
            nama: currentUser.nama,
            username: currentUser.username || currentUser.nama,
            cabang: currentUser.cabang || (isAdm ? 'Semua Cabang (Pusat)' : 'Ahmad Yani'),
            jabatan: currentUser.jabatan,
            divisi: currentUser.divisi,
            phone: currentUser.phone,
            email: currentUser.email,
            instansi: currentUser.instansi,
            jurusan: currentUser.jurusan,
            fotoBase64: currentUser.foto || '',
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        }).then(async res => {
          if (isProxy) {
            let resData = null;
            try { resData = await res.json(); } catch (e) {}
            if (res.ok && resData && resData.status === 'success') {
              console.log("GAS Profil Sync Success:", resData.message);
              syncDataFromDatabase(false);
            } else {
              console.warn("GAS Profil Sync Failed:", resData);
              showAppToast("Sinkronisasi Database Gagal", (resData && resData.message) || "Pastikan Anda sudah login dengan sesi aktif & Code.gs terbaru sudah di-deploy.", "warning");
            }
          }
        }).catch(err => console.warn('GAS profile sync error:', err));
      }

      updateProfileDisplay();
      if (showAlert) {
        showAppAlert(isAdm ? "Profil Administrator / HRD berhasil diperbarui dan disinkronkan ke sheet Admin!" : "Profil peserta PKL berhasil diperbarui!", "Profil Tersimpan", "success");
      }
      return true;
    }

    async function saveGeofenceSettings() {
      const branchSel = document.getElementById('cfg-branch-select');
      const branchKey = branchSel ? branchSel.value : (currentUser.cabang || 'Ahmad Yani');

      const wLat = parseFloat(document.getElementById('cfg-workshop-lat').value);
      const wLng = parseFloat(document.getElementById('cfg-workshop-lng').value);
      const wRad = parseInt(document.getElementById('cfg-workshop-radius').value);
      const scriptUrlEl = document.getElementById('cfg-script-url');
      const scriptSecretEl = document.getElementById('cfg-script-secret');
      const scriptUrl = scriptUrlEl ? scriptUrlEl.value.trim() : (currentUser.apiUrl || '/api/presensi');
      const scriptSecret = scriptSecretEl ? scriptSecretEl.value.trim() : '';

      if (isNaN(wLat) || isNaN(wLng) || isNaN(wRad) || wRad <= 0) {
        showAppAlert("Koordinat latitude, longitude, dan radius harus berupa angka valid!", "Peringatan", "warning");
        return;
      }

      // 1. Update DAIHATSU_BRANCHES memory
      if (DAIHATSU_BRANCHES[branchKey]) {
        DAIHATSU_BRANCHES[branchKey].lat = wLat;
        DAIHATSU_BRANCHES[branchKey].lng = wLng;
        DAIHATSU_BRANCHES[branchKey].radiusMeters = wRad;
      }

      workshopConfig.lat = wLat;
      workshopConfig.lng = wLng;
      workshopConfig.radiusMeters = wRad;
      currentUser.cabang = branchKey;

      // 2. Simpan ke local storage
      let customConfigs = {};
      try {
        const stored = localStorage.getItem('pkl_custom_branch_configs');
        if (stored) customConfigs = JSON.parse(stored);
      } catch(e) {}
      customConfigs[branchKey] = {
        lat: wLat,
        lng: wLng,
        radiusMeters: wRad,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.nama || 'HRD'
      };
      localStorage.setItem('pkl_custom_branch_configs', JSON.stringify(customConfigs));
      localStorage.setItem('pkl_workshop_lat', wLat);
      localStorage.setItem('pkl_workshop_lng', wLng);
      localStorage.setItem('pkl_workshop_radius', wRad);
      localStorage.setItem('pkl_user_cabang', branchKey);

      currentUser.apiUrl = scriptUrl || '/api/presensi';
      currentUser.apiSecret = scriptSecret || '';
      localStorage.setItem('pkl_script_url', currentUser.apiUrl);
      localStorage.removeItem('pkl_script_secret');

      setAppBranch(branchKey, false);
      updateProfileDisplay();
      checkGPS(false);

      // 3. Sinkronkan ke cloud backend agar semua anak PKL otomatis menerima radius terbaru
      try {
        fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save_branch_config',
            branchKey: branchKey,
            lat: wLat,
            lng: wLng,
            radius: wRad,
            updatedBy: currentUser.nama || 'HRD',
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        }).then(async res => {
          if (res.ok) {
            const data = await res.json();
            if (data && data.status === 'success') {
              showAppToast("Cloud Database Tersinkron", `Toleransi radius ${wRad}m cabang ${branchKey} berhasil tersimpan ke database & tersinkron ke akun siswa.`, "success");
            }
          }
        }).catch(err => console.warn('Sync geofence error:', err));
      } catch(e) {}

      showAppAlert(`Pengaturan Geofencing Berhasil Disimpan!\n\n• Cabang: ${branchKey}\n• Latitude: ${wLat}\n• Longitude: ${wLng}\n• Toleransi Radius: ${wRad} meter\n\nSettingan ini otomatis tersimpan di database Astra Daihatsu dan tersinkronisasi sebagai acuan validasi presensi bagi seluruh anak PKL di cabang ini.`, "Pengaturan Tersimpan", "success");
    }

    function saveSettings() {
      saveProfile();
      saveGeofenceSettings();
    }

    function togglePasswordVisibility(inputId, iconId) {
      const inp = document.getElementById(inputId);
      const icon = document.getElementById(iconId);
      if (!inp) return;
      if (inp.type === 'password') {
        inp.type = 'text';
        if (icon) icon.setAttribute('data-lucide', 'eye-off');
      } else {
        inp.type = 'password';
        if (icon) icon.setAttribute('data-lucide', 'eye');
      }
      if (window.lucide) lucide.createIcons();
    }

    async function saveNewPassword() {
      const oldPwd = document.getElementById('cfg-old-pwd').value.trim();
      const newPwd = document.getElementById('cfg-new-pwd').value.trim();
      const confirmPwd = document.getElementById('cfg-confirm-pwd').value.trim();
      const isAdm = currentUserRole === 'admin';

      if (!oldPwd) {
        showAppAlert("Masukkan kata sandi lama / saat ini terlebih dahulu!", "warning", "Perhatian");
        return;
      }
      if (!newPwd) {
        showAppAlert("Masukkan kata sandi baru terlebih dahulu!", "warning", "Perhatian");
        return;
      }
      if (!isAdm && newPwd.length < 6) {
        showAppAlert("Kata sandi baru minimal harus 6 karakter!", "warning", "Perhatian");
        return;
      }
      if (newPwd !== confirmPwd) {
        showAppAlert("Konfirmasi kata sandi baru tidak cocok!", "warning", "Perhatian");
        return;
      }

      const btnSave = document.getElementById('btn-save-new-pwd');
      const oldBtnHtml = btnSave ? btnSave.innerHTML : '';
      if (btnSave) {
        btnSave.disabled = true;
        btnSave.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Memverifikasi &amp; Menyimpan...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        // Kumpulkan semua identifier valid akun (hindari nilai kosong atau '-')
        const rawIds = [
          currentUser.nim,
          localStorage.getItem('pkl_nim'),
          currentUser.username,
          localStorage.getItem('pkl_username'),
          currentUser.email,
          currentUser.nama
        ];
        const loginCandidates = [];
        rawIds.forEach(val => {
          const clean = String(val || '').trim();
          if (clean && clean !== '-' && !loginCandidates.some(x => x.toLowerCase() === clean.toLowerCase())) {
            loginCandidates.push(clean);
          }
        });

        if (loginCandidates.length === 0) {
          showAppAlert("Identitas akun tidak ditemukan. Silakan keluar dan login ulang terlebih dahulu.", "error", "Sesi Tidak Valid");
          return;
        }

        // Verifikasi kata sandi lama langsung ke backend (coba kandidat identifier jika NPK/NIM berbeda dari Username)
        let verifyData = null;
        let verifiedUser = null;
        for (let i = 0; i < loginCandidates.length; i++) {
          const verifyRes = await fetch('/api/presensi', {
            method: 'POST',
            mode: 'same-origin',
            cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'login_user',
              loginInput: loginCandidates[i],
              password: oldPwd,
              directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
            })
          });
          verifyData = await verifyRes.json().catch(() => null);
          if (verifyData && verifyData.status === 'success') {
            verifiedUser = verifyData.user || null;
            if (verifyData.sessionToken) {
              localStorage.setItem('pkl_session_token', verifyData.sessionToken);
            }
            break;
          }
          if (verifyData && verifyData.code === 'RATE_LIMITED') {
            showAppAlert(verifyData.message || "Terlalu banyak percobaan gagal. Silakan tunggu 5 menit lalu coba lagi.", "error", "Login Dibatasi Sementara");
            return;
          }
        }

        if (!verifyData || verifyData.status !== 'success') {
          showAppAlert("Kata sandi lama yang Anda masukkan tidak sesuai dengan database!", "error", "Kata Sandi Salah");
          return;
        }

        // Sinkronkan kata sandi baru ke database Google Sheets melalui Vercel Proxy
        const updateRes = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update_profil',
            sessionToken: getAuthSessionToken(),
            role: isAdm ? 'admin' : 'student',
            statusRole: isAdm ? 'Admin' : 'anak PKL',
            nim: (verifiedUser && verifiedUser.nim) || currentUser.nim,
            nama: (verifiedUser && verifiedUser.nama) || currentUser.nama,
            username: (verifiedUser && verifiedUser.username) || currentUser.username || currentUser.nama,
            password: newPwd,
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });
        const updateData = await updateRes.json().catch(() => null);
        if (!updateRes.ok || !updateData || updateData.status !== 'success') {
          showAppAlert(
            (updateData && updateData.message) || "Gagal menyimpan kata sandi baru ke database. Silakan coba lagi.",
            "error",
            "Gagal Memperbarui Sandi"
          );
          return;
        }

        localStorage.removeItem('pkl_user_password');
        document.getElementById('cfg-old-pwd').value = '';
        document.getElementById('cfg-new-pwd').value = '';
        document.getElementById('cfg-confirm-pwd').value = '';
        closeChangePasswordPage();
        showAppToast("Kata Sandi Diperbarui", "Kata sandi akun Anda berhasil disimpan dan disinkronkan ke database.", "success");
      } catch (err) {
        console.warn('saveNewPassword error:', err);
        showAppAlert("Gagal terhubung ke server untuk mengubah kata sandi. Periksa koneksi internet Anda.", "error", "Koneksi Gagal");
      } finally {
        if (btnSave) {
          btnSave.disabled = false;
          btnSave.innerHTML = oldBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    async function handleLogout() {
      const ok = await showAppConfirm(
        "Apakah Anda yakin ingin keluar dari akun Presensi PKL Astra Daihatsu?",
        "Keluar Akun",
        { okText: "Ya, Keluar Akun", isDanger: true }
      );
      if (ok) {
        currentUser.foto = '';
        localStorage.setItem('pkl_is_logged_in', 'false');
        localStorage.removeItem('pkl_foto_profil');
        localStorage.removeItem('pkl_session_token');
        localStorage.removeItem('pkl_admins_list');
        localStorage.removeItem('pkl_user_password');
        localStorage.removeItem('pkl_script_secret');
        showLoginModal();
      }
    }

    // (Fungsi showLoginModal, handleLoginSubmit, dan checkLoginSession didefinisikan lengkap di bagian 13.4)

    async function resetDemoData() {
      const ok = await showAppConfirm(
        "Hapus semua riwayat catatan presensi & izin lokal di perangkat ini?",
        "Bersihkan Riwayat Presensi",
        { okText: "Hapus Riwayat", isDanger: true }
      );
      if (ok) {
        localStorage.removeItem('pkl_logs_presensi');
        localStorage.removeItem('pkl_logs_izin');
        renderDashboardStats();
        renderRekapTable();
        showToast("Riwayat data berhasil dibersihkan!", "success");
      }
    }

    async function testGasConnection() {
      showToast("Mengirim ping tes koneksi backend...", "info");
      
      try {
        // Selalu uji koneksi melalui Vercel Proxy tanpa menempelkan token di query string URL (Poin 10)
        const res = await fetch('/api/presensi', { method: 'GET', cache: 'no-store' });
        const data = await res.json();
        if (data.status === 'online') {
          if (data.gasConfigured) {
            showAppAlert(`Koneksi Vercel Proxy Berhasil!\n\nStatus: Online\nGAS Configured: Terhubung\nPesan: ${data.message}`, "Koneksi Berhasil", "success");
          } else {
            showAppAlert(`Vercel Proxy Aktif, namun variabel GAS_URL belum diatur di Dashboard Vercel.\n\nSilakan tambahkan GAS_URL dan GAS_SECRET_CODE di Vercel Dashboard > Settings > Environment Variables.`, "Perlu Konfigurasi Vercel", "warning");
          }
        } else {
          showAppAlert(`Respon Proxy: ${JSON.stringify(data)}`, "Hasil Tes", "info");
        }
      } catch (err) {
        showAppAlert("Gagal menghubungi endpoint: " + err.toString(), "Error Koneksi", "error");
      }
    }

    function showGasGuideModal() {
      document.getElementById('gas-guide-modal').classList.remove('hidden');
    }

    function previewPhotoModal(src, title = "Bukti Presensi & Watermark", date = "") {
      document.getElementById('modal-img-preview').src = src;
      document.getElementById('modal-photo-title').innerText = title;
      document.getElementById('modal-photo-sub').innerText = date ? `Tanggal: ${date}` : "Astra Daihatsu Ahmad Yani";
      document.getElementById('photo-modal').classList.remove('hidden');
    }

    function closePhotoModal() {
      document.getElementById('photo-modal').classList.add('hidden');
    }

    function loadImageAsDataUrl(url) {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || img.width;
            canvas.height = img.naturalHeight || img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            resolve({ dataUrl: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height });
          } catch (e) {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = url;
      });
    }

    async function exportRekapPDF() {
      if (currentUserRole !== 'admin') {
        showToast("Fitur Download Rekap PDF hanya tersedia untuk akun HRD Admin.", "warning");
        return;
      }

      // Pastikan data rekap terbaru sudah ter-render
      renderRekapTable();
      const data = window._lastRekapRenderData;
      if (!data) {
        showToast("Data rekap belum tersedia.", "warning");
        return;
      }

      if (!window.jspdf || !window.jspdf.jsPDF) {
        showToast("Library PDF belum termuat, membuka mode cetak browser...", "info");
        window.print();
        return;
      }

      const btn = document.getElementById('btn-export-pdf');
      const oldBtnHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Menyiapkan PDF...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const marginX = 10;
        const contentW = pageW - marginX * 2;

        const monthsFull = {
          '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
          '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
          '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
        };
        const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const monthsArr = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        let periodeLabel = 'Semua Periode';
        if (data.filterBulan !== 'ALL' && data.filterTahun !== 'ALL') {
          periodeLabel = `${monthsFull[data.filterBulan] || data.filterBulan} ${data.filterTahun}`;
        } else if (data.filterBulan !== 'ALL') {
          periodeLabel = `Bulan ${monthsFull[data.filterBulan] || data.filterBulan}`;
        } else if (data.filterTahun !== 'ALL') {
          periodeLabel = `Tahun ${data.filterTahun}`;
        }

        const isSingleStudent = Boolean(data.filterSiswa && data.filterSiswa !== 'ALL' && data.studentObj);
        const activeBranch = (typeof getCurrentBranchInfo === 'function') ? getCurrentBranchInfo() : {
          name: 'Workshop Astra Daihatsu Ahmad Yani, Bandar Lampung',
          address: 'Jl. Ahmad Yani No. 1, Palapa, Tanjung Karang Pusat, Kota Bandar Lampung 35119'
        };

        // 1. HEADER KOP SURAT (Sesuai format resmi Astra Daihatsu)
        const logoObj = await loadImageAsDataUrl('Image/Logo-Daihatsu.png');
        let textStartX = marginX;
        if (logoObj && logoObj.dataUrl) {
          const logoH = 12;
          const logoW = (logoObj.width / logoObj.height) * logoH;
          doc.addImage(logoObj.dataUrl, 'PNG', marginX, 11, Math.min(logoW, 24), logoH);
          textStartX = marginX + Math.min(logoW, 24) + 3.5;
        }

        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11.5);
        doc.text('PT. ASTRA INTERNATIONAL TBK - DAIHATSU', textStartX, 15);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.text(activeBranch.name || 'Workshop Astra Daihatsu Ahmad Yani, Bandar Lampung', textStartX, 19.5);

        doc.setFontSize(7.5);
        doc.setTextColor(60, 60, 60);
        const addrLines = doc.splitTextToSize(activeBranch.address || 'Jl. Ahmad Yani No. 1, Palapa, Tanjung Karang Pusat, Kota Bandar Lampung 35119', 112);
        doc.text(addrLines[0] || '', textStartX, 23.2);

        // Badge kanan atas "LAPORAN RESMI PKL" (monokrom hitam-putih)
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.35);
        doc.roundedRect(pageW - marginX - 36, 12.5, 36, 7.5, 1, 1);
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('LAPORAN RESMI PKL', pageW - marginX - 18, 17.3, { align: 'center' });

        // Garis tebal pemisah kop surat
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.7);
        doc.line(marginX, 26.5, pageW - marginX, 26.5);

        // 2. JUDUL LAPORAN
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(0, 0, 0);
        doc.text('REKAPITULASI KEHADIRAN & JAM KERJA PRAKTIK KERJA LAPANGAN (PKL)', pageW / 2, 33, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(50, 50, 50);
        const subTitle = isSingleStudent
          ? `Periode: ${periodeLabel}  •  Laporan Individu Peserta PKL`
          : `Periode: ${periodeLabel}  •  Laporan Seluruh Peserta PKL`;
        doc.text(subTitle, pageW / 2, 37.5, { align: 'center' });

        // 3. KOTAK INFORMASI (Monokrom Bersih — Akurat per Mode)
        const boxY = 41.5;
        const boxH = isSingleStudent ? 21 : 16;
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.3);
        doc.setFillColor(250, 250, 250);
        doc.roundedRect(marginX, boxY, contentW, boxH, 1.5, 1.5, 'FD');

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(8.5);
        const colLeftX = marginX + 4;
        const colRightX = marginX + contentW / 2 + 2;

        if (isSingleStudent) {
          const st = data.studentObj;
          doc.setFont('helvetica', 'bold'); doc.text('Nama Siswa', colLeftX, boxY + 5.5);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${st.nama || '-'}`, colLeftX + 24, boxY + 5.5);

          doc.setFont('helvetica', 'bold'); doc.text('NPK / NISN', colLeftX, boxY + 11.2);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${st.nim || '-'}`, colLeftX + 24, boxY + 11.2);

          doc.setFont('helvetica', 'bold'); doc.text('Periode', colLeftX, boxY + 16.9);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${periodeLabel}`, colLeftX + 24, boxY + 16.9);

          doc.setFont('helvetica', 'bold'); doc.text('Asal Instansi', colRightX, boxY + 5.5);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${String(st.instansi || '-').slice(0, 36)}`, colRightX + 27, boxY + 5.5);

          doc.setFont('helvetica', 'bold'); doc.text('Divisi / Jurusan', colRightX, boxY + 11.2);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${String(st.jurusan || '-').slice(0, 36)}`, colRightX + 27, boxY + 11.2);

          doc.setFont('helvetica', 'bold'); doc.text('Ringkasan', colRightX, boxY + 16.9);
          doc.setFont('helvetica', 'normal');
          doc.text(`:  Hadir ${data.stats.hadir} | Sakit ${data.stats.sakit} | Izin ${data.stats.izin} (${data.stats.totalJam} Jam)`, colRightX + 27, boxY + 16.9);
        } else {
          const uniqueStudents = new Set(data.rows.map(r => String(r.nim || r.nama || ''))).size;
          doc.setFont('helvetica', 'bold'); doc.text('Jenis Laporan', colLeftX, boxY + 6);
          doc.setFont('helvetica', 'normal'); doc.text(':  Rekapitulasi Seluruh Peserta PKL', colLeftX + 25, boxY + 6);

          doc.setFont('helvetica', 'bold'); doc.text('Periode', colLeftX, boxY + 11.8);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${periodeLabel}`, colLeftX + 25, boxY + 11.8);

          doc.setFont('helvetica', 'bold'); doc.text('Total Catatan', colRightX, boxY + 6);
          doc.setFont('helvetica', 'normal'); doc.text(`:  ${data.rows.length} Baris (${uniqueStudents} Peserta PKL)`, colRightX + 24, boxY + 6);

          doc.setFont('helvetica', 'bold'); doc.text('Ringkasan', colRightX, boxY + 11.8);
          doc.setFont('helvetica', 'normal'); doc.text(`:  Hadir ${data.stats.hadir} | Sakit ${data.stats.sakit} | Izin ${data.stats.izin}`, colRightX + 24, boxY + 11.8);
        }

        // 4. TABEL FORMAL MONOKROM (HITAM-PUTIH, RAPI, TIDAK TERPOTONG)
        const tableStartY = boxY + boxH + 5;
        let headCols = [];
        let bodyRows = [];
        let colStyles = {};

        const formatDateIndo = (isoStr, withDay) => {
          const d = new Date(isoStr);
          if (isNaN(d.getTime())) return isoStr || '-';
          const dStr = `${d.getDate()} ${monthsArr[d.getMonth()]} ${d.getFullYear()}`;
          return withDay ? `${daysIndo[d.getDay()]}, ${dStr}` : dStr;
        };

        const formatRadiusPdf = (logObj, jarakVal) => {
          if (!logObj) return '-';
          const st = String(logObj.statusRadius || '').trim();
          if (/manual/i.test(st)) return 'Manual HR';
          if (jarakVal !== null && jarakVal !== undefined && jarakVal !== '' && !isNaN(Number(jarakVal))) {
            const m = Math.round(Number(jarakVal));
            if (/luar/i.test(st)) return `${m} m (Luar)`;
            return `${m} m`;
          }
          return st || '-';
        };

        if (isSingleStudent) {
          headCols = [['No', 'Hari & Tanggal', 'Status', 'Jam Masuk', 'Ketepatan Masuk', 'Jam Pulang', 'Ketepatan Pulang', 'Radius IN', 'Radius OUT', 'Durasi', 'Keterangan']];
          bodyRows = data.rows.map((item, idx) => {
            const jamIn = item.inTime && item.inTime !== '-' ? `${item.inTime} WIB` : '-';
            let jamOut = '-';
            if (item.outTime && item.outTime !== '-') jamOut = `${item.outTime} WIB`;
            else if (item.statusTipe === 'LUPA_OUT') jamOut = 'Tanpa Clock OUT';
            else if (item.inTime && item.inTime !== '-') jamOut = 'Belum Pulang';

            const punct = evaluateAttendancePunctuality(item.tanggal, item.inTime, item.outTime, item.kategori);
            const ketMasuk = punct.inLabel && punct.inLabel !== '-' ? punct.inLabel : '-';
            const ketPulang = punct.outLabel ? punct.outLabel : '-';
            const radIn = item.kategori === 'Hadir' ? formatRadiusPdf(item.inLog, item.inJarak) : '-';
            const radOut = item.kategori === 'Hadir' ? formatRadiusPdf(item.outLog, item.outJarak) : '-';

            let ket = '-';
            if (item.kategori === 'Hadir') {
              const isManual = (item.inLog && /manual/i.test(String(item.inLog.statusRadius || ''))) || (item.outLog && /manual/i.test(String(item.outLog.statusRadius || '')));
              if (isManual) ket = 'Input Manual HR';
              else if (item.statusTipe === 'LUPA_OUT') ket = 'Lupa Clock OUT';
              else ket = 'Valid GPS Bengkel';
            } else {
              ket = item.keterangan || '-';
            }

            return [
              String(idx + 1),
              formatDateIndo(item.tanggal, true),
              item.statusText || item.kategori || '-',
              jamIn,
              ketMasuk,
              jamOut,
              ketPulang,
              radIn,
              radOut,
              item.duration || '-',
              ket
            ];
          });
          colStyles = {
            0: { cellWidth: 7, halign: 'center' },
            1: { cellWidth: 24 },
            2: { cellWidth: 18 },
            3: { cellWidth: 14.5, halign: 'center' },
            4: { cellWidth: 21 },
            5: { cellWidth: 15, halign: 'center' },
            6: { cellWidth: 21 },
            7: { cellWidth: 14, halign: 'center' },
            8: { cellWidth: 14.5, halign: 'center' },
            9: { cellWidth: 15, halign: 'center' },
            10: { cellWidth: 31.9 }
          };
        } else {
          headCols = [['No', 'Tanggal', 'Nama & NPK / NISN', 'Status', 'Jam Masuk', 'Ketepatan Masuk', 'Jam Pulang', 'Ketepatan Pulang', 'Radius IN', 'Radius OUT', 'Durasi']];
          bodyRows = data.rows.map((item, idx) => {
            const jamIn = item.inTime && item.inTime !== '-' ? `${item.inTime} WIB` : '-';
            let jamOut = '-';
            if (item.outTime && item.outTime !== '-') jamOut = `${item.outTime} WIB`;
            else if (item.statusTipe === 'LUPA_OUT') jamOut = 'Tanpa Clock OUT';
            else if (item.inTime && item.inTime !== '-') jamOut = 'Belum Pulang';

            const punct = evaluateAttendancePunctuality(item.tanggal, item.inTime, item.outTime, item.kategori);
            const ketMasuk = punct.inLabel && punct.inLabel !== '-' ? punct.inLabel : '-';
            const ketPulang = punct.outLabel ? punct.outLabel : '-';
            const radIn = item.kategori === 'Hadir' ? formatRadiusPdf(item.inLog, item.inJarak) : '-';
            const radOut = item.kategori === 'Hadir' ? formatRadiusPdf(item.outLog, item.outJarak) : '-';

            return [
              String(idx + 1),
              formatDateIndo(item.tanggal, false),
              `${item.nama || '-'}\n(${item.nim || '-'})`,
              item.statusText || item.kategori || '-',
              jamIn,
              ketMasuk,
              jamOut,
              ketPulang,
              radIn,
              radOut,
              item.duration || '-'
            ];
          });
          colStyles = {
            0: { cellWidth: 7, halign: 'center' },
            1: { cellWidth: 19 },
            2: { cellWidth: 30.9 },
            3: { cellWidth: 19 },
            4: { cellWidth: 15, halign: 'center' },
            5: { cellWidth: 22 },
            6: { cellWidth: 15.5, halign: 'center' },
            7: { cellWidth: 22 },
            8: { cellWidth: 15, halign: 'center' },
            9: { cellWidth: 15.5, halign: 'center' },
            10: { cellWidth: 15, halign: 'center' }
          };
        }

        if (bodyRows.length === 0) {
          bodyRows = [['-', 'Tidak ada data kehadiran pada periode yang dipilih.', '', '', '', '', '', '', '', '', '']];
        }

        doc.autoTable({
          startY: tableStartY,
          head: headCols,
          body: bodyRows,
          theme: 'grid',
          margin: { left: marginX, right: marginX },
          styles: {
            font: 'helvetica',
            fontSize: 6.9,
            textColor: [0, 0, 0],
            lineColor: [90, 90, 90],
            lineWidth: 0.2,
            cellPadding: 1.7,
            valign: 'middle'
          },
          headStyles: {
            fillColor: [238, 238, 238],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
            fontSize: 6.8,
            lineColor: [0, 0, 0],
            lineWidth: 0.3,
            halign: 'center'
          },
          alternateRowStyles: {
            fillColor: [250, 250, 250]
          },
          columnStyles: colStyles
        });

        // 5. BLOK TANDA TANGAN (Hanya 2 Pihak: Kepala Bengkel & HRD tanpa NPK)
        let signY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : tableStartY + 20) + 12;
        if (signY + 38 > pageH - 12) {
          doc.addPage();
          signY = 24;
        }

        const nowPrint = new Date();
        const printDateStr = `${nowPrint.getDate()} ${monthsArr[nowPrint.getMonth()]} ${nowPrint.getFullYear()}`;
        const hrdName = (currentUser && currentUser.nama && currentUser.nama !== '-') ? currentUser.nama : 'HRD / Personalia';

        const leftSignX = marginX + 38;
        const rightSignX = pageW - marginX - 38;

        doc.setTextColor(0, 0, 0);
        doc.setDrawColor(0, 0, 0);
        doc.setFontSize(9);

        // Kiri: Mengetahui Kepala Bengkel (garis vektor lurus & terpusat sempurna)
        doc.setFont('helvetica', 'normal');
        doc.text('Mengetahui,', leftSignX, signY, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.text('Kepala Bengkel', leftSignX, signY + 5, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setLineWidth(0.35);
        doc.text('(', leftSignX - 22, signY + 27.4, { align: 'center' });
        doc.line(leftSignX - 20, signY + 28, leftSignX + 20, signY + 28);
        doc.text(')', leftSignX + 22, signY + 27.4, { align: 'center' });

        // Kanan: HRD (tanpa NPK, nama diambil dari akun Admin yang sedang login)
        doc.setFont('helvetica', 'normal');
        doc.text(`Bandar Lampung, ${printDateStr}`, rightSignX, signY, { align: 'center' });
        doc.setFont('helvetica', 'bold');
        doc.text('HRD / Personalia', rightSignX, signY + 5, { align: 'center' });
        doc.text(hrdName, rightSignX, signY + 27, { align: 'center' });
        const hrdLineHalf = Math.max(doc.getTextWidth(hrdName) / 2 + 2, 18);
        doc.setLineWidth(0.35);
        doc.line(rightSignX - hrdLineHalf, signY + 28, rightSignX + hrdLineHalf, signY + 28);

        // 6. DOWNLOAD FILE PDF LANGSUNG
        const safePeriode = periodeLabel.replace(/[^a-zA-Z0-9]+/g, '_');
        const safeFileName = isSingleStudent
          ? `Rekap_PKL_${String(data.studentObj.nama || 'Siswa').replace(/[^a-zA-Z0-9]+/g, '_')}_${safePeriode}.pdf`
          : `Rekap_Seluruh_PKL_${safePeriode}.pdf`;

        doc.save(safeFileName);
        showToast(`Rekap PDF (${safeFileName}) berhasil diunduh!`, "success");
      } catch (err) {
        console.error('exportRekapPDF error:', err);
        showToast("Gagal membuat PDF: " + err.message, "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    async function exportRekapExcel() {
      if (currentUserRole !== 'admin') {
        showToast("Fitur Download Rekap Excel hanya tersedia untuk akun HRD Admin.", "warning");
        return;
      }

      renderRekapTable();
      const data = window._lastRekapRenderData;
      if (!data) {
        showToast("Data rekap belum tersedia.", "warning");
        return;
      }

      const btn = document.getElementById('btn-export-excel');
      const oldBtnHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Menyiapkan...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const monthsFull = {
          '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
          '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
          '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
        };
        const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const monthsArr = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        let periodeLabel = 'Semua Periode';
        if (data.filterBulan !== 'ALL' && data.filterTahun !== 'ALL') {
          periodeLabel = `${monthsFull[data.filterBulan] || data.filterBulan} ${data.filterTahun}`;
        } else if (data.filterBulan !== 'ALL') {
          periodeLabel = `Bulan ${monthsFull[data.filterBulan] || data.filterBulan}`;
        } else if (data.filterTahun !== 'ALL') {
          periodeLabel = `Tahun ${data.filterTahun}`;
        }

        const isSingleStudent = Boolean(data.filterSiswa && data.filterSiswa !== 'ALL' && data.studentObj);
        const activeBranch = (typeof getCurrentBranchInfo === 'function') ? getCurrentBranchInfo() : {
          name: 'Workshop Astra Daihatsu Ahmad Yani, Bandar Lampung'
        };

        const formatDateIndo = (isoStr, withDay) => {
          const d = new Date(isoStr);
          if (isNaN(d.getTime())) return isoStr || '-';
          const dStr = `${d.getDate()} ${monthsArr[d.getMonth()]} ${d.getFullYear()}`;
          return withDay ? `${daysIndo[d.getDay()]}, ${dStr}` : dStr;
        };

        const formatRadiusExcel = (logObj, jarakVal) => {
          if (!logObj) return '-';
          const st = String(logObj.statusRadius || '').trim();
          if (/manual/i.test(st)) return 'Manual HR';
          if (jarakVal !== null && jarakVal !== undefined && jarakVal !== '' && !isNaN(Number(jarakVal))) {
            const m = Math.round(Number(jarakVal));
            if (/luar/i.test(st)) return `${m} m (Luar)`;
            return `${m} m`;
          }
          return st || '-';
        };

        const nowPrint = new Date();
        const printDateStr = `${nowPrint.getDate()} ${monthsArr[nowPrint.getMonth()]} ${nowPrint.getFullYear()}`;
        const hrdName = (currentUser && currentUser.nama && currentUser.nama !== '-') ? currentUser.nama : 'HRD / Personalia';

        let headers = [];
        let dataBody = [];
        let colWidths = [];
        let centerCols = new Set();

        if (isSingleStudent) {
          headers = ['No', 'Hari & Tanggal', 'Status', 'Jam Masuk', 'Ketepatan Masuk', 'Jam Pulang', 'Ketepatan Pulang', 'Radius IN', 'Radius OUT', 'Durasi', 'Keterangan'];
          centerCols = new Set([0, 2, 3, 5, 7, 8, 9]);
          dataBody = data.rows.map((item, idx) => {
            const jamIn = item.inTime && item.inTime !== '-' ? `${item.inTime} WIB` : '-';
            let jamOut = '-';
            if (item.outTime && item.outTime !== '-') jamOut = `${item.outTime} WIB`;
            else if (item.statusTipe === 'LUPA_OUT') jamOut = 'Tanpa Clock OUT';
            else if (item.inTime && item.inTime !== '-') jamOut = 'Belum Pulang';

            const punct = evaluateAttendancePunctuality(item.tanggal, item.inTime, item.outTime, item.kategori);
            const ketMasuk = punct.inLabel && punct.inLabel !== '-' ? punct.inLabel : '-';
            const ketPulang = punct.outLabel ? punct.outLabel : '-';
            const radIn = item.kategori === 'Hadir' ? formatRadiusExcel(item.inLog, item.inJarak) : '-';
            const radOut = item.kategori === 'Hadir' ? formatRadiusExcel(item.outLog, item.outJarak) : '-';

            let ket = '-';
            if (item.kategori === 'Hadir') {
              const isManual = (item.inLog && /manual/i.test(String(item.inLog.statusRadius || ''))) || (item.outLog && /manual/i.test(String(item.outLog.statusRadius || '')));
              if (isManual) ket = 'Input Manual HR';
              else if (item.statusTipe === 'LUPA_OUT') ket = 'Lupa Clock OUT';
              else ket = 'Valid GPS Bengkel';
            } else {
              ket = item.keterangan || '-';
            }

            return [
              idx + 1,
              formatDateIndo(item.tanggal, true),
              item.statusText || item.kategori || '-',
              jamIn,
              ketMasuk,
              jamOut,
              ketPulang,
              radIn,
              radOut,
              item.duration || '-',
              ket
            ];
          });
          colWidths = [
            { wch: 6 }, { wch: 24 }, { wch: 19 }, { wch: 13 }, { wch: 22 },
            { wch: 17 }, { wch: 24 }, { wch: 13 }, { wch: 13 }, { wch: 15 }, { wch: 26 }
          ];
        } else {
          headers = ['No', 'Tanggal', 'Nama Peserta', 'NPK / NISN', 'Status', 'Jam Masuk', 'Ketepatan Masuk', 'Jam Pulang', 'Ketepatan Pulang', 'Radius IN', 'Radius OUT', 'Durasi'];
          centerCols = new Set([0, 3, 4, 5, 7, 9, 10, 11]);
          dataBody = data.rows.map((item, idx) => {
            const jamIn = item.inTime && item.inTime !== '-' ? `${item.inTime} WIB` : '-';
            let jamOut = '-';
            if (item.outTime && item.outTime !== '-') jamOut = `${item.outTime} WIB`;
            else if (item.statusTipe === 'LUPA_OUT') jamOut = 'Tanpa Clock OUT';
            else if (item.inTime && item.inTime !== '-') jamOut = 'Belum Pulang';

            const punct = evaluateAttendancePunctuality(item.tanggal, item.inTime, item.outTime, item.kategori);
            const ketMasuk = punct.inLabel && punct.inLabel !== '-' ? punct.inLabel : '-';
            const ketPulang = punct.outLabel ? punct.outLabel : '-';
            const radIn = item.kategori === 'Hadir' ? formatRadiusExcel(item.inLog, item.inJarak) : '-';
            const radOut = item.kategori === 'Hadir' ? formatRadiusExcel(item.outLog, item.outJarak) : '-';

            return [
              idx + 1,
              formatDateIndo(item.tanggal, false),
              item.nama || '-',
              String(item.nim || '-'),
              item.statusText || item.kategori || '-',
              jamIn,
              ketMasuk,
              jamOut,
              ketPulang,
              radIn,
              radOut,
              item.duration || '-'
            ];
          });
          colWidths = [
            { wch: 6 }, { wch: 19 }, { wch: 24 }, { wch: 15 }, { wch: 19 },
            { wch: 13 }, { wch: 22 }, { wch: 17 }, { wch: 24 }, { wch: 13 }, { wch: 13 }, { wch: 15 }
          ];
        }

        const totalCols = headers.length;
        const lastColIdx = totalCols - 1;
        const makeBlankRow = () => new Array(totalCols).fill('');

        const sheetRows = [];
        // Baris 0-2: Kop Surat Resmi (Merged penuh A..lastCol)
        const r0 = makeBlankRow(); r0[0] = 'PT. ASTRA INTERNATIONAL TBK - DAIHATSU'; sheetRows.push(r0);
        const r1 = makeBlankRow(); r1[0] = 'REKAPITULASI KEHADIRAN & JAM KERJA PKL / PEMAGANGAN'; sheetRows.push(r1);
        const r2 = makeBlankRow(); r2[0] = `${activeBranch.name || 'Astra Daihatsu Lampung'}  •  Periode: ${periodeLabel}  •  Dicetak: ${printDateStr}`; sheetRows.push(r2);
        // Baris 3: Spacer kosong
        sheetRows.push(makeBlankRow());

        // Baris 4..6 (atau 4..5): Kotak Informasi Ringkasan (Merged rapi: A-B label kiri, C-F nilai kiri, G-H label kanan, I-last nilai kanan)
        const infoRowStart = 4;
        const infoItems = isSingleStudent
          ? [
              ['Nama Peserta', `:  ${data.studentObj.nama || '-'}`, 'Asal Instansi', `:  ${data.studentObj.instansi || '-'}`],
              ['NPK / NISN', `:  ${String(data.studentObj.nim || '-')}`, 'Divisi / Jurusan', `:  ${data.studentObj.jurusan || '-'}`],
              ['Periode', `:  ${periodeLabel}`, 'Ringkasan', `:  Hadir ${data.stats.hadir} | Sakit ${data.stats.sakit} | Izin ${data.stats.izin} (${data.stats.totalJam} Jam)`]
            ]
          : [
              ['Jenis Laporan', ':  Rekapitulasi Seluruh Peserta PKL / Pemagangan', 'Total Catatan', `:  ${data.rows.length} Baris (${new Set(data.rows.map(r => String(r.nim || r.nama || ''))).size} Peserta)`],
              ['Periode', `:  ${periodeLabel}`, 'Ringkasan', `:  Hadir ${data.stats.hadir} | Sakit ${data.stats.sakit} | Izin ${data.stats.izin}`]
            ];

        infoItems.forEach(([l1, v1, l2, v2]) => {
          const row = makeBlankRow();
          row[0] = l1;
          row[2] = v1;
          row[6] = l2;
          row[8] = v2;
          sheetRows.push(row);
        });
        const infoRowEnd = infoRowStart + infoItems.length - 1;

        // Spacer kosong sebelum tabel
        sheetRows.push(makeBlankRow());

        // Header Tabel Utama
        const headerRowIdx = sheetRows.length;
        sheetRows.push(headers);

        // Isi Tabel Data
        const dataRowStart = sheetRows.length;
        if (dataBody.length === 0) {
          const emptyRow = makeBlankRow();
          emptyRow[0] = 'Tidak ada data kehadiran pada periode yang dipilih.';
          sheetRows.push(emptyRow);
        } else {
          dataBody.forEach(r => sheetRows.push(r));
        }
        const dataRowEnd = sheetRows.length - 1;

        // Spacer + Blok Tanda Tangan Resmi
        sheetRows.push(makeBlankRow());
        const signRowStart = sheetRows.length;
        const s0 = makeBlankRow(); s0[0] = 'Mengetahui,'; s0[lastColIdx - 2] = `Bandar Lampung, ${printDateStr}`; sheetRows.push(s0);
        const s1 = makeBlankRow(); s1[0] = 'Kepala Bengkel'; s1[lastColIdx - 2] = 'HRD / Personalia'; sheetRows.push(s1);
        sheetRows.push(makeBlankRow());
        sheetRows.push(makeBlankRow());
        sheetRows.push(makeBlankRow());
        const s5 = makeBlankRow(); s5[0] = '( ________________________ )'; s5[lastColIdx - 2] = hrdName; sheetRows.push(s5);

        const safePeriode = periodeLabel.replace(/[^a-zA-Z0-9]+/g, '_');
        const baseFileName = isSingleStudent
          ? `Rekap_PKL_${String(data.studentObj.nama || 'Peserta').replace(/[^a-zA-Z0-9]+/g, '_')}_${safePeriode}`
          : `Rekap_Seluruh_PKL_${safePeriode}`;

        if (window.XLSX && window.XLSX.utils) {
          const wb = window.XLSX.utils.book_new();
          const ws = window.XLSX.utils.aoa_to_sheet(sheetRows);
          ws['!cols'] = colWidths;

          // Pengaturan tinggi baris agar lega & rapi
          const rowHeights = [];
          rowHeights[0] = { hpt: 26 };
          rowHeights[1] = { hpt: 20 };
          rowHeights[2] = { hpt: 18 };
          rowHeights[3] = { hpt: 8 };
          for (let r = infoRowStart; r <= infoRowEnd; r++) rowHeights[r] = { hpt: 20 };
          rowHeights[headerRowIdx - 1] = { hpt: 10 };
          rowHeights[headerRowIdx] = { hpt: 26 };
          for (let r = dataRowStart; r <= dataRowEnd; r++) rowHeights[r] = { hpt: 21 };
          rowHeights[signRowStart - 1] = { hpt: 14 };
          rowHeights[signRowStart] = { hpt: 18 };
          rowHeights[signRowStart + 1] = { hpt: 18 };
          rowHeights[signRowStart + 5] = { hpt: 20 };
          ws['!rows'] = rowHeights;

          // Merges: Kop surat, Kotak info, Empty row (jika kosong), dan Blok Tanda Tangan
          const merges = [
            { s: { r: 0, c: 0 }, e: { r: 0, c: lastColIdx } },
            { s: { r: 1, c: 0 }, e: { r: 1, c: lastColIdx } },
            { s: { r: 2, c: 0 }, e: { r: 2, c: lastColIdx } }
          ];
          for (let r = infoRowStart; r <= infoRowEnd; r++) {
            merges.push({ s: { r, c: 0 }, e: { r, c: 1 } });
            merges.push({ s: { r, c: 2 }, e: { r, c: 5 } });
            merges.push({ s: { r, c: 6 }, e: { r, c: 7 } });
            merges.push({ s: { r, c: 8 }, e: { r, c: lastColIdx } });
          }
          if (dataBody.length === 0) {
            merges.push({ s: { r: dataRowStart, c: 0 }, e: { r: dataRowStart, c: lastColIdx } });
          }
          // Merge TTD Kiri (kolom 0..2) dan Kanan (lastColIdx-2..lastColIdx)
          [signRowStart, signRowStart + 1, signRowStart + 5].forEach(r => {
            merges.push({ s: { r, c: 0 }, e: { r, c: 2 } });
            merges.push({ s: { r, c: lastColIdx - 2 }, e: { r, c: lastColIdx } });
          });
          ws['!merges'] = merges;

          // AutoFilter pada tabel utama
          if (dataBody.length > 0) {
            ws['!autofilter'] = {
              ref: window.XLSX.utils.encode_range({
                s: { r: headerRowIdx, c: 0 },
                e: { r: dataRowEnd, c: lastColIdx }
              })
            };
          }

          // Helper Styling Sel (Monokrom Hitam-Putih Formal — Sinkron 100% dengan Format PDF)
          const thinBorder = {
            top: { style: 'thin', color: { rgb: '5A5A5A' } },
            bottom: { style: 'thin', color: { rgb: '5A5A5A' } },
            left: { style: 'thin', color: { rgb: '5A5A5A' } },
            right: { style: 'thin', color: { rgb: '5A5A5A' } }
          };
          const boxBorder = {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          };
          const headerBorder = {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'medium', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          };
          const setCellStyle = (r, c, styleObj) => {
            const addr = window.XLSX.utils.encode_cell({ r, c });
            if (!ws[addr]) ws[addr] = { t: 's', v: '' };
            ws[addr].s = styleObj;
          };

          // Style Kop Surat Monokrom (Baris 0-2)
          for (let c = 0; c <= lastColIdx; c++) {
            setCellStyle(0, c, {
              font: { name: 'Calibri', sz: 13, bold: true, color: { rgb: '000000' } },
              fill: { fgColor: { rgb: 'FFFFFF' } },
              alignment: { horizontal: 'center', vertical: 'center' }
            });
            setCellStyle(1, c, {
              font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '000000' } },
              fill: { fgColor: { rgb: 'FFFFFF' } },
              alignment: { horizontal: 'center', vertical: 'center' }
            });
            setCellStyle(2, c, {
              font: { name: 'Calibri', sz: 9, italic: false, color: { rgb: '333333' } },
              fill: { fgColor: { rgb: 'FFFFFF' } },
              alignment: { horizontal: 'center', vertical: 'center' },
              border: { bottom: { style: 'medium', color: { rgb: '000000' } } }
            });
          }

          // Style Kotak Info Ringkasan (Monokrom #FAFAFA seperti PDF)
          for (let r = infoRowStart; r <= infoRowEnd; r++) {
            for (let c = 0; c <= lastColIdx; c++) {
              const isLabel = (c <= 1 || (c >= 6 && c <= 7));
              setCellStyle(r, c, {
                font: { name: 'Calibri', sz: 9.5, bold: isLabel, color: { rgb: '000000' } },
                fill: { fgColor: { rgb: 'FAFAFA' } },
                alignment: { horizontal: 'left', vertical: 'center' },
                border: boxBorder
              });
            }
          }

          // Style Header Tabel Utama (Abu-abu Terang #EEEEEE + Teks Hitam Bold seperti PDF)
          for (let c = 0; c <= lastColIdx; c++) {
            setCellStyle(headerRowIdx, c, {
              font: { name: 'Calibri', sz: 9.5, bold: true, color: { rgb: '000000' } },
              fill: { fgColor: { rgb: 'EEEEEE' } },
              alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
              border: headerBorder
            });
          }

          // Style Baris Data (Monokrom Bersih: Putih / #FAFAFA + Border Penuh seperti PDF)
          for (let r = dataRowStart; r <= dataRowEnd; r++) {
            const isEven = ((r - dataRowStart) % 2 === 1);
            const baseBg = isEven ? 'FAFAFA' : 'FFFFFF';
            for (let c = 0; c <= lastColIdx; c++) {
              setCellStyle(r, c, {
                font: { name: 'Calibri', sz: 9.5, bold: false, color: { rgb: '000000' } },
                fill: { fgColor: { rgb: baseBg } },
                alignment: {
                  horizontal: (dataBody.length === 0 || centerCols.has(c)) ? 'center' : 'left',
                  vertical: 'center',
                  wrapText: true
                },
                border: thinBorder
              });
            }
          }

          // Style Blok Tanda Tangan (Monokrom Hitam)
          [signRowStart, signRowStart + 1, signRowStart + 5].forEach((r, idx) => {
            const isBoldSign = idx >= 1;
            const styleSign = {
              font: {
                name: 'Calibri',
                sz: 9.5,
                bold: isBoldSign,
                underline: (idx === 2),
                color: { rgb: '000000' }
              },
              alignment: { horizontal: 'center', vertical: 'center' }
            };
            setCellStyle(r, 0, idx === 2 ? { font: { name: 'Calibri', sz: 9.5, bold: false, color: { rgb: '000000' } }, alignment: { horizontal: 'center', vertical: 'center' } } : styleSign);
            setCellStyle(r, lastColIdx - 2, styleSign);
          });

          window.XLSX.utils.book_append_sheet(wb, ws, 'Rekap Kehadiran');
          const xlsxFile = `${baseFileName}.xlsx`;
          window.XLSX.writeFile(wb, xlsxFile);
          showToast(`Rekap Excel (${xlsxFile}) berhasil diunduh!`, "success");
        } else {
          const csvLines = sheetRows.map(row =>
            row.map(cell => `"${String(cell === undefined || cell === null ? '' : cell).replace(/"/g, '""')}"`).join(',')
          ).join('\r\n');
          const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${baseFileName}.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast(`Rekap Excel/CSV (${baseFileName}.csv) berhasil diunduh!`, "success");
        }
      } catch (err) {
        console.error('exportRekapExcel error:', err);
        showToast("Gagal membuat file Excel: " + err.message, "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

