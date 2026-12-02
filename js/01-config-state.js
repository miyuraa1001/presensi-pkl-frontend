    // --- 0. CUSTOM DIALOG, ALERT, CONFIRM & TOAST SYSTEM (ASTRA DAIHATSU) ---
    let alertResolveCallback = null;
    let confirmResolveCallback = null;

    function showAppAlert(message, type = 'info', title = null) {
      return new Promise((resolve) => {
        alertResolveCallback = resolve;
        const modal = document.getElementById('app-alert-modal');
        const titleEl = document.getElementById('alert-title');
        const msgEl = document.getElementById('alert-message');
        const iconBox = document.getElementById('alert-icon-box');
        const iconEl = document.getElementById('alert-icon');
        const btn = document.getElementById('alert-confirm-btn');

        const msgLower = (message || '').toLowerCase();
        if (!type || type === 'info') {
          if (msgLower.includes('berhasil') || msgLower.includes('sukses') || msgLower.includes('selamat')) {
            type = 'success';
          } else if (msgLower.includes('gagal') || msgLower.includes('ditolak') || msgLower.includes('salah') || msgLower.includes('error')) {
            type = 'error';
          } else if (msgLower.includes('wajib') || msgLower.includes('peringatan') || msgLower.includes('pastikan') || msgLower.includes('perhatian')) {
            type = 'warning';
          }
        }

        if (!title) {
          if (type === 'success') title = "Berhasil!";
          else if (type === 'error') title = "Aksi Gagal / Ditolak";
          else if (type === 'warning') title = "Peringatan";
          else title = "Informasi Presensi";
        }

        titleEl.innerText = title;
        msgEl.innerHTML = (message || '').replace(/\n/g, '<br>');

        if (type === 'success') {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-emerald-50 text-emerald-600 border border-emerald-200";
          iconEl.setAttribute('data-lucide', 'check-circle-2');
          btn.className = "w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/30 active:scale-95 transition flex items-center justify-center gap-1.5";
          btn.innerText = "Mengerti";
        } else if (type === 'error') {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-red-50 text-red-600 border border-red-200";
          iconEl.setAttribute('data-lucide', 'alert-circle');
          btn.className = "w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/30 active:scale-95 transition flex items-center justify-center gap-1.5";
          btn.innerText = "Tutup & Coba Lagi";
        } else if (type === 'warning') {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-amber-50 text-amber-600 border border-amber-200";
          iconEl.setAttribute('data-lucide', 'alert-triangle');
          btn.className = "w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-600/30 active:scale-95 transition flex items-center justify-center gap-1.5";
          btn.innerText = "Mengerti";
        } else {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-blue-50 text-blue-600 border border-blue-200";
          iconEl.setAttribute('data-lucide', 'info');
          btn.className = "w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 active:scale-95 transition flex items-center justify-center gap-1.5";
          btn.innerText = "OK";
        }

        if (window.lucide) lucide.createIcons();
        modal.classList.remove('hidden');
      });
    }

    function closeAppAlert() {
      const modal = document.getElementById('app-alert-modal');
      if (modal) modal.classList.add('hidden');
      if (alertResolveCallback) {
        alertResolveCallback();
        alertResolveCallback = null;
      }
    }

    // Override native window.alert so all popups look modern & unified
    window.alert = function(msg) {
      return showAppAlert(msg);
    };

    function showAppConfirm(message, title = "Konfirmasi Tindakan", options = {}) {
      return new Promise((resolve) => {
        confirmResolveCallback = resolve;
        const modal = document.getElementById('app-confirm-modal');
        const titleEl = document.getElementById('confirm-title');
        const msgEl = document.getElementById('confirm-message');
        const okBtn = document.getElementById('confirm-ok-btn');
        const cancelBtn = document.getElementById('confirm-cancel-btn');
        const iconBox = document.getElementById('confirm-icon-box');
        const iconEl = document.getElementById('confirm-icon');

        titleEl.innerText = title;
        msgEl.innerHTML = (message || '').replace(/\n/g, '<br>');

        okBtn.innerText = options.okText || "Ya, Lanjutkan";
        cancelBtn.innerText = options.cancelText || "Batal";

        if (options.isDanger) {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-red-50 text-red-600 border border-red-200";
          iconEl.setAttribute('data-lucide', 'alert-triangle');
          okBtn.className = "py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/25 active:scale-95 transition";
        } else {
          iconBox.className = "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner bg-blue-50 text-blue-600 border border-blue-200";
          iconEl.setAttribute('data-lucide', 'help-circle');
          okBtn.className = "py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/25 active:scale-95 transition";
        }

        if (window.lucide) lucide.createIcons();
        modal.classList.remove('hidden');
      });
    }

    function resolveConfirmModal(result) {
      const modal = document.getElementById('app-confirm-modal');
      if (modal) modal.classList.add('hidden');
      if (confirmResolveCallback) {
        confirmResolveCallback(result);
        confirmResolveCallback = null;
      }
    }

    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const toast = document.createElement('div');
      
      let bg = "bg-slate-900 text-white";
      let icon = "info";
      if (type === 'success') {
        bg = "bg-emerald-600 text-white shadow-emerald-600/25";
        icon = "check-circle";
      } else if (type === 'error') {
        bg = "bg-red-600 text-white shadow-red-600/25";
        icon = "alert-circle";
      } else if (type === 'warning') {
        bg = "bg-amber-600 text-white shadow-amber-600/25";
        icon = "alert-triangle";
      }

      toast.className = `pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-xl ${bg} text-xs font-bold transition-all duration-300 transform -translate-y-2 opacity-0`;
      toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4"></i><span>${message}</span>`;
      container.appendChild(toast);
      if (window.lucide) lucide.createIcons();

      requestAnimationFrame(() => {
        toast.classList.remove('-translate-y-2', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
      });

      setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('-translate-y-2', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    // Alias showAppToast ke showToast agar kompatibel di semua pemanggilan
    const showAppToast = showToast;
    window.showAppToast = showToast;

    // Register PWA Service Worker for homescreen install
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch((err) => {
          console.warn('SW registration failed:', err);
        });
      });
    }

    // =========================================================================
    // PWA INSTALL / HOMESCREEN HANDLING & PROGRESS NOTIFICATION
    // =========================================================================
    let deferredPwaPrompt = null;
    let pwaInstallTimer = null;

    // Detect if already installed & running standalone
    function isRunningStandalone() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
             (window.navigator.standalone === true);
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPwaPrompt = e;
      console.log('PWA: beforeinstallprompt event captured');
      const btnTxt = document.getElementById('btn-pwa-install-txt');
      if (btnTxt && !isRunningStandalone()) {
        btnTxt.innerText = "Download & Pasang Web APK";
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredPwaPrompt = null;
      console.log('PWA: appinstalled event fired');
      const btnTxt = document.getElementById('btn-pwa-install-txt');
      if (btnTxt) {
        btnTxt.innerText = "Aplikasi Sudah Terpasang";
      }
      setPwaInstallSuccessState();
      showAppToast('Aplikasi Presensi PKL berhasil dipasang di Layar Utama HP!', 'success');
    });

    // Initial check on load
    document.addEventListener('DOMContentLoaded', () => {
      if (isRunningStandalone()) {
        const btnTxt = document.getElementById('btn-pwa-install-txt');
        if (btnTxt) btnTxt.innerText = "Aplikasi Sudah Terpasang";
      }
    });

    function openPwaInstallModal() {
      const modal = document.getElementById('pwa-install-modal');
      if (!modal) return;
      modal.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closePwaInstallModal() {
      const modal = document.getElementById('pwa-install-modal');
      if (modal) modal.classList.add('hidden');
      if (pwaInstallTimer) {
        clearTimeout(pwaInstallTimer);
        pwaInstallTimer = null;
      }
    }

    function updatePwaStep(stepNum, status) {
      // status: 'pending', 'active', 'done'
      const el = document.getElementById(`pwa-step-${stepNum}`);
      if (!el) return;
      const numBox = el.querySelector('.step-num');
      const checkIcon = el.querySelector('.step-check');

      if (status === 'active') {
        el.className = 'flex items-center gap-2.5 p-2 rounded-xl transition text-blue-700 bg-blue-50/80 font-bold border border-blue-200/50';
        if (numBox) {
          numBox.className = 'step-num w-5 h-5 rounded-full flex items-center justify-center bg-blue-600 text-white text-[10px] font-bold animate-pulse';
          numBox.classList.remove('hidden');
        }
        if (checkIcon) checkIcon.classList.add('hidden');
      } else if (status === 'done') {
        el.className = 'flex items-center gap-2.5 p-2 rounded-xl transition text-emerald-800 bg-emerald-50/60 font-semibold border border-emerald-200/40';
        if (numBox) numBox.classList.add('hidden');
        if (checkIcon) {
          checkIcon.classList.remove('hidden');
          checkIcon.className = 'step-check w-4 h-4 text-emerald-600 font-black';
        }
      } else { // pending
        el.className = 'flex items-center gap-2.5 p-2 rounded-xl transition text-slate-400 font-medium';
        if (numBox) {
          numBox.className = 'step-num w-5 h-5 rounded-full flex items-center justify-center bg-slate-200 text-slate-600 text-[10px] font-bold';
          numBox.classList.remove('hidden');
        }
        if (checkIcon) checkIcon.classList.add('hidden');
      }
    }

    function setPwaInstallProgress(percent, title, desc) {
      const pctEl = document.getElementById('pwa-install-percent');
      const barEl = document.getElementById('pwa-install-progress-bar');
      const txtEl = document.getElementById('pwa-install-status-txt');
      const descEl = document.getElementById('pwa-install-status-desc');

      if (pctEl) pctEl.innerText = `${percent}%`;
      if (barEl) barEl.style.width = `${percent}%`;
      if (txtEl) txtEl.innerText = title;
      if (descEl) descEl.innerText = desc;
    }

    function setPwaInstallSuccessState() {
      const loadingState = document.getElementById('pwa-install-loading-state');
      const successState = document.getElementById('pwa-install-success-state');
      const manualState = document.getElementById('pwa-install-manual-state');

      if (loadingState) loadingState.classList.add('hidden');
      if (manualState) manualState.classList.add('hidden');
      if (successState) {
        successState.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function setPwaInstallManualState() {
      const loadingState = document.getElementById('pwa-install-loading-state');
      const successState = document.getElementById('pwa-install-success-state');
      const manualState = document.getElementById('pwa-install-manual-state');

      if (loadingState) loadingState.classList.add('hidden');
      if (successState) successState.classList.add('hidden');
      if (manualState) {
        manualState.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    async function triggerPwaInstall() {
      if (isRunningStandalone()) {
        showAppAlert(
          'Aplikasi Presensi PKL Astra Daihatsu sudah terpasang dan sedang berjalan langsung dari Layar Utama HP Anda (WebAPK Layar Penuh).',
          'Aplikasi Sudah Terpasang',
          'success'
        );
        return;
      }

      openPwaInstallModal();

      // Reset to loading state
      const loadingState = document.getElementById('pwa-install-loading-state');
      const successState = document.getElementById('pwa-install-success-state');
      const manualState = document.getElementById('pwa-install-manual-state');
      if (loadingState) loadingState.classList.remove('hidden');
      if (successState) successState.classList.add('hidden');
      if (manualState) manualState.classList.add('hidden');

      try {
        updatePwaStep(1, 'active');
        updatePwaStep(2, 'pending');
        updatePwaStep(3, 'pending');
        setPwaInstallProgress(25, 'Menyiapkan berkas Web APK...', 'Mengunduh paket manifest dan icon resolusi tinggi...');
        if (typeof showToast === 'function') showToast('Menyiapkan berkas Web APK...', 'info');

        // Step 1: Simulated download asset verification
        await new Promise(r => setTimeout(r, 600));
        updatePwaStep(1, 'done');
        updatePwaStep(2, 'active');
        setPwaInstallProgress(60, 'Sinkronisasi Layanan Google Play...', 'Memverifikasi paket WebAPK murni bebas dari badge Chrome...');

        await new Promise(r => setTimeout(r, 600));

        if (deferredPwaPrompt) {
          updatePwaStep(2, 'done');
          updatePwaStep(3, 'active');
          setPwaInstallProgress(85, 'Membuka pop-up sistem...', 'Silakan tekan tombol "Instal" pada dialog Google Play...');

          try {
            deferredPwaPrompt.prompt();
            const { outcome } = await deferredPwaPrompt.userChoice;
            if (outcome === 'accepted') {
              setPwaInstallProgress(95, 'Sedang memasang ke Layar Utama HP...', 'Sistem Android sedang mengintegrasikan aplikasi ke launcher...');
              if (typeof showToast === 'function') showToast('Sedang memasang ke Layar Utama HP...', 'info');

              // Wait for installation confirmation
              pwaInstallTimer = setTimeout(() => {
                updatePwaStep(3, 'done');
                setPwaInstallProgress(100, 'Selesai!', 'Aplikasi berhasil dipasang.');
                setPwaInstallSuccessState();
              }, 2000);
            } else {
              if (typeof showToast === 'function') showToast('Instalasi dibatalkan', 'warning');
              closePwaInstallModal();
            }
          } catch (err) {
            console.warn('PWA prompt failed:', err);
            setPwaInstallManualState();
          }
        } else {
          // deferredPwaPrompt not available (e.g. Chrome on Android without prompt, or already dismissed)
          updatePwaStep(2, 'done');
          setPwaInstallProgress(90, 'Petunjuk Pemasangan Cepat', 'Ikuti langkah pemasangan manual di bawah ini');
          await new Promise(r => setTimeout(r, 400));
          setPwaInstallManualState();
        }
      } catch (err) {
        console.error('PWA install error:', err);
        setPwaInstallManualState();
      }
    }

    function retryPwaPrompt() {
      if (deferredPwaPrompt) {
        triggerPwaInstall();
      } else {
        showPwaGuideModal();
        closePwaInstallModal();
      }
    }

    function showPwaGuideModal() {
      const modal = document.getElementById('pwa-guide-modal');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closePwaGuideModal() {
      const modal = document.getElementById('pwa-guide-modal');
      if (modal) {
        modal.classList.add('hidden');
      }
    }

    // --- 1. KONFIGURASI PARAMETER GEOFENCING MULTI-CABANG ASTRA DAIHATSU ---
    // 5 Data Cabang Valid Resmi Astra Daihatsu Lampung (Radius Maksimal 75m)
    const DAIHATSU_BRANCHES_DEFAULT = {
      'BDL_AYANI': {
        id: 'BDL_AYANI',
        code: 'BDL_AYANI',
        key: 'BDL_AYANI',
        name: 'Astra Daihatsu Lampung - Ahmad Yani',
        shortName: 'Ahmad Yani',
        city: 'Bandar Lampung Pusat',
        address: 'Palapa, Jl. Jenderal Ahmad Yani No. 1, Gotong Royong, Kec. Tj. Karang Pusat, Kota Bandar Lampung, Lampung 35213',
        lat: -5.421220,
        lng: 105.252890,
        radiusMeters: 150
      },
      'BDL_SOETTA': {
        id: 'BDL_SOETTA',
        code: 'BDL_SOETTA',
        key: 'BDL_SOETTA',
        name: 'Astra Daihatsu Lampung - Soekarno Hatta',
        shortName: 'Soekarno Hatta',
        city: 'Bypass Bandar Lampung',
        address: 'Jl. Lintas Sumatera (Soekarno-Hatta) No. 40A, Kalibalau Kencana, Kec. Kedamaian, Kota Bandar Lampung, Lampung 35122',
        lat: -5.393713,
        lng: 105.288628,
        radiusMeters: 150
      },
      'BDJ_PROKLAMATOR': {
        id: 'BDJ_PROKLAMATOR',
        code: 'BDJ_PROKLAMATOR',
        key: 'BDJ_PROKLAMATOR',
        name: 'Astra Daihatsu Lampung - Bandar Jaya',
        shortName: 'Bandar Jaya',
        city: 'Lampung Tengah',
        address: 'Jl. Proklamator Raya No. 81D, Bandar Jaya Tim., Kec. Terbanggi Besar, Kabupaten Lampung Tengah, Lampung 34161',
        lat: -4.950139,
        lng: 105.215034,
        radiusMeters: 150
      },
      'KTB_LAMPURA': {
        id: 'KTB_LAMPURA',
        code: 'KTB_LAMPURA',
        key: 'KTB_LAMPURA',
        name: 'Astra Daihatsu Lampung Utara - Kotabumi',
        shortName: 'Kotabumi',
        city: 'Lampung Utara',
        address: 'Jl. Alamsyah RPN, Klp. Tujuh, Kec. Kotabumi Sel., Kabupaten Lampung Utara, Lampung 34514',
        lat: -4.844410,
        lng: 104.909920,
        radiusMeters: 150
      },
      'LTM_SRIBAWONO': {
        id: 'LTM_SRIBAWONO',
        code: 'LTM_SRIBAWONO',
        key: 'LTM_SRIBAWONO',
        name: 'Astra Daihatsu Lampung Timur - Bandar Sribawono',
        shortName: 'Bandar Sribawono',
        city: 'Lampung Timur',
        address: 'Jl. Ir. Sutami, Sri Menanti, Kec. Bandar Sribawono, Kabupaten Lampung Timur, Lampung 34389',
        lat: -5.311915,
        lng: 105.750210,
        radiusMeters: 150
      }
    };

    const DAIHATSU_BRANCHES = JSON.parse(JSON.stringify(DAIHATSU_BRANCHES_DEFAULT));

    // Aliases untuk backward compatibility nama lama di local storage & database
    DAIHATSU_BRANCHES['Ahmad Yani'] = DAIHATSU_BRANCHES['BDL_AYANI'];
    DAIHATSU_BRANCHES['Soekarno Hatta'] = DAIHATSU_BRANCHES['BDL_SOETTA'];
    DAIHATSU_BRANCHES['Bandar Jaya'] = DAIHATSU_BRANCHES['BDJ_PROKLAMATOR'];
    DAIHATSU_BRANCHES['Lampung Utara'] = DAIHATSU_BRANCHES['KTB_LAMPURA'];
    DAIHATSU_BRANCHES['Kotabumi'] = DAIHATSU_BRANCHES['KTB_LAMPURA'];
    DAIHATSU_BRANCHES['Lampung Timur'] = DAIHATSU_BRANCHES['LTM_SRIBAWONO'];
    DAIHATSU_BRANCHES['Bandar Sribhawono'] = DAIHATSU_BRANCHES['LTM_SRIBAWONO'];
    DAIHATSU_BRANCHES['Bandar Sribawono'] = DAIHATSU_BRANCHES['LTM_SRIBAWONO'];

    function getBranchConfig(branchKey) {
      if (!branchKey) return DAIHATSU_BRANCHES['BDL_AYANI'];
      const normalized = branchKey.toString().trim();
      if (DAIHATSU_BRANCHES[normalized]) return DAIHATSU_BRANCHES[normalized];

      const lower = normalized.toLowerCase();
      // Alias lookup
      if (lower.includes('soekarno') || lower.includes('soetta') || lower.includes('by pass') || lower.includes('bypass')) return DAIHATSU_BRANCHES['BDL_SOETTA'];
      if (lower.includes('proklamator') || lower.includes('bandar jaya')) return DAIHATSU_BRANCHES['BDJ_PROKLAMATOR'];
      if (lower.includes('kotabumi') || lower.includes('lampura') || lower.includes('lampung utara')) return DAIHATSU_BRANCHES['KTB_LAMPURA'];
      if (lower.includes('sribawono') || lower.includes('sribhawono') || lower.includes('lampung timur')) return DAIHATSU_BRANCHES['LTM_SRIBAWONO'];
      if (lower.includes('ahmad yani') || lower.includes('ayani') || lower.includes('palapa')) return DAIHATSU_BRANCHES['BDL_AYANI'];

      for (const k in DAIHATSU_BRANCHES_DEFAULT) {
        const b = DAIHATSU_BRANCHES_DEFAULT[k];
        if (
          b.id.toLowerCase() === lower ||
          b.key.toLowerCase() === lower ||
          b.name.toLowerCase() === lower ||
          b.name.toLowerCase().includes(lower) ||
          b.shortName.toLowerCase() === lower ||
          b.shortName.toLowerCase().includes(lower)
        ) {
          return b;
        }
      }
      return DAIHATSU_BRANCHES['BDL_AYANI'];
    }

    // Fungsi menerapkan konfigurasi radius & titik pusat kustom dari cloud database
    function applyCustomBranchConfigs(customConfigs) {
      if (!customConfigs || typeof customConfigs !== 'object') return;
      for (const branchKey in customConfigs) {
        const cfg = customConfigs[branchKey];
        const targetBranch = getBranchConfig(branchKey);
        if (targetBranch && cfg) {
          if (cfg.lat && !isNaN(Number(cfg.lat))) targetBranch.lat = Number(cfg.lat);
          if (cfg.lng && !isNaN(Number(cfg.lng))) targetBranch.lng = Number(cfg.lng);
          if (cfg.radiusMeters && !isNaN(Number(cfg.radiusMeters))) targetBranch.radiusMeters = Number(cfg.radiusMeters);
        }
      }
      const curBranch = localStorage.getItem('pkl_user_cabang') || (typeof currentUser !== 'undefined' ? currentUser.cabang : 'BDL_AYANI') || 'BDL_AYANI';
      const bObj = getBranchConfig(curBranch);
      if (bObj && typeof workshopConfig !== 'undefined') {
        workshopConfig.lat = bObj.lat;
        workshopConfig.lng = bObj.lng;
        workshopConfig.radiusMeters = bObj.radiusMeters;
        localStorage.setItem('pkl_workshop_lat', bObj.lat);
        localStorage.setItem('pkl_workshop_lng', bObj.lng);
        localStorage.setItem('pkl_workshop_radius', bObj.radiusMeters);

        const internRadEl = document.getElementById('intern-view-radius-meters');
        if (internRadEl) internRadEl.innerText = bObj.radiusMeters + ' meter';
        const footerRadEl = document.getElementById('footer-geofence-radius');
        if (footerRadEl) footerRadEl.innerText = bObj.radiusMeters + 'm';
        const internAddrEl = document.getElementById('intern-branch-address-display');
        if (internAddrEl) internAddrEl.innerText = bObj.address;
        document.querySelectorAll('.app-branch-name').forEach(el => { el.innerText = bObj.name; });

        const cfgLat = document.getElementById('cfg-workshop-lat');
        const cfgLng = document.getElementById('cfg-workshop-lng');
        const cfgRad = document.getElementById('cfg-workshop-radius');
        const radDisp = document.getElementById('radius-val-display');
        if (cfgLat) cfgLat.value = bObj.lat;
        if (cfgLng) cfgLng.value = bObj.lng;
        if (cfgRad) cfgRad.value = bObj.radiusMeters;
        if (radDisp) radDisp.innerText = bObj.radiusMeters + ' meter';
        if (typeof updateRadiusPresetActiveUI === 'function') updateRadiusPresetActiveUI(bObj.radiusMeters);

        if (typeof updateDistanceUI === 'function') updateDistanceUI();
        if (typeof updateRadiusUI === 'function' && typeof userLocation !== 'undefined') {
          updateRadiusUI(userLocation.distance, userLocation.isInside);
        }
      }
    }

    // Muat konfigurasi radius & cabang yang tersimpan di cache lokal
    try {
      const storedBranchConfigs = localStorage.getItem('pkl_custom_branch_configs');
      if (storedBranchConfigs) {
        applyCustomBranchConfigs(JSON.parse(storedBranchConfigs));
      }
    } catch(e) {}

    const REAL_DAIHATSU_AHMAD_YANI = DAIHATSU_BRANCHES['BDL_AYANI'];

    // Auto-migrasi ke 5 titik koordinat & radius 75m resmi terbaru
    const rawSavedBranch = localStorage.getItem('pkl_user_cabang') || 'BDL_AYANI';
    const initialBranchObj = getBranchConfig(rawSavedBranch);
    const initialBranchKey = initialBranchObj.id;
    localStorage.setItem('pkl_user_cabang', initialBranchKey);

    const savedLatRaw = localStorage.getItem('pkl_workshop_lat');
    const parsedLat = parseFloat(savedLatRaw);
    const savedRad = parseInt(localStorage.getItem('pkl_workshop_radius'));

    // Cek apakah koordinat lokal masih memuat nilai displaced / koordinat lama yang tidak akurat
    const isDisplacedOrOldCoords = !savedLatRaw || isNaN(parsedLat) ||
      Math.abs(parsedLat - (-5.419142)) < 0.0002 ||
      Math.abs(parsedLat - (-5.388735)) < 0.0002 ||
      Math.abs(parsedLat - (-4.948554)) < 0.0002 ||
      Math.abs(parsedLat - (-4.832325)) < 0.0002 ||
      Math.abs(parsedLat - (-5.324824)) < 0.0002 ||
      Math.abs(parsedLat - (-5.3932)) < 0.0002 ||
      Math.abs(parsedLat - (-5.3970)) < 0.0002 ||
      !savedRad || isNaN(savedRad) || savedRad < 30;

    if (isDisplacedOrOldCoords) {
      localStorage.setItem('pkl_workshop_lat', initialBranchObj.lat);
      localStorage.setItem('pkl_workshop_lng', initialBranchObj.lng);
      localStorage.setItem('pkl_workshop_radius', initialBranchObj.radiusMeters);
      try {
        const storedCustom = JSON.parse(localStorage.getItem('pkl_custom_branch_configs') || '{}');
        if (storedCustom['BDL_AYANI'] && Math.abs(storedCustom['BDL_AYANI'].lat - (-5.419142)) < 0.0002) {
          localStorage.removeItem('pkl_custom_branch_configs');
        }
      } catch (e) {}
    }

    let workshopConfig = {
      lat: parseFloat(localStorage.getItem('pkl_workshop_lat')) || initialBranchObj.lat,
      lng: parseFloat(localStorage.getItem('pkl_workshop_lng')) || initialBranchObj.lng,
      radiusMeters: parseInt(localStorage.getItem('pkl_workshop_radius')) || initialBranchObj.radiusMeters
    };

    // Leaflet Interactive Real Map State
    let liveMap = null;
    let workshopMarker = null;
    let geofenceCircle = null;
    let userMarker = null;

    // --- MULTI-ROLE & USER STATE (SISWA PKL VS HRD / ADMIN BENGKEL) ---
    let currentUserRole = localStorage.getItem('pkl_user_role') || 'student'; // 'student' | 'admin'

    let currentUser = {
      nama: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_nama') || 'Admin HRD')
        : (localStorage.getItem('pkl_nama') || 'Peserta PKL'),
      nim: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_nim') || 'ADM-001')
        : (localStorage.getItem('pkl_nim') || '-'),
      username: localStorage.getItem('pkl_username') || ((currentUserRole === 'admin') ? 'admin' : 'peserta'),
      cabang: initialBranchKey,
      instansi: (currentUserRole === 'admin')
        ? 'PT. Astra International Tbk - Daihatsu'
        : (localStorage.getItem('pkl_instansi') || '-'),
      jurusan: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_jabatan') || 'HRD & Personalia (PIC PKL)')
        : (localStorage.getItem('pkl_jurusan') || '-'),
      jabatan: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_jabatan') || 'HRD & Personalia (PIC PKL)')
        : 'Siswa PKL Teknisi',
      divisi: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_divisi') || 'Human Capital & General Affair')
        : (localStorage.getItem('pkl_jurusan') || '-'),
      phone: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_phone') || '-')
        : (localStorage.getItem('pkl_phone') || '-'),
      email: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_email') || '-')
        : (localStorage.getItem('pkl_email') || '-'),
      roleAkses: (currentUserRole === 'admin')
        ? (localStorage.getItem('pkl_admin_role_akses') || 'Super Admin')
        : 'Peserta PKL',
      apiUrl: localStorage.getItem('pkl_script_url') || '/api/presensi',
      apiSecret: '',
      foto: localStorage.getItem('pkl_foto_profil') || '',
      gpsMode: 'real'
    };

    // Bersihkan kunci sensitif lama dari localStorage saat startup (Poin 7)
    try {
      localStorage.removeItem('pkl_user_password');
      localStorage.removeItem('pkl_script_secret');
    } catch (e) {}

    function getAuthSessionToken() {
      return localStorage.getItem('pkl_session_token') || '';
    }

    // Helper Keamanan Anti-XSS: Sanitasi HTML, Atribut JS Inline, dan URL Media
    function escapeHtml(val) {
      return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function escapeJsAttr(val) {
      return String(val ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;')
        .replace(/</g, '\\x3c')
        .replace(/>/g, '\\x3e')
        .replace(/\r?\n/g, ' ');
    }

    function sanitizeMediaUrl(url) {
      const s = String(url ?? '').trim();
      if (/^(https?:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i.test(s)) {
        return s;
      }
      return '';
    }

    function setAppBranch(branchKey, shouldSave = true) {
      const branch = getBranchConfig(branchKey);
      if (!branch) return;

      if (shouldSave) {
        localStorage.setItem('pkl_user_cabang', branch.key);
        localStorage.setItem('pkl_workshop_lat', branch.lat);
        localStorage.setItem('pkl_workshop_lng', branch.lng);
        localStorage.setItem('pkl_workshop_radius', branch.radiusMeters);
      }

      workshopConfig.lat = branch.lat;
      workshopConfig.lng = branch.lng;
      workshopConfig.radiusMeters = branch.radiusMeters;
      currentUser.cabang = branch.key;

      const branchSel = document.getElementById('cfg-branch-select');
      if (branchSel) {
        let matched = false;
        for (let i = 0; i < branchSel.options.length; i++) {
          const optVal = branchSel.options[i].value;
          if (
            optVal === branch.id ||
            optVal === branch.code ||
            optVal === branch.key ||
            optVal === branch.shortName ||
            optVal === branch.name
          ) {
            branchSel.selectedIndex = i;
            matched = true;
            break;
          }
        }
        if (!matched && branch.id) {
          branchSel.value = branch.id;
        }
      }
      const branchHint = document.getElementById('cfg-branch-address-hint');
      if (branchHint) {
        branchHint.innerText = `Alamat: ${branch.address}`;
      }

      const cfgWLat = document.getElementById('cfg-workshop-lat');
      if (cfgWLat) cfgWLat.value = branch.lat;
      const cfgWLng = document.getElementById('cfg-workshop-lng');
      if (cfgWLng) cfgWLng.value = branch.lng;
      const cfgWRad = document.getElementById('cfg-workshop-radius');
      if (cfgWRad) cfgWRad.value = branch.radiusMeters;
      const radDisplay = document.getElementById('radius-val-display');
      if (radDisplay) radDisplay.innerText = branch.radiusMeters + ' meter';
      if (typeof updateRadiusPresetActiveUI === 'function') updateRadiusPresetActiveUI(branch.radiusMeters);

      const lblCoords = document.getElementById('lbl-workshop-coords');
      if (lblCoords) lblCoords.innerText = `${branch.lat.toFixed(4)}, ${branch.lng.toFixed(4)}`;
      const lblRad = document.getElementById('lbl-workshop-radius');
      if (lblRad) lblRad.innerText = `${branch.radiusMeters} meter`;

      document.querySelectorAll('.app-branch-name').forEach(el => {
        el.innerText = branch.name;
      });

      if (liveMap) {
        if (workshopMarker) {
          workshopMarker.setLatLng([branch.lat, branch.lng]);
          workshopMarker.bindPopup(`
            <div style="font-family: inherit; font-size: 11.5px; line-height: 1.4;">
              <strong style="color: #dc2626; font-size: 12.5px; display: block; margin-bottom: 2px;">${escapeHtml(branch.name)}</strong>
              <span style="color: #334155; display: block;">${escapeHtml(branch.address)}</span>
              <span style="color: #64748b; font-size: 10.5px; display: block; margin-top: 4px; font-weight: 600;">Radius Geofence: ${escapeHtml(branch.radiusMeters)} meter</span>
            </div>
          `, { minWidth: 215, maxWidth: 260, autoPanPaddingTopLeft: [12, 48], autoPanPaddingBottomRight: [12, 16] });
        }
        if (geofenceCircle) {
          geofenceCircle.setLatLng([branch.lat, branch.lng]);
          geofenceCircle.setRadius(branch.radiusMeters);
        }
        try {
          liveMap.setView([branch.lat, branch.lng], 16);
        } catch(e) {}
      }

      if (typeof updateDistanceUI === 'function') {
        updateDistanceUI();
      }
    }

    function handleBranchChange(branchKey) {
      setAppBranch(branchKey, true);
      const branch = getBranchConfig(branchKey);
      showAppToast("Cabang Workshop Diubah", `Titik pusat presensi disesuaikan ke ${branch.name}`, "info");
    }

    // --- DATA INDUK SISWA PKL (MURNI DIAMBIL DARI SPREADSHEET MASTER_PKL, TANPA DATA DUMMY) ---
    const DEFAULT_STUDENTS = [];

    function getStudentsList() {
      const stored = localStorage.getItem('pkl_students_list');
      if (!stored) {
        localStorage.setItem('pkl_students_list', JSON.stringify(DEFAULT_STUDENTS));
        return DEFAULT_STUDENTS;
      }
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach(s => {
            if (s.statusRole === 'Anak Magang') s.statusRole = 'Anak PKL';
            if (s.status === 'Aktif Magang') s.status = 'Aktif PKL';
          });
          return parsed;
        }
        return DEFAULT_STUDENTS;
      } catch {
        return DEFAULT_STUDENTS;
      }
    }

    // --- DATA INBOX PERSETUJUAN IZIN / SAKIT (MURNI DARI DATABASE) ---
    function getInboxApprovals() {
      const stored = localStorage.getItem('pkl_inbox_approvals');
      if (!stored) {
        return [];
      }
      try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    // --- HELPER NORMALISASI URL GOOGLE DRIVE & FORMAT TANGGAL/WAKTU SPREADSHEET ---
    function normalizeDriveImageUrl(url) {
      if (!url || typeof url !== 'string') return '';
      const trimmed = url.trim();
      if (!trimmed || trimmed === '-' || trimmed.toLowerCase().startsWith('error')) return '';
      if (trimmed.startsWith('data:image')) return trimmed;
      // Ekstrak File ID dari link Google Drive (/file/d/ID/view, ?id=ID, /uc?id=ID)
      const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i)
        || trimmed.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
      if (fileMatch && fileMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w500`;
      }
      return trimmed;
    }

    function normalizeSheetDate(val) {
      if (!val) return '';
      const str = String(val).trim();
      // Sudah format YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
      // Format DD/MM/YYYY
      const dmy = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (dmy) {
        return `${dmy[3]}-${String(dmy[2]).padStart(2, '0')}-${String(dmy[1]).padStart(2, '0')}`;
      }
      // ISO Date dari Google Sheets (misal 2026-11-26T17:00:00.000Z -> konversi ke tanggal lokal WIB)
      const parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const d = String(parsed.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      }
      return str;
    }

    function normalizeSheetTime(val) {
      if (!val) return '-';
      const str = String(val).trim();
      const hm = str.match(/(\d{1,2})[:.](\d{2})/);
      if (hm && !str.includes('T')) {
        return `${String(hm[1]).padStart(2, '0')}:${hm[2]}`;
      }
      if (str.includes('T')) {
        const parsed = new Date(str);
        if (!isNaN(parsed.getTime())) {
          return `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`;
        }
      }
      return str;
    }

    // --- SINKRONISASI DATA DATABASE LIVE (GOOGLE APPS SCRIPT / VERCEL PROXY) ---
    let isSyncingBackend = false;

    async function syncDataFromDatabase(showToastNotice = false) {
      if (isSyncingBackend) return;
      const targetApi = currentUser.apiUrl || '/api/presensi';
      if (!targetApi) return;

      isSyncingBackend = true;
      const syncIcons = document.querySelectorAll('.sync-spin-icon');
      syncIcons.forEach(el => el.classList.add('animate-spin'));

      try {
        // Selalu gunakan proxy /api/presensi jika diakses lewat domain web/PWA agar response JSON terbaca (bukan no-cors)
        const isWebOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        const fetchUrl = isWebOrigin ? '/api/presensi' : targetApi;
        const isProxy = fetchUrl.startsWith('/');
        const res = await fetch(fetchUrl, {
          method: 'POST',
          cache: 'no-store',
          mode: isProxy ? 'same-origin' : 'no-cors',
          headers: { 'Content-Type': isProxy ? 'application/json' : 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'get_admin_data',
            scope: currentUserRole === 'admin' ? 'admin' : 'student',
            role: currentUserRole,
            nim: currentUserRole === 'admin' ? undefined : String(currentUser.nim || '').trim(),
            sessionToken: getAuthSessionToken(),
            directGasUrl: (currentUser.apiUrl && currentUser.apiUrl.startsWith('http')) ? currentUser.apiUrl : undefined
          })
        });

        if (isProxy) {
          const json = await res.json();
          if (json && json.status === 'success') {
            // 0. Simpan & Sinkronkan Akun Admin dari Sheet "Admin" (HANYA jika role Admin)
            if (currentUserRole === 'admin' && Array.isArray(json.admins) && json.admins.length > 0) {
              const safeAdmins = json.admins.map(({ password, ...rest }) => rest);
              localStorage.setItem('pkl_admins_list', JSON.stringify(safeAdmins));

              const curNip = (currentUser.nim || '').toString().trim().toLowerCase();
              const curUser = (currentUser.username || '').toString().trim().toLowerCase();
              const curNama = (currentUser.nama || '').toString().trim().toLowerCase();

              const matchedAdmin = safeAdmins.find(a => {
                const aNip = (a.nip || '').toString().trim().toLowerCase();
                const aUser = (a.username || '').toString().trim().toLowerCase();
                const aNama = (a.nama || '').toString().trim().toLowerCase();
                return (curNip && aNip === curNip) || (curUser && aUser === curUser) || (curNama && aNama === curNama);
              }) || safeAdmins[0];

              if (matchedAdmin) {
                currentUser.nama = matchedAdmin.nama || currentUser.nama;
                currentUser.nim = matchedAdmin.nip || currentUser.nim;
                currentUser.username = matchedAdmin.username || currentUser.username;
                currentUser.jabatan = matchedAdmin.jabatan || currentUser.jabatan;
                currentUser.jurusan = matchedAdmin.jabatan || currentUser.jurusan;
                currentUser.divisi = matchedAdmin.divisi || currentUser.divisi;
                currentUser.instansi = matchedAdmin.divisi ? ('PT. Astra International Tbk - Daihatsu (' + matchedAdmin.divisi + ')') : 'PT. Astra International Tbk - Daihatsu';
                currentUser.phone = (matchedAdmin.phone && matchedAdmin.phone !== '-') ? matchedAdmin.phone : currentUser.phone;
                currentUser.email = (matchedAdmin.email && matchedAdmin.email !== '-') ? matchedAdmin.email : currentUser.email;
                currentUser.roleAkses = matchedAdmin.roleAkses || currentUser.roleAkses;
                if (matchedAdmin.cabang && !matchedAdmin.cabang.toLowerCase().includes('semua')) {
                  currentUser.cabang = matchedAdmin.cabang;
                }
                if (matchedAdmin.avatar && matchedAdmin.avatar !== '-' && matchedAdmin.avatar.startsWith('http')) {
                  currentUser.foto = normalizeDriveImageUrl(matchedAdmin.avatar);
                  localStorage.setItem('pkl_foto_profil', currentUser.foto);
                }

                localStorage.setItem('pkl_admin_nama', currentUser.nama);
                localStorage.setItem('pkl_nama', currentUser.nama);
                localStorage.setItem('pkl_nim', currentUser.nim);
                localStorage.setItem('pkl_username', currentUser.username);
                localStorage.setItem('pkl_admin_jabatan', currentUser.jabatan);
                localStorage.setItem('pkl_admin_divisi', currentUser.divisi);
                localStorage.setItem('pkl_admin_phone', currentUser.phone);
                localStorage.setItem('pkl_admin_email', currentUser.email);
                localStorage.setItem('pkl_admin_role_akses', currentUser.roleAkses);
              }
            } else if (currentUserRole !== 'admin') {
              localStorage.removeItem('pkl_admins_list');
            }

            // 1. Simpan Real Students dari Master_PKL (SELALU buang field password; batasi ke NIM sendiri jika siswa)
            if (Array.isArray(json.students) && json.students.length > 0) {
              const sanitizedStudents = json.students.map(({ password, ...rest }) => rest);

              if (currentUserRole === 'admin') {
                localStorage.setItem('pkl_students_list', JSON.stringify(sanitizedStudents));
              } else {
                const curNim = (currentUser.nim || '').toString().trim().toLowerCase();
                const curUser = (currentUser.username || '').toString().trim().toLowerCase();
                const curNama = (currentUser.nama || '').toString().trim().toLowerCase();

                const matchedStudent = sanitizedStudents.find(s => {
                  const sNim = (s.nim || '').toString().trim().toLowerCase();
                  const sUser = (s.username || '').toString().trim().toLowerCase();
                  const sNama = (s.nama || '').toString().trim().toLowerCase();
                  return (curNim && sNim === curNim) || (curUser && sUser === curUser) || (curNama && sNama === curNama);
                });

                localStorage.setItem('pkl_students_list', JSON.stringify(matchedStudent ? [matchedStudent] : []));

                if (matchedStudent) {
                  const stLower = String(matchedStudent.status || 'Aktif').trim().toLowerCase();
                  if (stLower === 'selesai' || stLower === 'selesai pkl' || stLower === 'non-aktif' || stLower === 'nonaktif' || stLower === 'alumni' || stLower === 'berakhir') {
                    localStorage.setItem('pkl_is_logged_in', 'false');
                    localStorage.removeItem('pkl_session_token');
                    showLoginModal('login');
                    showAppAlert(
                      "Akun Anda sudah berstatus Selesai PKL / Magang sehingga akses masuk aplikasi telah dinonaktifkan. Seluruh data & riwayat presensi Anda tetap tersimpan di HRD Astra Daihatsu.",
                      "Masa PKL Telah Selesai",
                      "info"
                    );
                    return;
                  }
                  currentUser.nama = matchedStudent.nama || currentUser.nama;
                  currentUser.nim = matchedStudent.nim || currentUser.nim;
                  currentUser.username = matchedStudent.username || currentUser.username;
                  currentUser.instansi = matchedStudent.instansi || currentUser.instansi;
                  currentUser.jurusan = matchedStudent.jurusan || currentUser.jurusan;
                  if (matchedStudent.phone && matchedStudent.phone !== '-') {
                    currentUser.phone = String(matchedStudent.phone).trim();
                    localStorage.setItem('pkl_phone', currentUser.phone);
                  }
                  if (matchedStudent.email && matchedStudent.email !== '-') {
                    currentUser.email = String(matchedStudent.email).trim();
                    localStorage.setItem('pkl_email', currentUser.email);
                  }
                  if (matchedStudent.cabang) {
                    currentUser.cabang = matchedStudent.cabang;
                    localStorage.setItem('pkl_user_cabang', matchedStudent.cabang);
                  }
                  if (matchedStudent.avatar && matchedStudent.avatar !== '-' && matchedStudent.avatar.startsWith('http')) {
                    currentUser.foto = normalizeDriveImageUrl(matchedStudent.avatar);
                    localStorage.setItem('pkl_foto_profil', currentUser.foto);
                  }

                  localStorage.setItem('pkl_nama', currentUser.nama);
                  localStorage.setItem('pkl_nim', currentUser.nim);
                  localStorage.setItem('pkl_username', currentUser.username);
                  localStorage.setItem('pkl_instansi', currentUser.instansi);
                  localStorage.setItem('pkl_jurusan', currentUser.jurusan);
                }
              }
            }

            // 2. Simpan Real Attendance Logs dari Log_Presensi (Normalisasi tipe data NIM, Tanggal WIB, dan Drive URL)
            const rawAttendances = Array.isArray(json.attendances) ? json.attendances : (Array.isArray(json.presensi) ? json.presensi : null);
            if (rawAttendances) {
              const normalizedAttendances = rawAttendances.map(p => ({
                ...p,
                logId: String(p.logId || ''),
                nim: String(p.nim || '').trim(),
                nama: String(p.nama || '').trim(),
                tanggal: normalizeSheetDate(p.tanggal),
                waktu: normalizeSheetTime(p.waktu),
                tipe: String(p.tipe || '').trim().toUpperCase(),
                jarak: (p.jarak !== undefined && p.jarak !== null && p.jarak !== '') ? Number(p.jarak) : 0,
                photoUrl: normalizeDriveImageUrl(p.photoUrl) || '-'
              }));
              localStorage.setItem('pkl_logs_presensi', JSON.stringify(normalizedAttendances));
            }

            // 3. Simpan Real Approvals dari Log_Perizinan (Normalisasi NIM & Tanggal)
            const rawApprovals = Array.isArray(json.approvals) ? json.approvals : (Array.isArray(json.perizinan) ? json.perizinan : null);
            if (rawApprovals) {
              const normalizedApprovals = rawApprovals.map(a => ({
                ...a,
                izinId: String(a.izinId || ''),
                nim: String(a.nim || '').trim(),
                nama: String(a.nama || '').trim(),
                tanggal: normalizeSheetDate(a.tanggal),
                status: a.status === 'Approved' ? 'Disetujui' : (a.status === 'Rejected' ? 'Ditolak' : (a.status || 'Pending')),
                docUrl: normalizeDriveImageUrl(a.docUrl) || '-'
              }));
              localStorage.setItem('pkl_inbox_approvals', JSON.stringify(normalizedApprovals));
              if (currentUserRole !== 'admin' && currentUser.nim) {
                const curNimStr = String(currentUser.nim).trim();
                const myIzinLogs = normalizedApprovals
                  .filter(a => a.nim === curNimStr)
                  .map(a => ({
                    izinId: a.izinId,
                    nim: a.nim,
                    tanggal: a.tanggal,
                    jenis: a.jenis || 'Izin',
                    alasan: a.alasan || '-',
                    docUrl: a.docUrl || '-',
                    statusApproval: a.status || 'Pending'
                  }));
                localStorage.setItem('pkl_logs_izin', JSON.stringify(myIzinLogs));
              }
            }

            // 4. Simpan & Terapkan Real Branch Configs (Toleransi Radius & Koordinat Cabang dari Database)
            if (json.branchConfigs && typeof json.branchConfigs === 'object') {
              localStorage.setItem('pkl_custom_branch_configs', JSON.stringify(json.branchConfigs));
              applyCustomBranchConfigs(json.branchConfigs);
            }

            // Refresh UI Views dengan data riil database
            updateProfileDisplay();
            renderDashboardStats();
            renderRekapTable();
            if (typeof updateOnlineAttendanceUI === 'function') {
              updateOnlineAttendanceUI();
            }
            if (currentUserRole === 'admin') {
              renderAdminRecentAttendance();
              renderAdminStudentsTable();
              renderInboxApprovals();
            }

            if (showToastNotice) {
              const toastMsg = (currentUserRole === 'admin') 
                ? `Data akun Admin (${currentUser.nama}) dan database berhasil disinkronkan langsung dari Google Spreadsheet.`
                : `Data berhasil diperbarui langsung dari Google Sheets.`;
              showAppToast("Database Tersinkron", toastMsg, "success");
            }
          }
        }
      } catch (err) {
        console.warn("Gagal sinkron data backend:", err);
        if (showToastNotice) {
          showAppToast("Koneksi Database", "Tidak dapat menghubungi server. Menggunakan data lokal.", "warning");
        }
      } finally {
        isSyncingBackend = false;
        syncIcons.forEach(el => el.classList.remove('animate-spin'));
      }
    }

    // Auto-sinkronisasi database saat aplikasi PWA dibuka kembali dari background di HP
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && localStorage.getItem('pkl_is_logged_in') === 'true') {
        syncDataFromDatabase(false);
      }
    });

    // State Geolocation
    let userLocation = {
      lat: workshopConfig.lat,
      lng: workshopConfig.lng,
      accuracy: 5,
      distance: 0,
      isInside: true
    };

    // State Reverse Geocoding & Satellite Watermark (GPS Map Camera)
    let realLocationData = {
      title: "Kecamatan Tanjung Karang Pusat, Lampung, Indonesia",
      address: "Astra Daihatsu Ahmad Yani, Jl. Ahmad Yani No. 1, Palapa, Kec. Tanjung Karang Pusat, Kota Bandar Lampung, Lampung 35119, Indonesia",
      plusCode: "h7h3+84",
      road: "Jl. Ahmad Yani",
      city: "Bandar Lampung",
      state: "Lampung"
    };
    let cachedSatImage = null;
    let cachedSatUrl = '';

    // Kalkulasi Google Plus Code (Open Location Code)
    function encodeGooglePlusCode(lat, lng) {
      const CODE_ALPHABET = '23456789CFGHJMPQRVWX';
      lat = Math.min(Math.max(lat, -90), 90);
      lng = lng % 360;
      if (lng < 0) lng += 360;
      let latVal = lat + 90, lngVal = lng;
      let code = '';
      let latRes = 20, lngRes = 20;
      for (let i = 0; i < 5; i++) {
        const latDigit = Math.floor(latVal / latRes);
        const lngDigit = Math.floor(lngVal / lngRes);
        latVal -= latDigit * latRes;
        lngVal -= lngDigit * lngRes;
        code += CODE_ALPHABET[latDigit] + CODE_ALPHABET[lngDigit];
        latRes /= 20;
        lngRes /= 20;
      }
      return code.slice(4, 8).toLowerCase() + '+' + code.slice(8).toLowerCase();
    }

    // Koordinat Tile Web Mercator (Zoom 17)
    function getTileCoordinates(lat, lng, z = 17) {
      const n = Math.pow(2, z);
      const fx = ((lng + 180) / 360 * n);
      const latRad = lat * Math.PI / 180;
      const fy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n);
      const x = Math.floor(fx);
      const y = Math.floor(fy);
      const px = (fx - x) * 256;
      const py = (fy - y) * 256;
      return { x, y, px, py };
    }

    // Preload Tile Satelit Real Esri World Imagery (CORS Enabled)
    function loadSatelliteTile(lat, lng) {
      const tile = getTileCoordinates(lat, lng, 17);
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/${tile.y}/${tile.x}`;
      if (url === cachedSatUrl && cachedSatImage) return;
      cachedSatUrl = url;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        cachedSatImage = img;
        const liveSatImg = document.getElementById('wm-live-sat-img');
        if (liveSatImg) liveSatImg.src = url;
      };
      img.onerror = () => {
        console.warn("Gagal memuat satellite tile dari Esri:", url);
      };
      img.src = url;

      const liveSatImg = document.getElementById('wm-live-sat-img');
      if (liveSatImg) liveSatImg.src = url;
    }

    // Ambil Data Alamat Lengkap & Kecamatan Riil (Reverse Geocoding)
    async function fetchRealAddress(lat, lng) {
      const dLat = Math.abs(lat - REAL_DAIHATSU_AHMAD_YANI.lat);
      const dLng = Math.abs(lng - REAL_DAIHATSU_AHMAD_YANI.lng);
      const isNearWorkshop = (dLat < 0.003 && dLng < 0.003);

      const pc = encodeGooglePlusCode(lat, lng);

      try {
        const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.title) {
            realLocationData = data;
            updateWatermarkLabels();
            return;
          }
        }
      } catch (e) {
        console.warn("API geocode fetch failed, trying client fallback:", e);
      }

      // Fallback BigDataCloud
      try {
        const bdcRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=id`);
        if (bdcRes.ok) {
          const bdc = await bdcRes.json();
          const subdistrict = bdc.locality || 'Kecamatan Tanjung Karang Pusat';
          const city = bdc.city || 'Bandar Lampung';
          const state = bdc.principalSubdivision || 'Lampung';
          realLocationData = {
            title: `${subdistrict}, ${state}, Indonesia`,
            address: isNearWorkshop 
              ? `Astra Daihatsu Ahmad Yani, Jl. Ahmad Yani No. 1, Palapa, ${subdistrict}, ${city}, ${state} 35119, Indonesia`
              : `${subdistrict}, ${city}, ${state}, Indonesia`,
            plusCode: pc,
            road: isNearWorkshop ? 'Jl. Ahmad Yani' : subdistrict,
            city: city,
            state: state
          };
          updateWatermarkLabels();
          return;
        }
      } catch (e) {
        console.warn("BigDataCloud fallback failed:", e);
      }

      realLocationData.plusCode = pc;
      updateWatermarkLabels();
    }

    // Format Tanggal & Jam GPS Map Camera (DD/MM/YYYY hh:mm:ss AM/PM GMT+07:00)
    function formatGpsTimestamp(date) {
      const d = date || new Date();
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      let hours = d.getHours();
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? String(hours).padStart(2, '0') : '12';
      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds} ${ampm} GMT+07:00`;
    }

    // State Kamera & Presensi
    let activeAttendanceType = 'IN'; // 'IN' atau 'OUT'
    let mediaStream = null;
    let currentFacingMode = 'environment'; // PRD 4.2: default environment
    let capturedImageBase64 = null;

    // --- 2. PENYIMPANAN LOG PRESENSI & PERIZINAN MURNI REAL (DATABASE-CONNECTED) ---
    function getAttendanceLogs() {
      let result = [];
      const saved = localStorage.getItem('pkl_logs_presensi');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            result = parsed.map(p => ({
              ...p,
              nim: p.nim !== undefined && p.nim !== null ? String(p.nim).trim() : '',
              tanggal: normalizeSheetDate(p.tanggal),
              waktu: normalizeSheetTime(p.waktu),
              tipe: String(p.tipe || '').trim().toUpperCase(),
              photoUrl: normalizeDriveImageUrl(p.photoUrl) || p.photoUrl || '-'
            }));
          }
        } catch(e) {}
      }
      return result;
    }

    function getIzinLogs() {
      let result = [];
      const saved = localStorage.getItem('pkl_logs_izin') || localStorage.getItem('pkl_inbox_approvals');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            result = parsed.map(a => ({
              ...a,
              nim: a.nim !== undefined && a.nim !== null ? String(a.nim).trim() : '',
              tanggal: normalizeSheetDate(a.tanggal)
            }));
          }
        } catch(e) {}
      }
      const approvals = getInboxApprovals();
      if (Array.isArray(approvals) && approvals.length > 0) {
        const existingIds = new Set(result.map(r => r.izinId || r.id));
        approvals.forEach(a => {
          const aId = a.izinId || a.id;
          if (aId && !existingIds.has(aId)) {
            result.push({
              izinId: aId,
              tanggal: a.tanggal,
              nim: a.nim,
              nama: a.nama,
              jenis: a.kategori || a.jenis,
              alasan: a.alasan,
              docUrl: a.dokumenUrl || a.docUrl,
              status: a.status
            });
          }
        });
      }
      return result;
    }

