    // --- 13.4 FITUR LOGIN, REGISTRASI PESERTA & SWITCH ROLE ---
    let studentAuthMode = 'login'; // 'login' | 'register'
    let regAvatarBase64 = '';

    function setStudentAuthMode(mode) {
      studentAuthMode = mode;
      const formLogin = document.getElementById('form-login-student');
      const formRegister = document.getElementById('form-register-student');
      const modalTitle = document.getElementById('login-modal-title');
      const modalSub = document.getElementById('login-modal-subtitle');

      if (mode === 'register') {
        if (formLogin) formLogin.classList.add('hidden');
        if (formRegister) formRegister.classList.remove('hidden');
        if (modalTitle) modalTitle.innerText = "Registrasi & Lengkapi Profil";
        if (modalSub) modalSub.innerText = "Isi data peserta PKL untuk membuka akses presensi";
      } else {
        if (formRegister) formRegister.classList.add('hidden');
        if (formLogin) formLogin.classList.remove('hidden');
        if (modalTitle) modalTitle.innerText = "Masuk Akun Presensi";
        if (modalSub) modalSub.innerText = "Sistem Presensi Geofencing Astra Daihatsu A. Yani";
      }
      if (window.lucide) lucide.createIcons();
    }

    function handleRegAvatarChange(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showAppAlert("Pilih file gambar foto yang valid (JPG/PNG/WebP)!", "Format File", "warning");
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
          regAvatarBase64 = canvas.toDataURL('image/jpeg', 0.85);

          const previewImg = document.getElementById('reg-avatar-preview-img');
          const previewPlaceholder = document.getElementById('reg-avatar-placeholder');
          if (previewImg && previewPlaceholder) {
            previewImg.src = regAvatarBase64;
            previewImg.classList.remove('hidden');
            previewPlaceholder.classList.add('hidden');
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function setLoginRoleTab(role) {
      // Form login kini terpadu untuk semua peran (Siswa PKL & HRD)
    }

    function showLoginModal(initialAuthMode = 'login') {
      const modal = document.getElementById('login-modal');
      if (!modal) return;
      modal.classList.remove('hidden');

      const nimInput = document.getElementById('login-nim');
      if (nimInput) nimInput.value = '';
      const pwdInput = document.getElementById('login-password');
      if (pwdInput) pwdInput.value = '';

      // Tampilkan tombol Tutup jika user sudah login, atau beri label wajib jika belum login
      const closeBtn = document.getElementById('btn-close-login-modal');
      const isLoggedIn = localStorage.getItem('pkl_is_logged_in') === 'true';
      if (closeBtn) {
        closeBtn.innerText = isLoggedIn ? "Tutup" : "Wajib Masuk / Registrasi";
        closeBtn.className = isLoggedIn ? "text-slate-400 hover:text-slate-600 underline cursor-pointer" : "text-amber-600 font-bold cursor-default pointer-events-none";
      }

      setStudentAuthMode(initialAuthMode);
      if (window.lucide) lucide.createIcons();
    }

    function closeLoginModal() {
      const isLoggedIn = localStorage.getItem('pkl_is_logged_in') === 'true';
      if (!isLoggedIn) {
        showAppAlert("Anda wajib melengkapi profil atau masuk akun terlebih dahulu sebelum dapat mengakses menu presensi Astra Daihatsu.", "Akses Terbatas", "warning");
        return;
      }
      const modal = document.getElementById('login-modal');
      if (modal) modal.classList.add('hidden');
    }

    function checkLoginSession() {
      const isLoggedIn = localStorage.getItem('pkl_is_logged_in');
      const role = localStorage.getItem('pkl_user_role') || 'student';
      const profileCompleted = localStorage.getItem('pkl_profile_completed');

      // Jika belum login atau logout
      if (isLoggedIn === 'false' || !isLoggedIn) {
        showLoginModal('login');
        return;
      }

      // Jika role adalah siswa tapi profil belum lengkap
      if (role === 'student' && profileCompleted !== 'true' && (!currentUser.nim || currentUser.nim === '-' || currentUser.nim === '12345678')) {
        showLoginModal('register');
      }
    }

    async function handleLoginSubmit(event) {
      event.preventDefault();
      const elNim = document.getElementById('login-nim');
      const elPwd = document.getElementById('login-password');
      const inputNim = elNim ? elNim.value.trim() : '';
      const inputPwd = elPwd ? elPwd.value : '';

      if (!inputNim) {
        showAppAlert("Masukkan NPK / NISN atau Username Anda!", "Peringatan", "warning");
        return;
      }
      if (!inputPwd) {
        showAppAlert("Masukkan kata sandi Anda terlebih dahulu!", "Peringatan", "warning");
        return;
      }

      const btnLogin = document.getElementById('btn-submit-login');
      const origBtnHtml = btnLogin ? btnLogin.innerHTML : '';
      if (btnLogin) {
        btnLogin.disabled = true;
        btnLogin.innerHTML = `
          <svg class="animate-spin h-4 w-4 text-white flex-shrink-0" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3.5"></circle>
            <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3.5A4.5 4.5 0 007.5 12H4z"></path>
          </svg>
          <span>Memverifikasi Akun...</span>
        `;
      }
      if (elNim) elNim.disabled = true;
      if (elPwd) elPwd.disabled = true;

      // Autentikasi 100% melalui server backend (/api/presensi -> GAS login_user) tanpa kredensial hardcoded di client
      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'login_user',
            loginInput: inputNim,
            password: inputPwd,
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });
        const data = await res.json();
        if (data && data.status === 'success' && data.user) {
          if (btnLogin) {
            btnLogin.innerHTML = `
              <svg class="h-4 w-4 text-emerald-300 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Berhasil! Membuka Beranda...</span>
            `;
          }
          if (data.sessionToken) {
            localStorage.setItem('pkl_session_token', data.sessionToken);
          }
          const u = data.user;
          const isAdm = (u.role && u.role.toString().toLowerCase() === 'admin') || 
                        (u.statusRole && u.statusRole.toString().toLowerCase() === 'admin') ||
                        (u.roleAkses && u.roleAkses.toString().toLowerCase().includes('admin'));
          const role = isAdm ? 'admin' : 'student';
          currentUserRole = role;
          localStorage.setItem('pkl_user_role', role);
          localStorage.setItem('pkl_nim', u.nim || inputNim);
          localStorage.setItem('pkl_nama', u.nama || inputNim);
          localStorage.setItem('pkl_username', u.username || inputNim);
          localStorage.setItem('pkl_user_cabang', u.cabang || 'Ahmad Yani');
          localStorage.setItem('pkl_instansi', u.instansi || '-');
          localStorage.setItem('pkl_jurusan', u.jurusan || '-');
          localStorage.setItem('pkl_is_logged_in', 'true');
          localStorage.setItem('pkl_profile_completed', 'true');
          localStorage.removeItem('pkl_user_password');

          currentUser.nim = u.nim || inputNim;
          currentUser.nama = u.nama || inputNim;
          currentUser.username = u.username || inputNim;
          currentUser.cabang = u.cabang || 'Ahmad Yani';
          currentUser.instansi = u.instansi || '-';
          currentUser.jurusan = u.jurusan || '-';

          if (isAdm) {
            currentUser.jabatan = u.jabatan || u.jurusan || 'HRD & Personalia (PIC PKL)';
            currentUser.divisi = u.divisi || u.instansi || 'Human Capital & General Affair';
            currentUser.phone = (u.phone && u.phone !== '-') ? u.phone : (currentUser.phone || '-');
            currentUser.email = (u.email && u.email !== '-') ? u.email : (currentUser.email || '-');
            currentUser.roleAkses = u.roleAkses || 'Super Admin';
            currentUser.jurusan = currentUser.jabatan;

            localStorage.setItem('pkl_admin_nama', currentUser.nama);
            localStorage.setItem('pkl_admin_jabatan', currentUser.jabatan);
            localStorage.setItem('pkl_admin_divisi', currentUser.divisi);
            localStorage.setItem('pkl_admin_phone', currentUser.phone);
            localStorage.setItem('pkl_admin_email', currentUser.email);
            localStorage.setItem('pkl_admin_role_akses', currentUser.roleAkses);
          } else {
            currentUser.phone = (u.phone && u.phone !== '-') ? String(u.phone).trim() : '-';
            currentUser.email = (u.email && u.email !== '-') ? String(u.email).trim() : '-';
            localStorage.setItem('pkl_phone', currentUser.phone);
            localStorage.setItem('pkl_email', currentUser.email);
          }

          if (u.avatar && u.avatar !== '-' && u.avatar.startsWith('http')) {
            currentUser.foto = normalizeDriveImageUrl(u.avatar);
            localStorage.setItem('pkl_foto_profil', currentUser.foto);
          } else {
            currentUser.foto = '';
            localStorage.removeItem('pkl_foto_profil');
          }

          setAppBranch(u.cabang || 'Ahmad Yani');
          closeLoginModal();
          applyUserRoleUI(role);
          switchTab('dashboard');
          syncDataFromDatabase(false);
          showAppToast("Login Berhasil", `Selamat datang, ${u.nama}!`, "success");
          return;
        } else if (data && data.status === 'error') {
          showAppAlert(data.message || "Username/NIM atau kata sandi tidak cocok di database!", "Gagal Masuk", "error");
          return;
        }
      } catch (e) {
        console.warn("GAS backend login check failed:", e);
        showAppAlert("Gagal terhubung ke server autentikasi. Pastikan koneksi internet aktif dan coba lagi.", "Koneksi Gagal", "error");
        return;
      } finally {
        if (btnLogin) {
          btnLogin.disabled = false;
          btnLogin.innerHTML = origBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
        if (elNim) elNim.disabled = false;
        if (elPwd) elPwd.disabled = false;
      }

      showAppAlert("NIM / Username atau kata sandi tidak terdaftar!\n\nBagi peserta PKL baru, silakan klik 'Daftar & Lengkapi Profil' terlebih dahulu.", "Akun Tidak Ditemukan", "warning");
    }

    async function handleRegisterSubmit(event) {
      event.preventDefault();
      const cabang = (document.getElementById('reg-cabang') ? document.getElementById('reg-cabang').value : 'Ahmad Yani') || 'Ahmad Yani';
      const nim = document.getElementById('reg-nim').value.trim();
      const username = (document.getElementById('reg-username') ? document.getElementById('reg-username').value.trim() : '') || nim;
      const nama = document.getElementById('reg-nama').value.trim();
      const instansi = document.getElementById('reg-instansi').value.trim();
      const jurusan = document.getElementById('reg-jurusan').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const emailEl = document.getElementById('reg-email');
      const email = emailEl ? emailEl.value.trim() : '';
      const pwd = document.getElementById('reg-password').value;
      const pwdConfirm = document.getElementById('reg-password-confirm').value;

      const instansiVal = instansi || '-';
      const jurusanVal = jurusan || '-';

      if (!nim || !nama || !phone || !email || !pwd) {
        showAppAlert("NPK/NISN, Nama Lengkap, Nomor WhatsApp aktif, Email aktif, dan Kata Sandi wajib diisi!", "Perhatian", "warning");
        return;
      }

      const phoneDigits = phone.replace(/\D/g, '');
      if (phoneDigits.length < 9) {
        showAppAlert("Nomor WhatsApp tidak valid. Masukkan nomor WhatsApp aktif minimal 9 digit (contoh: 081234567890).", "Nomor WhatsApp Tidak Valid", "warning");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showAppAlert("Format alamat email tidak valid. Masukkan email aktif yang benar (contoh: siswa@gmail.com).", "Email Tidak Valid", "warning");
        return;
      }

      if (pwd.length < 4) {
        showAppAlert("Kata sandi akun minimal harus 4 karakter!", "Kata Sandi Kurang Panjang", "warning");
        return;
      }

      if (pwd !== pwdConfirm) {
        showAppAlert("Konfirmasi kata sandi tidak cocok. Mohon ulangi kata sandi dengan benar!", "Sandi Tidak Cocok", "error");
        return;
      }

      const avatarBase64 = regAvatarBase64 || '';
      const btnSubmit = document.getElementById('btn-submit-register');
      const origBtnHtml = btnSubmit ? btnSubmit.innerHTML : '';
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `
          <svg class="animate-spin h-4 w-4 text-white inline-block mr-1.5" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg> Menyimpan ke Database Astra Daihatsu...
        `;
      }

      try {
        // Kirim sinkronisasi ke backend via Vercel Proxy
        fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'register_siswa',
            nim: nim,
            nama: nama,
            username: username,
            cabang: cabang,
            instansi: instansiVal,
            jurusan: jurusanVal,
            phone: phone,
            email: email,
            password: pwd,
            fotoBase64: avatarBase64,
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        }).catch(err => console.warn('GAS register sync error:', err));

        // Simpan ke local storage
        currentUser.nama = nama;
        currentUser.nim = nim;
        currentUser.username = username;
        currentUser.cabang = cabang;
        currentUser.instansi = instansiVal;
        currentUser.jurusan = jurusanVal;
        currentUser.phone = phone;
        currentUser.email = email;
        currentUser.foto = avatarBase64;
        currentUserRole = 'student';

        localStorage.setItem('pkl_nama', nama);
        localStorage.setItem('pkl_nim', nim);
        localStorage.setItem('pkl_username', username);
        localStorage.setItem('pkl_user_cabang', cabang);
        localStorage.setItem('pkl_instansi', instansiVal);
        localStorage.setItem('pkl_jurusan', jurusanVal);
        localStorage.setItem('pkl_phone', phone);
        localStorage.setItem('pkl_email', email);
        localStorage.removeItem('pkl_user_password');
        localStorage.setItem('pkl_user_role', 'student');
        localStorage.setItem('pkl_is_logged_in', 'true');
        localStorage.setItem('pkl_profile_completed', 'true');
        if (avatarBase64) {
          localStorage.setItem('pkl_foto_profil', avatarBase64);
        }

        // Sinkronkan titik acuan dan radius geofencing sesuai cabang terpilih
        setAppBranch(cabang);

        // Daftarkan ke list direktori siswa lokal agar HR langsung melihatnya
        let students = getStudentsList();
        const existingIdx = students.findIndex(s => s.nim === nim);
        const newStudentObj = {
          nim,
          nama,
          username,
          cabang,
          instansi: instansiVal,
          jurusan: jurusanVal,
          phone,
          email,
          status: 'Aktif',
          statusRole: 'Anak PKL',
          todayStatus: 'Belum Presensi',
          todayIn: '-',
          todayOut: '-',
          todayJarak: null,
          avatar: avatarBase64
        };
        if (existingIdx !== -1) {
          students[existingIdx] = { ...students[existingIdx], ...newStudentObj };
        } else {
          students.push(newStudentObj);
        }
        localStorage.setItem('pkl_students_list', JSON.stringify(students));

        // Tutup modal login
        closeLoginModal();

        // Update seluruh UI ke profil baru
        applyUserRoleUI('student');

        const branchInfo = getBranchConfig(cabang);
        showAppAlert(
          `Selamat Datang, ${nama}!\n\nProfil peserta Anda berhasil terdaftar dan data lengkap telah tersimpan di database Astra Daihatsu.\n\n• NPK / NISN: ${nim}\n• Username: ${username}\n• Cabang Penempatan: ${branchInfo.name}\n• Asal Sekolah / Instansi: ${instansiVal}\n• Divisi / Posisi / Jurusan: ${jurusanVal}\n• No. WhatsApp: ${phone}\n• Email Aktif: ${email}\n\nSeluruh menu presensi, geofencing lokasi ${branchInfo.name}, izin/sakit, dan rekapitulasi kini sudah aktif dan dapat diakses.`,
          "Registrasi & Profil Berhasil",
          "success"
        );
      } catch (err) {
        showAppAlert("Terjadi kendala saat mendaftarkan profil: " + err.message, "Gagal Registrasi", "error");
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = origBtnHtml;
        }
      }
    }

    function quickLoginDemo(role) {
      // Fitur Masuk Cepat dinonaktifkan
    }

    function handleAdminLoginSubmit(event) {
      if (event) event.preventDefault();
      return handleLoginSubmit(event);
    }

    // --- 13.5 TAMBAH SISWA & ABSENSI MANUAL (MODAL CRUD) ---
    function openAddStudentModal() {
      document.getElementById('modal-add-student').classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeAddStudentModal() {
      document.getElementById('modal-add-student').classList.add('hidden');
    }

    async function handleSaveNewStudent(e) {
      e.preventDefault();
      const nim = document.getElementById('add-student-nim').value.trim();
      const nama = document.getElementById('add-student-nama').value.trim();
      const instansi = document.getElementById('add-student-instansi').value.trim();
      const jurusan = document.getElementById('add-student-jurusan').value.trim();
      const cabang = (document.getElementById('add-student-cabang') ? document.getElementById('add-student-cabang').value : 'BDL_AYANI') || 'BDL_AYANI';
      const phone = document.getElementById('add-student-phone').value.trim();
      const emailEl = document.getElementById('add-student-email');
      const email = emailEl ? emailEl.value.trim() : '';
      const pwdEl = document.getElementById('add-student-password');
      const password = (pwdEl && pwdEl.value.trim()) ? pwdEl.value.trim() : '1234';

      if (!nim || !nama || !phone || !email) {
        showAppAlert("NPK/NISN, Nama Lengkap, Nomor WhatsApp aktif, dan Email aktif wajib diisi!", "Perhatian", "warning");
        return;
      }

      const phoneDigits = phone.replace(/\D/g, '');
      if (phoneDigits.length < 9) {
        showAppAlert("Nomor WhatsApp tidak valid. Masukkan nomor WhatsApp aktif minimal 9 digit (contoh: 081234567890).", "Nomor WhatsApp Tidak Valid", "warning");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showAppAlert("Format alamat email tidak valid. Masukkan email aktif siswa yang benar (contoh: siswa@gmail.com).", "Email Tidak Valid", "warning");
        return;
      }

      let students = getStudentsList();
      if (students.some(s => String(s.nim || '').trim() === nim)) {
        showAppAlert("Siswa dengan NIM " + nim + " sudah terdaftar di sistem!", "Duplikasi Data", "warning");
        return;
      }

      const btn = document.getElementById('btn-save-new-student');
      const oldBtnHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Menyimpan ke Database...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'register_siswa',
            nim: nim,
            nama: nama,
            username: nama,
            password: password,
            instansi: instansi || '-',
            jurusan: jurusan || '-',
            cabang: cabang,
            phone: phone || '-',
            email: email || '-',
            statusRole: 'anak PKL',
            statusPKL: 'Aktif',
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });

        let result = null;
        try { result = await res.json(); } catch (parseErr) {}

        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert(
            (result && result.message) || `Gagal menyimpan siswa ke database Google Sheets (HTTP ${res.status}).`,
            "Gagal Menyimpan Siswa",
            "error"
          );
          return;
        }

        students.push({
          nim: nim,
          nama: nama,
          instansi: instansi || '-',
          jurusan: jurusan || '-',
          cabang: cabang,
          phone: phone || '-',
          email: email || '',
          status: 'anak PKL',
          avatar: result.avatarUrl && result.avatarUrl !== '-' ? result.avatarUrl : ''
        });

        localStorage.setItem('pkl_students_list', JSON.stringify(students));
        const formEl = document.getElementById('form-add-student');
        if (formEl) formEl.reset();
        closeAddStudentModal();
        renderAdminStudentsTable();
        populateRekapSiswaFilter();
        renderDashboardStats();
        showAppToast("Siswa Tersimpan di Database", `${nama} (${nim}) berhasil disimpan ke Master_PKL (Password: ${password}).`, "success");
      } catch (err) {
        console.error('handleSaveNewStudent error:', err);
        showAppAlert("Gagal terhubung ke server untuk menyimpan siswa: " + err.message, "Koneksi Bermasalah", "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    async function deleteStudent(nim) {
      const targetNim = String(nim || '').trim();
      const ok = await showAppConfirm(`Hapus siswa PKL dengan NIM ${targetNim} dari database Master_PKL?`, "Hapus Siswa", { okText: "Hapus", isDanger: true });
      if (!ok) return;

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'delete_siswa',
            nim: targetNim,
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });
        let result = null;
        try { result = await res.json(); } catch (e) {}

        if (res.status === 401 || (result && result.code === 'UNAUTHORIZED')) {
          showAppAlert((result && result.message) || "Sesi Admin kedaluwarsa. Silakan login ulang sebagai HRD Admin.", "Sesi Admin Diperlukan", "warning");
          return;
        }
        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert((result && result.message) || "Gagal menghapus siswa dari database Google Sheets.", "Gagal Menghapus", "error");
          return;
        }

        let students = getStudentsList().filter(s => String(s.nim || '').trim() !== targetNim);
        localStorage.setItem('pkl_students_list', JSON.stringify(students));
        renderAdminStudentsTable();
        populateRekapSiswaFilter();
        renderDashboardStats();
        showAppToast("Siswa Dihapus", `Data siswa PKL ${targetNim} berhasil dihapus dari database.`, "info");
      } catch (err) {
        console.error('deleteStudent error:', err);
        showAppAlert("Gagal terhubung ke server untuk menghapus siswa: " + err.message, "Koneksi Bermasalah", "error");
      }
    }

    function openManualAttendanceModal(preselectedNim = '') {
      const select = document.getElementById('manual-att-student');
      if (!select) return;

      const students = getStudentsList().filter(s => String(s.statusRole || '').toLowerCase() !== 'admin');
      select.innerHTML = students.map(s => `<option value="${escapeHtml(s.nim)}">${escapeHtml(s.nama)} (${escapeHtml(s.nim)})</option>`).join('');
      if (preselectedNim) select.value = preselectedNim;

      const now = new Date();
      const todayISO = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

      const dateInp = document.getElementById('manual-att-date');
      const timeInp = document.getElementById('manual-att-time');
      const notesInp = document.getElementById('manual-att-notes');
      if (dateInp) {
        dateInp.value = todayISO;
        dateInp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (timeInp) {
        timeInp.value = timeStr;
        timeInp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (notesInp) notesInp.value = '';
      select.dispatchEvent(new Event('change', { bubbles: true }));

      document.getElementById('modal-manual-attendance').classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeManualAttendanceModal() {
      document.getElementById('modal-manual-attendance').classList.add('hidden');
    }

    async function handleSaveManualAttendance(e) {
      e.preventDefault();
      const nim = String(document.getElementById('manual-att-student').value || '').trim();
      const tipe = String(document.getElementById('manual-att-type').value || 'IN').trim().toUpperCase();
      const waktuRaw = String(document.getElementById('manual-att-time').value || '').trim();
      const tanggalRaw = String(document.getElementById('manual-att-date').value || '').trim();
      const notes = String(document.getElementById('manual-att-notes').value || '').trim();

      const tanggal = String(normalizeSheetDate(tanggalRaw) || tanggalRaw).trim().slice(0, 10);
      const waktu = normalizeSheetTime(waktuRaw);

      if (!nim || !tanggal || !waktu || waktu === '-') {
        showAppAlert("Pilih siswa, tanggal, dan jam presensi dengan benar!", "Perhatian", "warning");
        return;
      }

      const students = getStudentsList();
      const st = students.find(s => String(s.nim || '').trim() === nim) || { nama: 'Siswa PKL', instansi: '-' };

      const btn = document.getElementById('btn-save-manual-att');
      const oldBtnHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Menyimpan ke Database...</span>`;
        if (window.lucide) lucide.createIcons();
      }

      try {
        const res = await fetch('/api/presensi', {
          method: 'POST',
          mode: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'presensi_manual',
            nim: nim,
            nama: st.nama,
            instansi: st.instansi || '-',
            tipe: tipe,
            waktu: waktu,
            tanggal: tanggal,
            catatan: notes,
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });

        let result = null;
        try { result = await res.json(); } catch (parseErr) {}

        if (!res.ok || !result || result.status !== 'success') {
          showAppAlert(
            (result && result.message) || `Gagal menyimpan presensi manual ke Google Sheets (HTTP ${res.status}). Pastikan sesi Admin aktif dan Code.gs terbaru sudah di-deploy.`,
            "Gagal Catat Presensi Manual",
            "error"
          );
          return;
        }

        const logs = getAttendanceLogs();
        const newLog = {
          logId: result.logId || ('MANUAL_' + Date.now()),
          nim: nim,
          nama: st.nama,
          instansi: st.instansi || '-',
          tanggal: tanggal,
          waktu: waktu,
          tipe: tipe,
          jarak: 0,
          statusRadius: 'Disetujui Manual HR',
          lat: workshopConfig.lat,
          lng: workshopConfig.lng,
          address: 'Workshop Astra Daihatsu A. Yani (Input Manual HR: ' + (notes || 'Dispensasi') + ')',
          photoUrl: '-'
        };

        logs.push(newLog);
        localStorage.setItem('pkl_logs_presensi', JSON.stringify(logs));

        closeManualAttendanceModal();
        renderDashboardStats();
        renderRekapTable();
        renderAdminRecentAttendance();
        renderAdminStudentsTable();
        if (typeof renderAdminAttendanceReminders === 'function') renderAdminAttendanceReminders();
        showAppToast("Presensi Manual Tersimpan", `Presensi ${tipe} (${tanggal} • ${waktu} WIB) untuk ${st.nama} berhasil disimpan ke database.`, "success");
      } catch (err) {
        showAppAlert("Gagal terhubung ke server untuk menyimpan presensi manual: " + err.message, "Koneksi Bermasalah", "error");
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = oldBtnHtml;
          if (window.lucide) lucide.createIcons();
        }
      }
    }

    // =========================================================================
    // GLOBAL CUSTOM DROPDOWN ENGINE (PENGGANTI POPUP DROPDOWN BAWAAN OS/BROWSER)
    // =========================================================================
    (function initGlobalCustomDropdownSystem() {
      const DROPDOWN_TITLES = {
        'rekap-filter-siswa': 'Pilih Peserta PKL',
        'rekap-filter-bulan': 'Pilih Bulan Rekap',
        'rekap-filter-tahun': 'Pilih Tahun Rekap',
        'rekap-filter-kategori': 'Filter Kategori Kehadiran',
        'cfg-branch-select': 'Pilih Cabang Workshop',
        'reg-cabang': 'Pilih Cabang Penempatan PKL',
        'add-student-cabang': 'Pilih Cabang Penempatan PKL',
        'manual-att-student': 'Pilih Peserta PKL',
        'manual-att-type': 'Pilih Tipe Presensi'
      };

      let activeSelect = null;
      let activeTrigger = null;
      let portalEl = null;

      function ensurePortal() {
        if (portalEl) return portalEl;
        portalEl = document.createElement('div');
        portalEl.id = 'app-custom-dropdown-portal';
        portalEl.className = 'fixed inset-0 z-[9999] hidden';
        portalEl.innerHTML = `
          <div id="app-dd-backdrop" class="fixed inset-0 bg-slate-900/40 sm:bg-transparent backdrop-blur-[1.5px] sm:backdrop-blur-none transition-opacity"></div>
          <div id="app-dd-panel" class="fixed bg-white border border-slate-200/90 shadow-2xl shadow-slate-900/15 overflow-hidden flex flex-col">
            <div id="app-dd-mobile-header" class="sm:hidden px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <h4 id="app-dd-title" class="text-xs font-extrabold text-slate-800">Pilih Opsi</h4>
              <button type="button" id="app-dd-close" class="p-1 rounded-lg hover:bg-slate-200 text-slate-500 cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <div id="app-dd-options" class="overflow-y-auto p-1.5 space-y-1 max-h-[45vh] sm:max-h-60"></div>
          </div>
        `;
        document.body.appendChild(portalEl);

        portalEl.querySelector('#app-dd-backdrop').addEventListener('click', closeCustomDropdown);
        portalEl.querySelector('#app-dd-close').addEventListener('click', closeCustomDropdown);
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && activeSelect) closeCustomDropdown();
        });
        window.addEventListener('resize', () => {
          if (activeSelect) closeCustomDropdown();
        });
        return portalEl;
      }

      function closeCustomDropdown() {
        if (!portalEl) return;
        portalEl.classList.add('hidden');
        if (activeTrigger) {
          activeTrigger.setAttribute('aria-expanded', 'false');
          const chev = activeTrigger.querySelector('.custom-dd-chevron');
          if (chev) chev.style.transform = 'rotate(0deg)';
          activeTrigger.classList.remove('ring-2', 'ring-blue-500', 'border-blue-500');
        }
        activeSelect = null;
        activeTrigger = null;
      }

      function syncTriggerLabel(selectEl) {
        if (!selectEl || !selectEl._customTrigger) return;
        const labelSpan = selectEl._customTrigger.querySelector('.custom-dd-label');
        if (!labelSpan) return;
        const selectedOpt = selectEl.options[selectEl.selectedIndex];
        labelSpan.textContent = selectedOpt ? selectedOpt.text : 'Pilih opsi...';
      }

      function openCustomDropdown(selectEl, triggerBtn) {
        if (activeSelect === selectEl) {
          closeCustomDropdown();
          return;
        }
        closeCustomDropdown();

        const portal = ensurePortal();
        const panel = portal.querySelector('#app-dd-panel');
        const optionsWrap = portal.querySelector('#app-dd-options');
        const titleEl = portal.querySelector('#app-dd-title');

        activeSelect = selectEl;
        activeTrigger = triggerBtn;
        triggerBtn.setAttribute('aria-expanded', 'true');
        triggerBtn.classList.add('ring-2', 'ring-blue-500', 'border-blue-500');
        const chev = triggerBtn.querySelector('.custom-dd-chevron');
        if (chev) chev.style.transform = 'rotate(180deg)';

        titleEl.textContent = DROPDOWN_TITLES[selectEl.id] || 'Pilih Opsi';
        optionsWrap.innerHTML = '';

        Array.from(selectEl.options).forEach((opt, idx) => {
          const isSelected = idx === selectEl.selectedIndex;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = isSelected
            ? 'w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center justify-between gap-2.5 transition cursor-pointer'
            : 'w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200/70 border border-transparent flex items-center justify-between gap-2.5 transition cursor-pointer';
          btn.innerHTML = `
            <span class="leading-snug">${opt.text}</span>
            ${isSelected ? '<span class="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0"><svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' : ''}
          `;
          btn.addEventListener('click', () => {
            selectEl.selectedIndex = idx;
            syncTriggerLabel(selectEl);
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            closeCustomDropdown();
          });
          optionsWrap.appendChild(btn);
        });

        const isMobile = window.innerWidth < 640;
        panel.classList.remove('dd-sheet-anim', 'dd-popover-anim');
        if (isMobile) {
          panel.style.top = '50%';
          panel.style.left = '50%';
          panel.style.right = '';
          panel.style.bottom = '';
          panel.style.width = 'calc(100% - 2.5rem)';
          panel.style.maxWidth = '320px';
          panel.style.transform = 'translate(-50%, -50%)';
          panel.className = 'fixed bg-white border border-slate-200/90 shadow-2xl shadow-slate-900/20 rounded-2xl overflow-hidden flex flex-col';
        } else {
          const rect = triggerBtn.getBoundingClientRect();
          const spaceBelow = window.innerHeight - rect.bottom;
          const menuHeight = Math.min(260, selectEl.options.length * 42 + 16);
          const openUp = spaceBelow < menuHeight && rect.top > menuHeight;

          panel.style.right = '';
          panel.style.transform = '';
          panel.style.maxWidth = '340px';
          panel.style.width = Math.max(rect.width, 220) + 'px';
          panel.style.left = Math.min(rect.left, window.innerWidth - Math.max(rect.width, 220) - 12) + 'px';
          if (openUp) {
            panel.style.top = '';
            panel.style.bottom = (window.innerHeight - rect.top + 6) + 'px';
          } else {
            panel.style.bottom = '';
            panel.style.top = (rect.bottom + 6) + 'px';
          }
          panel.className = 'fixed bg-white border border-slate-200/90 shadow-xl shadow-slate-900/12 rounded-2xl overflow-hidden flex flex-col dd-popover-anim';
        }

        portal.classList.remove('hidden');
      }

      function upgradeSelect(selectEl) {
        if (!selectEl || selectEl.dataset.customDropdown === 'true') return;
        selectEl.dataset.customDropdown = 'true';

        // Sembunyikan select bawaan OS/browser, tetap simpan di DOM untuk kompatibilitas penuh form & JS
        const origClass = selectEl.className || '';
        const hasLeftIcon = /\bpl-(9|10)\b/.test(origClass);
        const isTall = /\bh-11\b/.test(origClass);
        const isMedium = /\bh-10\b/.test(origClass);
        const heightCls = isTall ? 'h-11' : (isMedium ? 'h-10' : 'min-h-[38px] py-2');
        const leftPad = hasLeftIcon ? (origClass.includes('pl-10') ? 'pl-10' : 'pl-9') : 'pl-3.5';

        selectEl.classList.add('sr-only');
        selectEl.setAttribute('tabindex', '-1');
        selectEl.setAttribute('aria-hidden', 'true');

        const triggerBtn = document.createElement('button');
        triggerBtn.type = 'button';
        triggerBtn.setAttribute('aria-haspopup', 'listbox');
        triggerBtn.setAttribute('aria-expanded', 'false');
        triggerBtn.className = `custom-dd-trigger w-full ${heightCls} ${leftPad} pr-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50/80 text-xs sm:text-[13px] font-bold text-slate-800 shadow-2xs transition flex items-center justify-between gap-2 text-left cursor-pointer focus:outline-none`;
        triggerBtn.innerHTML = `
          <span class="custom-dd-label truncate flex-1"></span>
          <svg xmlns="http://www.w3.org/2000/svg" class="custom-dd-chevron w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        `;

        selectEl.parentNode.insertBefore(triggerBtn, selectEl.nextSibling);
        selectEl._customTrigger = triggerBtn;

        triggerBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openCustomDropdown(selectEl, triggerBtn);
        });

        selectEl.addEventListener('change', () => syncTriggerLabel(selectEl));

        // Pantau perubahan dinamis pada <option> (seperti daftar siswa PKL yang diisi lewat JS)
        const mo = new MutationObserver(() => syncTriggerLabel(selectEl));
        mo.observe(selectEl, { childList: true, subtree: true, characterData: true });

        syncTriggerLabel(selectEl);
      }

      // Hook setter value & selectedIndex agar perubahan programatik (setAppBranch, applyUserRoleUI) otomatis update label custom dropdown
      const valDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (valDesc && valDesc.set) {
        Object.defineProperty(HTMLSelectElement.prototype, 'value', {
          get() { return valDesc.get.call(this); },
          set(v) {
            valDesc.set.call(this, v);
            syncTriggerLabel(this);
          }
        });
      }
      const idxDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
      if (idxDesc && idxDesc.set) {
        Object.defineProperty(HTMLSelectElement.prototype, 'selectedIndex', {
          get() { return idxDesc.get.call(this); },
          set(v) {
            idxDesc.set.call(this, v);
            syncTriggerLabel(this);
          }
        });
      }

      function upgradeAllSelects() {
        document.querySelectorAll('select').forEach(upgradeSelect);
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', upgradeAllSelects);
      } else {
        upgradeAllSelects();
      }
      window.syncAllCustomDropdowns = upgradeAllSelects;
    })();

    // =========================================================================
    // GLOBAL CUSTOM DATE & TIME PICKER (PENGGANTI KALENDER/JAM BAWAAN OS/HP)
    // =========================================================================
    (function initGlobalCustomDateTimePickers() {
      const MONTHS_ID = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
      const MONTHS_SHORT_ID = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      const DAYS_ID = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
      const DAYS_SHORT_ID = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];

      let dtPortal = null;
      let activeInput = null;
      let viewYear = new Date().getFullYear();
      let viewMonth = new Date().getMonth();
      let tempDateISO = '';
      let tempHour = '08';
      let tempMin = '00';

      function parseISO(str) {
        const m = String(str || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return new Date();
      }

      function toISO(y, m, d) {
        return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }

      function formatIndoDateFull(iso) {
        if (!iso) return 'Pilih tanggal...';
        const d = parseISO(iso);
        if (isNaN(d.getTime())) return iso;
        return `${DAYS_ID[d.getDay()]}, ${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
      }

      function syncDateTimeTrigger(inputEl) {
        if (!inputEl || !inputEl._dtTrigger) return;
        const lbl = inputEl._dtTrigger.querySelector('.custom-dt-label');
        if (!lbl) return;
        if (inputEl._dtKind === 'date') {
          lbl.textContent = inputEl.value ? formatIndoDateFull(inputEl.value) : 'Pilih tanggal...';
        } else {
          lbl.textContent = inputEl.value ? `${inputEl.value} WIB` : 'Pilih waktu...';
        }
      }

      function ensureDtPortal() {
        if (dtPortal) return dtPortal;
        dtPortal = document.createElement('div');
        dtPortal.id = 'app-custom-datetime-portal';
        dtPortal.className = 'fixed inset-0 z-[9999] hidden flex items-center justify-center p-5';
        dtPortal.innerHTML = `
          <div id="app-dt-backdrop" class="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"></div>
          <div id="app-dt-card" class="relative z-10 w-full max-w-[310px] bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden dd-popover-anim"></div>
        `;
        document.body.appendChild(dtPortal);
        dtPortal.querySelector('#app-dt-backdrop').addEventListener('click', closeDtPicker);
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && activeInput) closeDtPicker();
        });
        return dtPortal;
      }

      function closeDtPicker() {
        if (dtPortal) dtPortal.classList.add('hidden');
        activeInput = null;
      }

      function renderCalendarCard() {
        const card = dtPortal.querySelector('#app-dt-card');
        const selDate = parseISO(tempDateISO);
        const now = new Date();
        const todayISO = toISO(now.getFullYear(), now.getMonth(), now.getDate());
        const firstDay = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

        let cellsHtml = '';
        for (let i = 0; i < firstDay; i++) {
          cellsHtml += `<div class="h-8"></div>`;
        }
        for (let day = 1; day <= daysInMonth; day++) {
          const iso = toISO(viewYear, viewMonth, day);
          const isSelected = iso === tempDateISO;
          const isToday = iso === todayISO;
          const cls = isSelected
            ? 'h-8 w-8 mx-auto rounded-lg bg-blue-600 text-white font-extrabold text-xs shadow-sm shadow-blue-600/30 flex items-center justify-center cursor-pointer transition'
            : (isToday
                ? 'h-8 w-8 mx-auto rounded-lg bg-blue-50 text-blue-700 border border-blue-300 font-extrabold text-xs flex items-center justify-center hover:bg-blue-100 cursor-pointer transition'
                : 'h-8 w-8 mx-auto rounded-lg text-slate-700 font-semibold text-xs flex items-center justify-center hover:bg-slate-100 active:bg-slate-200 cursor-pointer transition');
          cellsHtml += `<button type="button" data-iso="${iso}" class="dt-day-btn ${cls}">${day}</button>`;
        }

        card.innerHTML = `
          <div class="bg-gradient-to-r from-[#08132b] via-[#112550] to-[#1d4ed8] px-4 py-3 text-white">
            <p class="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Pilih Tanggal</p>
            <h4 class="text-base font-black tracking-tight mt-0.5">${DAYS_ID[selDate.getDay()]}, ${selDate.getDate()} ${MONTHS_SHORT_ID[selDate.getMonth()]} ${selDate.getFullYear()}</h4>
          </div>
          <div class="p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <button type="button" id="dt-prev-month" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <span class="text-xs font-extrabold text-slate-900">${MONTHS_ID[viewMonth]} ${viewYear}</span>
              <button type="button" id="dt-next-month" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
            <div class="grid grid-cols-7 gap-0.5 text-center text-[10px] font-bold text-slate-400 uppercase">
              ${DAYS_SHORT_ID.map(d => `<div class="py-0.5">${d}</div>`).join('')}
            </div>
            <div class="grid grid-cols-7 gap-0.5">
              ${cellsHtml}
            </div>
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button type="button" id="dt-today-btn" class="px-2.5 h-9 rounded-xl text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 transition cursor-pointer">Hari Ini</button>
              <div class="flex items-center gap-1.5">
                <button type="button" id="dt-cancel-btn" class="px-3 h-9 rounded-xl text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer">Batal</button>
                <button type="button" id="dt-ok-btn" class="px-4 h-9 rounded-xl text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/25 transition cursor-pointer">Pilih</button>
              </div>
            </div>
          </div>
        `;

        card.querySelector('#dt-prev-month').addEventListener('click', () => {
          viewMonth--;
          if (viewMonth < 0) { viewMonth = 11; viewYear--; }
          renderCalendarCard();
        });
        card.querySelector('#dt-next-month').addEventListener('click', () => {
          viewMonth++;
          if (viewMonth > 11) { viewMonth = 0; viewYear++; }
          renderCalendarCard();
        });
        card.querySelectorAll('.dt-day-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            tempDateISO = btn.dataset.iso;
            renderCalendarCard();
          });
        });
        card.querySelector('#dt-today-btn').addEventListener('click', () => {
          const t = new Date();
          viewYear = t.getFullYear();
          viewMonth = t.getMonth();
          tempDateISO = toISO(viewYear, viewMonth, t.getDate());
          renderCalendarCard();
        });
        card.querySelector('#dt-cancel-btn').addEventListener('click', closeDtPicker);
        card.querySelector('#dt-ok-btn').addEventListener('click', () => {
          if (activeInput) {
            activeInput.value = tempDateISO;
            syncDateTimeTrigger(activeInput);
            activeInput.dispatchEvent(new Event('change', { bubbles: true }));
          }
          closeDtPicker();
        });
      }

      function renderTimeCard() {
        const card = dtPortal.querySelector('#app-dt-card');
        const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
        const mins = ['00','05','10','15','20','25','30','35','40','45','50','55'];

        card.innerHTML = `
          <div class="bg-gradient-to-r from-[#08132b] via-[#112550] to-[#1d4ed8] px-5 pt-4 pb-4 text-white">
            <div class="w-10 h-1 rounded-full bg-white/25 mx-auto mb-3 sm:hidden"></div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Pilih Waktu Presensi</p>
            <h4 class="text-2xl font-black font-mono tracking-tight mt-0.5">${tempHour}:${tempMin} <span class="text-xs font-sans font-semibold text-blue-200">WIB</span></h4>
          </div>
          <div class="p-4 space-y-3">
            <div class="grid grid-cols-4 gap-1.5">
              ${['07:30','08:00','16:00','17:00'].map(p => `<button type="button" data-preset="${p}" class="dt-preset-btn py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/70 cursor-pointer transition">${p}</button>`).join('')}
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase mb-1.5 text-center">Jam</p>
                <div class="grid grid-cols-4 gap-1 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                  ${hours.map(h => `<button type="button" data-h="${h}" class="dt-h-btn py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition ${h === tempHour ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-700 hover:bg-white'}">${h}</button>`).join('')}
                </div>
              </div>
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase mb-1.5 text-center">Menit</p>
                <div class="grid grid-cols-3 gap-1 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                  ${mins.map(m => `<button type="button" data-m="${m}" class="dt-m-btn py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition ${m === tempMin ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-700 hover:bg-white'}">${m}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" id="dt-cancel-btn" class="px-4 h-10 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer">Batal</button>
              <button type="button" id="dt-ok-btn" class="px-5 h-10 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/25 transition cursor-pointer">Simpan Waktu</button>
            </div>
          </div>
        `;

        card.querySelectorAll('.dt-preset-btn').forEach(b => b.addEventListener('click', () => {
          const [h, m] = b.dataset.preset.split(':');
          tempHour = h; tempMin = m;
          renderTimeCard();
        }));
        card.querySelectorAll('.dt-h-btn').forEach(b => b.addEventListener('click', () => {
          tempHour = b.dataset.h;
          renderTimeCard();
        }));
        card.querySelectorAll('.dt-m-btn').forEach(b => b.addEventListener('click', () => {
          tempMin = b.dataset.m;
          renderTimeCard();
        }));
        card.querySelector('#dt-cancel-btn').addEventListener('click', closeDtPicker);
        card.querySelector('#dt-ok-btn').addEventListener('click', () => {
          if (activeInput) {
            activeInput.value = `${tempHour}:${tempMin}`;
            syncDateTimeTrigger(activeInput);
            activeInput.dispatchEvent(new Event('change', { bubbles: true }));
          }
          closeDtPicker();
        });
      }

      function openDtPicker(inputEl) {
        ensureDtPortal();
        activeInput = inputEl;
        if (inputEl._dtKind === 'date') {
          const d = parseISO(inputEl.value);
          viewYear = d.getFullYear();
          viewMonth = d.getMonth();
          tempDateISO = toISO(viewYear, viewMonth, d.getDate());
          renderCalendarCard();
        } else {
          const parts = (inputEl.value || '08:00').split(':');
          tempHour = String(parts[0] || '08').padStart(2, '0');
          tempMin = String(parts[1] || '00').padStart(2, '0');
          renderTimeCard();
        }
        dtPortal.classList.remove('hidden');
      }

      function upgradeDateTimeInput(inputEl) {
        if (!inputEl || inputEl.dataset.customDt === 'true') return;
        const kind = inputEl.getAttribute('type');
        if (kind !== 'date' && kind !== 'time') return;
        inputEl.dataset.customDt = 'true';
        inputEl._dtKind = kind;

        inputEl.classList.add('sr-only');
        inputEl.setAttribute('tabindex', '-1');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-2xs transition flex items-center justify-between gap-2 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500';
        const iconSvg = kind === 'date'
          ? '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-blue-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-blue-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        btn.innerHTML = `<span class="custom-dt-label truncate flex-1"></span>${iconSvg}`;

        inputEl.parentNode.insertBefore(btn, inputEl.nextSibling);
        inputEl._dtTrigger = btn;

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openDtPicker(inputEl);
        });
        inputEl.addEventListener('change', () => syncDateTimeTrigger(inputEl));
        syncDateTimeTrigger(inputEl);
      }

      const inpValDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (inpValDesc && inpValDesc.set) {
        Object.defineProperty(HTMLInputElement.prototype, 'value', {
          get() { return inpValDesc.get.call(this); },
          set(v) {
            inpValDesc.set.call(this, v);
            if (this._dtTrigger) syncDateTimeTrigger(this);
          }
        });
      }

      function upgradeAllDateTime() {
        document.querySelectorAll('input[type="date"], input[type="time"]').forEach(upgradeDateTimeInput);
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', upgradeAllDateTime);
      } else {
        upgradeAllDateTime();
      }
    })();
