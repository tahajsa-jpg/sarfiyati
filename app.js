    // Lazy pristine template loader (avoids synchronous DOM serialization on startup & preserves single-file .html exports)
    let cachedPristineHtml = null;
    async function getPristineHtmlTemplate() {
      if (cachedPristineHtml) return cachedPristineHtml;
      try {
        if (location.protocol.startsWith("http")) {
          const [htmlResp, jsResp] = await Promise.all([
            fetch("./index.html"),
            fetch("./app.js")
          ]);
          if (htmlResp.ok) {
            let txt = await htmlResp.text();
            if (jsResp.ok) {
              const appJsText = await jsResp.text();
              if (appJsText && appJsText.includes("__SEED_START__")) {
                txt = txt.replace(
                  /<script\s+src=["']\.\/app\.js["'][^>]*>\s*<\/script>/i,
                  () => "<script>\n" + appJsText + "\n<" + "/script>"
                );
              }
            }
            if (txt && txt.includes("__SEED_START__")) {
              cachedPristineHtml = txt;
              return cachedPristineHtml;
            }
          }
        }
      } catch (e) {}
      const docClone = document.documentElement.cloneNode(true);
      docClone.removeAttribute("data-pin-locked");
      docClone.removeAttribute("data-privacy-blur");
      [
        "recent-tx-list","tx-list","goals-grid","debts-grid","recurring-list","approvals-list",
        "spouse-drafts-list","print-report-sheet","print-preview-body","budgets-grid",
        "rep-cat-table-wrap","rep-tx-table-wrap","rep-finance-summary","report-kpi-grid","rep-chart-preview-wrap",
        "rep-faults-list","rep-faults-summary","ov-tx-grand-total","upcoming-dues-card","src-export-status",
        "ai-insights-list","ai-action-plan","ai-score-ring","donut-container",
        "donut-legend","daily-chart","weekly-chart","budget-vs-actual-chart","multimonth-chart",
        "months-table","kpi-income","kpi-income-sub","kpi-spent","kpi-spent-pct","kpi-remaining",
        "kpi-daily-safe","kpi-micro","kpi-micro-sub","ov-goals-total","ov-goals-sub","ov-debts-total",
        "ov-debts-sub","ov-pending-count","val-essential","val-luxury","val-total-budget",
        "val-budget-income","val-budget-diff","cmp-kpi-grid","cmp-categories-list","cmp-insights"
      ].forEach(id => {
        const el = docClone.querySelector("#" + id);
        if (el) el.innerHTML = "";
      });
      cachedPristineHtml = "<!DOCTYPE html>\n" + docClone.outerHTML;
      return cachedPristineHtml;
    }

    const BOOT_MODE = /*__BOOT_MODE__*/"owner"/*__BOOT_MODE_END__*/;
    const DEFAULT_BRANDING = /*__BRAND_START__*/{
      name: "صرفياتي",
      subtitle: "مستقل بدون إنترنت • بيانات خاصة بجهازك فقط",
      iconType: "preset",
      preset: "wallet",
      emoji: "💰",
      color: "#3f7d72",
      customImage: ""
    }/*__BRAND_END__*/;

    const ORIGINAL_BACKUP = /*__SEED_START__*/{
  "version": 3,
  "settings": {
    "microLimit": 25000,
    "luxuryLimitPct": 25
  },
  "categories": [
    {
      "id": "food",
      "name": "مسواق وغذاء",
      "icon": "🛒",
      "color": "#10b981",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "bills",
      "name": "سكن وفواتير",
      "icon": "🏠",
      "color": "#3b82f6",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "transport",
      "name": "بنزين ونقل",
      "icon": "⛽",
      "color": "#f59e0b",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "family",
      "name": "عائلة وأطفال",
      "icon": "👨‍👩‍👧‍👦",
      "color": "#ec4899",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "health",
      "name": "صحة وأدوية",
      "icon": "💊",
      "color": "#ef4444",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "debt",
      "name": "أقساط والتزامات",
      "icon": "📄",
      "color": "#6366f1",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "dining",
      "name": "مطاعم وكافيهات",
      "icon": "🍽️",
      "color": "#f97316",
      "defaultType": "luxury",
      "budget": 0
    },
    {
      "id": "shopping",
      "name": "تسوق وكماليات",
      "icon": "🛍️",
      "color": "#a855f7",
      "defaultType": "luxury",
      "budget": 0
    },
    {
      "id": "misc",
      "name": "نثريات صغيرة",
      "icon": "☕",
      "color": "#64748b",
      "defaultType": "luxury",
      "budget": 0
    },
    {
      "id": "cat_1797573541816",
      "name": "صيانة السيارة",
      "icon": "🚙",
      "color": "#06b6d4",
      "defaultType": "luxury",
      "budget": 0
    },
    {
      "id": "cat_1797573665122",
      "name": "اشتراك مولدة",
      "icon": "💡",
      "color": "#eab308",
      "defaultType": "essential",
      "budget": 0
    },
    {
      "id": "cat_1797573722014",
      "name": "مساعدة مالية",
      "icon": "🤲",
      "color": "#14b8a6",
      "defaultType": "essential",
      "budget": 0
    }
  ],
  "recurring": [],
  "goals": [],
  "debts": [],
  "pendingApprovals": [],
  "spouseDrafts": [],
  "months": {}
}/*__SEED_END__*/;

    const STORAGE_KEY = BOOT_MODE === "spouse" ? "sarfiyati_spouse_data" : "sarfiyati_v2_data";
    const THEME_KEY = "sarfiyati_v2_theme";
    const PIN_KEY = "sarfiyati_v2_pin";
    const PRIVACY_KEY = "sarfiyati_v2_privacy";
    const ARABIC_MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];

    let state = loadState();
    let currentMonth = pickInitialMonth(state);
    let currentTab = BOOT_MODE === "spouse" ? "share" : "overview";
    let currentFinanceSub = "goals";
    let currentShareSub = BOOT_MODE === "spouse" ? "spouse" : "inbox";
    let appMode = BOOT_MODE;
    let healthBannerDismissed = false;
    let deferredInstallPrompt = null;
    let pendingEncryptedEnvelope = null;

    // =========================================================================
    // Fast Launch, Online Connectivity & Auto-Update Manager (100% Private Data)
    // =========================================================================
    const APP_VERSION = "5.0";
    const ONLINE_MODE_KEY = "sarfiyati_v3_online_mode";
    let onlineModeEnabled = localStorage.getItem(ONLINE_MODE_KEY) !== "0";
    let swRegistration = null;
    let waitingSwWorker = null;
    let remoteUpdateInfo = null;
    let swReloading = false;

    function isNewerVersion(remoteVer, localVer) {
      const a = String(remoteVer || "0").replace(/[^0-9.]/g, "").split(".").map(Number);
      const b = String(localVer || "0").replace(/[^0-9.]/g, "").split(".").map(Number);
      const len = Math.max(a.length, b.length);
      for (let i = 0; i < len; i++) {
        const va = a[i] || 0, vb = b[i] || 0;
        if (va > vb) return true;
        if (va < vb) return false;
      }
      return false;
    }

    function updateConnectivityUI() {
      const isOnline = navigator.onLine;
      const pill = document.getElementById("net-status-pill");
      const sub = document.getElementById("header-subtitle");
      const modalStatus = document.getElementById("net-modal-status");
      const toggle = document.getElementById("net-online-toggle");
      const verEl = document.getElementById("net-modal-version");
      const otaNote = document.getElementById("net-ota-note");
      if (verEl) verEl.textContent = "v" + APP_VERSION;
      if (toggle) toggle.checked = onlineModeEnabled;
      if (otaNote) otaNote.classList.toggle("hidden", !(window.SarfiyatiNative && typeof window.SarfiyatiNative.hasOtaUpdater === "function" && window.SarfiyatiNative.hasOtaUpdater()));

      if (!onlineModeEnabled) {
        if (pill) { pill.textContent = "🔒 وضع محلي فقط"; pill.className = "pill net-pill"; }
        if (modalStatus) { modalStatus.textContent = "🔒 وضع أوفلاين (بناءً على اختيارك)"; modalStatus.className = "pill"; }
        if (sub) sub.textContent = "بياناتك محلية وسرية 100% • وضع بدون نت مفعّل";
      } else if (isOnline) {
        if (pill) { pill.textContent = "🌐 متصل • بياناتك خاصة"; pill.className = "pill pill-ok net-pill"; }
        if (modalStatus) { modalStatus.textContent = "🟢 متصل بالإنترنت (تحديث تلقائي جاهز)"; modalStatus.className = "pill pill-ok"; }
        if (sub) sub.textContent = "بياناتك محلية وسرية 100% • متصل للتحديث والأوامر الصوتية";
      } else {
        if (pill) { pill.textContent = "📴 أوفلاين (يعمل محلياً)"; pill.className = "pill pill-warn net-pill"; }
        if (modalStatus) { modalStatus.textContent = "🟡 لا يوجد إنترنت حالياً — يعمل محلياً"; modalStatus.className = "pill pill-warn"; }
        if (sub) sub.textContent = "بياناتك محلية وسرية 100% • يعمل بدون إنترنت بسلاسة";
      }
    }

    function showUpdateAvailableUI(info) {
      const banner = document.getElementById("update-banner");
      const title = document.getElementById("update-banner-title");
      const desc = document.getElementById("update-banner-desc");
      const modalBtn = document.getElementById("btn-apply-update-modal");
      if (title) title.textContent = info && info.version ? `✨ يتوفر تحديث جديد (v${info.version}) لتطبيق صرفياتي!` : "✨ يتوفر تحديث جديد لتطبيق صرفياتي!";
      if (desc) desc.textContent = (info && info.notes ? info.notes + " — " : "") + "اضغط «تحديث الآن» وسيتحدّث التطبيق مباشرة بدون إعادة تنزيل وبلا فقدان أي بيانات.";
      if (banner) banner.classList.remove("hidden");
      if (modalBtn) modalBtn.classList.remove("hidden");
    }

    function openNetModal() {
      updateConnectivityUI();
      openDialog("net-modal");
    }

    function toggleOnlineMode() {
      const el = document.getElementById("net-online-toggle");
      onlineModeEnabled = !!(el && el.checked);
      try { localStorage.setItem(ONLINE_MODE_KEY, onlineModeEnabled ? "1" : "0"); } catch {}
      updateConnectivityUI();
      if (onlineModeEnabled) {
        showToast("تم تفعيل وضعية الإنترنت المباشر للتحديثات والأوامر الصوتية 🌐");
        checkForAppUpdate(false);
      } else {
        showToast("تم التحويل للوضع المحلي فقط 🔒");
      }
    }

    async function checkForAppUpdate(manual) {
      const lc = document.getElementById("net-modal-lastcheck");
      if (!onlineModeEnabled) {
        if (manual) showToast("وضعية الإنترنت مغلقة — فعّلها أولاً لفحص التحديثات");
        return;
      }
      if (!navigator.onLine) {
        if (lc) lc.textContent = "لا يوجد اتصال بالإنترنت حالياً";
        if (manual) showToast("لا يوجد اتصال بالإنترنت حالياً — يعمل التطبيق محلياً 📴");
        return;
      }
      if (!location.protocol.startsWith("http")) {
        if (lc) lc.textContent = "ملف محلي (بدون سيرفر تحديثات)";
        if (manual) showToast("أنت تستخدم نسخة ملف محلي — افتح الرابط المباشر للتحديث التلقائي");
        return;
      }
      if (manual) showToast("جاري فحص التحديثات... 🔄");
      try {
        if (swRegistration && !isNativeAndroidApp()) {
          swRegistration.update().catch(() => {});
          if (swRegistration.waiting) waitingSwWorker = swRegistration.waiting;
        }
        const verUrl = isNativeAndroidApp()
          ? "https://tahajsa-jpg.github.io/sarfiyati/version.json?t=" + Date.now()
          : "./version.json?t=" + Date.now();
        const resp = await fetch(verUrl, { cache: "no-store" });
        const nowStr = new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" });
        if (lc) lc.textContent = "اليوم " + nowStr;
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.version && isNewerVersion(data.version, APP_VERSION)) {
            remoteUpdateInfo = data;
            showUpdateAvailableUI(data);
            if (manual) showToast(`يتوفر إصدار أحدث v${data.version} — اضغط «تطبيق التحديث» ⚡`);
            return;
          }
        }
        if (waitingSwWorker && !isNativeAndroidApp()) {
          showUpdateAvailableUI(remoteUpdateInfo);
          if (manual) showToast("يوجد تحديث جاهز للتطبيق ⚡");
        } else if (manual) {
          showToast(`التطبيق محدّث على آخر إصدار (v${APP_VERSION}) ✅`);
        }
      } catch (e) {
        if (manual) showToast("تعذّر الاتصال بخادم التحديثات الآن — بياناتك محلية وآمنة");
      }
    }

    async function ensureAppCacheWarm() {
      try {
        if (isNativeAndroidApp() || !("caches" in window) || !location.protocol.startsWith("http")) return;
        const targetCacheName = "sarfiyati-offline-v" + APP_VERSION;
        const cache = await caches.open(targetCacheName);
        const coreAssets = ["./", "./index.html", "./app.js"];
        for (const asset of coreAssets) {
          const hit = await cache.match(asset, { ignoreSearch: true });
          if (!hit) {
            const resp = await fetch(asset, { cache: "no-store" });
            if (resp && resp.ok) {
              await cache.put(asset, resp.clone());
              if (asset === "./index.html") await cache.put("./", resp.clone());
            }
          }
        }
      } catch (e) {}
    }

    window.__onOtaUpdateResult = function(ok, newVer, errMsg) {
      if (ok) {
        showToast(`✅ تم التحديث المباشر إلى v${newVer} بنجاح! جاري التشغيل... ⚡`);
      } else {
        showToast("تعذّر التحديث المباشر — تأكد من الإنترنت وحاول مرة أخرى");
      }
    };

    async function applyPendingUpdate() {
      if (isNativeAndroidApp()) {
        if (window.SarfiyatiNative && typeof window.SarfiyatiNative.applyOtaUpdate === "function") {
          showToast("⚡ جاري التحديث المباشر داخل التطبيق بدون إعادة تنزيل (ثانية واحدة)...");
          window.SarfiyatiNative.applyOtaUpdate();
          return;
        }
        showToast("جاري فتح تحميل التحديث الجديد للتطبيق... 📲");
        if (window.SarfiyatiNative && typeof window.SarfiyatiNative.openExternalUrl === "function") {
          window.SarfiyatiNative.openExternalUrl(APK_DOWNLOAD_URL);
        } else {
          window.open(APK_DOWNLOAD_URL, "_blank");
        }
        return;
      }
      showToast("جاري تحديث التطبيق بدون المساس ببياناتك... ⚡");
      try {
        if (waitingSwWorker) {
          waitingSwWorker.postMessage({ type: "SKIP_WAITING" });
          setTimeout(() => { if (!swReloading) location.reload(); }, 1200);
          return;
        }
        if (swRegistration) {
          await swRegistration.update().catch(() => {});
          if (swRegistration.waiting) {
            swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
            setTimeout(() => { if (!swReloading) location.reload(); }, 1200);
            return;
          }
        }
        if ("caches" in window && location.protocol.startsWith("http")) {
          const targetCacheName = "sarfiyati-offline-v" + (remoteUpdateInfo?.version || APP_VERSION);
          const cache = await caches.open(targetCacheName);
          const coreAssets = ["./", "./index.html", "./app.js"];
          await Promise.all(coreAssets.map(async (asset) => {
            try {
              const resp = await fetch(asset, { cache: "no-store" });
              if (resp && resp.ok) {
                await cache.put(asset, resp.clone());
                if (asset === "./index.html") await cache.put("./", resp.clone());
              }
            } catch (e) {}
          }));
        }
      } catch (e) {}
      location.reload();
    }

    function initConnectivityAndUpdates() {
      updateConnectivityUI();
      window.addEventListener("online", () => {
        updateConnectivityUI();
        if (onlineModeEnabled) {
          showToast("رجع الاتصال بالإنترنت 🌐");
          setTimeout(() => checkForAppUpdate(false), 1200);
        }
      });
      window.addEventListener("offline", () => {
        updateConnectivityUI();
        showToast("انقطع الإنترنت — التطبيق مستمر محلياً بدون توقف 📴");
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && onlineModeEnabled && navigator.onLine) {
          checkForAppUpdate(false);
        }
      });
      // Non-blocking background checks after first paint
      if (onlineModeEnabled && navigator.onLine && location.protocol.startsWith("http")) {
        setTimeout(() => ensureAppCacheWarm(), 700);
        setTimeout(() => checkForAppUpdate(false), 1400);
      }
    }

    function buildAppIconsAndManifest() {
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        const btn = document.getElementById("btn-native-install"); if (btn) btn.classList.remove("hidden");
        const hdrBtn = document.querySelector("button[onclick=\"openInstallModal()\"]");
        if (hdrBtn) { hdrBtn.classList.remove("btn-outline"); hdrBtn.classList.add("btn-ok"); hdrBtn.textContent = "📲 ثبّت التطبيق"; }
      });

      // Defer non-critical icon canvas & SW registration so startup paint is instant (zero splash lag)
      setTimeout(() => {
        try {
          const c = document.createElement("canvas");
          c.width = 192; c.height = 192;
          const ctx = c.getContext("2d");
          const grad = ctx.createLinearGradient(0, 0, 192, 192);
          grad.addColorStop(0, "#0f766e"); grad.addColorStop(1, "#064e3b");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.roundRect(0, 0, 192, 192, 44); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.roundRect(36, 58, 120, 86, 20); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 7; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(52, 58); ctx.lineTo(52, 48); ctx.quadraticCurveTo(52, 34, 66, 34);
          ctx.lineTo(122, 34); ctx.quadraticCurveTo(136, 34, 136, 48); ctx.lineTo(136, 58); ctx.stroke();
          ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.roundRect(112, 86, 48, 30, 12); ctx.fill();
          ctx.fillStyle = "#064e3b"; ctx.beginPath(); ctx.arc(130, 101, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(76, 101, 16, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(70, 101); ctx.lineTo(82, 101); ctx.moveTo(76, 95); ctx.lineTo(76, 107); ctx.stroke();
          const pngUrl = c.toDataURL("image/png");
          const appleLink = document.getElementById("apple-icon-link");
          if (appleLink) appleLink.href = pngUrl;
        } catch (e) {}

        if (!isNativeAndroidApp() && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
          navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (swReloading) return;
            swReloading = true;
            location.reload();
          });
          navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((reg) => {
            swRegistration = reg;
            if (reg.waiting) {
              waitingSwWorker = reg.waiting;
              showUpdateAvailableUI(remoteUpdateInfo);
            }
            reg.addEventListener("updatefound", () => {
              const nw = reg.installing;
              if (!nw) return;
              nw.addEventListener("statechange", () => {
                if (nw.state === "installed" && navigator.serviceWorker.controller) {
                  waitingSwWorker = nw;
                  showUpdateAvailableUI(remoteUpdateInfo);
                }
              });
            });
          }).catch(() => {});
        }
      }, 80);
    }
    function openInstallModal() { openDialog("install-modal"); }
    async function triggerNativeInstall() {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById("btn-native-install").classList.add("hidden");
      closeDialog("install-modal");
    }

    // =========================================================================
    // Core Helpers & Normalization
    // =========================================================================
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function genId(prefix) { return prefix + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6); }
    function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    function normalizeDigits(v) {
      return String(v ?? "")
        .replace(/[٠-٩]/g, d => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)])
        .replace(/[۰-۹]/g, d => "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(d)]);
    }
    function parseFlexNumber(v) {
      if (typeof v === "number") return Number.isFinite(v) ? v : 0;
      const s = normalizeDigits(v)
        .replace(/[,،\s_]/g, "")
        .replace(/[^0-9.\-]/g, "");
      const n = Number(s);
      return Number.isFinite(n) ? n : 0;
    }
    function fmtIQD(n) { return Math.round(Number(n) || 0).toLocaleString("en-US") + " د.ع"; }
    function fmtShort(n) {
      const num = Math.round(Number(n) || 0);
      if (Math.abs(num) >= 1000000) return (num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 2) + "م";
      if (Math.abs(num) >= 1000) return Math.round(num / 1000) + "ألف";
      return String(num);
    }
    const ARABIC_MONTHS_SHORT = ["كانون 2", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين 1", "تشرين 2", "كانون 1"];
    function isValidMonthKey(mk) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(mk || "").trim()); }
    function isValidDateISO(s) {
      const m = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(String(s || "").trim());
      if (!m) return false;
      const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
      const dt = new Date(y, mo - 1, d);
      return dt.getFullYear() === y && (dt.getMonth() + 1) === mo && dt.getDate() === d;
    }
    function formatMonthLabel(mk) {
      const [y, m] = String(mk || "").split("-").map(Number);
      return `${ARABIC_MONTHS[(m >= 1 && m <= 12 ? m : 1) - 1]} ${y || new Date().getFullYear()}`;
    }
    function shortMonthLabel(mk) {
      const [y, m] = String(mk || "").split("-").map(Number);
      const name = ARABIC_MONTHS_SHORT[(m >= 1 && m <= 12 ? m : 1) - 1];
      return name;
    }
    function shiftMonthKey(mk, delta) {
      const [y, m] = mk.split("-").map(Number);
      const dt = new Date(y, m - 1 + delta, 1);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    }
    function getLocalDateISO(dt) {
      const d = dt instanceof Date ? dt : new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    function getLocalMonthKey(dt) {
      return getLocalDateISO(dt).slice(0, 7);
    }
    async function copyTextToClipboard(text) {
      const val = String(text ?? "");
      if (!val) return false;
      const byteLen = new Blob([val]).size;
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.copyText === "function") {
        if (byteLen > 350000) return false;
        try {
          const invoked = !!window.SarfiyatiNative.copyText(val);
          if (!invoked) return false;
          if (typeof window.SarfiyatiNative.readClipboard === "function") {
            await new Promise(r => setTimeout(r, 90));
            try {
              const check = String(window.SarfiyatiNative.readClipboard() || "");
              if (check.length === val.length && check.slice(0, 40) === val.slice(0, 40)) return true;
              return false;
            } catch (e) {
              return byteLen < 120000;
            }
          }
          return byteLen < 120000;
        } catch (e) {
          return false;
        }
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(val);
          return true;
        } catch (e) {}
      }
      try {
        const ta = document.createElement("textarea");
        ta.value = val;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, val.length);
        const ok = document.execCommand("copy");
        ta.remove();
        if (!ok) return false;
        if (document.hasFocus && !document.hasFocus()) return false;
        return true;
      } catch (e) {
        return false;
      }
    }
    function showToast(msg, undoAction) {
      const el = document.getElementById("toast");
      if (!el) return;
      clearTimeout(window.__t);
      if (typeof undoAction === "function") {
        el.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = msg;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "↩️ تراجع";
        btn.style.cssText = "margin-inline-start:10px;padding:3px 9px;border-radius:8px;background:var(--primary);color:var(--primary-fg);font-size:11.5px;font-weight:800;cursor:pointer";
        btn.onclick = () => {
          clearTimeout(window.__t);
          el.classList.add("hidden");
          try { undoAction(); } catch (e) {}
        };
        el.appendChild(span);
        el.appendChild(btn);
        el.classList.remove("hidden");
        window.__t = setTimeout(() => el.classList.add("hidden"), 5200);
      } else {
        el.textContent = msg;
        el.classList.remove("hidden");
        window.__t = setTimeout(() => el.classList.add("hidden"), 2800);
      }
    }
    function openDialog(id) {
      const el = document.getElementById(id); if (!el) return;
      el.classList.remove("hidden"); el.style.display = "flex"; el.scrollTop = 0;
    }
    function closeDialog(id) {
      const el = document.getElementById(id); if (!el) return;
      el.classList.add("hidden"); el.style.display = "none";
    }
    function isDialogOpen(id) {
      const el = document.getElementById(id);
      return !!(el && !el.classList.contains("hidden") && el.style.display !== "none");
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") document.querySelectorAll(".modal-overlay:not(.hidden)").forEach(el => closeDialog(el.id));
    });
    function addQuickAmount(inputId, d) {
      const i = document.getElementById(inputId);
      if (!i) return;
      i.value = Math.max(0, Math.round(parseFlexNumber(i.value) + d));
    }

    const PALETTE_KEY = "sarfiyati_v3_palette";
    const CUSTOM_COLOR_KEY = "sarfiyati_v3_custom_color";
    const APP_PALETTES = [
      { id: "teal",   name: "مريمية هادئ", swatch: "#3f7d72", light: { primary: "#3f7d72", hover: "#33685f", fg: "#ffffff", bg: "#eff3f2", surface: "#f8fbfa", alt: "#f1f6f5", border: "#d5e0de", soft: "#e4ecea", sec: "#dce6e4" }, dark: { primary: "#6ba89d", hover: "#82bcb2", fg: "#0c1f1c", bg: "#121918", surface: "#192221", alt: "#1f2a29", border: "#2b3937", soft: "#23302e", sec: "#263432" } },
      { id: "royal",  name: "نيلي ناعم",   swatch: "#4a6fa5", light: { primary: "#4a6fa5", hover: "#3b5b8a", fg: "#ffffff", bg: "#eff3f7", surface: "#f8fafc", alt: "#f1f5f9", border: "#d5dfe9", soft: "#e5ecf3", sec: "#dce5ef" }, dark: { primary: "#7ea1d1", hover: "#98b7e0", fg: "#0f1c2e", bg: "#12161e", surface: "#19202b", alt: "#1f2735", border: "#2c374a", soft: "#242e3e", sec: "#273244" } },
      { id: "violet", name: "خزامي هادئ",  swatch: "#74629b", light: { primary: "#74629b", hover: "#5f4e84", fg: "#ffffff", bg: "#f3f1f7", surface: "#faf9fc", alt: "#f4f2f8", border: "#ddd7e9", soft: "#eae6f2", sec: "#e3ddf0" }, dark: { primary: "#a393c7", hover: "#b9acd6", fg: "#1b1429", bg: "#15131c", surface: "#1d1a26", alt: "#242030", border: "#342f44", soft: "#2b2638", sec: "#2f2a3e" } },
      { id: "rose",   name: "وردي غباري",  swatch: "#a85a6b", light: { primary: "#a85a6b", hover: "#8e4858", fg: "#ffffff", bg: "#f7f1f3", surface: "#fcf9fa", alt: "#f6f0f2", border: "#e7d7dc", soft: "#f1e6e9", sec: "#ebdce0" }, dark: { primary: "#cf8c9a", hover: "#dea4b0", fg: "#291217", bg: "#1a1316", surface: "#241b1f", alt: "#2c2126", border: "#3f3037", soft: "#33262c", sec: "#382a31" } },
      { id: "amber",  name: "رملي دافئ",   swatch: "#8f673d", light: { primary: "#8f673d", hover: "#75532f", fg: "#ffffff", bg: "#f6f3ee", surface: "#fbf9f6", alt: "#f5f1ea", border: "#e4dbcf", soft: "#efe9df", sec: "#e8e0d4" }, dark: { primary: "#c9a47a", hover: "#d8b994", fg: "#261a0c", bg: "#191612", surface: "#221e18", alt: "#2a251e", border: "#3d352b", soft: "#322b23", sec: "#362f26" } },
      { id: "ocean",  name: "سماوي",     swatch: "#0284c7", light: { primary: "#0284c7", hover: "#0369a1", fg: "#ffffff", bg: "#eef7fc", surface: "#ffffff", alt: "#f5fbff", border: "#d3e8f5", soft: "#e4f2fa", sec: "#daeef9" }, dark: { primary: "#38bdf8", hover: "#7dd3fc", fg: "#062133", bg: "#08121a", surface: "#0f1e2b", alt: "#152838", border: "#223d54", soft: "#1b3246", sec: "#1e364c" } },
      { id: "forest", name: "زيتوني ناعم", swatch: "#587a5c", light: { primary: "#587a5c", hover: "#46654a", fg: "#ffffff", bg: "#f1f5f1", surface: "#f9fbf9", alt: "#f2f6f2", border: "#d7e2d8", soft: "#e6eee7", sec: "#dde8de" }, dark: { primary: "#89ad8d", hover: "#a0bfa3", fg: "#102112", bg: "#131914", surface: "#1a221b", alt: "#212b22", border: "#303d32", soft: "#273329", sec: "#2b382d" } },
      { id: "slate",  name: "ضبابي راقي",  swatch: "#526071", light: { primary: "#526071", hover: "#3f4c5c", fg: "#ffffff", bg: "#f1f3f5", surface: "#f9fafb", alt: "#f3f5f7", border: "#d8dee5", soft: "#e7ebf0", sec: "#dfe4eb" }, dark: { primary: "#94a3b8", hover: "#aebbc9", fg: "#111827", bg: "#14161a", surface: "#1c1f25", alt: "#23272f", border: "#323844", soft: "#292e38", sec: "#2d333e" } }
    ];
    let currentThemeMode = "auto";
    let currentPaletteId = "teal";
    let currentCustomColor = "#3f7d72";
    let lastAutoPhase = null;

    function hexToRgbTuple(hex) {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#3f7d72");
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [63, 125, 114];
    }
    function mixHex(hex1, hex2, weight) {
      const a = hexToRgbTuple(hex1), b = hexToRgbTuple(hex2);
      const out = a.map((v, i) => Math.round(v * (1 - weight) + b[i] * weight));
      return "#" + out.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
    }
    function contrastTextForHex(hex) {
      const [r, g, b] = hexToRgbTuple(hex);
      return (0.299 * r + 0.587 * g + 0.114 * b) > 158 ? "#0f172a" : "#ffffff";
    }
    function getDeviceTimePhase() {
      const hr = new Date().getHours();
      return (hr >= 6 && hr < 18) ? "light" : "dark";
    }
    function applyColorTheme() {
      const root = document.documentElement;
      const requested = ["auto", "light", "dark", "oled"].includes(currentThemeMode) ? currentThemeMode : "auto";
      const effectiveMode = requested === "auto" ? getDeviceTimePhase() : requested;
      lastAutoPhase = effectiveMode;
      const isDark = effectiveMode === "dark" || effectiveMode === "oled";
      root.setAttribute("data-theme", effectiveMode);

      let tokens;
      if (currentPaletteId === "custom") {
        const base = currentCustomColor || "#3f7d72";
        const calmBase = mixHex(base, "#64748b", 0.18);
        const prim = isDark ? mixHex(calmBase, "#dbe3ec", 0.28) : calmBase;
        const hov = isDark ? mixHex(prim, "#ffffff", 0.14) : mixHex(calmBase, "#0f172a", 0.16);
        tokens = {
          primary: prim, hover: hov, fg: contrastTextForHex(prim),
          bg: isDark ? (effectiveMode === "oled" ? "#050709" : mixHex("#13161b", calmBase, 0.08)) : mixHex("#f1f3f5", calmBase, 0.04),
          surface: isDark ? (effectiveMode === "oled" ? "#0e1116" : mixHex("#1a1f26", calmBase, 0.08)) : mixHex("#f8f9fa", calmBase, 0.02),
          alt: isDark ? (effectiveMode === "oled" ? "#151a22" : mixHex("#212730", calmBase, 0.09)) : mixHex("#f2f5f7", calmBase, 0.03),
          border: isDark ? (effectiveMode === "oled" ? "#232a35" : mixHex("#2e3744", calmBase, 0.10)) : mixHex("#d8e0e7", calmBase, 0.09),
          soft: isDark ? (effectiveMode === "oled" ? "#1a202a" : mixHex("#252d38", calmBase, 0.09)) : mixHex("#e7ecf1", calmBase, 0.06),
          sec: isDark ? (effectiveMode === "oled" ? "#1c232e" : mixHex("#28313d", calmBase, 0.10)) : mixHex("#dfe6ed", calmBase, 0.08)
        };
      } else {
        const pal = APP_PALETTES.find(p => p.id === currentPaletteId) || APP_PALETTES[0];
        const t = isDark ? pal.dark : pal.light;
        tokens = effectiveMode === "oled"
          ? { ...t, bg: "#050709", surface: "#0e1116", alt: "#151a22", border: "#232a35", soft: "#1a202a", sec: "#1c232e" }
          : t;
      }

      const [pr, pg, pb] = hexToRgbTuple(tokens.primary);
      root.style.setProperty("--primary", tokens.primary);
      root.style.setProperty("--primary-hover", tokens.hover);
      root.style.setProperty("--primary-fg", tokens.fg);
      root.style.setProperty("--primary-soft", `rgba(${pr}, ${pg}, ${pb}, ${isDark ? "0.15" : "0.11"})`);
      root.style.setProperty("--primary-border", `rgba(${pr}, ${pg}, ${pb}, ${isDark ? "0.32" : "0.24"})`);
      root.style.setProperty("--link", tokens.primary);
      root.style.setProperty("--chart-ess", tokens.primary);
      root.style.setProperty("--bg", tokens.bg);
      root.style.setProperty("--surface", tokens.surface);
      root.style.setProperty("--surface-alt", tokens.alt);
      root.style.setProperty("--border", tokens.border);
      root.style.setProperty("--border-soft", tokens.soft);
      root.style.setProperty("--secondary", tokens.sec);

      const themeMeta = document.querySelector('meta[name="theme-color"]');
      const metaColor = isDark ? tokens.surface : tokens.primary;
      if (themeMeta) themeMeta.setAttribute("content", metaColor);
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.setStatusBarColor === "function") {
        try { window.SarfiyatiNative.setStatusBarColor(metaColor, !!isDark); } catch (e) {}
      }
      try {
        const prevRaw = localStorage.getItem("sarfiyati_v4_theme_vars");
        const cacheObj = prevRaw ? JSON.parse(prevRaw) : {};
        cacheObj[effectiveMode] = {
          meta: metaColor,
          vars: {
            "--primary": tokens.primary,
            "--primary-hover": tokens.hover,
            "--primary-fg": tokens.fg,
            "--primary-soft": `rgba(${pr}, ${pg}, ${pb}, ${isDark ? "0.15" : "0.11"})`,
            "--primary-border": `rgba(${pr}, ${pg}, ${pb}, ${isDark ? "0.32" : "0.24"})`,
            "--link": tokens.primary,
            "--chart-ess": tokens.primary,
            "--bg": tokens.bg,
            "--surface": tokens.surface,
            "--surface-alt": tokens.alt,
            "--border": tokens.border,
            "--border-soft": tokens.soft,
            "--secondary": tokens.sec
          }
        };
        localStorage.setItem("sarfiyati_v4_theme_vars", JSON.stringify(cacheObj));
      } catch (e) {}
      const tBtn = document.getElementById("btn-theme");
      if (tBtn) tBtn.textContent = requested === "auto" ? "🔄" : (requested === "light" ? "☀️" : (requested === "dark" ? "🌙" : "🖤"));
      renderThemePickers();
    }
    function renderThemePickers() {
      document.querySelectorAll("[data-theme-modes] .mode-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.mode === currentThemeMode);
      });
      const nowPhase = getDeviceTimePhase();
      const nowTime = new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" });
      const noteText = currentThemeMode === "auto"
        ? `🔄 التبديل التلقائي مفعّل حسب توقيت جهازك (${nowTime}) — النمط الحالي: ${nowPhase === "light" ? "نهاري ☀️ (6 صباحاً – 6 مساءً)" : "ليلي 🌙 (6 مساءً – 6 صباحاً)"}`
        : "يمكنك تفعيل «تلقائي بالوقت» ليتبدل بين الفاتح والليلي تلقائياً مع ساعة جهازك.";
      document.querySelectorAll("[data-auto-note]").forEach(el => { el.textContent = noteText; });
      const cardsHtml = APP_PALETTES.map(p => {
        const active = currentPaletteId === p.id;
        return `<button type="button" onclick="setThemePalette('${p.id}')" class="palette-card ${active ? "active" : ""}">
          <span class="palette-dot" style="background:linear-gradient(135deg,${p.swatch},${p.dark.primary})"></span>
          <span class="truncate">${p.name}</span>
        </button>`;
      }).join("");
      document.querySelectorAll("[data-palette-grid]").forEach(grid => { grid.innerHTML = cardsHtml; });
      document.querySelectorAll("[data-custom-color]").forEach(inp => { inp.value = currentCustomColor || "#3f7d72"; });
    }
    function initTheme() {
      const savedMode = localStorage.getItem(THEME_KEY);
      const savedPal = localStorage.getItem(PALETTE_KEY);
      const savedCustom = localStorage.getItem(CUSTOM_COLOR_KEY);
      if (["auto", "light", "dark", "oled"].includes(savedMode)) currentThemeMode = savedMode;
      else currentThemeMode = "auto";
      if (savedPal && (savedPal === "custom" || APP_PALETTES.some(p => p.id === savedPal))) currentPaletteId = savedPal;
      if (savedCustom && /^#[a-f\d]{6}$/i.test(savedCustom)) currentCustomColor = savedCustom;
      applyColorTheme();
      if (!window.__autoThemeTimer) {
        window.__autoThemeTimer = setInterval(() => {
          if (currentThemeMode === "auto" && getDeviceTimePhase() !== lastAutoPhase) applyColorTheme();
        }, 60000);
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden && currentThemeMode === "auto" && getDeviceTimePhase() !== lastAutoPhase) applyColorTheme();
        });
      }
    }
    function setThemeMode(mode) {
      currentThemeMode = ["auto", "light", "dark", "oled"].includes(mode) ? mode : "auto";
      try { localStorage.setItem(THEME_KEY, currentThemeMode); } catch (e) {}
      applyColorTheme();
    }
    function setThemePalette(id) {
      currentPaletteId = id;
      const pal = APP_PALETTES.find(p => p.id === id);
      if (pal) currentCustomColor = pal.swatch;
      try { localStorage.setItem(PALETTE_KEY, currentPaletteId); localStorage.setItem(CUSTOM_COLOR_KEY, currentCustomColor); } catch (e) {}
      applyColorTheme();
      if (pal) showToast(`تم تفعيل لون «${pal.name}» 🎨`);
    }
    function setCustomAccentColor(hex) {
      if (!/^#[a-f\d]{6}$/i.test(hex)) return;
      currentPaletteId = "custom";
      currentCustomColor = hex;
      try { localStorage.setItem(PALETTE_KEY, "custom"); localStorage.setItem(CUSTOM_COLOR_KEY, hex); } catch (e) {}
      applyColorTheme();
    }
    function resetColorTheme() {
      currentThemeMode = "auto";
      currentPaletteId = "teal";
      currentCustomColor = "#3f7d72";
      try { localStorage.setItem(THEME_KEY, "auto"); localStorage.setItem(PALETTE_KEY, "teal"); localStorage.setItem(CUSTOM_COLOR_KEY, "#3f7d72"); } catch (e) {}
      applyColorTheme();
      showToast("تمت استعادة الإضاءة التلقائية والألوان الهادئة الافتراضية");
    }
    function openThemeModal() { renderThemePickers(); openDialog("theme-modal"); }
    function toggleTheme() {
      const order = ["auto", "light", "dark", "oled"];
      const next = order[(order.indexOf(currentThemeMode) + 1) % order.length];
      setThemeMode(next);
      const msgs = {
        auto: "الإضاءة التلقائية حسب وقت جهازك 🔄",
        light: "الوضع النهاري ☀️",
        dark: "الوضع الليلي 🌙",
        oled: "الوضع الأسود الكامل OLED 🖤"
      };
      showToast(msgs[next]);
    }

    function normalizeData(raw) {
      const data = clone(raw && typeof raw === "object" ? raw : {});
      const safeNum = (v, fb = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, n) : fb; };
      const safeId = (v, prefix) => {
        const cleaned = String(v || "").replace(/[^A-Za-z0-9_\-:.]/g, "").trim();
        return cleaned || genId(prefix);
      };
      data.version = 3;
      data.branding = {
        name: String(data.branding?.name || DEFAULT_BRANDING.name),
        subtitle: String(data.branding?.subtitle || DEFAULT_BRANDING.subtitle),
        iconType: ["preset", "emoji", "image"].includes(data.branding?.iconType) ? data.branding.iconType : DEFAULT_BRANDING.iconType,
        preset: String(data.branding?.preset || DEFAULT_BRANDING.preset),
        emoji: String(data.branding?.emoji || DEFAULT_BRANDING.emoji),
        color: String(data.branding?.color || DEFAULT_BRANDING.color),
        customImage: String(data.branding?.customImage || DEFAULT_BRANDING.customImage || "")
      };
      const rawMicro = Number(data.settings?.microLimit);
      const rawLux = Number(data.settings?.luxuryLimitPct);
      data.settings = {
        microLimit: Number.isFinite(rawMicro) && rawMicro >= 0 ? Math.round(rawMicro) : 25000,
        luxuryLimitPct: Number.isFinite(rawLux) && rawLux >= 1 ? Math.min(100, Math.round(rawLux)) : 25
      };
      const rawCats = Array.isArray(data.categories) && data.categories.length ? data.categories : clone(ORIGINAL_BACKUP.categories);
      data.categories = rawCats.filter(c => c && typeof c === "object").map(c => ({
        id: safeId(c.id, "cat"), name: String(c.name || "قسم"), icon: String(c.icon || "📌"),
        color: /^#[a-f\d]{3,8}$/i.test(String(c.color || "")) ? String(c.color) : "#10b981",
        defaultType: c.defaultType === "luxury" ? "luxury" : "essential", budget: safeNum(c.budget)
      }));
      if (!data.categories.length) data.categories = clone(ORIGINAL_BACKUP.categories);
      const fallbackCatId = data.categories[0].id;
      data.recurring = Array.isArray(data.recurring) ? data.recurring.filter(r => r && typeof r === "object").map(r => ({
        id: safeId(r.id, "rec"),
        title: String(r.title || "مصروف ثابت").trim() || "مصروف ثابت",
        amount: safeNum(r.amount),
        dayOfMonth: Math.min(31, Math.max(1, Math.round(safeNum(r.dayOfMonth, 1)) || 1)),
        category: data.categories.some(c => c.id === r.category) ? String(r.category) : fallbackCatId
      })).filter(r => r.amount > 0) : [];
      data.goals = Array.isArray(data.goals) ? data.goals.filter(g => g && typeof g === "object").map(g => ({
        id: safeId(g.id, "goal"), name: String(g.name || "هدف"), icon: String(g.icon || "🎯"),
        color: /^#[a-f\d]{3,8}$/i.test(String(g.color || "")) ? String(g.color) : "#0f766e",
        target: Math.max(1, safeNum(g.target, 100000) || 100000), saved: safeNum(g.saved),
        deadline: isValidDateISO(g.deadline) ? String(g.deadline).trim() : "",
        history: Array.isArray(g.history) ? g.history : []
      })) : [];
      data.debts = Array.isArray(data.debts) ? data.debts.filter(d => d && typeof d === "object").map(d => {
        const total = safeNum(d.total);
        const paid = Math.min(total, safeNum(d.paid));
        return {
          id: safeId(d.id, "debt"), name: String(d.name || "التزام"), direction: d.direction === "owed" ? "owed" : "owe",
          total, paid,
          monthly: safeNum(d.monthly), dueDay: Math.min(31, Math.max(1, Math.round(safeNum(d.dueDay, 1)) || 1)),
          note: String(d.note || ""), history: Array.isArray(d.history) ? d.history : []
        };
      }) : [];
      data.pendingApprovals = Array.isArray(data.pendingApprovals) ? data.pendingApprovals.filter(b => b && typeof b === "object" && Array.isArray(b.items)).map(b => ({
        id: safeId(b.id, "req"),
        senderName: String(b.senderName || "الزوجة"),
        receivedAt: String(b.receivedAt || new Date().toISOString()),
        items: b.items.filter(it => it && typeof it === "object").map(it => ({
          itemId: safeId(it.itemId, "pit"),
          amount: safeNum(it.amount),
          category: String(it.category || fallbackCatId),
          type: it.type === "luxury" ? "luxury" : "essential",
          date: isValidDateISO(it.date) ? String(it.date).trim() : getLocalDateISO(),
          note: String(it.note || ""),
          status: ["pending", "approved", "rejected"].includes(it.status) ? it.status : "pending"
        })).filter(it => it.amount > 0)
      })).filter(b => b.items.length > 0) : [];
      data.spouseDrafts = Array.isArray(data.spouseDrafts) ? data.spouseDrafts.filter(d => d && typeof d === "object").map(d => ({
        id: safeId(d.id, "spd"),
        amount: safeNum(d.amount),
        category: data.categories.some(c => c.id === d.category) ? String(d.category) : fallbackCatId,
        type: d.type === "luxury" ? "luxury" : "essential",
        date: isValidDateISO(d.date) ? String(d.date).trim() : getLocalDateISO(),
        note: String(d.note || "")
      })).filter(d => d.amount > 0) : [];
      data.months = (data.months && typeof data.months === "object") ? data.months : {};
      for (const mk of Object.keys(data.months)) {
        if (!isValidMonthKey(mk)) { delete data.months[mk]; continue; }
        const m = data.months[mk] || {};
        data.months[mk] = {
          salary: safeNum(m.salary), incentive: safeNum(m.incentive), extra: safeNum(m.extra),
          budgets: (m.budgets && typeof m.budgets === "object") ? m.budgets : undefined,
          transactions: Array.isArray(m.transactions) ? m.transactions.filter(t => t && typeof t === "object").map(t => {
            const rawDate = String(t.date || "").trim();
            const safeDate = isValidDateISO(rawDate) ? rawDate : (mk + "-01");
            return {
              id: safeId(t.id, "tx"), amount: safeNum(t.amount),
              category: String(t.category || fallbackCatId),
              type: t.type === "luxury" ? "luxury" : "essential", date: safeDate,
              note: String(t.note || ""), createdAt: safeNum(t.createdAt, Date.now()) || Date.now(),
              ...(t.updatedAt ? { updatedAt: safeNum(t.updatedAt, Date.now()) } : {}),
              ...(t.approvedFrom ? { approvedFrom: String(t.approvedFrom) } : {}),
              ...(t.recurringId ? { recurringId: safeId(t.recurringId, "rec") } : {}),
              ...(t.debtId ? { debtId: safeId(t.debtId, "debt") } : {})
            };
          }) : []
        };
      }
      return data;
    }

    function updateFastBootSnapshot() {
      try {
        if (typeof appMode !== "undefined" && appMode === "spouse") return;
        const mk = typeof currentMonth === "string" && currentMonth ? currentMonth : pickInitialMonth(state);
        const m = getMonthRead(mk);
        const income = m.salary + m.incentive + m.extra;
        const spent = m.transactions.reduce((s, t) => s + t.amount, 0);
        const rem = income - spent;
        const microLimit = state.settings?.microLimit || 25000;
        const micro = m.transactions.filter(t => t.amount <= microLimit).reduce((s, t) => s + t.amount, 0);
        const goals = state.goals.reduce((s, g) => s + g.saved, 0);
        const debts = state.debts.filter(d => d.direction === "owe").reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
        const pendCnt = countPendingItems();
        const snap = {
          name: (state.branding?.name || "صرفياتي").trim(),
          monthLabel: formatMonthLabel(mk),
          income: fmtIQD(income),
          spent: fmtIQD(spent),
          rem: (rem >= 0 ? "+" : "−") + fmtIQD(Math.abs(rem)),
          micro: fmtIQD(micro),
          goals: fmtIQD(goals),
          debts: fmtIQD(debts),
          pending: pendCnt ? `${pendCnt} بانتظار موافقتك` : "لا توجد طلبات"
        };
        localStorage.setItem("sarfiyati_v3_fast_snap", JSON.stringify(snap));
      } catch (e) {}
    }

    // =========================================================================
    // SAFE VAULT ENGINE (Persistent Storage + IndexedDB Mirror + Native APK Vault + External File Sync)
    // =========================================================================
    const APK_DOWNLOAD_URL = "https://github.com/tahajsa-jpg/sarfiyati/raw/main/sarfiyati.apk";
    const VAULT_META_KEY = "sarfiyati_v4_vault_meta";
    const VAULT_DB_NAME = "sarfiyati_vault_db";
    const VAULT_STORE = "snapshots";
    let vaultPersistenceGranted = null;
    let vaultIndexedDbOk = false;
    let vaultLinkedHandle = null;
    let vaultBackupBannerDismissed = false;
    let vaultLinkedWriteTimer = null;

    function isNativeAndroidApp() {
      return !!(window.SarfiyatiNative && typeof window.SarfiyatiNative.isNativeApp === "function" && window.SarfiyatiNative.isNativeApp());
    }

    function blobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || "");
          const idx = res.indexOf(",");
          resolve(idx >= 0 ? res.slice(idx + 1) : res);
        };
        reader.onerror = () => reject(reader.error || new Error("read"));
        reader.readAsDataURL(blob);
      });
    }

    function cleanMimeForDevice(mime) {
      return String(mime || "application/octet-stream").split(";")[0].trim() || "application/octet-stream";
    }

    async function saveBlobToDevice(blob, filename, rawTextOptional) {
      const mime = cleanMimeForDevice(blob && blob.type);
      if (typeof rawTextOptional === "string" && window.SarfiyatiNative && typeof window.SarfiyatiNative.exportTextToDownloads === "function") {
        const ok = window.SarfiyatiNative.exportTextToDownloads(filename, mime, rawTextOptional);
        if (ok) return true;
      }
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.exportToDownloads === "function") {
        const b64 = await blobToBase64(blob);
        const ok = window.SarfiyatiNative.exportToDownloads(filename, mime, b64);
        if (ok) return true;
      }
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      return true;
    }

    async function shareBlobOrFallback(blob, filename, title, text) {
      const mime = cleanMimeForDevice(blob && blob.type);
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.shareFile === "function") {
        const b64 = await blobToBase64(blob);
        const ok = window.SarfiyatiNative.shareFile(filename, mime, b64, title || filename);
        if (ok) return true;
      }
      try {
        const file = new File([blob], filename, { type: mime });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: title || filename, text: text || "" });
          return true;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return true;
      }
      await saveBlobToDevice(blob, filename);
      return false;
    }

    function openVaultDb() {
      return new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) return reject(new Error("no-idb"));
        const req = indexedDB.open(VAULT_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(VAULT_STORE)) db.createObjectStore(VAULT_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function idbSet(key, val) {
      const db = await openVaultDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, "readwrite");
        tx.objectStore(VAULT_STORE).put(val, key);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      });
    }

    async function idbGet(key) {
      const db = await openVaultDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(VAULT_STORE, "readonly");
        const req = tx.objectStore(VAULT_STORE).get(key);
        req.onsuccess = () => { db.close(); resolve(req.result); };
        req.onerror = () => { db.close(); reject(req.error); };
      });
    }

    function countStateActivity(data) {
      if (!data || typeof data !== "object") return 0;
      let txCount = 0;
      if (data.months && typeof data.months === "object") {
        for (const mk of Object.keys(data.months)) {
          const m = data.months[mk];
          if (m && Array.isArray(m.transactions)) txCount += m.transactions.length;
          if (m && (m.salary || m.incentive || m.extra)) txCount += 1;
        }
      }
      const goals = Array.isArray(data.goals) ? data.goals.length : 0;
      const debts = Array.isArray(data.debts) ? data.debts.length : 0;
      return txCount + goals + debts;
    }

    function loadVaultMeta() {
      try {
        const raw = localStorage.getItem(VAULT_META_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { lastExternalBackupAt: 0, lastExternalType: "", unsavedChanges: 0, linkedFileName: "" };
    }

    function saveVaultMeta(meta) {
      try { localStorage.setItem(VAULT_META_KEY, JSON.stringify(meta)); } catch (e) {}
    }

    function recordExternalBackup(kind) {
      const meta = loadVaultMeta();
      meta.lastExternalBackupAt = Date.now();
      meta.lastExternalType = kind || "JSON";
      meta.unsavedChanges = 0;
      saveVaultMeta(meta);
      vaultBackupBannerDismissed = false;
      updateBackupReminderBanner();
      renderVaultStatusUI();
    }

    async function mirrorStateToIndexedDB(jsonStr) {
      try {
        const payload = {
          json: jsonStr,
          savedAt: Date.now(),
          pinHash: localStorage.getItem(PIN_KEY) || ""
        };
        await idbSet("latest", payload);
        vaultIndexedDbOk = true;
      } catch (e) {}
    }

    function buildFullBackupObject() {
      let smartDict = {};
      try { smartDict = JSON.parse(localStorage.getItem("sarfiyati_v3_smart_dict") || "{}"); } catch (e) {}
      const themePrefs = {
        theme: localStorage.getItem(THEME_KEY) || "auto",
        palette: localStorage.getItem(PALETTE_KEY) || "teal",
        customColor: localStorage.getItem(CUSTOM_COLOR_KEY) || "#3f7d72"
      };
      return {
        ...clone(state),
        version: 3,
        exportedAt: new Date().toISOString(),
        smartDict,
        themePrefs
      };
    }

    function restoreBackupExtras(p) {
      if (!p || typeof p !== "object") return;
      if (p.smartDict && typeof p.smartDict === "object" && !Array.isArray(p.smartDict)) {
        try {
          const cur = JSON.parse(localStorage.getItem("sarfiyati_v3_smart_dict") || "{}");
          const merged = { ...cur, ...p.smartDict };
          localStorage.setItem("sarfiyati_v3_smart_dict", JSON.stringify(merged));
        } catch (e) {}
      }
      if (p.themePrefs && typeof p.themePrefs === "object") {
        let changedTheme = false;
        if (["auto", "light", "dark", "oled"].includes(p.themePrefs.theme)) {
          try { localStorage.setItem(THEME_KEY, p.themePrefs.theme); changedTheme = true; } catch (e) {}
        }
        if (typeof p.themePrefs.palette === "string" && p.themePrefs.palette) {
          try { localStorage.setItem(PALETTE_KEY, p.themePrefs.palette); changedTheme = true; } catch (e) {}
        }
        if (typeof p.themePrefs.customColor === "string" && /^#[a-f\d]{6}$/i.test(p.themePrefs.customColor)) {
          try { localStorage.setItem(CUSTOM_COLOR_KEY, p.themePrefs.customColor); changedTheme = true; } catch (e) {}
        }
        if (changedTheme && typeof initTheme === "function") initTheme();
      }
    }

    async function writeToLinkedVaultFile(silent) {
      if (!vaultLinkedHandle) return false;
      try {
        if (typeof vaultLinkedHandle.queryPermission === "function") {
          let perm = await vaultLinkedHandle.queryPermission({ mode: "readwrite" });
          if (perm !== "granted" && !silent && typeof vaultLinkedHandle.requestPermission === "function") {
            perm = await vaultLinkedHandle.requestPermission({ mode: "readwrite" });
          }
          if (perm !== "granted") return false;
        }
        const writable = await vaultLinkedHandle.createWritable();
        await writable.write(JSON.stringify(buildFullBackupObject(), null, 2));
        await writable.close();
        recordExternalBackup("ملف خزنة تلقائي");
        return true;
      } catch (e) {
        return false;
      }
    }

    async function linkExternalVaultFile() {
      if (typeof window.showSaveFilePicker !== "function") {
        showToast("المتصفح الحالي لا يدعم الربط المباشر — استخدم «حفظ نسخة سريعة بالجهاز» 💾");
        return;
      }
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: "sarfiyati-safe-vault.json",
          types: [{ description: "Sarfiyati Safe Vault (JSON)", accept: { "application/json": [".json"] } }]
        });
        vaultLinkedHandle = handle;
        const meta = loadVaultMeta();
        meta.linkedFileName = handle.name || "sarfiyati-safe-vault.json";
        saveVaultMeta(meta);
        try { await idbSet("vault_file_handle", handle); } catch (e) {}
        const ok = await writeToLinkedVaultFile(false);
        if (ok) showToast(`تم ربط ملف الخزنة التلقائي (${meta.linkedFileName}) بنجاح 📂`);
        renderVaultStatusUI();
      } catch (e) {
        if (!e || e.name !== "AbortError") showToast("تعذّر ربط الملف — يمكنك استخدام الحفظ السريع بالجهاز");
      }
    }

    async function syncLinkedVaultNow() {
      const ok = await writeToLinkedVaultFile(false);
      if (ok) showToast("تمت مزامنة ملف الخزنة بنجاح 🔄");
      else showToast("اضغط «ربط ملف خزنة تلقائي» لإعادة منح الإذن للملف");
    }

    async function quickVaultSaveToDevice() {
      const filename = `sarfiyati-vault-${getLocalDateISO()}.json`;
      const jsonText = JSON.stringify(buildFullBackupObject(), null, 2);
      const blob = new Blob([jsonText], { type: "application/json" });
      await saveBlobToDevice(blob, filename, jsonText);
      recordExternalBackup("نسخة سريعة");
      showToast(`تم حفظ «${filename}» في مجلد التنزيلات 🛡️`);
    }

    function dismissBackupBanner() {
      vaultBackupBannerDismissed = true;
      const b = document.getElementById("backup-reminder-banner");
      if (b) b.classList.add("hidden");
    }

    function updateBackupReminderBanner() {
      const b = document.getElementById("backup-reminder-banner");
      if (!b) return;
      if (vaultBackupBannerDismissed || isNativeAndroidApp() || appMode === "spouse") {
        b.classList.add("hidden");
        return;
      }
      const meta = loadVaultMeta();
      const activity = countStateActivity(state);
      if (activity === 0) {
        b.classList.add("hidden");
        return;
      }
      const daysSince = meta.lastExternalBackupAt ? (Date.now() - meta.lastExternalBackupAt) / 86400000 : 999;
      const shouldWarn = (meta.unsavedChanges >= 6) || (daysSince >= 7 && meta.unsavedChanges >= 1);
      if (!shouldWarn) {
        b.classList.add("hidden");
        return;
      }
      const title = document.getElementById("backup-banner-title");
      const desc = document.getElementById("backup-banner-desc");
      if (title) title.textContent = `🛡️ لديك ${meta.unsavedChanges} تعديلات جديدة بدون نسخة خارج المتصفح`;
      if (desc) desc.textContent = "لضمان عدم ضياع بياناتك حتى لو مسحت بيانات كروم، احفظ نسخة سريعة بذاكرة الجهاز أو نسخة مشفّرة على تليكرام/واتساب.";
      b.classList.remove("hidden");
    }

    function renderVaultStatusUI() {
      const envPill = document.getElementById("vault-env-pill");
      const envDesc = document.getElementById("vault-env-desc");
      const persistEl = document.getElementById("vault-persist-status");
      const mirrorEl = document.getElementById("vault-mirror-status");
      const lastEl = document.getElementById("vault-last-backup");
      const linkBtn = document.getElementById("btn-link-vault-file");
      const linkedRow = document.getElementById("vault-linked-row");
      const linkedLbl = document.getElementById("vault-linked-label");
      const apkBox = document.getElementById("vault-apk-box");
      const nativeDlBtn1 = document.getElementById("btn-native-dl-import");
      const nativeDlBtn2 = document.getElementById("btn-native-dl-import-2");
      const meta = loadVaultMeta();
      const hasNativeDl = !!(window.SarfiyatiNative && typeof window.SarfiyatiNative.listSavedBackups === "function");
      if (nativeDlBtn1) nativeDlBtn1.classList.toggle("hidden", !hasNativeDl);
      if (nativeDlBtn2) nativeDlBtn2.classList.toggle("hidden", !hasNativeDl);

      if (isNativeAndroidApp()) {
        if (envPill) { envPill.textContent = "📱 تطبيق أندرويد مستقل ✓"; envPill.className = "pill pill-ok"; }
        if (envDesc) envDesc.textContent = "التطبيق يعمل كبرنامج أندرويد مستقل تماماً عن كروم — مسح بيانات كروم أو سجل التصفح لا يمس بياناتك أبداً.";
        if (persistEl) persistEl.textContent = "ذاكرة أندرويد الخاصة ✓";
        if (mirrorEl) mirrorEl.textContent = "حفظ ثلاثي (ملف نظام + IDB) ✓";
        if (apkBox) apkBox.classList.add("hidden");
      } else {
        if (envPill) { envPill.textContent = vaultPersistenceGranted ? "🛡️ تخزين دائم مفعّل" : "🌐 نسخة المتصفح (PWA)"; envPill.className = vaultPersistenceGranted ? "pill pill-ok" : "pill"; }
        if (persistEl) persistEl.textContent = vaultPersistenceGranted === true ? "محمي ضد الحذف التلقائي ✓" : (vaultPersistenceGranted === false ? "قياسي (خذ نسخة خارجية)" : "جاري التفعيل...");
        if (mirrorEl) mirrorEl.textContent = vaultIndexedDbOk ? "IndexedDB متزامن ✓" : "متاح وجاهز ✓";
        if (apkBox) apkBox.classList.remove("hidden");
      }

      if (lastEl) {
        if (meta.lastExternalBackupAt) {
          const d = new Date(meta.lastExternalBackupAt);
          const dateStr = d.toLocaleDateString("ar-IQ", { month: "short", day: "numeric" });
          lastEl.textContent = meta.unsavedChanges > 0
            ? `${dateStr} (+${meta.unsavedChanges} تعديل)`
            : `${dateStr} (محدّث ✓)`;
        } else {
          lastEl.textContent = meta.unsavedChanges > 0 ? `لم تُحفظ (${meta.unsavedChanges} تعديل)` : "لم تُحفظ بعد";
        }
      }

      if (linkBtn) linkBtn.classList.toggle("hidden", isNativeAndroidApp() || typeof window.showSaveFilePicker !== "function");
      if (linkedRow && linkedLbl) {
        if (vaultLinkedHandle && meta.linkedFileName) {
          linkedLbl.textContent = `📂 مرتبط تلقائياً بالملف: ${meta.linkedFileName}`;
          linkedRow.classList.remove("hidden");
        } else {
          linkedRow.classList.add("hidden");
        }
      }
    }

    async function initSafeVault() {
      // 1. Request Persistent Storage so OS/browser won't auto-evict data
      try {
        if (navigator.storage && typeof navigator.storage.persisted === "function") {
          let granted = await navigator.storage.persisted();
          if (!granted && typeof navigator.storage.persist === "function") {
            granted = await navigator.storage.persist();
          }
          vaultPersistenceGranted = !!granted;
        }
      } catch (e) { vaultPersistenceGranted = false; }

      // 2. Auto-recover from IndexedDB mirror if localStorage was wiped
      try {
        const snap = await idbGet("latest");
        vaultIndexedDbOk = true;
        if (snap && snap.json) {
          const localRaw = localStorage.getItem(STORAGE_KEY);
          const idbParsed = normalizeData(JSON.parse(snap.json));
          const localAct = countStateActivity(state);
          const idbAct = countStateActivity(idbParsed);
          if ((!localRaw && idbAct > 0) || (localAct === 0 && idbAct > 0)) {
            state = idbParsed;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
            if (snap.pinHash && !localStorage.getItem(PIN_KEY)) {
              try { localStorage.setItem(PIN_KEY, snap.pinHash); } catch (e) {}
            }
            currentMonth = pickInitialMonth(state);
            updateFastBootSnapshot();
            renderAll();
            showToast("🛡️ تمت استعادة بياناتك تلقائياً من الخزنة الاحتياطية!");
          }
        } else if (countStateActivity(state) > 0) {
          await mirrorStateToIndexedDB(JSON.stringify(state));
        }
        // Restore previously linked external vault file handle if present
        const savedHandle = await idbGet("vault_file_handle");
        if (savedHandle) vaultLinkedHandle = savedHandle;
      } catch (e) {}

      // 3. Mirror current state into Android native private file if missing there
      if (isNativeAndroidApp() && typeof window.SarfiyatiNative.saveVault === "function") {
        try {
          const nativeRaw = window.SarfiyatiNative.loadVault();
          if (!nativeRaw && countStateActivity(state) > 0) {
            window.SarfiyatiNative.saveVault(JSON.stringify(state));
          }
        } catch (e) {}
      }

      renderVaultStatusUI();
      updateBackupReminderBanner();
    }

    function loadState() {
      let localData = null;
      try {
        const s = localStorage.getItem(STORAGE_KEY);
        if (s) localData = normalizeData(JSON.parse(s));
      } catch (e) {}

      // Android APK native private vault recovery (100% isolated from Chrome)
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.loadVault === "function") {
        try {
          const nativeRaw = window.SarfiyatiNative.loadVault();
          if (nativeRaw) {
            const nativeData = normalizeData(JSON.parse(nativeRaw));
            if (!localData || (countStateActivity(localData) === 0 && countStateActivity(nativeData) > 0)) {
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nativeData)); } catch (e) {}
              return nativeData;
            }
          }
        } catch (e) {}
      }

      if (localData) return localData;
      return normalizeData(ORIGINAL_BACKUP);
    }

    function saveState(opts) {
      const jsonStr = JSON.stringify(state);
      try { localStorage.setItem(STORAGE_KEY, jsonStr); } catch (e) {}
      updateFastBootSnapshot();

      // Layer 2: IndexedDB mirror
      mirrorStateToIndexedDB(jsonStr);

      // Layer 3: Android APK private file vault (outside Chrome completely)
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.saveVault === "function") {
        try { window.SarfiyatiNative.saveVault(jsonStr); } catch (e) {}
      }

      // Layer 4: External linked file auto-sync (debounced)
      if (vaultLinkedHandle) {
        clearTimeout(vaultLinkedWriteTimer);
        vaultLinkedWriteTimer = setTimeout(() => { writeToLinkedVaultFile(true); }, 1500);
      }

      // Track unsaved external changes for smart backup reminder
      if (!opts || !opts.forceOverwriteVault) {
        const meta = loadVaultMeta();
        meta.unsavedChanges = (meta.unsavedChanges || 0) + 1;
        saveVaultMeta(meta);
        updateBackupReminderBanner();
      }
    }
    function isMonthEmpty(m) { return !m || (!m.salary && !m.incentive && !m.extra && (!m.transactions || !m.transactions.length) && (!m.budgets || !Object.keys(m.budgets).length)); }
    function pickInitialMonth(data) {
      const nowMk = getLocalMonthKey();
      if (data.months && data.months[nowMk] && !isMonthEmpty(data.months[nowMk])) return nowMk;
      const nonEmpty = Object.keys(data.months || {}).filter(k => isValidMonthKey(k) && !isMonthEmpty(data.months[k])).sort().reverse();
      if (nonEmpty.length) return nonEmpty[0];
      return nowMk;
    }
    function getMonthRead(mk) { return state.months[mk] || { salary: 0, incentive: 0, extra: 0, transactions: [] }; }
    function ensureMonthWrite(mk) { if (!state.months[mk]) state.months[mk] = { salary: 0, incentive: 0, extra: 0, transactions: [] }; return state.months[mk]; }
    function getCategory(id) { return state.categories.find(c => c.id === id) || { id, name: "غير مصنف", icon: "❓", color: "#64748b", defaultType: "essential", budget: 0 }; }
    function getCategoryBudget(catId, mk) { const m = getMonthRead(mk); return (m.budgets && Object.prototype.hasOwnProperty.call(m.budgets, catId)) ? (Number(m.budgets[catId]) || 0) : (Number(getCategory(catId).budget) || 0); }
    function isBudgetOverridden(catId, mk) { const m = getMonthRead(mk); return !!(m.budgets && Object.prototype.hasOwnProperty.call(m.budgets, catId)); }

    function countPendingItems() {
      return state.pendingApprovals.reduce((s, req) => s + req.items.filter(it => it.status === "pending").length, 0);
    }

    // =========================================================================
    // App Mode & Navigation
    // =========================================================================
    function switchAppMode(mode) {
      appMode = mode;
      const isSpouse = mode === "spouse";
      document.getElementById("spouse-mode-banner").classList.toggle("hidden", !isSpouse);
      document.getElementById("main-nav").classList.toggle("hidden", isSpouse);
      document.getElementById("month-switcher-wrap").classList.toggle("hidden", isSpouse);
      document.getElementById("btn-health-hdr").classList.toggle("hidden", isSpouse);
      document.getElementById("btn-add-hdr").classList.toggle("hidden", isSpouse);
      const invHdr = document.getElementById("btn-invest-hdr");
      if (invHdr) invHdr.classList.toggle("hidden", isSpouse);
      if (isSpouse) {
        switchTab("share");
        switchShareSub("spouse");
      } else {
        switchTab("overview");
      }
      renderAll();
    }

    const tabHistory = [];
    function updateBackButtonUI() {
      const btn = document.getElementById("btn-back-hdr");
      if (!btn) return;
      const show = appMode !== "spouse" && (tabHistory.length > 0 || currentTab !== "overview");
      btn.classList.toggle("hidden", !show);
    }
    function goBackTab() {
      const prev = tabHistory.pop();
      switchTab(prev || "overview", { skipHistory: true });
    }
    window.addEventListener("popstate", (ev) => {
      const target = ev.state && ev.state.tab ? ev.state.tab : (tabHistory.pop() || "overview");
      if (target && target !== currentTab) switchTab(target, { skipHistory: true, fromPop: true });
    });

    const MORE_TABS = ["budgets", "compare", "share", "settings"];
    function openMoreMenu() {
      document.querySelectorAll("[data-more-tab]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.moreTab === currentTab);
      });
      openDialog("more-menu-modal");
    }
    function openMoreTarget(tab) {
      closeDialog("more-menu-modal");
      switchTab(tab);
    }

    function switchTab(tab, opts) {
      const o = opts || {};
      if (tab === "overview" && !o.fromPop) {
        tabHistory.length = 0;
      } else if (!o.skipHistory && currentTab && currentTab !== tab) {
        tabHistory.push(currentTab);
        if (tabHistory.length > 25) tabHistory.shift();
        try { history.pushState({ tab }, "", "#" + tab); } catch {}
      }
      currentTab = tab;
      ["overview", "transactions", "budgets", "reports", "compare", "finance", "share", "settings"].forEach(t => {
        const el = document.getElementById("tab-" + t);
        if (el) el.classList.toggle("hidden", t !== tab);
      });
      const activeNavKey = MORE_TABS.includes(tab) ? "more" : tab;
      document.querySelectorAll(".tab-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === activeNavKey);
      });
      document.querySelectorAll("[data-more-tab]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.moreTab === tab);
      });
      updateBackButtonUI();
      renderCurrentTab();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    function switchFinanceSub(sub) {
      currentFinanceSub = sub;
      ["goals", "debts", "recurring"].forEach(s => document.getElementById("sub-" + s).classList.toggle("hidden", s !== sub));
      document.querySelectorAll("#tab-finance .subtab-btn").forEach(b => b.classList.toggle("active", b.dataset.sub === sub));
      renderFinance();
    }
    function switchShareSub(sub) {
      currentShareSub = sub;
      ["inbox", "spouse", "sendapp"].forEach(s => document.getElementById("share-" + s).classList.toggle("hidden", s !== sub));
      document.querySelectorAll("#tab-share .subtab-btn").forEach(b => b.classList.toggle("active", b.dataset.sharesub === sub));
      renderShare();
    }

    function shiftMonth(d) { currentMonth = shiftMonthKey(currentMonth, d); renderAll(); }
    function openMonthPicker() { document.getElementById("month-picker-input").value = currentMonth; openDialog("month-modal"); }
    function applyMonthPicker() { const v = document.getElementById("month-picker-input").value; if (/^\d{4}-\d{2}$/.test(v)) { currentMonth = v; renderAll(); } closeDialog("month-modal"); }

    function populateCategorySelects() {
      const f = document.getElementById("tx-filter-cat"), prev = f.value || "all";
      f.innerHTML = `<option value="all">كل الأقسام</option>` + state.categories.map(c => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join("");
      f.value = state.categories.some(c => c.id === prev) ? prev : "all";
      const opts = state.categories.map(c => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)} (${c.defaultType === "essential" ? "أساسي" : "كماليات"})</option>`).join("");
      document.getElementById("tx-category").innerHTML = opts;
      document.getElementById("rec-category").innerHTML = opts;
      document.getElementById("sp-category").innerHTML = opts;
    }

    function renderHealthBadgeAndBanner() {
      const issues = appMode === "spouse" ? [] : analyzeHealth();
      const badge = document.getElementById("health-badge"), dot = document.getElementById("health-dot"), banner = document.getElementById("health-banner");
      if (issues.length) {
        badge.textContent = String(issues.length); badge.classList.remove("hidden"); dot.style.background = "var(--warning)";
        if (!healthBannerDismissed) {
          banner.classList.remove("hidden");
          document.getElementById("health-banner-title").textContent = `تم اكتشاف ${issues.length} ملاحظات في بياناتك يمكن إصلاحها بضغطة زر`;
          document.getElementById("health-banner-desc").textContent = issues.map(i => i.title).join(" • ");
        }
      } else { badge.classList.add("hidden"); dot.style.background = "var(--success)"; banner.classList.add("hidden"); }
    }

    function renderAll(opts) {
      document.getElementById("month-label").textContent = formatMonthLabel(currentMonth);
      const m = getMonthRead(currentMonth);
      const txBadge = document.getElementById("tab-tx-count");
      if (txBadge) {
        txBadge.textContent = m.transactions.length ? `${m.transactions.length} عملية` : "لا توجد عمليات";
        txBadge.classList.remove("hidden");
      }

      const pending = countPendingItems();
      const pBadge = document.getElementById("tab-pending-badge");
      if (pBadge) { pBadge.textContent = String(pending); pBadge.classList.toggle("hidden", pending === 0); }
      const mPill = document.getElementById("more-pending-pill");
      if (mPill) { mPill.textContent = String(pending); mPill.classList.toggle("hidden", pending === 0); }
      document.getElementById("sub-pending-cnt").textContent = pending ? `(${pending})` : "";

      renderCurrentTab();

      if (opts && opts.deferSecondary) {
        requestAnimationFrame(() => {
          populateCategorySelects();
          renderHealthBadgeAndBanner();
        });
      } else {
        populateCategorySelects();
        renderHealthBadgeAndBanner();
      }
    }

    function renderCurrentTab() {
      if (currentTab === "overview") renderOverview();
      else if (currentTab === "transactions") renderTransactions();
      else if (currentTab === "budgets") renderBudgets();
      else if (currentTab === "reports") renderReports();
      else if (currentTab === "compare") renderCompare();
      else if (currentTab === "finance") renderFinance();
      else if (currentTab === "share") renderShare();
      else if (currentTab === "settings") renderSettings();
    }

    // =========================================================================
    // Data Health Diagnostics
    // =========================================================================
    function analyzeHealth() {
      const issues = [];
      const mismatches = [];
      for (const [mk, m] of Object.entries(state.months)) {
        for (const tx of m.transactions) {
          const cat = state.categories.find(c => c.id === tx.category);
          if (cat && tx.type !== cat.defaultType) mismatches.push({ mk, tx, cat });
        }
      }
      if (mismatches.length) {
        const totalAmt = mismatches.reduce((s, x) => s + x.tx.amount, 0);
        issues.push({
          title: `تعارض نوع الصرف مع القسم (${mismatches.length} عمليات)`,
          desc: `بمجموع ${fmtIQD(totalAmt)} — مثلاً: «${mismatches[0].tx.note || mismatches[0].cat.name}» مسجلة كـ ${mismatches[0].tx.type === "luxury" ? "كماليات" : "أساسي"} بينما قسمها «${mismatches[0].cat.name}» نوعه ${mismatches[0].cat.defaultType === "luxury" ? "كماليات" : "أساسي"}.`,
          actionLabel: "مزامنة الأنواع تلقائياً", actionFn: "fixTypeMismatches()"
        });
      }
      const m = getMonthRead(currentMonth);
      const income = m.salary + m.incentive + m.extra;
      const totalBudget = state.categories.reduce((s, c) => s + getCategoryBudget(c.id, currentMonth), 0);
      if (income > 0 && totalBudget > income) {
        issues.push({
          title: `مجموع الميزانيات أكبر من الدخل بـ ${fmtIQD(totalBudget - income)}`,
          desc: `الدخل في ${formatMonthLabel(currentMonth)} هو ${fmtIQD(income)} بينما مجموع الميزانيات ${fmtIQD(totalBudget)}.`,
          actionLabel: "موازنة تلقائية لهذا الشهر", actionFn: "rebalanceCurrentMonthBudgets()"
        });
      }
      const emptyMonths = Object.keys(state.months).filter(k => isMonthEmpty(state.months[k]));
      if (emptyMonths.length) {
        issues.push({
          title: `توجد ${emptyMonths.length} أشهر فارغة مخزونة (${emptyMonths.join("، ")})`,
          desc: "تم إنشاؤها سابقاً عند التصفح بدون بيانات.",
          actionLabel: "تنظيف الأشهر الفارغة", actionFn: "cleanEmptyMonths()"
        });
      }
      return issues;
    }
    function fixTypeMismatches() {
      let fixed = 0;
      for (const m of Object.values(state.months)) {
        for (const tx of m.transactions) {
          const cat = state.categories.find(c => c.id === tx.category);
          if (cat && tx.type !== cat.defaultType) { tx.type = cat.defaultType; tx.updatedAt = Date.now(); fixed++; }
        }
      }
      saveState(); renderAll(); renderHealthModalBody(); showToast(`تمت مزامنة ${fixed} عمليات`);
    }
    function rebalanceCurrentMonthBudgets() {
      const m = ensureMonthWrite(currentMonth), income = m.salary + m.incentive + m.extra;
      const totalBudget = state.categories.reduce((s, c) => s + getCategoryBudget(c.id, currentMonth), 0);
      if (income <= 0 || totalBudget <= income) return;
      const ratio = income / totalBudget;
      if (!m.budgets) m.budgets = {};
      state.categories.forEach(c => { m.budgets[c.id] = Math.floor((getCategoryBudget(c.id, currentMonth) * ratio) / 5000) * 5000; });
      saveState(); renderAll(); renderHealthModalBody(); showToast("تمت موازنة ميزانيات هذا الشهر");
    }
    function cleanEmptyMonths() {
      let removed = 0;
      for (const mk of Object.keys(state.months)) { if (isMonthEmpty(state.months[mk])) { delete state.months[mk]; removed++; } }
      saveState(); renderAll(); if (isDialogOpen("health-modal")) renderHealthModalBody();
      showToast(removed ? `تم حذف ${removed} أشهر فارغة` : "لا توجد أشهر فارغة");
    }
    function dismissHealthBanner() { healthBannerDismissed = true; document.getElementById("health-banner").classList.add("hidden"); }
    function fixAllHealthIssues() {
      let changed = 0;
      for (const m of Object.values(state.months)) {
        for (const tx of m.transactions) {
          const cat = state.categories.find(c => c.id === tx.category);
          if (cat && tx.type !== cat.defaultType) { tx.type = cat.defaultType; tx.updatedAt = Date.now(); changed++; }
        }
      }
      for (const mk of Object.keys(state.months)) {
        if (isMonthEmpty(state.months[mk])) { delete state.months[mk]; changed++; }
      }
      const m = getMonthRead(currentMonth), income = m.salary + m.incentive + m.extra;
      const totalBudget = state.categories.reduce((s, c) => s + getCategoryBudget(c.id, currentMonth), 0);
      if (income > 0 && totalBudget > income) {
        const mw = ensureMonthWrite(currentMonth), ratio = income / totalBudget;
        if (!mw.budgets) mw.budgets = {};
        state.categories.forEach(c => { mw.budgets[c.id] = Math.floor((getCategoryBudget(c.id, currentMonth) * ratio) / 5000) * 5000; });
        changed++;
      }
      saveState(); renderAll();
      if (isDialogOpen("health-modal")) renderHealthModalBody();
      showToast(changed ? "تم إصلاح جميع ملاحظات البيانات بنجاح ✅" : "بياناتك سليمة بالفعل ✅");
    }
    function openHealthModal() { renderHealthModalBody(); openDialog("health-modal"); }
    function renderHealthModalBody() {
      const issues = analyzeHealth(), body = document.getElementById("health-modal-body");
      if (!issues.length) {
        body.innerHTML = `<div class="subcard" style="text-align:center;padding:20px"><div style="font-size:26px">✅</div><p style="font-weight:700;margin-top:4px">بياناتك سليمة 100%!</p><p class="muted">لا توجد تعارضات ولا أشهر فارغة، وميزانياتك متوازنة.</p></div>`;
        return;
      }
      body.innerHTML = `<button onclick="fixAllHealthIssues()" class="btn btn-primary" style="width:100%;padding:10px">⚡ إصلاح جميع الملاحظات دفعة واحدة</button>` + issues.map(i => `<div class="subcard col" style="gap:8px"><p style="font-weight:700;font-size:13px">⚠️ ${escapeHtml(i.title)}</p><p class="muted">${escapeHtml(i.desc)}</p><div><button onclick="${i.actionFn}" class="btn btn-primary">${escapeHtml(i.actionLabel)}</button></div></div>`).join("");
    }

    // =========================================================================
    // TAB 1: OVERVIEW
    // =========================================================================
    function renderUpcomingDues() {
      const box = document.getElementById("upcoming-dues-card");
      if (!box) return;
      const today = new Date();
      const todayMk = getLocalMonthKey(today);
      const todayDay = today.getDate();
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const todayMonthData = getMonthRead(todayMk);
      const dueItems = [];

      // Check debts ("owe" with remaining balance & monthly installment)
      (state.debts || []).forEach(d => {
        const rem = Math.max(0, d.total - d.paid);
        if (d.direction !== "owe" || rem <= 0 || !d.monthly) return;
        const dueD = Math.min(daysInMonth, Math.max(1, Number(d.dueDay) || 1));
        const diff = dueD - todayDay;
        if (diff < 0 || diff > 3) return;
        const paidThisMonth =
          (Array.isArray(d.history) && d.history.some(h => String(h.date || "").startsWith(todayMk))) ||
          todayMonthData.transactions.some(t => t.debtId === d.id);
        if (paidThisMonth) return;
        dueItems.push({
          kind: "debt",
          id: d.id,
          title: d.name,
          amount: Math.min(d.monthly, rem),
          diff,
          dueD
        });
      });

      // Check recurring expenses not applied yet in todayMk
      (state.recurring || []).forEach(r => {
        const dueD = Math.min(daysInMonth, Math.max(1, Number(r.dayOfMonth) || 1));
        const diff = dueD - todayDay;
        if (diff < 0 || diff > 3) return;
        if (isRecurringApplied(r, todayMk)) return;
        dueItems.push({
          kind: "rec",
          id: r.id,
          title: r.title,
          amount: r.amount,
          diff,
          dueD,
          targetMk: todayMk
        });
      });

      if (!dueItems.length) {
        box.classList.add("hidden");
        box.innerHTML = "";
        return;
      }

      dueItems.sort((a, b) => a.diff - b.diff);
      const whenLabel = (diff) => diff === 0 ? "مستحق اليوم" : (diff === 1 ? "مستحق غداً" : `خلال ${diff} أيام`);
      box.innerHTML = `
        <div class="between wrap" style="gap:6px">
          <div class="row" style="gap:6px">
            <span style="font-size:16px">⏰</span>
            <strong style="font-size:13.5px">تنبيه استحقاقات قريبة (${dueItems.length})</strong>
          </div>
          <span class="pill pill-warn">اليوم وخلال 3 أيام</span>
        </div>
        <div class="col" style="gap:7px">
          ${dueItems.map(it => `
            <div class="subcard between wrap" style="gap:8px;padding:9px 11px">
              <div class="min-w-0">
                <div class="row wrap" style="gap:6px">
                  <strong class="truncate" style="font-size:12.5px">${it.kind === "debt" ? "💳" : "🔁"} ${escapeHtml(it.title)}</strong>
                  <span class="pill ${it.diff === 0 ? "pill-err" : "pill-warn"}" style="font-size:11px">${whenLabel(it.diff)} (يوم ${it.dueD})</span>
                </div>
                <p class="muted tabular secret-num" style="margin-top:2px;font-weight:700">${fmtIQD(it.amount)}</p>
              </div>
              ${it.kind === "debt"
                ? `<button type="button" onclick="openDebtPayModal('${it.id}')" class="btn btn-primary" style="padding:6px 10px;flex-shrink:0">تسجيل الدفعة</button>`
                : `<button type="button" onclick="applySingleRecurring('${it.id}','${it.targetMk}')" class="btn btn-primary" style="padding:6px 10px;flex-shrink:0">+ إضافة الثابت</button>`}
            </div>
          `).join("")}
        </div>
      `;
      box.classList.remove("hidden");
    }

    function renderOverview() {
      renderUpcomingDues();
      const m = getMonthRead(currentMonth);
      const income = m.salary + m.incentive + m.extra;
      const spent = m.transactions.reduce((s, t) => s + t.amount, 0);
      const remaining = income - spent;
      const spentPct = income > 0 ? Math.round((spent / income) * 100) : 0;

      document.getElementById("kpi-income").textContent = fmtIQD(income);
      const parts = [];
      if (m.salary) parts.push(`راتب ${fmtShort(m.salary)}`);
      if (m.incentive) parts.push(`حوافز ${fmtShort(m.incentive)}`);
      if (m.extra) parts.push(`إضافي ${fmtShort(m.extra)}`);
      document.getElementById("kpi-income-sub").textContent = parts.length ? parts.join(" + ") : "اضغط تعديل لإدخال الدخل";

      document.getElementById("kpi-spent").textContent = fmtIQD(spent);
      const pctEl = document.getElementById("kpi-spent-pct");
      pctEl.textContent = income > 0 ? `${spentPct}%` : `${m.transactions.length} عملية`;
      pctEl.style.color = spentPct > 100 ? "var(--error)" : spentPct > 85 ? "var(--warning)" : "var(--success)";
      const bar = document.getElementById("kpi-spent-bar");
      bar.style.width = Math.min(100, income > 0 ? spentPct : (spent > 0 ? 100 : 0)) + "%";
      bar.style.background = spentPct > 100 ? "var(--error)" : spentPct > 85 ? "var(--warning)" : "var(--primary)";

      const remEl = document.getElementById("kpi-remaining");
      remEl.textContent = fmtIQD(remaining);
      remEl.style.color = remaining < 0 ? "var(--error)" : "var(--success)";
      document.getElementById("kpi-rem-tag").textContent = remaining < 0 ? "عجز" : "متوفر";
      document.getElementById("kpi-rem-tag").style.color = remaining < 0 ? "var(--error)" : "var(--success)";

      const [yy, mm] = currentMonth.split("-").map(Number);
      const daysInMonth = new Date(yy, mm, 0).getDate();
      const today = new Date();
      const daysLeft = (today.getFullYear() === yy && (today.getMonth() + 1) === mm) ? Math.max(1, daysInMonth - today.getDate() + 1) : daysInMonth;
      document.getElementById("kpi-daily-safe").textContent = remaining > 0 ? `معدل آمن: ${fmtShort(remaining / daysLeft)} / يوم (${daysLeft} يوم)` : (income === 0 ? "أضف الدخل لحساب المتبقي" : "تم تجاوز الدخل الشهري");

      const microLimit = state.settings.microLimit;
      const microTxs = m.transactions.filter(t => t.amount <= microLimit);
      document.getElementById("kpi-micro").textContent = fmtIQD(microTxs.reduce((s, t) => s + t.amount, 0));
      document.getElementById("kpi-micro-sub").textContent = `${microTxs.length} عمليات (≤ ${fmtShort(microLimit)})`;

      // Quick summary strip
      const goalsSaved = state.goals.reduce((s, g) => s + g.saved, 0);
      const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
      document.getElementById("ov-goals-total").textContent = fmtIQD(goalsSaved);
      document.getElementById("ov-goals-sub").textContent = state.goals.length ? `${state.goals.length} أهداف • من أصل ${fmtShort(goalsTarget)}` : "أضف أول هدف ادخار";

      const oweRem = state.debts.filter(d => d.direction === "owe").reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
      const oweMonthly = state.debts.filter(d => d.direction === "owe" && d.total > d.paid).reduce((s, d) => s + d.monthly, 0);
      document.getElementById("ov-debts-total").textContent = fmtIQD(oweRem);
      document.getElementById("ov-debts-sub").textContent = oweMonthly ? `أقساط شهرية: ${fmtShort(oweMonthly)}` : "لا توجد أقساط متبقية";

      const pendCnt = countPendingItems();
      const pendEl = document.getElementById("ov-pending-count");
      pendEl.textContent = pendCnt ? `${pendCnt} بانتظار موافقتك` : "لا توجد طلبات";
      pendEl.style.color = pendCnt ? "var(--warning)" : "var(--text)";

      // Essential vs Luxury
      const essSum = m.transactions.filter(t => t.type === "essential").reduce((s, t) => s + t.amount, 0);
      const luxSum = m.transactions.filter(t => t.type === "luxury").reduce((s, t) => s + t.amount, 0);
      const essPct = spent > 0 ? Math.round((essSum / spent) * 100) : 0;
      const luxPct = spent > 0 ? Math.max(0, 100 - essPct) : 0;
      const luxLimit = state.settings.luxuryLimitPct;

      document.getElementById("lbl-lux-limit").textContent = `${luxLimit}%`;
      document.getElementById("val-essential").textContent = fmtIQD(essSum);
      document.getElementById("pct-essential").textContent = `${essPct}% من الصرف`;
      document.getElementById("val-luxury").textContent = fmtIQD(luxSum);
      document.getElementById("pct-luxury").textContent = `${luxPct}% من الصرف`;
      document.getElementById("bar-essential").style.width = essPct + "%";
      document.getElementById("bar-luxury").style.width = luxPct + "%";
      document.getElementById("lux-limit-marker").style.left = luxLimit + "%";

      const luxBadge = document.getElementById("lux-status-badge");
      if (spent === 0) { luxBadge.className = "pill"; luxBadge.textContent = "لا يوجد صرف"; }
      else if (luxPct > luxLimit) { luxBadge.className = "pill pill-err"; luxBadge.textContent = `تجاوز الحد (+${luxPct - luxLimit}%)`; }
      else { luxBadge.className = "pill pill-ok"; luxBadge.textContent = "ضمن الحد الآمن ✓"; }

      const totalBudget = state.categories.reduce((s, c) => s + getCategoryBudget(c.id, currentMonth), 0);
      const diff = income - totalBudget;
      document.getElementById("val-total-budget").textContent = fmtIQD(totalBudget);
      document.getElementById("val-budget-income").textContent = fmtIQD(income);
      const diffEl = document.getElementById("val-budget-diff");
      diffEl.textContent = (diff >= 0 ? "+" : "−") + fmtIQD(Math.abs(diff));
      diffEl.style.color = diff < 0 ? "var(--error)" : "var(--success)";

      const catTotals = {};
      m.transactions.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount; });
      const overCats = state.categories.filter(c => { const b = getCategoryBudget(c.id, currentMonth); return b > 0 && (catTotals[c.id] || 0) > b; });
      document.getElementById("lbl-overbudget-cats").textContent = overCats.length ? `⚠️ ${overCats.length} أقسام تجاوزت ميزانيتها` : "✅ كل الأقسام ضمن الميزانية";
      const pendingRec = getPendingRecurring(currentMonth).length;
      document.getElementById("lbl-recurring-pending").textContent = pendingRec ? `🔁 ${pendingRec} ثوابت غير مضافة` : "🔁 كل الثوابت مضافة";

      const invHint = document.getElementById("ov-invest-hint");
      if (invHint) {
        const totalGoalsSaved = state.goals.reduce((s, g) => s + g.saved, 0);
        if (remaining > 0) invHint.textContent = `لديك فائض شهري متاح ${fmtIQD(remaining)}${totalGoalsSaved > 0 ? ` ومدخرات ${fmtIQD(totalGoalsSaved)}` : ""} — احسب العائد المتوقع لاستثمارها!`;
        else invHint.textContent = "احسب العائد الشهري والسنوي المتوقع لمدخراتك واستكشف فرصاً تناسب ميزانيتك.";
      }

      renderDonutChart(catTotals, spent);
      renderDailyChart(m.transactions, daysInMonth);
      renderWeeklyChart(m.transactions, daysInMonth);
      renderBudgetVsActualChart(catTotals);
      renderMultiMonthChart();
      renderRecentTx(m.transactions);
      updateFastBootSnapshot();
    }

    let catChartMode = "donut";
    let dailyChartMode = "area";
    function setCatChartMode(mode) {
      catChartMode = mode === "bars" ? "bars" : "donut";
      document.querySelectorAll("[data-cat-chart]").forEach(b => b.classList.toggle("active", b.dataset.catChart === catChartMode));
      renderOverview();
    }
    function setDailyChartMode(mode) {
      dailyChartMode = mode === "bars" ? "bars" : "area";
      document.querySelectorAll("[data-daily-chart]").forEach(b => b.classList.toggle("active", b.dataset.dailyChart === dailyChartMode));
      renderOverview();
    }

    function renderDonutChart(catTotals, spent) {
      const container = document.getElementById("donut-container"), legend = document.getElementById("donut-legend");
      const entries = Object.entries(catTotals).filter(([, a]) => a > 0).sort((a, b) => b[1] - a[1]);
      if (!entries.length || !spent) {
        container.innerHTML = `<div style="width:160px;height:160px;border-radius:50%;border:12px solid var(--secondary);display:flex;align-items:center;justify-content:center" class="muted">لا توجد مصاريف</div>`;
        legend.innerHTML = `<p class="muted" style="text-align:center">أضف أول عملية لعرض التوزيع البياني.</p>`;
        return;
      }
      if (catChartMode === "bars") {
        const top = entries.slice(0, 8), maxAmt = top[0][1] || 1;
        container.innerHTML = `<div class="col" style="width:100%;gap:8px">${top.map(([catId, amt]) => {
          const cat = getCategory(catId), pct = Math.round((amt / spent) * 100), wPct = Math.max(4, Math.round((amt / maxAmt) * 100));
          return `<button type="button" onclick="filterCategoryAndGo('${catId}')" style="width:100%;text-align:right;display:flex;flex-direction:column;gap:4px">
            <div class="between" style="font-size:12px"><span class="truncate">${cat.icon} <strong>${escapeHtml(cat.name)}</strong></span><span class="tabular secret-num"><strong>${fmtShort(amt)}</strong> <span class="muted">(${pct}%)</span></span></div>
            <div class="progress-track" style="height:10px"><div class="progress-fill" style="width:${wPct}%;background:${cat.color}"></div></div>
          </button>`;
        }).join("")}</div>`;
        legend.innerHTML = "";
        return;
      }
      const r = 68, cx = 92, cy = 92, C = 2 * Math.PI * r; let offset = 0;
      const singleSlice = entries.length === 1;
      const slices = entries.map(([catId, amt]) => {
        const cat = getCategory(catId), frac = amt / spent;
        const dash = singleSlice ? C : Math.min(C, Math.max(2, frac * C - 1.8));
        const remDash = Math.max(0, C - dash);
        const s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cat.color}" stroke-width="22" stroke-linecap="butt" stroke-dasharray="${dash.toFixed(2)} ${remDash.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" style="cursor:pointer;transition:opacity 0.15s" onclick="filterCategoryAndGo('${catId}')"><title>${escapeHtml(cat.name)}: ${fmtIQD(amt)} (${Math.round(frac * 100)}%)</title></circle>`;
        offset += frac * C; return s;
      }).join("");
      const topCat = getCategory(entries[0][0]);
      container.innerHTML = `<svg viewBox="0 0 184 184" width="184" height="184">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--secondary)" stroke-width="22" opacity="0.35"/>
        <g transform="rotate(-90 ${cx} ${cy})">${slices}</g>
        <circle cx="${cx}" cy="${cy}" r="50" fill="var(--surface)"/>
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="var(--text)" font-size="15" font-weight="800" class="secret-num">${fmtShort(spent)}</text>
        <text x="${cx}" y="${cy + 9}" text-anchor="middle" fill="var(--muted)" font-size="11">إجمالي الصرف</text>
        <text x="${cx}" y="${cy + 25}" text-anchor="middle" fill="var(--primary)" font-size="10.5" font-weight="700">${entries.length} أقسام • الأعلى ${escapeHtml(topCat.icon)}</text>
      </svg>`;
      legend.innerHTML = entries.map(([catId, amt]) => {
        const cat = getCategory(catId), pct = Math.round((amt / spent) * 100);
        return `<button onclick="filterCategoryAndGo('${catId}')" class="legend-btn" style="flex-direction:column;align-items:stretch;gap:4px">
          <div class="between"><span class="row min-w-0" style="gap:7px"><span style="width:10px;height:10px;border-radius:50%;background:${cat.color};flex-shrink:0"></span><span class="truncate">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span></span><span class="tabular secret-num" style="font-weight:700;flex-shrink:0">${fmtShort(amt)} <span class="muted">(${pct}%)</span></span></div>
          <div class="progress-track" style="height:4px"><div class="progress-fill" style="width:${pct}%;background:${cat.color}"></div></div>
        </button>`;
      }).join("");
    }

    function renderDailyChart(transactions, daysInMonth) {
      const container = document.getElementById("daily-chart");
      const byDay = Array.from({ length: daysInMonth }, () => 0);
      transactions.forEach(t => { const d = Number((t.date || "").split("-")[2]); if (d >= 1 && d <= daysInMonth) byDay[d - 1] += t.amount; });
      const maxVal = Math.max(...byDay, 1), peakVal = Math.max(...byDay), peakDay = byDay.indexOf(peakVal) + 1;
      const total = byDay.reduce((s, v) => s + v, 0);
      const activeDays = byDay.filter(v => v > 0).length || 1;
      const avgVal = total / daysInMonth;
      document.getElementById("lbl-peak-day").textContent = peakVal > 0 ? `أعلى يوم: ${peakDay} (${fmtShort(peakVal)}) • المتوسط اليومي: ${fmtShort(avgVal)}` : "لا يوجد صرف";
      const w = Math.max(360, daysInMonth * 17), h = 136, padL = 14, padR = 14, padT = 16, padB = 24, plotH = h - padT - padB;
      const stepX = (w - padL - padR) / Math.max(1, daysInMonth - 1);
      const avgY = padT + plotH - (avgVal / maxVal) * plotH;
      const gridLines = [0, 0.5, 1].map(f => {
        const gy = padT + plotH * (1 - f);
        return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>`;
      }).join("");

      if (dailyChartMode === "bars") {
        const barW = Math.max(7, Math.floor((w - padL - padR) / daysInMonth) - 4);
        const gap = (w - padL - padR) / daysInMonth;
        const bars = byDay.map((val, i) => {
          const bh = val > 0 ? Math.max(4, Math.round((val / maxVal) * plotH)) : 2, x = padL + i * gap, y = padT + plotH - bh;
          const fill = val === 0 ? "var(--secondary)" : (val === peakVal ? "var(--warning)" : "var(--primary)");
          const lbl = ((i + 1) === 1 || (i + 1) % 5 === 0 || (i + 1) === daysInMonth) ? `<text x="${x + barW / 2}" y="${h - 6}" text-anchor="middle" fill="var(--muted)" font-size="11">${i + 1}</text>` : "";
          return `<g><rect x="${x.toFixed(1)}" y="${y}" width="${barW}" height="${bh}" rx="3" fill="${fill}"><title>يوم ${i + 1}: ${fmtIQD(val)}</title></rect>${lbl}</g>`;
        }).join("");
        const avgLine = peakVal > 0 ? `<line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${w - padR}" y2="${avgY.toFixed(1)}" stroke="var(--warning)" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.8"/>` : "";
        container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:320px;height:136px">${gridLines}${bars}${avgLine}</svg>`;
        return;
      }

      const pts = byDay.map((val, i) => ({
        x: padL + i * stepX,
        y: padT + plotH - (val / maxVal) * plotH,
        val,
        day: i + 1
      }));
      const linePath = pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
      const dots = pts.filter(p => p.val > 0).map(p => {
        const isPeak = p.val === peakVal;
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isPeak ? 5 : 3.2}" fill="${isPeak ? "var(--warning)" : "var(--primary)"}" stroke="var(--surface)" stroke-width="1.5"><title>يوم ${p.day}: ${fmtIQD(p.val)}</title></circle>`;
      }).join("");
      const xLabels = pts.filter(p => p.day === 1 || p.day % 5 === 0 || p.day === daysInMonth).map(p =>
        `<text x="${p.x.toFixed(1)}" y="${h - 6}" text-anchor="middle" fill="var(--muted)" font-size="11">${p.day}</text>`
      ).join("");
      const avgLine = peakVal > 0 ? `<line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${w - padR}" y2="${avgY.toFixed(1)}" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.8"/>` : "";
      container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:320px;height:136px">
        <defs><linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32"/><stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02"/></linearGradient></defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#dailyGrad)"/>
        <path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        ${avgLine}
        ${dots}
        ${xLabels}
      </svg>`;
    }

    function renderWeeklyChart(transactions, daysInMonth) {
      const container = document.getElementById("weekly-chart"), avgEl = document.getElementById("lbl-weekly-avg");
      const weeks = [
        { lbl: "الأسبوع 1 (1–7)", sum: 0 },
        { lbl: "الأسبوع 2 (8–14)", sum: 0 },
        { lbl: "الأسبوع 3 (15–21)", sum: 0 },
        { lbl: `الأسبوع 4 (22–${daysInMonth})`, sum: 0 }
      ];
      transactions.forEach(t => {
        const d = Number((t.date || "").split("-")[2]) || 1;
        const idx = d <= 7 ? 0 : (d <= 14 ? 1 : (d <= 21 ? 2 : 3));
        weeks[idx].sum += t.amount;
      });
      const total = weeks.reduce((s, w) => s + w.sum, 0);
      const maxW = Math.max(...weeks.map(w => w.sum), 1);
      if (avgEl) avgEl.textContent = total > 0 ? `المتوسط: ${fmtShort(total / 4)}/أسبوع` : "لا يوجد صرف";
      if (!total) { container.innerHTML = `<p class="muted" style="text-align:center;padding:12px">أضف مصاريف لعرض التوزيع الأسبوعي.</p>`; return; }
      container.innerHTML = `<div class="col" style="gap:8px">${weeks.map(w => {
        const pct = Math.round((w.sum / total) * 100), barPct = Math.max(3, Math.round((w.sum / maxW) * 100));
        const isPeak = w.sum === maxW;
        return `<div class="col" style="gap:3px">
          <div class="between" style="font-size:12px"><span>${w.lbl}</span><span class="tabular secret-num"><strong>${fmtIQD(w.sum)}</strong> <span class="muted">(${pct}%)</span></span></div>
          <div class="progress-track" style="height:9px"><div class="progress-fill" style="width:${barPct}%;background:${isPeak ? "var(--warning)" : "var(--primary)"}"></div></div>
        </div>`;
      }).join("")}</div>`;
    }

    function renderBudgetVsActualChart(catTotals) {
      const container = document.getElementById("budget-vs-actual-chart");
      const rows = state.categories.map(c => ({
        cat: c,
        budget: getCategoryBudget(c.id, currentMonth),
        spent: catTotals[c.id] || 0
      })).filter(r => r.budget > 0 || r.spent > 0).sort((a, b) => Math.max(b.spent, b.budget) - Math.max(a.spent, a.budget)).slice(0, 6);
      if (!rows.length) {
        container.innerHTML = `<p class="muted" style="text-align:center;padding:16px">حدد ميزانيات للأقسام أو أضف مصاريف لعرض مقارنة المخطط بالفعلي.</p>`;
        return;
      }
      const maxVal = Math.max(...rows.map(r => Math.max(r.budget, r.spent)), 1);
      container.innerHTML = `<div class="col" style="gap:10px">${rows.map(r => {
        const bPct = Math.round((r.budget / maxVal) * 100);
        const sPct = Math.round((r.spent / maxVal) * 100);
        const over = r.budget > 0 && r.spent > r.budget;
        return `<div class="col" style="gap:4px">
          <div class="between" style="font-size:12px">
            <span class="truncate">${r.cat.icon} <strong>${escapeHtml(r.cat.name)}</strong></span>
            <span class="tabular secret-num" style="color:${over ? "var(--error)" : "var(--text)"}"><strong>${fmtShort(r.spent)}</strong> <span class="muted">/ ${fmtShort(r.budget)}</span></span>
          </div>
          <div style="display:flex;flex-direction:column;gap:3px">
            <div class="progress-track" style="height:6px"><div class="progress-fill" style="width:${bPct}%;background:var(--muted);opacity:0.45"></div></div>
            <div class="progress-track" style="height:8px"><div class="progress-fill" style="width:${sPct}%;background:${over ? "var(--error)" : r.cat.color}"></div></div>
          </div>
        </div>`;
      }).join("")}
      <div class="row wrap muted" style="font-size:11px;gap:12px;margin-top:2px">
        <span class="row" style="gap:4px"><span style="width:10px;height:6px;border-radius:3px;background:var(--muted);opacity:0.5;display:inline-block"></span>الميزانية المخططة</span>
        <span class="row" style="gap:4px"><span style="width:10px;height:6px;border-radius:3px;background:var(--primary);display:inline-block"></span>الصرف الفعلي</span>
        <span class="row" style="gap:4px"><span style="width:10px;height:6px;border-radius:3px;background:var(--error);display:inline-block"></span>تجاوز الميزانية</span>
      </div></div>`;
    }

    function renderMultiMonthChart() {
      const container = document.getElementById("multimonth-chart");
      const keys = Object.keys(state.months).filter(k => !isMonthEmpty(state.months[k])).sort().slice(-6);
      if (!keys.length) {
        container.innerHTML = `<p class="muted" style="text-align:center;padding:16px">سجّل مصاريف شهر واحد على الأقل لعرض المسار الشهري.</p>`;
        return;
      }
      const items = keys.map(k => {
        const m = getMonthRead(k);
        const inc = m.salary + m.incentive + m.extra;
        const sp = m.transactions.reduce((s, t) => s + t.amount, 0);
        return { key: k, label: shortMonthLabel(k), inc, sp, net: inc - sp };
      });
      const maxVal = Math.max(...items.map(x => Math.max(x.inc, x.sp)), 1);
      const w = Math.max(320, items.length * 76), h = 156, padT = 18, padB = 34, plotH = h - padT - padB;
      const slotW = w / items.length;
      const cols = items.map((it, i) => {
        const cx = i * slotW + slotW / 2;
        const incH = Math.max(3, Math.round((it.inc / maxVal) * plotH));
        const spH = Math.max(3, Math.round((it.sp / maxVal) * plotH));
        const incY = padT + plotH - incH, spY = padT + plotH - spH;
        const spColor = it.sp > it.inc && it.inc > 0 ? "var(--error)" : "var(--warning)";
        return `<g>
          <rect x="${(cx - 17).toFixed(1)}" y="${incY}" width="15" height="${incH}" rx="4" fill="var(--success)"><title>${formatMonthLabel(it.key)} — الدخل: ${fmtIQD(it.inc)}</title></rect>
          <rect x="${(cx + 2).toFixed(1)}" y="${spY}" width="15" height="${spH}" rx="4" fill="${spColor}"><title>${formatMonthLabel(it.key)} — الصرف: ${fmtIQD(it.sp)}</title></rect>
          <text x="${cx.toFixed(1)}" y="${h - 16}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${it.label}</text>
          <text x="${cx.toFixed(1)}" y="${h - 3}" text-anchor="middle" fill="${it.net >= 0 ? "var(--success)" : "var(--error)"}" font-size="10" class="secret-num">${it.net >= 0 ? "+" : "−"}${fmtShort(Math.abs(it.net))}</text>
        </g>`;
      }).join("");
      container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:290px;height:156px">${cols}</svg>
        <div class="row wrap muted" style="font-size:11px;gap:12px;justify-content:center">
          <span class="row" style="gap:4px"><span style="width:10px;height:10px;border-radius:3px;background:var(--success);display:inline-block"></span>الدخل</span>
          <span class="row" style="gap:4px"><span style="width:10px;height:10px;border-radius:3px;background:var(--warning);display:inline-block"></span>الصرف</span>
          <span class="row" style="gap:4px"><span style="width:10px;height:10px;border-radius:3px;background:var(--error);display:inline-block"></span>تجاوز الدخل</span>
        </div>`;
    }

    let ovGroupOpenState = { essential: true, luxury: true };
    function toggleAllOverviewGroups() {
      const anyOpen = ovGroupOpenState.essential || ovGroupOpenState.luxury;
      ovGroupOpenState.essential = !anyOpen;
      ovGroupOpenState.luxury = !anyOpen;
      document.querySelectorAll("#recent-tx-list details.ov-type-group").forEach(det => {
        det.open = !anyOpen;
      });
    }
    function renderRecentTx(transactions) {
      const el = document.getElementById("recent-tx-list");
      const grandEl = document.getElementById("ov-tx-grand-total");
      const toggleBtn = document.getElementById("btn-ov-toggle-groups");
      const sorted = [...transactions].sort((a, b) => (b.date.localeCompare(a.date) || b.createdAt - a.createdAt));
      const totalSpent = sorted.reduce((s, t) => s + t.amount, 0);
      if (grandEl) grandEl.textContent = sorted.length ? `المجموع: ${fmtIQD(totalSpent)} • ${sorted.length} عملية` : "0 د.ع";
      if (toggleBtn) toggleBtn.classList.toggle("hidden", !sorted.length);
      if (!sorted.length) {
        el.innerHTML = `<p class="muted" style="text-align:center;padding:18px">لا توجد عمليات صرف مسجلة في هذا الشهر بعد. أضف أول صرف من الأعلى وسيترتب تلقائياً بين الأساسي والكماليات.</p>`;
        return;
      }

      const essTxs = sorted.filter(t => t.type === "essential");
      const luxTxs = sorted.filter(t => t.type !== "essential");
      const essSum = essTxs.reduce((s, t) => s + t.amount, 0);
      const luxSum = luxTxs.reduce((s, t) => s + t.amount, 0);
      const essPct = totalSpent > 0 ? Math.round((essSum / totalSpent) * 100) : 0;
      const luxPct = totalSpent > 0 ? Math.max(0, 100 - essPct) : 0;
      const luxLimit = state.settings.luxuryLimitPct || 25;

      const buildGroupHtml = (key, title, icon, cls, sum, pct, list, extraBadgeHtml) => {
        const catSub = {};
        list.forEach(t => { catSub[t.category] = (catSub[t.category] || 0) + t.amount; });
        const catChips = Object.entries(catSub)
          .sort((a, b) => b[1] - a[1])
          .map(([cid, amt]) => {
            const c = getCategory(cid);
            return `<span class="ov-cat-chip">${c.icon} ${escapeHtml(c.name)}: <span class="tabular secret-num">${fmtShort(amt)}</span></span>`;
          }).join("");

        const rowsHtml = list.length
          ? list.map(t => {
              const cat = getCategory(t.category);
              return `
                <div class="ov-tx-row">
                  <div class="row min-w-0" style="gap:9px">
                    <span class="icon-box" style="width:32px;height:32px;font-size:14px;background:${cat.color}22">${cat.icon}</span>
                    <div class="min-w-0">
                      <p class="truncate" style="font-weight:700;font-size:13px">${escapeHtml(t.note || cat.name)}</p>
                      <p class="muted truncate">${escapeHtml(cat.name)} • ${t.date}${t.approvedFrom ? ` • 💐 ${escapeHtml(t.approvedFrom)}` : ""}</p>
                    </div>
                  </div>
                  <div class="row" style="gap:4px;flex-shrink:0">
                    <strong class="tabular secret-num" style="font-size:13px">${fmtIQD(t.amount)}</strong>
                    <button type="button" onclick="openTxModal('${t.id}')" class="btn-ghost" style="padding:4px 6px;font-size:12px" title="تعديل العملية">✏️</button>
                  </div>
                </div>`;
            }).join("")
          : `<p class="muted" style="text-align:center;padding:10px;font-size:12px">لا توجد صرفيات ${key === "essential" ? "أساسية" : "كمالية"} في هذا الشهر.</p>`;

        return `
          <details class="ov-type-group ${cls}" data-ov-group="${key}" ${ovGroupOpenState[key] ? "open" : ""}>
            <summary class="ov-type-summary">
              <div class="row min-w-0" style="gap:10px">
                <span style="font-size:20px;line-height:1">${icon}</span>
                <div class="min-w-0">
                  <div class="row wrap" style="gap:6px">
                    <strong style="font-size:14px">${title}</strong>
                    <span class="pill tabular" style="font-size:11px">${list.length} عملية • ${pct}%</span>
                    ${extraBadgeHtml || ""}
                  </div>
                  <p class="muted" style="font-size:11.5px;margin-top:2px">اضغط لعرض أو إخفاء تفاصيل الصرفيات</p>
                </div>
              </div>
              <div class="row" style="gap:8px;flex-shrink:0">
                <div style="text-align:left">
                  <div class="muted" style="font-size:10.5px">المجموع الكلي</div>
                  <strong class="tabular secret-num" style="font-size:15px;color:${key === "essential" ? "var(--chart-ess)" : "var(--chart-lux)"}">${fmtIQD(sum)}</strong>
                </div>
                <span class="ov-type-chev">‹</span>
              </div>
            </summary>
            <div class="ov-type-body">
              ${catChips ? `<div class="ov-cat-chips">${catChips}</div>` : ""}
              <div>${rowsHtml}</div>
            </div>
          </details>`;
      };

      const luxWarnBadge = luxSum > 0 && luxPct > luxLimit
        ? `<span class="pill pill-err" style="font-size:10.5px">⚠️ تجاوز الحد (${luxLimit}%)</span>`
        : "";

      el.innerHTML =
        buildGroupHtml("essential", "الصرفيات الأساسية", "🟢", "type-ess", essSum, essPct, essTxs, "") +
        buildGroupHtml("luxury", "صرفيات الكماليات", "🟣", "type-lux", luxSum, luxPct, luxTxs, luxWarnBadge);

      el.querySelectorAll("details.ov-type-group").forEach(det => {
        det.addEventListener("toggle", () => {
          const k = det.getAttribute("data-ov-group");
          if (k) ovGroupOpenState[k] = det.open;
        });
      });
    }

    // =========================================================================
    // TAB 8: REPORTS & EXPORTS (PDF / EXCEL / WORD / CSV)
    // =========================================================================
    let currentReportScope = "month";
    function setReportScope(scope) {
      currentReportScope = scope === "all" ? "all" : "month";
      document.querySelectorAll("[data-rep-scope]").forEach(b => b.classList.toggle("active", b.dataset.repScope === currentReportScope));
      renderReports();
    }
    function buildReportData(scope) {
      const isAll = scope === "all";
      const keys = isAll ? Object.keys(state.months).filter(k => !isMonthEmpty(state.months[k])).sort() : [currentMonth];
      let income = 0, salary = 0, incentive = 0, extra = 0, spent = 0, essential = 0, luxury = 0;
      const catMap = {};
      const txs = [];
      const monthSeries = [];
      for (const mk of keys) {
        const m = getMonthRead(mk);
        const mInc = m.salary + m.incentive + m.extra;
        let mSp = 0;
        salary += m.salary; incentive += m.incentive; extra += m.extra;
        income += mInc;
        for (const t of m.transactions) {
          spent += t.amount;
          mSp += t.amount;
          if (t.type === "essential") essential += t.amount; else luxury += t.amount;
          catMap[t.category] = (catMap[t.category] || 0) + t.amount;
          txs.push({ ...t, monthKey: mk });
        }
        monthSeries.push({
          key: mk,
          label: shortMonthLabel(mk),
          income: mInc,
          spent: mSp
        });
      }
      const dailySeries = [];
      if (!isAll) {
        const [yy, mm] = currentMonth.split("-").map(Number);
        const daysInM = new Date(yy || 2026, mm || 1, 0).getDate();
        const byDay = {};
        for (const t of txs) {
          const d = Number(String(t.date || "").slice(8, 10));
          if (d >= 1 && d <= daysInM) byDay[d] = (byDay[d] || 0) + t.amount;
        }
        for (let d = 1; d <= daysInM; d++) {
          dailySeries.push({ day: d, label: String(d), spent: byDay[d] || 0 });
        }
      }
      txs.sort((a, b) => (b.date.localeCompare(a.date) || b.createdAt - a.createdAt));
      const catRows = state.categories.map(c => {
        const s = catMap[c.id] || 0;
        const b = isAll ? keys.reduce((acc, mk) => acc + getCategoryBudget(c.id, mk), 0) : getCategoryBudget(c.id, currentMonth);
        return { cat: c, spent: s, budget: b, rem: b - s, pct: spent > 0 ? Math.round((s / spent) * 100) : 0 };
      }).filter(r => r.spent > 0 || r.budget > 0).sort((a, b) => b.spent - a.spent);
      const goalsSaved = state.goals.reduce((s, g) => s + g.saved, 0);
      const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
      const debtsOwe = state.debts.filter(d => d.direction === "owe").reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
      const debtsOwed = state.debts.filter(d => d.direction === "owed").reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
      return {
        isAll,
        monthCount: Math.max(1, keys.length),
        title: isAll ? `التقرير المالي الشامل (${keys.length} أشهر)` : `التقرير المالي — ${formatMonthLabel(currentMonth)}`,
        scopeLabel: isAll ? `كل الأشهر (${keys.length})` : formatMonthLabel(currentMonth),
        generatedAt: new Date().toLocaleString("ar-IQ"),
        income, salary, incentive, extra, spent, remaining: income - spent,
        saveRate: income > 0 ? Math.round(((income - spent) / income) * 100) : 0,
        essential, luxury, catRows, txs, goalsSaved, goalsTarget, debtsOwe, debtsOwed,
        monthSeries, dailySeries
      };
    }

    function buildSpendingFaults(r) {
      const items = [];
      let totalLeak = 0;

      if (!r.txs.length && r.income === 0) {
        return {
          status: "empty",
          badgeText: "بانتظار البيانات",
          badgeCls: "pill",
          summary: "أضف دخلك وعمليات الصرف أولاً حتى يشخّص التطبيق أماكن الخلل والتسرب بدقة.",
          totalLeak: 0,
          items: [{
            severity: "info",
            badge: "💡 ملاحظة",
            title: "لا توجد عمليات صرف مسجلة في هذه الفترة بعد",
            detail: "بمجرد تسجيل مصاريفك اليومية سيقوم النظام تلقائياً بكشف التجاوزات، الكماليات الزائدة، والنثريات المتكررة.",
            fix: "سجّل أول عملية صرف من الشاشة الرئيسية أو استورد نسختك الاحتياطية."
          }]
        };
      }

      const luxLimit = state.settings.luxuryLimitPct || 25;
      const microLimit = state.settings.microLimit || 25000;
      const luxPct = r.spent > 0 ? Math.round((r.luxury / r.spent) * 100) : 0;

      let deficitLeak = 0;
      let overBudgetLeak = 0;
      let luxLeak = 0;

      // 1. Income Deficit (Critical)
      if (r.income > 0 && r.remaining < 0) {
        const deficit = Math.abs(r.remaining);
        const top2 = r.catRows.filter(x => x.spent > 0).slice(0, 2);
        const drivers = top2.map(x => `«${x.cat.icon} ${x.cat.name}» (${fmtIQD(x.spent)})`).join(" و ");
        deficitLeak = deficit;
        items.push({
          severity: "err",
          badge: "🔴 خلل حرج — عجز",
          title: `صرفك تجاوز دخلك بعجز قدره ${fmtIQD(deficit)}`,
          detail: `إجمالي الصرف (${fmtIQD(r.spent)}) أعلى من الدخل (${fmtIQD(r.income)})${drivers ? ` — أبرز أسباب الضغط: ${drivers}` : ""}.`,
          fix: `أوقف مصاريف الكماليات فوراً وقلّص الصرف بمقدار ${fmtIQD(deficit)} للعودة للتوازن.`
        });
      }

      // 2. Budget Overruns per category (Exact culprits!)
      const overCats = r.catRows.filter(x => x.budget > 0 && x.spent > x.budget).sort((a, b) => (b.spent - b.budget) - (a.spent - a.budget));
      overCats.forEach(x => {
        const over = x.spent - x.budget;
        const overPct = Math.round((over / x.budget) * 100);
        const catTxs = r.txs.filter(t => t.category === x.cat.id).sort((a, b) => b.amount - a.amount);
        const biggest = catTxs[0];
        overBudgetLeak += over;
        items.push({
          severity: "err",
          badge: "🔴 تجاوز ميزانية",
          title: `خلل في قسم «${x.cat.icon} ${x.cat.name}»: زيادة +${fmtIQD(over)} (+${overPct}% فوق السقف)`,
          detail: `صرفت ${fmtIQD(x.spent)} من أصل ميزانية ${fmtIQD(x.budget)} (${catTxs.length} عمليات)${biggest ? ` — أكبر عملية فيه: «${biggest.note || x.cat.name}» بمبلغ ${fmtIQD(biggest.amount)} (${biggest.date})` : ""}.`,
          fix: `قلّص الصرف في «${x.cat.name}» بمقدار ${fmtIQD(over)} أو راجع سقف ميزانيته الشهري.`
        });
      });

      // 3. Luxury Overspending
      if (r.spent > 0 && luxPct > luxLimit) {
        const allowedLux = Math.round((r.spent * luxLimit) / 100);
        const luxExcess = Math.max(0, r.luxury - allowedLux);
        const luxTxs = r.txs.filter(t => t.type !== "essential").sort((a, b) => b.amount - a.amount);
        const topLuxTx = luxTxs[0];
        const luxCatTotals = {};
        luxTxs.forEach(t => { luxCatTotals[t.category] = (luxCatTotals[t.category] || 0) + t.amount; });
        const topLuxCatEntry = Object.entries(luxCatTotals).sort((a, b) => b[1] - a[1])[0];
        const topLuxCat = topLuxCatEntry ? getCategory(topLuxCatEntry[0]) : null;
        if (overCats.length === 0) luxLeak = luxExcess;
        items.push({
          severity: "err",
          badge: "🔴 تضخّم كماليات",
          title: `الكماليات وصلت ${luxPct}% من صرفك (الحد الآمن ${luxLimit}%)`,
          detail: `مجموع الكماليات ${fmtIQD(r.luxury)} بزيادة ${fmtIQD(luxExcess)} عن الحد${topLuxCat ? ` — أكثرها في «${topLuxCat.icon} ${topLuxCat.name}» (${fmtIQD(topLuxCatEntry[1])})` : ""}${topLuxTx ? `، وأكبرها «${topLuxTx.note || getCategory(topLuxTx.category).name}» (${fmtIQD(topLuxTx.amount)})` : ""}.`,
          fix: `خفّض المشتريات الكمالية بمقدار ${fmtIQD(luxExcess)} للرجوع للحد الآمن.`
        });
      }
      totalLeak = Math.max(deficitLeak, overBudgetLeak, luxLeak);

      // 4. Micro-Expenses Hidden Leak
      const microTxs = r.txs.filter(t => t.amount <= microLimit);
      const microSum = microTxs.reduce((s, t) => s + t.amount, 0);
      const microPct = r.spent > 0 ? Math.round((microSum / r.spent) * 100) : 0;
      if (r.spent > 0 && microSum > 0 && (microPct >= 12 || microTxs.length >= 6)) {
        const monthlyMicro = Math.round(microSum / r.monthCount);
        const microCats = {};
        microTxs.forEach(t => { microCats[t.category] = (microCats[t.category] || 0) + t.amount; });
        const topMicroEntry = Object.entries(microCats).sort((a, b) => b[1] - a[1])[0];
        const topMicroCat = topMicroEntry ? getCategory(topMicroEntry[0]) : null;
        items.push({
          severity: "warn",
          badge: "🟠 تسرب نثريات",
          title: `تسرب خفي بالمبالغ الصغيرة: ${fmtIQD(microSum)} (${microTxs.length} عمليات • ${microPct}% من صرفك)`,
          detail: `كل عملية أقل من ${fmtIQD(microLimit)} تبدو بسيطة لكنها تعادل ${fmtIQD(monthlyMicro * 12)} سنوياً${topMicroCat ? ` — أغلبها في «${topMicroCat.icon} ${topMicroCat.name}» (${fmtIQD(topMicroEntry[1])})` : ""}.`,
          fix: `خصص ميزانية أسبوعية ثابتة للنثريات (${fmtIQD(Math.round((monthlyMicro * 0.7) / 4))}/أسبوع) لتوفير ~30% مباشرة.`
        });
      }

      // 5. Month-over-Month Jump (Category & Overall)
      if (!r.isAll && r.spent > 0) {
        const prevKey = shiftMonthKey(currentMonth, -1);
        const pm = state.months[prevKey];
        if (pm && pm.transactions && pm.transactions.length) {
          const prevSpent = pm.transactions.reduce((s, t) => s + t.amount, 0);
          const prevCatMap = {};
          pm.transactions.forEach(t => { prevCatMap[t.category] = (prevCatMap[t.category] || 0) + t.amount; });
          const biggestJump = r.catRows
            .map(x => ({ cat: x.cat, cur: x.spent, prev: prevCatMap[x.cat.id] || 0, diff: x.spent - (prevCatMap[x.cat.id] || 0) }))
            .filter(x => x.prev > 0 && x.diff >= 50000 && x.diff / x.prev >= 0.25)
            .sort((a, b) => b.diff - a.diff)[0];
          const overallJumpPct = prevSpent > 0 ? Math.round(((r.spent - prevSpent) / prevSpent) * 100) : 0;
          if (biggestJump) {
            items.push({
              severity: "warn",
              badge: "🟠 قفزة بالصرف",
              title: `ارتفاع ملحوظ في «${biggestJump.cat.icon} ${biggestJump.cat.name}» عن ${formatMonthLabel(prevKey)} (+${fmtIQD(biggestJump.diff)})`,
              detail: `صرفت فيه ${fmtIQD(biggestJump.cur)} هذا الشهر مقارنة بـ ${fmtIQD(biggestJump.prev)} الشهر الماضي${overallJumpPct > 15 ? ` (وصرفك الإجمالي ارتفع +${overallJumpPct}%)` : ""}.`,
              fix: `راجع فواتير «${biggestJump.cat.name}» وتأكد هل الزيادة طارئة أم عادة متكررة.`
            });
          } else if (overallJumpPct > 20) {
            items.push({
              severity: "warn",
              badge: "🟠 ارتفاع عن الشهر السابق",
              title: `إجمالي صرفك ارتفع بنسبة +${overallJumpPct}% عن ${formatMonthLabel(prevKey)}`,
              detail: `الزيادة قدرها +${fmtIQD(r.spent - prevSpent)} (${fmtIQD(r.spent)} مقابل ${fmtIQD(prevSpent)}).`,
              fix: `قارن الشهرين من تبويب «المقارنة» لمعرفة البنود اللي سببت الزيادة.`
            });
          }
        }
      }

      // 6. High Concentration in 1 Category or Single-Day Spike
      if (r.spent > 0) {
        const activeCats = r.catRows.filter(x => x.spent > 0);
        if (activeCats.length >= 2 && activeCats[0].pct >= 45) {
          items.push({
            severity: "warn",
            badge: "🟡 تركّز عالي",
            title: `قسم «${activeCats[0].cat.icon} ${activeCats[0].cat.name}» يلتهم ${activeCats[0].pct}% من صرفك وحده`,
            detail: `مجموعه ${fmtIQD(activeCats[0].spent)} من أصل ${fmtIQD(r.spent)} — أي خلل بسيط فيه يؤثر مباشرة على ميزانيتك كلها.`,
            fix: `قسّم مشتريات «${activeCats[0].cat.name}» على دفعات أسبوعية وحدد له سقفاً واضحاً.`
          });
        }
        if (!r.isAll && r.txs.length >= 4) {
          const byDate = {};
          r.txs.forEach(t => { byDate[t.date] = (byDate[t.date] || 0) + t.amount; });
          const peak = Object.entries(byDate).sort((a, b) => b[1] - a[1])[0];
          const peakPct = peak ? Math.round((peak[1] / r.spent) * 100) : 0;
          if (peak && peakPct >= 35) {
            const peakCount = r.txs.filter(t => t.date === peak[0]).length;
            items.push({
              severity: "info",
              badge: "🟡 ذروة يوم واحد",
              title: `تركّز صرف بيوم واحد (${peak[0]}): ${fmtIQD(peak[1])} (${peakPct}% من الشهر)`,
              detail: `تم تسجيل ${peakCount} عملية في هذا اليوم وحده — يُفضّل التخطيط للمشتريات الكبيرة مسبقاً بدل صرفها دفعة واحدة.`,
              fix: `وزّع المشتريات الكبيرة على خطة مسبقة أو خصص لها هدف ادخار قبل الشراء.`
            });
          }
        }
      }

      // 7. Weak Savings Buffer or Heavy Debt Burden
      if (r.income > 0 && r.remaining >= 0 && r.saveRate < 15) {
        const target15 = Math.round(r.income * 0.15);
        const gap = Math.max(0, target15 - r.remaining);
        items.push({
          severity: "warn",
          badge: "🟡 ضعف بالتوفير",
          title: `نسبة التوفير منخفضة (${r.saveRate}%) — المتبقي ${fmtIQD(r.remaining)} فقط`,
          detail: `تحتاج توفير ${fmtIQD(gap)} إضافية للوصول لأدنى حد أمان (15% = ${fmtIQD(target15)}).`,
          fix: `اقتطع نسبة التوفير فور استلام الراتب قبل البدء بالصرف اليومي.`
        });
      }
      if (r.income > 0 && r.debtsOwe > 0) {
        const monthlyDebt = state.debts.filter(d => d.direction === "owe" && d.paid < d.total).reduce((s, d) => s + d.monthly, 0);
        const avgMonthlyInc = r.income / r.monthCount;
        const debtPct = avgMonthlyInc > 0 ? Math.round((monthlyDebt / avgMonthlyInc) * 100) : 0;
        if (debtPct >= 35) {
          items.push({
            severity: "warn",
            badge: "🟠 ضغط أقساط",
            title: `الأقساط الشهرية تستهلك ${debtPct}% من دخلك (${fmtIQD(monthlyDebt)}/شهر)`,
            detail: `الحد الصحي للأقساط لا يتجاوز 30% من الدخل، والديون المتبقية حالياً ${fmtIQD(r.debtsOwe)}.`,
            fix: `تجنّب أي التزام أو قسط جديد لحين سداد أحد الأقساط الحالية.`
          });
        }
      }

      // 8. Category Type Mismatches
      const mismatchCnt = r.txs.filter(t => t.type !== getCategory(t.category).defaultType).length;
      if (mismatchCnt > 0) {
        items.push({
          severity: "info",
          badge: "ℹ️ تعارض تصنيف",
          title: `يوجد ${mismatchCnt} عملية تصنيفها (أساسي/كماليات) يختلف عن نوع قسمها`,
          detail: `قد يسبب ذلك قراءة غير دقيقة لنسبة الكماليات في التقارير.`,
          fix: `يمكنك مزامنتها بضغطة زر من «🩺 فحص البيانات» في القائمة.`
        });
      }

      const criticalCnt = items.filter(i => i.severity === "err").length;
      const warnCnt = items.filter(i => i.severity === "warn").length;

      if (!items.length) {
        return {
          status: "clean",
          badgeText: "✅ صرفياتك متوازنة",
          badgeCls: "pill pill-ok",
          summary: "ممتاز! لم يرصد الفحص أي تجاوز بالميزانية أو تضخّم بالكماليات أو تسرب واضح في هذه الفترة.",
          totalLeak: 0,
          items: [{
            severity: "ok",
            badge: "✅ ممتاز",
            title: "لا يوجد خلل ملحوظ في صرفيات هذه الفترة",
            detail: `إجمالي صرفك ${fmtIQD(r.spent)} (الكماليات ${luxPct}% ضمن الحد ${luxLimit}%) وكل الأقسام المحددة ضمن ميزانيتها.`,
            fix: "استمر بنفس الانضباط وحوّل جزءاً من الفائض لأهداف التوفير أو الاستثمار المدرّ للدخل."
          }]
        };
      }

      const badgeText = criticalCnt > 0
        ? `🚨 ${criticalCnt} خلل حرج${warnCnt ? ` • ${warnCnt} تنبيه` : ""}`
        : warnCnt > 0 ? `⚠️ ${warnCnt} نقاط تحتاج انتباه` : `ℹ️ ${items.length} ملاحظة`;
      const badgeCls = criticalCnt > 0 ? "pill pill-err" : warnCnt > 0 ? "pill pill-warn" : "pill";
      const summary = totalLeak > 0
        ? `تم رصد ${items.length} نقاط خلل/انتباه — إجمالي التجاوز والعجز القابل للمعالجة: ${fmtIQD(totalLeak)}.`
        : `تم رصد ${items.length} نقاط انتباه تساعدك على تقليص الصرف وزيادة التوفير.`;

      return { status: criticalCnt > 0 ? "err" : "warn", badgeText, badgeCls, summary, totalLeak, items };
    }

    function renderReportFaultsPanel(r) {
      const card = document.getElementById("rep-faults-card");
      const badge = document.getElementById("rep-faults-badge");
      const sumEl = document.getElementById("rep-faults-summary");
      const listEl = document.getElementById("rep-faults-list");
      if (!card || !listEl) return;
      const diag = buildSpendingFaults(r);
      card.classList.toggle("fault-clean", diag.status === "clean");
      if (badge) { badge.className = diag.badgeCls; badge.textContent = diag.badgeText; }
      if (sumEl) sumEl.textContent = diag.summary;
      listEl.innerHTML = diag.items.map(it => {
        const pillCls = it.severity === "err" ? "pill-err" : it.severity === "warn" ? "pill-warn" : it.severity === "ok" ? "pill-ok" : "";
        return `
          <div class="fault-item ${it.severity}">
            <div class="between wrap" style="gap:6px">
              <strong style="font-size:13px;line-height:1.45">${escapeHtml(it.title)}</strong>
              <span class="pill ${pillCls}" style="font-size:10.5px;flex-shrink:0">${escapeHtml(it.badge)}</span>
            </div>
            <p class="muted" style="font-size:12px;line-height:1.55">${escapeHtml(it.detail)}</p>
            <div class="fault-fix">💡 <strong>الحل المقترح:</strong> ${escapeHtml(it.fix)}</div>
          </div>`;
      }).join("");
    }

    function renderReports() {
      const r = buildReportData(currentReportScope);
      document.getElementById("rep-scope-badge").textContent = r.scopeLabel;
      document.getElementById("rep-tx-count").textContent = `${r.txs.length} عملية`;
      document.getElementById("report-kpi-grid").innerHTML = `
        <div class="card"><span class="muted">إجمالي الدخل</span><p class="kpi-val tabular secret-num" style="color:var(--success)">${fmtIQD(r.income)}</p></div>
        <div class="card"><span class="muted">إجمالي الصرف</span><p class="kpi-val tabular secret-num">${fmtIQD(r.spent)}</p><p class="muted">أساسي ${fmtShort(r.essential)} • كماليات ${fmtShort(r.luxury)}</p></div>
        <div class="card"><span class="muted">صافي الفائض / العجز</span><p class="kpi-val tabular secret-num" style="color:${r.remaining >= 0 ? "var(--success)" : "var(--error)"}">${r.remaining >= 0 ? "+" : "−"}${fmtIQD(Math.abs(r.remaining))}</p></div>
        <div class="card"><span class="muted">نسبة التوفير</span><p class="kpi-val tabular" style="color:${r.saveRate >= 15 ? "var(--success)" : "var(--warning)"}">${r.saveRate}%</p><p class="muted">${r.txs.length} عملية مسجلة</p></div>
      `;
      renderReportFaultsPanel(r);
      const chartWrap = document.getElementById("rep-chart-preview-wrap");
      if (chartWrap && typeof renderReportChartsCanvas === "function") {
        const includeCharts = !!document.getElementById("rep-include-charts")?.checked;
        const styleMode = document.getElementById("rep-chart-style")?.value || "both";
        const warnNote = includeCharts ? "" : `<p class="muted" style="margin-bottom:8px;color:var(--warning);font-weight:700">⚠️ تم إيقاف إرفاق المخطط في التصدير — فعّل خيار تضمين المخطط بالأعلى لإدراجه</p>`;
        try {
          const c = renderReportChartsCanvas(r, styleMode);
          chartWrap.innerHTML = `${warnNote}<img src="${c.toDataURL("image/png")}" alt="المخطط البياني للتقرير" style="width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--border);opacity:${includeCharts ? "1" : "0.55"}" />`;
        } catch (e) {
          chartWrap.innerHTML = `<p class="muted">تعذّر عرض المخطط البياني.</p>`;
        }
      }
      document.getElementById("rep-cat-table-wrap").innerHTML = r.catRows.length
        ? `<table class="report-table"><thead><tr><th>القسم</th><th>النوع</th><th>الميزانية</th><th>المصروف</th><th>النسبة</th></tr></thead><tbody>${r.catRows.map(x => `<tr><td>${x.cat.icon} ${escapeHtml(x.cat.name)}</td><td>${x.cat.defaultType === "essential" ? "أساسي" : "كماليات"}</td><td class="tabular secret-num">${fmtIQD(x.budget)}</td><td class="tabular secret-num" style="font-weight:700;color:${x.budget > 0 && x.spent > x.budget ? "var(--error)" : "inherit"}">${fmtIQD(x.spent)}</td><td class="tabular">${x.pct}%</td></tr>`).join("")}</tbody></table>`
        : `<p class="muted" style="padding:14px;text-align:center">لا توجد بيانات أقسام في هذه الفترة.</p>`;
      document.getElementById("rep-finance-summary").innerHTML = `
        <div class="subcard between"><span>🏦 إجمالي المدخرات في الأهداف (${state.goals.length})</span><strong class="tabular secret-num">${fmtIQD(r.goalsSaved)} / ${fmtIQD(r.goalsTarget)}</strong></div>
        <div class="subcard between"><span>💳 الديون والأقساط المتبقية عليّ</span><strong class="tabular secret-num" style="color:var(--error)">${fmtIQD(r.debtsOwe)}</strong></div>
        <div class="subcard between"><span>🤝 مبالغ مستحقة لي عند الآخرين</span><strong class="tabular secret-num" style="color:var(--success)">${fmtIQD(r.debtsOwed)}</strong></div>
        <div class="subcard between"><span>🔁 المصاريف الثابتة الشهرية</span><strong class="tabular secret-num">${fmtIQD(state.recurring.reduce((s, x) => s + x.amount, 0))}</strong></div>
      `;
      document.getElementById("rep-tx-table-wrap").innerHTML = r.txs.length
        ? `<table class="report-table"><thead><tr><th>التاريخ</th><th>القسم</th><th>النوع</th><th>المبلغ</th><th>الملاحظة</th></tr></thead><tbody>${r.txs.map(t => { const c = getCategory(t.category); return `<tr><td class="tabular">${t.date}</td><td>${c.icon} ${escapeHtml(c.name)}</td><td>${t.type === "essential" ? "أساسي" : "كماليات"}</td><td class="tabular secret-num" style="font-weight:700">${fmtIQD(t.amount)}</td><td>${escapeHtml(t.note || "—")}</td></tr>`; }).join("")}</tbody></table>`
        : `<p class="muted" style="padding:14px;text-align:center">لا توجد عمليات مسجلة في هذه الفترة.</p>`;
      renderAiReportPanel(r);
      syncReportFilenameDefault();
    }

    // =========================================================================
    // SMART IRAQI AUTO-CATEGORIZER & NATURAL-LANGUAGE QUICK ADD
    // =========================================================================
    const SMART_DICT_KEY = "sarfiyati_v3_smart_dict";
    let smartParsedDraft = null;
    let smartManualCatId = null;
    let txCategoryManuallyPicked = false;

    const SMART_CATEGORY_RULES = [
      { id: "food", words: ["مسواق","سوبرماركت","ماركت","بقالة","بقالي","خضار","خضروات","فواكه","فواكة","لحم","قصاب","دجاج","سمك","خبز","فرن","صمون","مخبز","تموين","رز","تمن","زيت","حليب","بيض","جبن","معلبات","جميلة","الشورجة","سوق","كارفور","هايبر","غذاء","مواد غذائية","بطل مي","سكر","طحين","شكر","خيار","طماطة","بطاطا","فطور بيت"] },
      { id: "bills", words: ["ايجار","إيجار","سكن","شقة","بيت","كهرباء","وطنية","بلدية","انترنت","نت","اشتراك نت","فايبر","ايرثلنك","زين","اسيا","اسياسيل","كورك","رصيد","فاتورة","غاز","قنينة","تنظيف","سباك","كهربائي","صيانة بيت","اثاث","منزل","ماء"] },
      { id: "transport", words: ["بنزين","بانزين","محطة","وقود","كاز","تاكسي","تكسي","كريم","بلي","اوبر","نقل","كراج","خط","باص","كيا","سفر","تذكرة","طيران","مطار","اجرة","أجرة","توصيل","تكت","طريق"] },
      { id: "family", words: ["عائلة","عائله","اطفال","أطفال","مدرسة","مدرسه","روضة","جامعة","قسط مدرسة","قرطاسية","كتب","حفاضات","بامبرز","حليب اطفال","العاب","عيدية","زوجة","اولاد","امي","ابوي","اهل","اهلي","ملابس اطفال","مصروف بيت","مصروف اولاد"] },
      { id: "health", words: ["صيدلية","صيدليه","دواء","ادوية","أدوية","علاج","دكتور","طبيب","عيادة","مستشفى","مختبر","تحليل","اشعة","سونار","اسنان","أسنان","نظارة","عملية","فيتامين","فحص","مراجعة","مضاد","كشفية"] },
      { id: "debt", words: ["قسط","اقساط","أقساط","دين","ديون","سلفة","سلفه","جمعية","جمعيه","مصرف","قرض","تقسيط","التزام","تسديد","دفع دين","قسط سيارة","قسط بيت","قسط موبايل","ايفاء"] },
      { id: "dining", words: ["مطعم","كباب","شاورما","كص","فلافل","بيتزا","بركر","برغر","مندي","برياني","دولمة","باجة","مشويات","وجبة","غداء","عشاء","ريوك","فطور","كافيه","كوفي","مقهى","عصير","موطا","ايس كريم","حلويات","بقلاوة","كنافة","كيك","طلبات","توترز","توصيل اكل","مطاعم","تكة","سمك مسكوف","مسكوف"] },
      { id: "shopping", words: ["تسوق","مول","منصور مول","بغداد مول","زيونة مول","ملابس","قميص","بنطلون","حذاء","احذية","عطر","عطور","ساعة","مكياج","حلاق","صالون","اكسسوارات","موبايل","هاتف","لابتوب","سماعة","شاحن","كفر","هدايا","هدية","اونلاين","امازون","شي ان","شنطة","نظارات","ملابس رياضة"] },
      { id: "misc", words: ["نثريات","جاي","چاي","شاي","قهوة","جكاير","سكاير","تدخين","فيب","مي بارد","نساتل","جبس","كرزات","خردة","بقشيش","مصروف يومي","متفرقات","شي بسيط","بسكويت","بيبسي","كولا","علك","مكسرات"] },
      { id: "cat_1797573541816", words: ["سيارة","سياره","فيتر","ميكانيكي","دهن","تبديل دهن","فلتر","بنشر","تاير","اطار","باتري","بطارية","غسل سيارة","غسيل","حدادة","صبغ","كهربائي سيارات","ادوات احتياطية","سبير","فحص سيارة","كراج تصليح","راديتر","بريك","دسك"] },
      { id: "cat_1797573665122", words: ["مولدة","مولده","امبير","أمبير","امبيرات","ابو المولدة","سحب","اشتراك مولد","ذهبي مولدة"] },
      { id: "cat_1797573722014", words: ["مساعدة","مساعده","صدقة","صدقه","زكاة","تبرع","خيري","دعم","اعانة","عون","قرض حسن","هبة","اخوي","اختي","محتاج","فقراء","ثواب"] }
    ];

    function normalizeArabic(str) {
      return String(str || "")
        .replace(/[٠-٩]/g, d => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)])
        .replace(/[۰-۹]/g, d => "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(d)])
        .replace(/[\u064B-\u065F\u0670]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .replace(/گ/g, "ك")
        .replace(/چ/g, "ج")
        .toLowerCase()
        .trim();
    }
    function getSmartDict() { try { return JSON.parse(localStorage.getItem(SMART_DICT_KEY) || "{}"); } catch { return {}; } }
    function learnMerchantCategory(note, catId) {
      const norm = normalizeArabic(note).replace(/[0-9.,،]+/g, " ").replace(/\s+/g, " ").trim();
      if (!norm || norm.length < 2 || !catId) return;
      const dict = getSmartDict();
      dict[norm] = catId;
      // Also store significant tokens (>=3 chars) for future partial matching
      norm.split(" ").filter(w => w.length >= 3 && !["الف","الاف","مليون","دينار","عراقي","في","من","على","عند","ابو","سوق"].includes(w)).slice(0, 3).forEach(tok => {
        if (!dict["tok:" + tok]) dict["tok:" + tok] = catId;
      });
      try { localStorage.setItem(SMART_DICT_KEY, JSON.stringify(dict)); } catch {}
    }

    const AR_ONES = { "واحد": 1, "وحده": 1, "احد": 1, "اثنين": 2, "ثنين": 2, "اثنان": 2, "ثلاثه": 3, "ثلاث": 3, "تلاته": 3, "اربعه": 4, "اربع": 4, "خمسه": 5, "خمس": 5, "سته": 6, "ست": 6, "سبعه": 7, "سبع": 7, "ثمانيه": 8, "ثماني": 8, "ثمان": 8, "تمانيه": 8, "تسعه": 9, "تسع": 9 };
    const AR_TEENS = { "حدعش": 11, "احدعش": 11, "اهدعش": 11, "ثنعش": 12, "اثنعش": 12, "اطنعش": 12, "ثلاثطعش": 13, "تلطعش": 13, "ثلثطعش": 13, "اربعطعش": 14, "خمسطعش": 15, "سطعش": 16, "ستطعش": 16, "سبعطعش": 17, "ثمنطعش": 18, "ثمانطعش": 18, "تسعطعش": 19 };
    const AR_TENS = { "عشره": 10, "عشر": 10, "عشرين": 20, "عشرون": 20, "ثلاثين": 30, "ثلاثون": 30, "تلاتين": 30, "اربعين": 40, "اربعون": 40, "خمسين": 50, "خمسون": 50, "ستين": 60, "ستون": 60, "سبعين": 70, "سبعون": 70, "ثمانين": 80, "ثمانون": 80, "تمانين": 80, "تسعين": 90, "تسعون": 90 };
    const AR_HUNDREDS = { "ميه": 100, "مائه": 100, "مئه": 100, "ميتين": 200, "مئتين": 200, "مائتين": 200, "ميتان": 200, "ثلاثميه": 300, "ثلثميه": 300, "ثلاثمائه": 300, "تلاثميه": 300, "اربعميه": 400, "اربعمائه": 400, "خمسميه": 500, "خمسمائه": 500, "ستميه": 600, "ستمائه": 600, "سبعميه": 700, "سبعمائه": 700, "ثمانميه": 800, "ثمنميه": 800, "ثمانمائه": 800, "تسعميه": 900, "تسعمائه": 900 };
    const AR_VOICE_FILLERS = new Set(["سجل","سجلي","اضف","ضيف","صرفت","دفعت","اشتريت","اخذت","بمبلغ","مبلغ","صرف","صرفيه","احفظ","سجلها","دينار","دنانير","عراقي","دع"]);

    function classifyArabicNumWord(tok) {
      let t = tok;
      let hasWaw = false;
      if (t.length > 2 && t.startsWith("و")) {
        const sub = t.slice(1);
        if (AR_ONES[sub] || AR_TEENS[sub] || AR_TENS[sub] || AR_HUNDREDS[sub] || ["الف","الاف","الفين","الفان","مليون","مليونين","مليونان","ملايين","نص","نصف","ربع","ارباع"].includes(sub)) {
          t = sub; hasWaw = true;
        }
      }
      if (t === "و") return { kind: "conj", val: 0, hasWaw: true };
      if (t === "مليونين" || t === "مليونان") return { kind: "unit_fixed", val: 2000000, unit: 1000000, hasWaw };
      if (t === "مليون" || t === "ملايين") return { kind: "mult", val: 1000000, hasWaw };
      if (t === "الفين" || t === "الفان") return { kind: "unit_fixed", val: 2000, unit: 1000, hasWaw };
      if (t === "الف" || t === "الاف") return { kind: "mult", val: 1000, hasWaw };
      if (t === "نص" || t === "نصف") return { kind: "frac", val: 0.5, hasWaw };
      if (t === "ربع") return { kind: "frac", val: 0.25, hasWaw };
      if (t === "ارباع") return { kind: "quarters", val: 0.25, hasWaw };
      if (AR_HUNDREDS[t]) return { kind: "num", val: AR_HUNDREDS[t], hasWaw };
      if (AR_TEENS[t]) return { kind: "num", val: AR_TEENS[t], hasWaw };
      if (AR_TENS[t]) return { kind: "num", val: AR_TENS[t], hasWaw };
      if (AR_ONES[t]) return { kind: "num", val: AR_ONES[t], hasWaw };
      return null;
    }

    function parseArabicSpokenAmount(raw) {
      const origWords = raw.trim().split(/\s+/).filter(Boolean);
      const normWords = origWords.map(w => normalizeArabic(w).replace(/[.,،:!?؟]/g, ""));
      let bestStart = -1, bestEnd = -1, bestAmount = 0;

      for (let i = 0; i < normWords.length; i++) {
        const first = classifyArabicNumWord(normWords[i]);
        if (!first || first.kind === "conj" || first.kind === "quarters") continue;

        let total = 0, current = 0, lastUnit = 0;
        let j = i, lastMatched = -1;
        while (j < normWords.length) {
          const info = classifyArabicNumWord(normWords[j]);
          if (!info) break;
          if (info.kind === "conj") {
            const nxt = j + 1 < normWords.length ? classifyArabicNumWord(normWords[j + 1]) : null;
            if (!nxt || nxt.kind === "conj") break;
            j++; continue;
          }
          if (info.kind === "quarters") {
            if (current > 0 && current <= 4) { current = current * 0.25; lastMatched = j; j++; continue; }
            break;
          }
          if (info.kind === "num") {
            current += info.val;
            lastMatched = j;
          } else if (info.kind === "frac") {
            if (lastUnit > 0 && current === 0) total += info.val * lastUnit;
            else current += info.val;
            lastMatched = j;
          } else if (info.kind === "unit_fixed") {
            total += info.val;
            current = 0;
            lastUnit = info.unit;
            lastMatched = j;
          } else if (info.kind === "mult") {
            const factor = current > 0 ? current : 1;
            total += factor * info.val;
            current = 0;
            lastUnit = info.val;
            lastMatched = j;
          }
          j++;
        }

        const val = Math.round(total + current);
        if (val > 0 && lastMatched >= i) {
          if (lastMatched === i && val <= 9 && /\d/.test(raw)) continue;
          bestStart = i; bestEnd = lastMatched; bestAmount = val;
          break;
        }
      }

      if (bestAmount <= 0) return null;
      const remaining = origWords.filter((_, idx) => {
        if (idx >= bestStart && idx <= bestEnd) return false;
        return !AR_VOICE_FILLERS.has(normWords[idx]);
      }).join(" ").trim();
      return { amount: bestAmount, note: remaining };
    }

    const SMART_QTY_WORDS = new Set([
      "كيلو", "كغم", "كغ", "كيلوغرام", "كيلوجرام", "غرام", "جرام", "غم",
      "قطعه", "قطع", "نفر", "انفار", "حبه", "حبات", "علبه", "علب",
      "بطل", "ابطال", "كرتون", "كرتونه", "كراتين", "مره", "مرات",
      "لتر", "لترات", "متر", "امتار", "ساعه", "ساعات", "يوم", "ايام",
      "شخص", "اشخاص", "كيس", "اكياس", "باكيت", "درزن", "شدة", "شده", "كوب", "اكواب"
    ]);

    function parseSmartExpenseText(raw) {
      const norm = normalizeArabic(raw);
      if (!norm) return null;
      let amount = 0;
      let hasUnit = false;
      let matchedRawNum = "";
      let rest = raw.trim();

      // 1. Match natural Arabic fraction/word amounts with million first
      const wordPatterns = [
        { re: /(?:ثلاث|3)\s*ارباع\s*مليون/, val: 750000 },
        { re: /مليون\s*و\s*نص(?:ف)?/, val: 1500000 },
        { re: /مليون\s*و\s*ربع/, val: 1250000 },
        { re: /نص(?:ف)?\s*مليون/, val: 500000 },
        { re: /ربع\s*مليون/, val: 250000 }
      ];
      for (const wp of wordPatterns) {
        if (wp.re.test(norm)) {
          amount = wp.val;
          hasUnit = true;
          rest = raw.replace(/(?:ثلاث|3)\s*أ?رباع\s*مليون|مليون\s*و\s*نص(?:ف)?|مليون\s*و\s*ربع|نص(?:ف)?\s*مليون|ربع\s*مليون/i, " ").trim();
          break;
        }
      }

      // 2. Match explicit numeric digits — prioritize currency-unit numbers, ignore quantity numbers
      if (!amount) {
        const numRe = /(\d{1,3}(?:[,،]\d{3})+|\d+(?:[.,]\d+)?)(?:\s*([^\s.,،!?؟]+))?/gi;
        const candidates = [];
        let m;
        while ((m = numRe.exec(norm)) !== null) {
          const rawNum = m[1];
          const nextWord = (m[2] || "").toLowerCase();
          const n = /^\d{1,3}(?:[,،]\d{3})+$/.test(rawNum)
            ? Number(rawNum.replace(/[,،]/g, ""))
            : Number(rawNum.replace(/[,،]/g, "."));
          if (!Number.isFinite(n) || n <= 0) continue;

          if (nextWord && SMART_QTY_WORDS.has(nextWord)) continue;

          const isMil = nextWord === "مليون" || nextWord === "ملايين" || (nextWord === "م" && n > 0 && n < 100);
          const isThou = nextWord === "الف" || nextWord === "الاف" || nextWord === "k";
          const isDinar = nextWord === "دينار" || nextWord === "دنانير" || nextWord === "د.ع" || nextWord === "دع" || nextWord === "عراقي";
          const hasCurrencyUnit = isMil || isThou || isDinar;
          let val = n;
          if (isMil) val = n * 1000000;
          else if (isThou) val = n * 1000;
          candidates.push({
            rawNum,
            val: Math.round(val),
            hasCurrencyUnit,
            priority: hasCurrencyUnit ? 2 : 1
          });
        }
        if (candidates.length) {
          candidates.sort((a, b) => (b.priority - a.priority) || (b.val - a.val));
          const best = candidates[0];
          amount = best.val;
          hasUnit = best.hasCurrencyUnit;
          matchedRawNum = best.rawNum;
          const rawAscii = normalizeDigits(raw);
          const escNum = best.rawNum.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const unitRe = best.hasCurrencyUnit
            ? "(?:\\s*(?:مليون|ملايين|ألف|آلاف|الف|الاف|د\\.?ع|دينار|دنانير|عراقي|k|م)(?=\\s|$|[.,،]))?"
            : "(?:\\s*(?:د\\.?ع|دينار|دنانير|عراقي)(?=\\s|$|[.,،]))?";
          rest = rawAscii.replace(new RegExp("(?<!\\d)" + escNum + unitRe, "i"), " ").replace(/\s+/g, " ").trim();
        }
      }

      // 3. Fallback: Spoken Iraqi/Arabic number words (e.g. "خمسة وعشرين ألف مطعم كباب")
      if (!amount) {
        const spoken = parseArabicSpokenAmount(raw);
        if (spoken && spoken.amount > 0) {
          amount = spoken.amount;
          hasUnit = spoken.amount >= 1000;
          rest = spoken.note;
        }
      }

      rest = rest.split(/\s+/).filter(w => {
        const nw = normalizeArabic(w).replace(/[.,،:!?؟]/g, "");
        return nw && !AR_VOICE_FILLERS.has(nw);
      }).join(" ");
      rest = rest.replace(/^[-:•،,\s]+|[-:•،,\s]+$/g, "").trim();
      return { amount, note: rest, hasUnit, matchedRawNum };
    }

    function predictCategory(text, amount) {
      const norm = normalizeArabic(text);
      const validIds = new Set(state.categories.map(c => c.id));
      const fallbackCat = state.categories.find(c => c.id === "misc") || state.categories[0];
      if (!norm) {
        if (amount > 0 && amount <= state.settings.microLimit && validIds.has("misc")) {
          return { catId: "misc", confidence: "تقديرية", reason: "مبلغ صغير (نثريات)" };
        }
        return { catId: fallbackCat.id, confidence: "تقديرية", reason: "بانتظار كتابة مكان الصرف" };
      }

      // 1. User's learned dictionary (exact phrase then token)
      const dict = getSmartDict();
      const cleanPhrase = norm.replace(/[0-9.,،]+/g, " ").replace(/\s+/g, " ").trim();
      if (dict[cleanPhrase] && validIds.has(dict[cleanPhrase])) {
        return { catId: dict[cleanPhrase], confidence: "عالية جداً", reason: "من تعلّمك السابق" };
      }
      for (const tok of cleanPhrase.split(" ")) {
        if (tok.length >= 3 && dict["tok:" + tok] && validIds.has(dict["tok:" + tok])) {
          return { catId: dict["tok:" + tok], confidence: "عالية", reason: "من تعلّمك السابق" };
        }
      }

      // 2. Match against user's own historical transactions
      for (const m of Object.values(state.months)) {
        for (const t of (m.transactions || [])) {
          const tn = normalizeArabic(t.note || "");
          if (tn.length >= 3 && (cleanPhrase.includes(tn) || tn.includes(cleanPhrase)) && validIds.has(t.category)) {
            return { catId: t.category, confidence: "عالية", reason: "مطابق لعملية سابقة" };
          }
        }
      }

      // 3. Built-in Iraqi Arabic keyword scoring (multi-word phrases get highest priority) + custom category name matching
      let bestId = null, bestScore = 0, bestWord = "";
      for (const rule of SMART_CATEGORY_RULES) {
        if (!validIds.has(rule.id)) continue;
        let score = 0, matched = "";
        for (const kw of rule.words) {
          const nkw = normalizeArabic(kw);
          if (cleanPhrase.includes(nkw)) {
            const wScore = nkw.includes(" ") ? 7 : (nkw.length >= 4 ? 3 : 2);
            score += wScore;
            if (!matched || nkw.includes(" ")) matched = kw;
          }
        }
        if (score > bestScore) { bestScore = score; bestId = rule.id; bestWord = matched; }
      }
      // Also score custom/all category names (weight 3 per word)
      for (const c of state.categories) {
        const cn = normalizeArabic(c.name);
        let cScore = 0, cWord = "";
        for (const w of cn.split(" ")) {
          const stem = w.replace(/^ال/, "");
          if (stem.length >= 3 && cleanPhrase.includes(stem)) { cScore += 3; if (!cWord) cWord = w; }
        }
        if (cScore > bestScore) { bestScore = cScore; bestId = c.id; bestWord = cWord; }
      }
      if (bestId) return { catId: bestId, confidence: bestScore >= 3 ? "عالية" : "متوسطة", reason: `كلمة «${bestWord}»` };

      // 5. Fallback based on micro-expense limit
      if (amount > 0 && amount <= state.settings.microLimit && validIds.has("misc")) {
        return { catId: "misc", confidence: "تقديرية", reason: "مبلغ نثريات صغير" };
      }
      return { catId: fallbackCat.id, confidence: "تقديرية", reason: "تقدير افتراضي — يمكنك تغييره ليتعلّمه" };
    }

    function populateSmartOverrideSelect(selectedId) {
      const sel = document.getElementById("smart-cat-override");
      if (!sel) return;
      sel.innerHTML = state.categories.map(c => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join("");
      if (selectedId) sel.value = selectedId;
    }
    function onSmartInputChange() {
      const raw = document.getElementById("smart-input").value.trim();
      const prevEl = document.getElementById("smart-preview");
      const xBtn = document.getElementById("smart-x1000-btn");
      if (!raw) {
        smartParsedDraft = null; smartManualCatId = null;
        prevEl.classList.add("hidden");
        if (xBtn) xBtn.classList.add("hidden");
        return;
      }
      const parsed = parseSmartExpenseText(raw);
      if (!parsed || (!parsed.amount && !parsed.note)) {
        prevEl.classList.add("hidden");
        if (xBtn) xBtn.classList.add("hidden");
        return;
      }
      const pred = predictCategory(parsed.note || raw, parsed.amount);
      const chosenCatId = smartManualCatId || pred.catId;
      const cat = getCategory(chosenCatId);
      smartParsedDraft = {
        amount: parsed.amount,
        note: parsed.note || cat.name,
        catId: chosenCatId,
        type: cat.defaultType,
        pred,
        hasUnit: !!parsed.hasUnit,
        matchedRawNum: parsed.matchedRawNum || ""
      };
      document.getElementById("smart-prev-badge").textContent = `🤖 ${cat.icon} ${cat.name} (${cat.defaultType === "essential" ? "أساسي" : "كماليات"}) • دقة ${pred.confidence}`;
      document.getElementById("smart-prev-amount").textContent = parsed.amount > 0 ? fmtIQD(parsed.amount) : "أدخل المبلغ...";
      document.getElementById("smart-prev-note").textContent = parsed.note ? `• «${parsed.note}» (${pred.reason})` : `• (${pred.reason})`;
      if (xBtn) {
        const showX = parsed.amount >= 1 && parsed.amount <= 999 && !parsed.hasUnit;
        xBtn.classList.toggle("hidden", !showX);
      }
      populateSmartOverrideSelect(chosenCatId);
      prevEl.classList.remove("hidden");
    }
    function multiplySmartInputBy1000() {
      const inp = document.getElementById("smart-input");
      if (!inp || !smartParsedDraft || !smartParsedDraft.amount) return;
      const targetVal = String(Math.round(smartParsedDraft.amount * 1000));
      const rawAscii = normalizeDigits(inp.value);
      if (smartParsedDraft.matchedRawNum) {
        const esc = smartParsedDraft.matchedRawNum.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        inp.value = rawAscii.replace(new RegExp("(?<!\\d)" + esc + "(?!\\d)"), targetVal);
      } else {
        inp.value = `${targetVal} ${smartParsedDraft.note || ""}`.trim();
      }
      onSmartInputChange();
    }
    function onSmartCatOverride() {
      const sel = document.getElementById("smart-cat-override");
      if (!sel) return;
      smartManualCatId = sel.value;
      onSmartInputChange();
    }
    function submitSmartExpense(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!smartParsedDraft) onSmartInputChange();
      if (!smartParsedDraft || !smartParsedDraft.amount || smartParsedDraft.amount <= 0) {
        showToast("اكتب أو احچي المبلغ ومكان الصرف مثل: 25 الف مطعم كباب");
        return;
      }
      const cat = getCategory(smartParsedDraft.catId);
      const savedAmt = smartParsedDraft.amount;
      const today = new Date(), tm = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
      const txDate = tm === currentMonth ? getLocalDateISO(today) : `${currentMonth}-01`;
      ensureMonthWrite(currentMonth).transactions.push({
        id: genId("tx"),
        amount: savedAmt,
        category: cat.id,
        type: cat.defaultType,
        date: txDate,
        note: smartParsedDraft.note,
        createdAt: Date.now()
      });
      learnMerchantCategory(smartParsedDraft.note, cat.id);
      saveState();
      document.getElementById("smart-input").value = "";
      document.getElementById("smart-preview").classList.add("hidden");
      smartParsedDraft = null; smartManualCatId = null;
      renderAll();
      showToast(`تم الحفظ والتبويب تلقائياً في ${cat.icon} ${cat.name} (${fmtIQD(savedAmt)}) ⚡`);
    }
    function onTxNoteAutoCategorize() {
      const note = document.getElementById("tx-note").value.trim();
      const badge = document.getElementById("tx-auto-cat-badge");
      if (!note || txCategoryManuallyPicked) { if (badge && !note) badge.classList.add("hidden"); return; }
      const amt = parseFlexNumber(document.getElementById("tx-amount").value);
      const pred = predictCategory(note, amt);
      if (pred.confidence !== "تقديرية") {
        const sel = document.getElementById("tx-category");
        sel.value = pred.catId;
        onTxCategoryChange();
        const cat = getCategory(pred.catId);
        if (badge) { badge.textContent = `🤖 تبويب تلقائي: ${cat.icon} ${cat.name}`; badge.classList.remove("hidden"); }
      } else if (badge) {
        badge.classList.add("hidden");
      }
    }

    // =========================================================================
    // VOICE COMMANDS CONTROLLER (Iraqi Arabic Speech-to-Expense & AI Q&A)
    // =========================================================================
    let activeVoiceRec = null;
    let activeVoiceTarget = null;

    function setVoiceButtonsListening(target, isListening) {
      const map = { smart: "btn-voice-smart", modal: "btn-voice-modal", ai: "btn-voice-ai" };
      Object.entries(map).forEach(([k, id]) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        const active = isListening && k === target;
        btn.classList.toggle("listening", active);
        if (k === "smart") btn.textContent = active ? "⏹️ إيقاف" : "🎤 صوتي";
        else if (k === "modal") btn.textContent = active ? "⏹️ استمع..." : "🎤 أمر صوتي";
        else if (k === "ai") btn.textContent = active ? "⏹️" : "🎤";
      });
      const bar = document.getElementById("voice-status-bar");
      if (bar) bar.classList.toggle("hidden", !(isListening && target === "smart"));
    }

    function stopVoiceEntry() {
      if (activeVoiceRec) {
        try { activeVoiceRec.stop(); } catch (e) {}
        activeVoiceRec = null;
      }
      setVoiceButtonsListening(null, false);
      activeVoiceTarget = null;
    }

    function applyVoiceFinalTranscript(curTarget, spoken) {
      const clean = String(spoken || "").trim();
      if (!clean) return;
      if (curTarget === "smart") {
        const inp = document.getElementById("smart-input");
        if (inp) { inp.value = clean; onSmartInputChange(); }
        const autoSaveChecked = !!document.getElementById("voice-auto-save")?.checked;
        const voiceSaveWord = /احفظ|سجلها/.test(normalizeArabic(clean));
        if ((autoSaveChecked || voiceSaveWord) && smartParsedDraft && smartParsedDraft.amount > 0) {
          submitSmartExpense();
        } else {
          showToast("تم التقاط الصوت وتبويبه — اضغط «⚡ حفظ» للتأكيد 🎤");
        }
      } else if (curTarget === "modal") {
        const parsed = parseSmartExpenseText(clean);
        if (parsed) {
          if (parsed.amount > 0) document.getElementById("tx-amount").value = parsed.amount;
          if (parsed.note) document.getElementById("tx-note").value = parsed.note;
          txCategoryManuallyPicked = false;
          onTxNoteAutoCategorize();
          showToast("تمت تعبئة المبلغ والوصف بالصوت 🎤");
        }
      } else if (curTarget === "ai") {
        const qInp = document.getElementById("ai-q-input");
        if (qInp) qInp.value = clean;
        askAiReport(clean);
        showToast("تم إرسال سؤالك الصوتي للمحلل الذكي 🤖");
      }
    }

    window.__onNativeVoiceResult = function(target, spoken) {
      setVoiceButtonsListening(null, false);
      activeVoiceTarget = null;
      if (!spoken || !String(spoken).trim()) {
        showToast("لم أسمع صوتاً — اضغط 🎤 وتكلّم بوضوح");
        return;
      }
      applyVoiceFinalTranscript(target || "smart", spoken);
    };

    function toggleVoiceEntry(target) {
      if (activeVoiceRec && activeVoiceTarget === target) {
        stopVoiceEntry();
        return;
      }
      stopVoiceEntry();

      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.startNativeVoice === "function") {
        if (!onlineModeEnabled) {
          showToast("فعّل وضعية الإنترنت أولاً من الأعلى لتشغيل الأوامر الصوتية 🌐");
          openNetModal();
          return;
        }
        activeVoiceTarget = target;
        window.SarfiyatiNative.startNativeVoice(target || "smart");
        return;
      }

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        showToast("متصفحك لا يدعم الإدخال الصوتي المباشر — استخدم Chrome أو مايك الكيبورد 🎤");
        return;
      }
      if (!onlineModeEnabled) {
        showToast("فعّل وضعية الإنترنت أولاً من الأعلى لتشغيل الأوامر الصوتية 🌐");
        openNetModal();
        return;
      }
      if (!navigator.onLine) {
        showToast("الأوامر الصوتية تحتاج اتصال بالإنترنت — يمكنك الكتابة أوفلاين 📴");
        return;
      }

      try {
        const rec = new SpeechRec();
        rec.lang = "ar-IQ";
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        activeVoiceRec = rec;
        activeVoiceTarget = target;
        setVoiceButtonsListening(target, true);

        const stText = document.getElementById("voice-status-text");
        if (stText && target === "smart") stText.textContent = "🎙️ جاري الاستماع... مثلاً: «خمسة وعشرين ألف مطعم كباب»";
        else if (target === "modal") showToast("🎙️ تكلّم الآن: المبلغ ومكان الصرف...");
        else if (target === "ai") showToast("🎙️ اسأل المحلل الذكي الآن...");

        let finalTranscript = "";

        rec.onresult = (event) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const chunk = event.results[i][0].transcript;
            if (event.results[i].isFinal) finalTranscript += chunk + " ";
            else interim += chunk;
          }
          const combined = (finalTranscript + interim).trim();
          if (!combined) return;

          if (target === "smart") {
            const inp = document.getElementById("smart-input");
            if (inp) { inp.value = combined; onSmartInputChange(); }
            if (stText) stText.textContent = `🎙️ سمعت: «${combined}»`;
          } else if (target === "modal") {
            const parsed = parseSmartExpenseText(combined);
            if (parsed) {
              if (parsed.amount > 0) document.getElementById("tx-amount").value = parsed.amount;
              if (parsed.note) document.getElementById("tx-note").value = parsed.note;
              txCategoryManuallyPicked = false;
              onTxNoteAutoCategorize();
            }
          } else if (target === "ai") {
            const qInp = document.getElementById("ai-q-input");
            if (qInp) qInp.value = combined;
          }
        };

        rec.onerror = (event) => {
          const code = event.error;
          if (code === "not-allowed" || code === "service-not-allowed") {
            showToast("يرجى السماح بصلاحية المايكروفون 🎤 من إعدادات المتصفح");
          } else if (code === "no-speech") {
            showToast("لم أسمع صوتاً — اضغط 🎤 وتكلّم بوضوح");
          } else if (code === "network") {
            showToast("تأكد من اتصال الإنترنت لتشغيل التعرف الصوتي 🌐");
          } else if (code !== "aborted") {
            showToast("تعذّر التقاط الصوت، حاول مرة أخرى 🎤");
          }
          stopVoiceEntry();
        };

        rec.onend = () => {
          const spoken = finalTranscript.trim();
          const curTarget = activeVoiceTarget;
          activeVoiceRec = null;
          activeVoiceTarget = null;
          setVoiceButtonsListening(null, false);
          if (!spoken) return;
          applyVoiceFinalTranscript(curTarget, spoken);
        };

        rec.start();
      } catch (e) {
        stopVoiceEntry();
        showToast("تعذّر تشغيل المايكروفون 🎤");
      }
    }

    // =========================================================================
    // AI FINANCIAL ANALYST ENGINE LINKED TO REPORTS
    // =========================================================================
    function buildAiReportAnalysis(r) {
      const microLimit = state.settings.microLimit || 25000;
      const microTxs = r.txs.filter(t => t.amount <= microLimit);
      const microSum = microTxs.reduce((s, t) => s + t.amount, 0);
      const luxPct = r.spent > 0 ? Math.round((r.luxury / r.spent) * 100) : 0;
      const luxLimit = state.settings.luxuryLimitPct || 25;
      const overBudget = r.catRows.filter(x => x.budget > 0 && x.spent > x.budget);
      const totalBudget = r.catRows.reduce((s, x) => s + x.budget, 0);

      // Weighted 0-100 Financial Health Score
      let score = 50;
      if (r.income > 0) {
        if (r.saveRate >= 25) score += 25;
        else if (r.saveRate >= 15) score += 18;
        else if (r.saveRate >= 5) score += 8;
        else if (r.saveRate < 0) score -= 22;
      } else if (r.spent === 0) {
        score = 0;
      }
      if (r.spent > 0) {
        if (luxPct <= luxLimit) score += 12;
        else score -= Math.min(18, Math.round((luxPct - luxLimit) * 0.7));
        if (overBudget.length === 0) score += 10;
        else score -= Math.min(15, overBudget.length * 4);
        const microRatio = microSum / r.spent;
        if (microRatio <= 0.08) score += 5;
        else if (microRatio > 0.18) score -= 6;
      }
      if (r.income > 0 && r.debtsOwe > 0) {
        const monthlyDebt = state.debts.filter(d => d.direction === "owe" && d.paid < d.total).reduce((s, d) => s + d.monthly, 0);
        const avgMonthlyInc = r.income / Math.max(1, r.monthCount || 1);
        if (monthlyDebt > avgMonthlyInc * 0.35) score -= 8;
      }
      score = r.income === 0 && r.spent === 0 ? 0 : Math.max(12, Math.min(100, Math.round(score)));

      const grade = score === 0 ? { label: "بانتظار البيانات", cls: "pill", color: "var(--muted)" }
        : score >= 80 ? { label: "ممتاز 🏆", cls: "pill pill-ok", color: "var(--success)" }
        : score >= 65 ? { label: "جيد جداً 👍", cls: "pill pill-ok", color: "var(--primary)" }
        : score >= 45 ? { label: "يحتاج تحسين ⚠️", cls: "pill pill-warn", color: "var(--warning)" }
        : { label: "خطر عجز 🚨", cls: "pill pill-err", color: "var(--error)" };

      const insights = [];
      const actions = [];

      if (r.income === 0 && r.spent === 0) {
        return {
          score: 0, grade,
          headline: "أضف دخلك وأول عمليات صرف ليبدأ المحلل الذكي بتحليل وضعك المالي وتوليد خطة التوفير.",
          insights: [{ level: "info", text: "💡 استخدم شريط «الإدخال الذكي» بالرئيسية أو استورد نسختك الاحتياطية لبدء التحليل الفوري." }],
          actions: ["سجّل دخلك الشهري أولاً من بطاقة الدخل.", "أضف عملياتك اليومية باستخدام الإدخال الذكي وسيقوم المحلل باكتشاف أنماط الصرف تلقائياً."],
          microSum: 0, luxPct: 0, overBudget: []
        };
      }

      // 1. Savings & Cashflow insight
      if (r.remaining < 0) {
        insights.push({ level: "err", text: `🚨 <strong>عجز مالي بقيمة ${fmtIQD(Math.abs(r.remaining))}:</strong> صرفك تجاوز دخلك في هذه الفترة. الأولوية القصوى وقف الكماليات ومراجعة الأقسام الأعلى صرفاً فوراً.` });
      } else if (r.saveRate >= 20) {
        insights.push({ level: "ok", text: `🏆 <strong>أداء ادخاري ممتاز (${r.saveRate}%):</strong> وفّرت ${fmtIQD(r.remaining)}، وهو أعلى من المعيار الذهبي (20%). يمكنك توجيه جزء منه للاستثمار المدرّ للدخل.` });
      } else {
        insights.push({ level: "warn", text: `📊 <strong>نسبة التوفير الحالية ${r.saveRate}% (${fmtIQD(r.remaining)}):</strong> الهدف الموصى به 20% على الأقل (${fmtIQD(Math.round(r.income * 0.2))}) لبناء أمان مالي واستثمار مستمر.` });
      }

      // 2. Top spending concentration
      if (r.catRows.length) {
        const top = r.catRows[0];
        const second = r.catRows[1];
        const top2Pct = top.pct + (second ? second.pct : 0);
        insights.push({ level: top.pct >= 45 ? "warn" : "info", text: `🔎 <strong>أكبر بند صرف:</strong> «${top.cat.icon} ${escapeHtml(top.cat.name)}» استهلك <strong>${fmtIQD(top.spent)} (${top.pct}%)</strong> من إجمالي صرفك${second ? `، يليه «${second.cat.icon} ${escapeHtml(second.cat.name)}» (${second.pct}%) — معاً يشكّلان ${top2Pct}% من مصاريفك` : ""}.` });
      }

      // 3. Burn rate forecast (when viewing current month)
      if (!r.isAll && r.spent > 0) {
        const [yy, mm] = currentMonth.split("-").map(Number);
        const daysInM = new Date(yy, mm, 0).getDate();
        const now = new Date(), isCurM = now.getFullYear() === yy && (now.getMonth() + 1) === mm;
        const daysElapsed = isCurM ? Math.max(1, now.getDate()) : daysInM;
        const dailyBurn = r.spent / daysElapsed;
        const projected = Math.round(dailyBurn * daysInM);
        if (isCurM && daysElapsed < daysInM) {
          const willExceed = r.income > 0 && projected > r.income;
          insights.push({ level: willExceed ? "err" : "info", text: `⏳ <strong>تنبؤ نهاية الشهر:</strong> بمعدل صرفك الحالي (${fmtIQD(dailyBurn)}/يوم)، يُتوقع أن يصل صرفك إلى <strong>${fmtIQD(projected)}</strong> بنهاية الشهر${willExceed ? ` — أي بعجز متوقع ${fmtIQD(projected - r.income)} إذا لم تخفف وتيرة الصرف!` : " وهو ضمن دخلك المتاح ✓."}` });
        }
      }

      // 4. Micro-expenses hidden leak (annualized!)
      if (microSum > 0) {
        const yearlyMicro = Math.round((microSum / Math.max(1, r.monthCount || 1)) * 12);
        insights.push({ level: microSum > r.spent * 0.12 ? "warn" : "info", text: `☕ <strong>تحليل التسرب الخفي (النثريات الصغيرة):</strong> أنفقت <strong>${fmtIQD(microSum)}</strong> عبر ${microTxs.length} عمليات صغيرة (≤ ${fmtShort(microLimit)}) — على مدار سنة كاملة تعادل تقريباً <strong>${fmtIQD(yearlyMicro)}</strong>!` });
      }

      // 5. Budget overshoots & Month-over-month anomaly
      if (overBudget.length) {
        insights.push({ level: "err", text: `⚠️ <strong>تجاوز الميزانية في ${overBudget.length} أقسام:</strong> ${overBudget.slice(0, 3).map(x => `${x.cat.icon} ${escapeHtml(x.cat.name)} (+${fmtShort(x.spent - x.budget)})`).join(" • ")}.` });
      }
      if (!r.isAll) {
        const prevKey = shiftMonthKey(currentMonth, -1);
        const pm = state.months[prevKey];
        if (pm && pm.transactions && pm.transactions.length) {
          const prevSpent = pm.transactions.reduce((s, t) => s + t.amount, 0);
          if (prevSpent > 0) {
            const deltaPct = Math.round(((r.spent - prevSpent) / prevSpent) * 100);
            insights.push({ level: deltaPct > 15 ? "warn" : "ok", text: `📈 <strong>مقارنة ذكية بالشهر السابق (${formatMonthLabel(prevKey)}):</strong> صرفك ${deltaPct >= 0 ? `ارتفع بنسبة +${deltaPct}%` : `انخفض بنسبة ${Math.abs(deltaPct)}%`} (${deltaPct >= 0 ? "+" : "−"}${fmtIQD(Math.abs(r.spent - prevSpent))}).` });
          }
        }
      }

      // Actionable AI Savings Plan (normalized per month when viewing multi-month scope)
      const mCnt = Math.max(1, r.monthCount || 1);
      if (r.luxury > 0) {
        const cutLux = Math.round((r.luxury / mCnt) * 0.2);
        actions.push(`تقليص الكماليات بنسبة 20% فقط يوفّرلك <strong>${fmtIQD(cutLux)}</strong> شهرياً (<strong>${fmtIQD(cutLux * 12)}</strong> سنوياً).`);
      }
      if (microSum > 0) {
        const cutMicro = Math.round((microSum / mCnt) * 0.3);
        actions.push(`تحديد سقف يومي للنثريات الصغيرة يوفّر 30% منها = <strong>${fmtIQD(cutMicro)}</strong> شهرياً.`);
      }
      if (overBudget.length) {
        const overTotal = overBudget.reduce((s, x) => s + (x.spent - x.budget), 0);
        actions.push(`الالتزام بسقف الميزانية في الأقسام المتجاوزة (${overBudget.map(x => escapeHtml(x.cat.name)).slice(0, 2).join("، ")}) يمنع تسرب <strong>${fmtIQD(overTotal)}</strong>.`);
      }
      if (r.remaining > 0) {
        const investPart = Math.round((r.remaining / mCnt) * 0.5);
        actions.push(`توجيه 50% من فائضك الشهري (<strong>${fmtIQD(investPart)}</strong>) إلى أهداف التوفير أو استثمار مدرّ للدخل يبني لك أصولاً بقيمة <strong>${fmtIQD(Math.round(investPart * 12 * 1.05))}</strong> خلال سنة واحدة.`);
      }
      if (r.debtsOwe > 0) {
        actions.push(`تخصيص أي دخل إضافي أو حوافز لتسريع سداد الديون المتبقية (<strong>${fmtIQD(r.debtsOwe)}</strong>) يرفع فائضك الشهري الدائم.`);
      }
      if (!actions.length) actions.push("استمر بتسجيل عملياتك اليومية وحدد ميزانية لكل قسم للحصول على خطة توفير دقيقة بالأرقام.");

      const headline = score >= 80
        ? `وضعك المالي قوي ومنضبط (${score}/100) — فائضك يسمح بتسريع التوفير والاستثمار.`
        : score >= 60
        ? `وضعك المالي مستقر (${score}/100) مع فرص واضحة لزيادة التوفير وتقليل التسرب.`
        : `تنبيه مالي (${score}/100) — هناك ضغط واضح على الدخل أو تجاوز بالميزانية يحتاج مراجعة.`;

      return { score, grade, headline, insights, actions, microSum, luxPct, overBudget, totalBudget };
    }

    function renderAiReportPanel(r) {
      const ai = buildAiReportAnalysis(r);
      const ringEl = document.getElementById("ai-score-ring");
      const C = 2 * Math.PI * 24, dash = (ai.score / 100) * C;
      ringEl.innerHTML = `<svg viewBox="0 0 58 58" width="58" height="58"><circle cx="29" cy="29" r="24" fill="none" stroke="var(--secondary)" stroke-width="6"/><circle cx="29" cy="29" r="24" fill="none" stroke="${ai.grade.color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 29 29)"/><text x="29" y="33" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="800">${ai.score}</text></svg>`;
      const gp = document.getElementById("ai-grade-pill");
      gp.className = ai.grade.cls; gp.textContent = ai.grade.label;
      document.getElementById("ai-headline").textContent = ai.headline;
      document.getElementById("ai-insights-list").innerHTML = ai.insights.map(ins => `<div class="ai-insight ${ins.level}">${ins.text}</div>`).join("");
      document.getElementById("ai-action-plan").innerHTML = ai.actions.map((a, idx) => `<div class="row" style="align-items:flex-start;gap:8px;font-size:12.5px"><span class="pill" style="flex-shrink:0">${idx + 1}</span><span>${a}</span></div>`).join("");
    }

    function submitAiQuestion(e) {
      e.preventDefault();
      const inp = document.getElementById("ai-q-input");
      const q = (inp.value || "").trim();
      if (!q) return;
      askAiReport(q);
      inp.value = "";
    }
    function askAiReport(question) {
      const r = buildReportData(currentReportScope);
      const ai = buildAiReportAnalysis(r);
      const nq = normalizeArabic(question);
      const box = document.getElementById("ai-answer-box");
      let ans = "";

      // Check if user asked about a specific category
      const matchedCat = r.catRows.find(x => {
        const cn = normalizeArabic(x.cat.name);
        return cn.split(" ").some(w => w.length >= 3 && nq.includes(w));
      }) || (() => {
        const pred = predictCategory(question, 0);
        if (pred.confidence !== "تقديرية") return r.catRows.find(x => x.cat.id === pred.catId);
        return null;
      })();

      if (nq.includes("خلل") || nq.includes("مشكل") || nq.includes("تسرب") || nq.includes("خطا") || nq.includes("غلط")) {
        const diag = buildSpendingFaults(r);
        ans = `🔍 <strong>تشخيص الخلل بالصرفيات (${escapeHtml(diag.badgeText)}):</strong><br>` + diag.items.slice(0, 4).map(it => `• <strong>${escapeHtml(it.title)}</strong> — ${escapeHtml(it.fix)}`).join("<br>");
      } else if (nq.includes("استثمار") || nq.includes("استثمر") || nq.includes("مشروع")) {
        const mCnt = Math.max(1, r.monthCount || 1);
        const monthlyEss = r.essential / mCnt;
        const monthlyRem = Math.max(0, r.remaining / mCnt);
        const emTarget = Math.round(monthlyEss * 3);
        const ready = (r.goalsSaved + monthlyRem) >= emTarget && r.remaining > 0;
        ans = ready
          ? `💎 <strong>نعم، وضعك مناسب للبدء بالاستثمار!</strong> لديك فائض شهري <strong>${fmtIQD(monthlyRem)}</strong> ومدخرات <strong>${fmtIQD(r.goalsSaved)}</strong>. أنصح بتخصيص <strong>${fmtIQD(Math.round(monthlyRem * 0.5))}</strong> شهرياً في فرص منخفضة أو متوسطة المخاطرة. <button type="button" onclick="openInvestModal()" class="btn-link">افتح نافذة الاستثمارات ←</button>`
          : `🛡️ <strong>الأفضل تأمين احتياطي الطوارئ أولاً:</strong> احتياطي 3 أشهر من مصاريفك الأساسية يساوي <strong>${fmtIQD(emTarget)}</strong>. ابدأ بتحويل جزء من فائضك (${fmtIQD(monthlyRem)}) للادخار التدريجي (ذهب أو وديعة آمنة) بالتوازي مع بناء الطوارئ. <button type="button" onclick="openInvestModal()" class="btn-link">شاهد الفرص الآمنة ←</button>`;
      } else if (nq.includes("اوفر") || nq.includes("توفير") || nq.includes("ادخار") || nq.includes("20") || nq.includes("اقلل")) {
        const mCnt = Math.max(1, r.monthCount || 1);
        const target20 = Math.round((r.income / mCnt) * 0.2);
        const monthlyRem = r.remaining / mCnt;
        const gap = Math.max(0, Math.round(target20 - monthlyRem));
        ans = gap === 0
          ? `🏆 <strong>أنت بالفعل وفّرت ${r.saveRate}% (${fmtIQD(r.remaining)})!</strong> حافظ على نفس الانضباط وحوّل الفائض مباشرة لأهدافك قبل نهاية الشهر.`
          : `🎯 للوصول إلى توفير 20% (<strong>${fmtIQD(target20)}</strong>/شهر) تحتاج تقليص صرفك بـ <strong>${fmtIQD(gap)}</strong> شهرياً:<br>• تقليل الكماليات (<strong>${fmtIQD(r.luxury / mCnt)}</strong>/شهر) بنسبة 25% يوفّر <strong>${fmtIQD(Math.round((r.luxury / mCnt) * 0.25))}</strong>.<br>• تقليل النثريات الصغيرة (<strong>${fmtIQD(ai.microSum / mCnt)}</strong>/شهر) بنسبة 30% يوفّر <strong>${fmtIQD(Math.round((ai.microSum / mCnt) * 0.3))}</strong>.`;
      } else if (nq.includes("تجاوز") || nq.includes("ميزاني")) {
        ans = ai.overBudget.length
          ? `⚠️ <strong>الأقسام المتجاوزة لميزانيتها (${ai.overBudget.length}):</strong><br>` + ai.overBudget.map(x => `• ${x.cat.icon} <strong>${escapeHtml(x.cat.name)}</strong>: صرفت ${fmtIQD(x.spent)} مقابل ميزانية ${fmtIQD(x.budget)} (زيادة <strong>+${fmtIQD(x.spent - x.budget)}</strong>).`).join("<br>")
          : `✅ <strong>ممتاز!</strong> لا يوجد أي قسم تجاوز ميزانيته المحددة في هذه الفترة.`;
      } else if (nq.includes("نثري") || nq.includes("صغير")) {
        const monthlyMicro = Math.round(ai.microSum / Math.max(1, r.monthCount || 1));
        ans = `☕ صرفت على النثريات الصغيرة (≤ ${fmtIQD(state.settings.microLimit)}) مبلغ <strong>${fmtIQD(ai.microSum)}</strong> في هذه الفترة، وهو يعادل نحو <strong>${fmtIQD(monthlyMicro * 12)}</strong> سنوياً! تقليصها للثلثين يوفّر لك <strong>${fmtIQD(Math.round(monthlyMicro * 4))}</strong> بالسنة.`;
      } else if (nq.includes("وين") || nq.includes("اغلب") || nq.includes("اكثر") || nq.includes("راتب")) {
        const top3 = r.catRows.slice(0, 3);
        ans = top3.length
          ? `🔎 <strong>أعلى 3 أقسام استهلكت دخلك:</strong><br>` + top3.map((x, i) => `${i + 1}. ${x.cat.icon} <strong>${escapeHtml(x.cat.name)}</strong>: ${fmtIQD(x.spent)} (${x.pct}% من الصرف)`).join("<br>") + `<br>المجموع: <strong>${fmtIQD(top3.reduce((s, x) => s + x.spent, 0))}</strong>.`
          : "لا توجد مصاريف مسجلة بعد في هذه الفترة.";
      } else if (nq.includes("دين") || nq.includes("ديون") || nq.includes("قسط") || nq.includes("اقساط")) {
        ans = `💳 إجمالي الديون والأقساط المتبقية عليك: <strong>${fmtIQD(r.debtsOwe)}</strong>، ومستحقاتك عند الآخرين: <strong>${fmtIQD(r.debtsOwed)}</strong>.`;
      } else if (matchedCat) {
        ans = `📌 <strong>تحليل قسم ${matchedCat.cat.icon} ${escapeHtml(matchedCat.cat.name)}:</strong><br>صرفت <strong>${fmtIQD(matchedCat.spent)}</strong> (${matchedCat.pct}% من إجمالي الصرف)${matchedCat.budget > 0 ? ` مقابل ميزانية <strong>${fmtIQD(matchedCat.budget)}</strong> (${matchedCat.rem >= 0 ? `متبقي ${fmtIQD(matchedCat.rem)} ✓` : `تجاوز بـ ${fmtIQD(Math.abs(matchedCat.rem))} ⚠️`})` : ""}.`;
      } else {
        ans = `🤖 <strong>ملخص سريع لوضعك (${r.scopeLabel}):</strong><br>الدخل: <strong>${fmtIQD(r.income)}</strong> • الصرف: <strong>${fmtIQD(r.spent)}</strong> • المتبقي: <strong>${fmtIQD(r.remaining)}</strong> • درجة الصحة المالية: <strong>${ai.score}/100 (${ai.grade.label})</strong>.`;
      }

      box.innerHTML = `<div class="between" style="margin-bottom:6px"><span class="pill">🤖 إجابة المحلل الذكي</span><button type="button" onclick="document.getElementById('ai-answer-box').classList.add('hidden')" class="btn-ghost" style="padding:2px 6px">✕</button></div><div>${ans}</div>`;
      box.classList.remove("hidden");
    }

    async function copyReportAiPrompt() {
      const r = buildReportData(currentReportScope);
      const ai = buildAiReportAnalysis(r);
      const diag = buildSpendingFaults(r);
      const prompt = [
        `أنت مستشار مالي شخصي. حلّل تقريري المالي التالي (العملة: دينار عراقي د.ع) واقترح خطة عملية لزيادة التوفير والاستثمار:`,
        `- الفترة: ${r.scopeLabel}`,
        `- إجمالي الدخل: ${fmtIQD(r.income)} | إجمالي الصرف: ${fmtIQD(r.spent)} | المتبقي: ${fmtIQD(r.remaining)} (${r.saveRate}%)`,
        `- أساسي: ${fmtIQD(r.essential)} | كماليات: ${fmtIQD(r.luxury)} (${ai.luxPct}%) | نثريات صغيرة: ${fmtIQD(ai.microSum)}`,
        `- درجة الصحة المالية: ${ai.score}/100`,
        `- تشخيص الخلل بالصرفيات (${diag.badgeText}):`,
        ...diag.items.map(it => `  * ${it.title} — ${it.detail}`),
        `- تفصيل الأقسام:`,
        ...r.catRows.map(x => `  * ${x.cat.name}: مصروف ${fmtIQD(x.spent)} (${x.pct}%) / ميزانية ${fmtIQD(x.budget)}`),
        `- إجمالي التوفير بالأهداف: ${fmtIQD(r.goalsSaved)} | الديون المتبقية عليّ: ${fmtIQD(r.debtsOwe)}`
      ].join("\n");
      const copied = await copyTextToClipboard(prompt);
      if (copied) showToast("تم نسخ ملخص التقرير كبرومبت للذكاء الصناعي 📋");
      else showToast("تعذّر النسخ التلقائي — يمكنك استخدام المحلل الذكي المحلي مباشرة");
    }

    function buildPrintableReportHtml(r, opts) {
      const includeTxTable = !(opts && opts.includeTxTable === false);
      const forExcel = !!(opts && opts.forExcel);
      const appName = escapeHtml(state.branding?.name || "صرفياتي");
      const includeAi = !!document.getElementById("rep-include-ai")?.checked;
      const includeCharts = !!document.getElementById("rep-include-charts")?.checked;
      const chartStyle = document.getElementById("rep-chart-style")?.value || "both";
      const ai = includeAi ? buildAiReportAnalysis(r) : null;
      const diag = buildSpendingFaults(r);

      let chartSectionHtml = "";
      if (includeCharts && typeof renderReportChartsCanvas === "function") {
        try {
          const chartCanvas = renderReportChartsCanvas(r, chartStyle);
          const chartPngUrl = chartCanvas.toDataURL("image/png");
          chartSectionHtml = `
            <div class="p-chart-box">
              <h2>📊 المخطط البياني المالي</h2>
              <img src="${chartPngUrl}" width="660" height="249" alt="المخطط البياني المالي" style="width:100%;max-width:660px;height:auto;display:block;margin:0 auto;border:1px solid #cbd5e1;border-radius:10px;background:#ffffff" />
            </div>
          `;
        } catch (e) {}
      }

      const faultsSectionHtml = `
        <h2>🔍 تشخيص الخلل ونقاط التسرب بالصرفيات (${escapeHtml(diag.badgeText)})</h2>
        <div style="border:1px solid ${diag.status === "clean" ? "#059669" : "#dc2626"};background:${diag.status === "clean" ? "#f0fdf4" : "#fef2f2"};padding:10px;border-radius:8px;margin-bottom:10px">
          <p style="margin:0 0 6px;font-weight:bold;color:${diag.status === "clean" ? "#047857" : "#b91c1c"}">${escapeHtml(diag.summary)}</p>
          <ul style="margin:0 18px 0 0;padding:0;font-size:11.5px;line-height:1.65">${diag.items.map(it => `<li style="margin-bottom:4px"><strong>${escapeHtml(it.badge)} — ${escapeHtml(it.title)}</strong><br/>${escapeHtml(it.detail)}<br/><span style="color:#0f766e">💡 الحل: ${escapeHtml(it.fix)}</span></li>`).join("")}</ul>
        </div>
      `;

      const catRowsHtml = r.catRows.map(x => {
        const barCell = (forExcel && includeCharts) ? (() => {
          const blocks = Math.min(10, Math.max(x.spent > 0 ? 1 : 0, Math.round(x.pct / 10)));
          const barColor = x.budget > 0 && x.spent > x.budget ? "#dc2626" : "#0f766e";
          return `<td style="font-family:Consolas,monospace;color:${barColor};white-space:nowrap">${"█".repeat(blocks)}${"░".repeat(10 - blocks)} ${x.pct}%</td>`;
        })() : "";
        const budgetCell = x.budget > 0 ? fmtIQD(x.budget) : "—";
        const remCell = x.budget > 0 ? fmtIQD(x.rem) : "—";
        return `<tr><td>${escapeHtml(x.cat.icon)} ${escapeHtml(x.cat.name)}</td><td>${x.cat.defaultType === "essential" ? "أساسي" : "كماليات"}</td><td>${budgetCell}</td><td><strong>${fmtIQD(x.spent)}</strong></td><td>${remCell}</td><td>${x.pct}%</td>${barCell}</tr>`;
      }).join("");
      const catHeadExtra = (forExcel && includeCharts) ? "<th>المؤشر البياني</th>" : "";
      const catEmptyColspan = (forExcel && includeCharts) ? 7 : 6;

      const txRowsHtml = includeTxTable ? r.txs.map(t => { const c = getCategory(t.category); return `<tr><td>${t.date}</td><td>${c.icon} ${escapeHtml(c.name)}</td><td>${t.type === "essential" ? "أساسي" : "كماليات"}</td><td><strong>${fmtIQD(t.amount)}</strong></td><td>${escapeHtml(t.note || "—")}</td></tr>`; }).join("") : "";
      const aiSectionHtml = ai ? `
        <h2>🤖 تحليل الذكاء الصناعي وخطة التوفير (درجة الصحة المالية: ${ai.score}/100 — ${escapeHtml(ai.grade.label)})</h2>
        <div style="border:1px solid #0f766e;background:#f0fdfa;padding:10px;border-radius:8px;margin-bottom:10px">
          <p style="margin:0 0 6px;font-weight:bold;color:#0f766e">${escapeHtml(ai.headline)}</p>
          <ul style="margin:0 18px 8px 0;padding:0;font-size:11.5px;line-height:1.6">${ai.insights.map(ins => `<li>${ins.text}</li>`).join("")}</ul>
          <p style="margin:6px 0 4px;font-weight:bold">🎯 خطة العمل المقترحة:</p>
          <ol style="margin:0 18px 0 0;padding:0;font-size:11.5px;line-height:1.6">${ai.actions.map(a => `<li>${a}</li>`).join("")}</ol>
        </div>
      ` : "";
      const txSectionHtml = includeTxTable ? `
        <h2>3. جدول العمليات التفصيلي (${r.txs.length} عملية)</h2>
        <table><thead><tr><th>التاريخ</th><th>القسم</th><th>النوع</th><th>المبلغ</th><th>الملاحظة</th></tr></thead><tbody>${txRowsHtml || '<tr><td colspan="5">لا توجد عمليات</td></tr>'}</tbody></table>
      ` : "";
      return `
        <div style="border-bottom:3px solid #0f766e;padding-bottom:10px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">
          <div><h1 style="margin:0;color:#0f766e">${appName} — ${escapeHtml(r.title)}</h1><p style="margin:4px 0 0;color:#475569;font-size:12px">تاريخ استخراج التقرير: ${escapeHtml(r.generatedAt)}</p></div>
          <div style="font-size:12px;color:#0f766e;font-weight:700">تقرير محلي خاص 100%</div>
        </div>
        <div class="p-kpi-grid">
          <div class="p-kpi"><div style="font-size:11px;color:#64748b">إجمالي الدخل</div><div style="font-size:15px;font-weight:800;color:#059669">${fmtIQD(r.income)}</div></div>
          <div class="p-kpi"><div style="font-size:11px;color:#64748b">إجمالي الصرف</div><div style="font-size:15px;font-weight:800">${fmtIQD(r.spent)}</div></div>
          <div class="p-kpi"><div style="font-size:11px;color:#64748b">الفائض / المتبقي</div><div style="font-size:15px;font-weight:800;color:${r.remaining >= 0 ? "#059669" : "#dc2626"}">${fmtIQD(r.remaining)}</div></div>
          <div class="p-kpi"><div style="font-size:11px;color:#64748b">نسبة التوفير</div><div style="font-size:15px;font-weight:800">${r.saveRate}%</div></div>
        </div>
        ${faultsSectionHtml}
        ${chartSectionHtml}
        ${aiSectionHtml}
        <h2>1. ملخص الأساسيات والكماليات والالتزامات</h2>
        <table>
          <thead><tr><th>المصروف الأساسي</th><th>الكماليات</th><th>إجمالي التوفير بالأهداف</th><th>الديون والأقساط عليّ</th><th>مستحقات لي</th></tr></thead>
          <tbody><tr><td>${fmtIQD(r.essential)}</td><td>${fmtIQD(r.luxury)}</td><td>${fmtIQD(r.goalsSaved)}</td><td>${fmtIQD(r.debtsOwe)}</td><td>${fmtIQD(r.debtsOwed)}</td></tr></tbody>
        </table>
        <h2>2. توزيع الصرف حسب الأقسام</h2>
        <table><thead><tr><th>القسم</th><th>النوع</th><th>الميزانية</th><th>المصروف</th><th>المتبقي</th><th>النسبة</th>${catHeadExtra}</tr></thead><tbody>${catRowsHtml || `<tr><td colspan="${catEmptyColspan}">لا توجد بيانات</td></tr>`}</tbody></table>
        ${txSectionHtml}
      `;
    }

    function applyPrintPageOrientation(orient) {
      let st = document.getElementById("dynamic-print-page");
      if (!st) {
        st = document.createElement("style");
        st.id = "dynamic-print-page";
        document.head.appendChild(st);
      }
      const sizeVal = orient === "landscape" ? "A4 landscape" : "A4 portrait";
      st.textContent = `@media print { @page { size: ${sizeVal}; margin: 10mm; } }`;
    }

    function printReportNow() {
      const r = buildReportData(currentReportScope);
      const detail = document.getElementById("rep-print-detail")?.value || "full";
      const orient = document.getElementById("rep-print-orient")?.value || "portrait";
      applyPrintPageOrientation(orient);
      const sheet = document.getElementById("print-report-sheet");
      sheet.innerHTML = buildPrintableReportHtml(r, { includeTxTable: detail !== "summary" });
      if (isDialogOpen("print-preview-modal")) closeDialog("print-preview-modal");
      showToast("جاري فتح نافذة الطباعة الورقية... 🖨️");
      setTimeout(() => {
        if (window.SarfiyatiNative && typeof window.SarfiyatiNative.printCurrentPage === "function") {
          window.SarfiyatiNative.printCurrentPage(r.title || "تقرير صرفياتي");
        } else {
          window.print();
        }
      }, 120);
    }

    function openPrintPreviewModal() {
      const r = buildReportData(currentReportScope);
      const detail = document.getElementById("rep-print-detail")?.value || "full";
      const body = document.getElementById("print-preview-body");
      if (body) body.innerHTML = buildPrintableReportHtml(r, { includeTxTable: detail !== "summary" });
      openDialog("print-preview-modal");
    }

    function getDefaultReportBaseName() {
      return `sarfiyati-report-${currentReportScope === "all" ? "all-months" : currentMonth}`;
    }

    function sanitizeReportFilename(raw, fallback) {
      const cleaned = String(raw || "").trim()
        .replace(/\.[^.]+$/, "")
        .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      return cleaned || fallback;
    }

    function syncReportFilenameDefault() {
      const inp = document.getElementById("rep-save-filename");
      if (!inp) return;
      const base = getDefaultReportBaseName();
      inp.placeholder = base;
      if (!inp.dataset.userEdited || !inp.value.trim()) {
        inp.value = base;
      }
      if (!inp.dataset.boundEdit) {
        inp.dataset.boundEdit = "1";
        inp.addEventListener("input", () => { inp.dataset.userEdited = inp.value.trim() ? "1" : ""; });
      }
    }

    function stripHtmlToPlain(s) {
      return String(s || "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
    }

    function dataUrlToUint8Array(dataUrl) {
      const b64 = dataUrl.split(",")[1] || "";
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    function assembleJpegPagesToPdfBlob(pageJpegs) {
      const enc = new TextEncoder();
      const chunks = [];
      let pos = 0;
      const pushBytes = (u8) => { chunks.push(u8); pos += u8.length; };
      const pushStr = (s) => { pushBytes(enc.encode(s)); };

      const pageCount = pageJpegs.length;
      const totalObjs = 2 + pageCount * 3;
      const offsets = new Array(totalObjs + 1).fill(0);

      pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");
      const kidsRefs = [];
      for (let i = 0; i < pageCount; i++) kidsRefs.push(`${3 + i * 3} 0 R`);

      offsets[1] = pos;
      pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

      offsets[2] = pos;
      pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs.join(" ")} ] /Count ${pageCount} >>\nendobj\n`);

      for (let i = 0; i < pageCount; i++) {
        const pg = pageJpegs[i];
        const pageObj = 3 + i * 3;
        const contentObj = 4 + i * 3;
        const imgObj = 5 + i * 3;
        const isLandscape = pg.width > pg.height;
        const ptW = isLandscape ? 841.89 : 595.28;
        const ptH = isLandscape ? 595.28 : 841.89;
        const contentStr = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im${i} Do\nQ\n`;

        offsets[pageObj] = pos;
        pushStr(`${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im${i} ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`);

        offsets[contentObj] = pos;
        pushStr(`${contentObj} 0 obj\n<< /Length ${contentStr.length} >>\nstream\n${contentStr}endstream\nendobj\n`);

        offsets[imgObj] = pos;
        pushStr(`${imgObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.width} /Height ${pg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`);
        pushBytes(pg.bytes);
        pushStr("\nendstream\nendobj\n");
      }

      const xrefPos = pos;
      pushStr(`xref\n0 ${totalObjs + 1}\n`);
      pushStr("0000000000 65535 f \n");
      for (let n = 1; n <= totalObjs; n++) {
        pushStr(String(offsets[n]).padStart(10, "0") + " 00000 n \n");
      }
      pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

      return new Blob(chunks, { type: "application/pdf" });
    }

    function wrapCanvasTextRtl(ctx, text, maxWidth) {
      const words = String(text || "").split(/\s+/).filter(Boolean);
      const lines = [];
      let cur = "";
      for (const w of words) {
        const test = cur ? cur + " " + w : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines.length ? lines : [""];
    }

    function drawCanvasRoundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    function truncateCanvasLabel(ctx, text, maxW) {
      const clean = stripHtmlToPlain(text) || "-";
      let t = clean;
      while (t.length > 2 && ctx.measureText(t).width > maxW) t = t.slice(0, -1);
      return t === clean ? clean : (t.trimEnd() + "..");
    }

    function renderReportChartsCanvas(r, styleMode) {
      const mode = ["both", "donut", "bars", "timeline"].includes(styleMode) ? styleMode : "both";
      const CW = 1112, CH = 420, SCALE = 1.5;
      const FONT = 'Tahoma, "Segoe UI", system-ui, Arial, sans-serif';
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(CW * SCALE);
      canvas.height = Math.round(CH * SCALE);
      const ctx = canvas.getContext("2d");
      ctx.scale(SCALE, SCALE);
      ctx.direction = "rtl";
      ctx.textBaseline = "middle";

      // Card background & border
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0.75, 0.75, CW - 1.5, CH - 1.5);

      // Header bar
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(1.5, 1.5, CW - 3, 46);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(1.5, 47.5, CW - 3, 1);

      ctx.fillStyle = "#0f766e";
      ctx.font = `bold 18px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText(truncateCanvasLabel(ctx, `المخطط البياني المالي — ${r.scopeLabel || ""}`, 560), CW - 20, 24);

      ctx.fillStyle = "#475569";
      ctx.font = `bold 13.5px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(`الدخل: ${fmtShort(r.income)}  |  الصرف: ${fmtShort(r.spent)}  |  التوفير: ${r.saveRate}%`, 20, 24);

      // Helper: Donut drawing
      const buildSlices = (maxMain) => {
        const active = (r.catRows || []).filter(x => x.spent > 0);
        const top = active.slice(0, maxMain).map(x => ({
          name: stripHtmlToPlain(x.cat.name) || "قسم",
          spent: x.spent,
          pct: x.pct,
          color: x.cat.color || "#0f766e"
        }));
        const rest = active.slice(maxMain);
        if (rest.length) {
          const restSum = rest.reduce((s, x) => s + x.spent, 0);
          const restPct = r.spent > 0 ? Math.round((restSum / r.spent) * 100) : 0;
          top.push({ name: "أخرى", spent: restSum, pct: restPct, color: "#94a3b8" });
        }
        return top;
      };

      const drawDonut = (cx, cy, R, rIn, slices) => {
        if (!slices.length || r.spent <= 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.fillStyle = "#e2e8f0";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.fillStyle = "#64748b";
          ctx.font = `bold 15px ${FONT}`;
          ctx.textAlign = "center";
          ctx.fillText("لا توجد مصاريف", cx, cy);
          return;
        }
        const total = Math.max(slices.reduce((s, x) => s + x.spent, 0), 1);
        let ang = -Math.PI / 2;
        slices.forEach(sl => {
          const sweep = (sl.spent / total) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, R, ang, ang + sweep);
          ctx.closePath();
          ctx.fillStyle = sl.color;
          ctx.fill();
          if (slices.length > 1) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ang += sweep;
        });
        ctx.beginPath();
        ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = `12.5px ${FONT}`;
        ctx.fillText("إجمالي الصرف", cx, cy - 18);
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 20px ${FONT}`;
        ctx.fillText(fmtShort(r.spent), cx, cy + 4);
        ctx.fillStyle = "#64748b";
        ctx.font = `12px ${FONT}`;
        ctx.fillText(`${(r.txs || []).length} عملية`, cx, cy + 25);
      };

      const drawMonthlyCols = (x0, y0, pw, ph, titleTxt) => {
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 14.5px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText(titleTxt, x0 + pw, y0 + 12);

        const series = (r.monthSeries && r.monthSeries.length) ? r.monthSeries.slice(-6) : [{ label: "الشهر", income: r.income, spent: r.spent }];
        const maxV = Math.max(...series.map(s => Math.max(s.income || 0, s.spent || 0)), 1);
        const topPad = y0 + 36, botPad = y0 + ph - 38;
        const plotH = Math.max(40, botPad - topPad);

        // Baseline & subtle gridlines
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let g = 0; g <= 3; g++) {
          const gy = topPad + (plotH * g) / 3;
          ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x0 + pw, gy); ctx.stroke();
        }
        const slotW = pw / series.length;
        const barW = Math.min(34, Math.max(12, slotW * 0.28));
        series.forEach((it, idx) => {
          const cx = x0 + pw - (idx + 0.5) * slotW;
          const incH = Math.max(it.income > 0 ? 4 : 0, Math.round(((it.income || 0) / maxV) * plotH));
          const spH = Math.max(it.spent > 0 ? 4 : 0, Math.round(((it.spent || 0) / maxV) * plotH));
          ctx.fillStyle = "#059669";
          drawCanvasRoundRect(ctx, cx + 2, botPad - incH, barW, incH, 4); ctx.fill();
          const over = it.income > 0 && it.spent > it.income;
          ctx.fillStyle = over ? "#dc2626" : "#f59e0b";
          drawCanvasRoundRect(ctx, cx - barW - 2, botPad - spH, barW, spH, 4); ctx.fill();

          ctx.fillStyle = "#0f172a";
          ctx.font = `bold 12px ${FONT}`;
          ctx.textAlign = "center";
          ctx.fillText(truncateCanvasLabel(ctx, it.label, slotW - 4), cx, botPad + 16);
          const net = (it.income || 0) - (it.spent || 0);
          ctx.fillStyle = net >= 0 ? "#059669" : "#dc2626";
          ctx.font = `11px ${FONT}`;
          ctx.fillText(`${net >= 0 ? "+" : "-"}${fmtShort(Math.abs(net))}`, cx, botPad + 31);
        });
      };

      if (mode === "both") {
        // Vertical divider
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(556, 58, 1, 344);

        // Right panel: Donut + Legend
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 15px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText("توزيع المصاريف حسب الأقسام", 1090, 74);
        const slices = buildSlices(5);
        drawDonut(960, 246, 104, 60, slices);

        slices.forEach((sl, idx) => {
          const ly = 116 + idx * 46;
          ctx.fillStyle = sl.color;
          drawCanvasRoundRect(ctx, 816, ly - 7, 13, 13, 3);
          ctx.fill();
          ctx.textAlign = "right";
          ctx.fillStyle = "#0f172a";
          ctx.font = `bold 14px ${FONT}`;
          ctx.fillText(truncateCanvasLabel(ctx, sl.name, 215), 808, ly - 1);
          ctx.fillStyle = "#475569";
          ctx.font = `12.5px ${FONT}`;
          ctx.fillText(`${fmtShort(sl.spent)} (${sl.pct}%)`, 808, ly + 17);
        });

        // Left panel: Top Cashflow mini-bars
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 15px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText("التدفق النقدي (الدخل مقابل الصرف)", 538, 74);
        const cfMax = Math.max(r.income || 0, r.spent || 0, 1);
        const cfBarMaxW = 350;
        // Income row
        ctx.fillStyle = "#475569"; ctx.font = `bold 13px ${FONT}`; ctx.textAlign = "right";
        ctx.fillText("الدخل", 538, 104);
        ctx.fillStyle = "#e2e8f0";
        drawCanvasRoundRect(ctx, 130, 94, cfBarMaxW, 18, 6); ctx.fill();
        const incW = r.income > 0 ? Math.max(6, Math.round((r.income / cfMax) * cfBarMaxW)) : 0;
        if (incW > 0) {
          ctx.fillStyle = "#059669";
          drawCanvasRoundRect(ctx, 130 + (cfBarMaxW - incW), 94, incW, 18, 6); ctx.fill();
        }
        ctx.fillStyle = "#059669"; ctx.font = `bold 12.5px ${FONT}`; ctx.textAlign = "left";
        ctx.fillText(fmtShort(r.income), 24, 103);

        // Stacked Spent row (essential + luxury)
        ctx.fillStyle = "#475569"; ctx.font = `bold 13px ${FONT}`; ctx.textAlign = "right";
        ctx.fillText("الصرف", 538, 134);
        ctx.fillStyle = "#e2e8f0";
        drawCanvasRoundRect(ctx, 130, 124, cfBarMaxW, 18, 6); ctx.fill();
        const spTotW = r.spent > 0 ? Math.max(6, Math.round((r.spent / cfMax) * cfBarMaxW)) : 0;
        if (spTotW > 0) {
          const essW = Math.round(spTotW * ((r.essential || 0) / Math.max(r.spent, 1)));
          const luxW = spTotW - essW;
          if (essW > 0) {
            ctx.fillStyle = "#0f766e";
            drawCanvasRoundRect(ctx, 130 + (cfBarMaxW - essW), 124, essW, 18, 4); ctx.fill();
          }
          if (luxW > 0) {
            ctx.fillStyle = "#f59e0b";
            drawCanvasRoundRect(ctx, 130 + (cfBarMaxW - essW - luxW), 124, luxW, 18, 4); ctx.fill();
          }
        }
        ctx.fillStyle = r.spent > r.income && r.income > 0 ? "#dc2626" : "#0f172a";
        ctx.font = `bold 12.5px ${FONT}`; ctx.textAlign = "left";
        ctx.fillText(fmtShort(r.spent), 24, 133);

        // Bottom Left: Monthly columns (if multi-month) else top 5 category bars vs budget
        if (r.isAll && r.monthSeries && r.monthSeries.length > 1) {
          drawMonthlyCols(24, 166, 514, 232, "الدخل والصرف عبر الأشهر");
        } else {
          ctx.fillStyle = "#0f172a";
          ctx.font = `bold 14.5px ${FONT}`;
          ctx.textAlign = "right";
          ctx.fillText("أعلى الأقسام (الفعلي مقابل الميزانية)", 538, 174);
          const topBars = (r.catRows || []).slice(0, 5);
          if (!topBars.length) {
            ctx.fillStyle = "#64748b"; ctx.font = `14px ${FONT}`; ctx.textAlign = "center";
            ctx.fillText("لا توجد بيانات أقسام لعرضها", 280, 285);
          } else {
            const bMax = Math.max(...topBars.map(x => Math.max(x.spent, x.budget)), 1);
            topBars.forEach((it, idx) => {
              const ry = 204 + idx * 39;
              ctx.fillStyle = "#0f172a"; ctx.font = `bold 12.5px ${FONT}`; ctx.textAlign = "right";
              ctx.fillText(truncateCanvasLabel(ctx, it.cat.name, 130), 538, ry + 7);
              const trackX = 116, trackW = 286;
              ctx.fillStyle = "#e2e8f0";
              drawCanvasRoundRect(ctx, trackX, ry, trackW, 14, 5); ctx.fill();
              if (it.budget > 0) {
                const bx = trackX + (trackW - Math.round((it.budget / bMax) * trackW));
                ctx.fillStyle = "#64748b";
                ctx.fillRect(Math.max(trackX, bx - 1.5), ry - 2, 3, 18);
              }
              const sW = it.spent > 0 ? Math.max(5, Math.round((it.spent / bMax) * trackW)) : 0;
              if (sW > 0) {
                const over = it.budget > 0 && it.spent > it.budget;
                ctx.fillStyle = over ? "#dc2626" : (it.cat.color || "#0f766e");
                drawCanvasRoundRect(ctx, trackX + (trackW - sW), ry, sW, 14, 5); ctx.fill();
              }
              ctx.fillStyle = it.budget > 0 && it.spent > it.budget ? "#dc2626" : "#334155";
              ctx.font = `bold 12px ${FONT}`; ctx.textAlign = "left";
              ctx.fillText(fmtShort(it.spent), 24, ry + 7);
            });
          }
        }
      } else if (mode === "donut") {
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 16px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText("توزيع المصاريف التفصيلي حسب الأقسام", CW - 28, 76);
        const slices = buildSlices(8);
        drawDonut(900, 236, 128, 74, slices);

        slices.forEach((sl, idx) => {
          const col = idx < 4 ? 0 : 1;
          const row = idx % 4;
          const rx = col === 0 ? 710 : 350;
          const ly = 132 + row * 68;
          ctx.fillStyle = "#f8fafc";
          drawCanvasRoundRect(ctx, rx - 310, ly - 24, 326, 52, 10); ctx.fill();
          ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = sl.color;
          drawCanvasRoundRect(ctx, rx - 10, ly - 8, 16, 16, 4); ctx.fill();
          ctx.textAlign = "right";
          ctx.fillStyle = "#0f172a"; ctx.font = `bold 14.5px ${FONT}`;
          ctx.fillText(truncateCanvasLabel(ctx, sl.name, 220), rx - 22, ly - 6);
          ctx.fillStyle = "#475569"; ctx.font = `13px ${FONT}`;
          ctx.fillText(`${fmtIQD(sl.spent)}  (${sl.pct}%)`, rx - 22, ly + 15);
        });
      } else if (mode === "bars") {
        // Full-width cashflow strip + up to 6 category bars
        const stripItems = [
          { lbl: "الدخل", val: r.income, col: "#059669" },
          { lbl: "الأساسي", val: r.essential, col: "#0f766e" },
          { lbl: "الكماليات", val: r.luxury, col: "#f59e0b" },
          { lbl: r.remaining >= 0 ? "الفائض" : "العجز", val: Math.abs(r.remaining), col: r.remaining >= 0 ? "#059669" : "#dc2626" }
        ];
        const sw = (CW - 56 - 36) / 4;
        stripItems.forEach((s, i) => {
          const sx = CW - 28 - sw - i * (sw + 12);
          ctx.fillStyle = "#f8fafc";
          drawCanvasRoundRect(ctx, sx, 64, sw, 52, 10); ctx.fill();
          ctx.fillStyle = s.col;
          drawCanvasRoundRect(ctx, sx + sw - 6, 64, 6, 52, 3); ctx.fill();
          ctx.textAlign = "right"; ctx.fillStyle = "#64748b"; ctx.font = `12px ${FONT}`;
          ctx.fillText(s.lbl, sx + sw - 16, 81);
          ctx.fillStyle = s.col; ctx.font = `bold 16px ${FONT}`;
          ctx.fillText(fmtIQD(s.val), sx + sw - 16, 103);
        });

        ctx.fillStyle = "#0f172a"; ctx.font = `bold 15px ${FONT}`; ctx.textAlign = "right";
        ctx.fillText("أعلى الأقسام: الصرف الفعلي مقابل الميزانية", CW - 28, 138);
        const topBars = (r.catRows || []).slice(0, 6);
        if (!topBars.length) {
          ctx.fillStyle = "#64748b"; ctx.font = `15px ${FONT}`; ctx.textAlign = "center";
          ctx.fillText("لا توجد بيانات أقسام لعرضها", CW / 2, 275);
        } else {
          const bMax = Math.max(...topBars.map(x => Math.max(x.spent, x.budget)), 1);
          topBars.forEach((it, idx) => {
            const ry = 166 + idx * 39;
            ctx.fillStyle = "#0f172a"; ctx.font = `bold 13.5px ${FONT}`; ctx.textAlign = "right";
            ctx.fillText(truncateCanvasLabel(ctx, it.cat.name, 200), CW - 28, ry + 10);
            const trackX = 240, trackW = 630;
            ctx.fillStyle = "#e2e8f0";
            drawCanvasRoundRect(ctx, trackX, ry + 2, trackW, 18, 6); ctx.fill();
            if (it.budget > 0) {
              const bx = trackX + (trackW - Math.round((it.budget / bMax) * trackW));
              ctx.fillStyle = "#475569";
              ctx.fillRect(Math.max(trackX, bx - 1.5), ry - 1, 3, 24);
            }
            const sW = it.spent > 0 ? Math.max(6, Math.round((it.spent / bMax) * trackW)) : 0;
            if (sW > 0) {
              const over = it.budget > 0 && it.spent > it.budget;
              ctx.fillStyle = over ? "#dc2626" : (it.cat.color || "#0f766e");
              drawCanvasRoundRect(ctx, trackX + (trackW - sW), ry + 2, sW, 18, 6); ctx.fill();
            }
            ctx.fillStyle = it.budget > 0 && it.spent > it.budget ? "#dc2626" : "#0f172a";
            ctx.font = `bold 13px ${FONT}`; ctx.textAlign = "left";
            ctx.fillText(`${fmtIQD(it.spent)} (${it.pct}%)`, 28, ry + 11);
          });
        }
      } else {
        // timeline mode
        if (r.isAll) {
          drawMonthlyCols(34, 72, CW - 68, 326, "مسار الدخل والصرف عبر الأشهر");
        } else {
          const days = (r.dailySeries && r.dailySeries.length) ? r.dailySeries : [{ day: 1, label: "1", spent: 0 }];
          const maxD = Math.max(...days.map(d => d.spent || 0), 1);
          const avgD = days.reduce((s, d) => s + (d.spent || 0), 0) / Math.max(days.length, 1);
          const peakObj = days.reduce((best, d) => d.spent > best.spent ? d : best, days[0]);

          ctx.fillStyle = "#0f172a"; ctx.font = `bold 15.5px ${FONT}`; ctx.textAlign = "right";
          ctx.fillText("منحنى وأعمدة الصرف اليومي خلال الشهر", CW - 28, 76);
          ctx.fillStyle = "#475569"; ctx.font = `13px ${FONT}`; ctx.textAlign = "left";
          ctx.fillText(`أعلى يوم: ${peakObj.day} (${fmtShort(peakObj.spent)})  |  المعدل اليومي: ${fmtShort(avgD)}`, 28, 76);

          const x0 = 40, x1 = CW - 36, yTop = 108, yBot = 362;
          const pw = x1 - x0, ph = yBot - yTop;
          const slotW = pw / Math.max(days.length, 1);
          const barW = Math.max(6, Math.min(20, slotW * 0.56));

          // Grid lines
          ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1;
          for (let g = 0; g <= 4; g++) {
            const gy = yTop + (ph * g) / 4;
            ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
          }

          // Average dashed line
          if (avgD > 0) {
            const avgY = yBot - (avgD / maxD) * ph;
            ctx.save();
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x0, avgY); ctx.lineTo(x1, avgY); ctx.stroke();
            ctx.restore();
          }

          // Bars (left-to-right chronological day 1..31 for intuitive timeline)
          const pts = [];
          days.forEach((d, i) => {
            const cx = x0 + (i + 0.5) * slotW;
            const bh = d.spent > 0 ? Math.max(3, Math.round((d.spent / maxD) * ph)) : 0;
            if (bh > 0) {
              ctx.fillStyle = d.day === peakObj.day && d.spent > 0 ? "#dc2626" : "rgba(15,118,110,0.45)";
              drawCanvasRoundRect(ctx, cx - barW / 2, yBot - bh, barW, bh, 3);
              ctx.fill();
            }
            pts.push({ x: cx, y: yBot - bh });
            if (i === 0 || (i + 1) % 5 === 0 || i === days.length - 1) {
              ctx.fillStyle = "#475569"; ctx.font = `11.5px ${FONT}`; ctx.textAlign = "center";
              ctx.fillText(d.label, cx, yBot + 20);
            }
          });

          // Smooth trend line overlay
          if (pts.length > 1) {
            ctx.beginPath();
            pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
            ctx.strokeStyle = "#0f766e";
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        }
      }

      return canvas;
    }

    async function downloadReportChartPng() {
      try {
        const r = buildReportData(currentReportScope);
        const styleMode = document.getElementById("rep-chart-style")?.value || "both";
        const canvas = renderReportChartsCanvas(r, styleMode);
        const base = sanitizeReportFilename(document.getElementById("rep-save-filename")?.value, getDefaultReportBaseName());
        const filename = `${base}-chart.png`;
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (!blob) throw new Error("blob");
        await saveBlobToDevice(blob, filename);
        showToast("تم حفظ صورة المخطط البياني بنجاح 🖼️");
      } catch (e) {
        showToast("تعذّر حفظ صورة المخطط البياني");
      }
    }

    function buildDirectPdfBlob(r) {
      const isLandscape = document.getElementById("rep-print-orient")?.value === "landscape";
      const isSummaryOnly = document.getElementById("rep-print-detail")?.value === "summary";
      const W = isLandscape ? 1754 : 1240, H = isLandscape ? 1240 : 1754, M = 64, INNER_W = W - M * 2;
      const FONT = 'Tahoma, "Segoe UI", system-ui, Arial, sans-serif';
      const includeAi = !!document.getElementById("rep-include-ai")?.checked;
      const ai = includeAi ? buildAiReportAnalysis(r) : null;
      const appName = stripHtmlToPlain(state.branding?.name || "صرفياتي") || "صرفياتي";

      const pages = [];
      const newPage = () => {
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
        ctx.direction = "rtl";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        pages.push(c);
        return { c, ctx };
      };

      const drawSectionTitle = (ctx, title, y) => {
        ctx.fillStyle = "#0f172a";
        ctx.font = `bold 24px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText(stripHtmlToPlain(title), W - M, y + 18);
        ctx.fillStyle = "#0f766e";
        ctx.fillRect(M, y + 36, INNER_W, 3);
        return y + 54;
      };

      const drawTableHeader = (ctx, cols, y, h) => {
        ctx.fillStyle = "#0f766e";
        ctx.fillRect(M, y, INNER_W, h);
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold 18px ${FONT}`;
        let rx = W - M;
        for (const col of cols) {
          ctx.textAlign = "right";
          ctx.fillText(col.label, rx - 10, y + h / 2);
          rx -= col.w;
        }
        return y + h;
      };

      const drawTableRow = (ctx, cols, vals, y, h, alt, colorIdxMap) => {
        ctx.fillStyle = alt ? "#f8fafc" : "#ffffff";
        ctx.fillRect(M, y, INNER_W, h);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        ctx.strokeRect(M, y, INNER_W, h);
        ctx.font = `17px ${FONT}`;
        let rx = W - M;
        cols.forEach((col, i) => {
          ctx.fillStyle = (colorIdxMap && colorIdxMap[i]) || "#0f172a";
          ctx.textAlign = "right";
          let txt = stripHtmlToPlain(vals[i]);
          const maxW = col.w - 18;
          while (txt.length > 3 && ctx.measureText(txt).width > maxW) txt = txt.slice(0, -2);
          if (txt !== stripHtmlToPlain(vals[i])) txt = txt + "..";
          ctx.fillText(txt, rx - 10, y + h / 2);
          rx -= col.w;
        });
        return y + h;
      };

      // Page 1
      let { ctx } = newPage();
      let y = 52;

      // Header Banner
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(M, y, INNER_W, 118);
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold 36px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText(truncateCanvasLabel(ctx, stripHtmlToPlain(`${appName} - ${r.title}`), INNER_W - 52), W - M - 26, y + 42);
      ctx.fillStyle = "#ccfbf1";
      ctx.font = `19px ${FONT}`;
      ctx.fillText(`تاريخ استخراج التقرير: ${stripHtmlToPlain(r.generatedAt)}`, W - M - 26, y + 86);
      ctx.textAlign = "left";
      ctx.fillStyle = "#fef3c7";
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillText("تقرير محلي خاص 100%", M + 24, y + 86);
      ctx.textAlign = "right";
      y += 146;

      // 4 KPI Cards
      const gap = 18;
      const cardW = (INNER_W - gap * 3) / 4;
      const kpis = [
        { label: "إجمالي الدخل", val: fmtIQD(r.income), col: "#059669" },
        { label: "إجمالي الصرف", val: fmtIQD(r.spent), col: "#0f172a" },
        { label: "الفائض / المتبقي", val: fmtIQD(r.remaining), col: r.remaining >= 0 ? "#059669" : "#dc2626" },
        { label: "نسبة التوفير", val: `${r.saveRate}%`, col: r.saveRate >= 15 ? "#059669" : "#d97706" }
      ];
      kpis.forEach((k, i) => {
        const cx = W - M - cardW - i * (cardW + gap);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(cx, y, cardW, 96);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx, y, cardW, 96);
        ctx.fillStyle = "#64748b";
        ctx.font = `17px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillText(k.label, cx + cardW - 14, y + 30);
        ctx.fillStyle = k.col;
        ctx.font = `bold 24px ${FONT}`;
        ctx.fillText(k.val, cx + cardW - 14, y + 66);
      });
      y += 120;

      // Summary Strip
      y = drawSectionTitle(ctx, "1. ملخص الأساسيات والكماليات والالتزامات", y);
      const sumCols = [
        { label: "المصروف الأساسي", w: INNER_W * 0.2 },
        { label: "الكماليات", w: INNER_W * 0.2 },
        { label: "توفير الأهداف", w: INNER_W * 0.2 },
        { label: "الديون علي", w: INNER_W * 0.2 },
        { label: "مستحقات لي", w: INNER_W * 0.2 }
      ];
      y = drawTableHeader(ctx, sumCols, y, 42);
      y = drawTableRow(ctx, sumCols, [fmtIQD(r.essential), fmtIQD(r.luxury), fmtIQD(r.goalsSaved), fmtIQD(r.debtsOwe), fmtIQD(r.debtsOwed)], y, 44, false, { 3: "#dc2626", 4: "#059669" });
      y += 22;

      // Embedded Graphical Chart
      const includeChartsPdf = !!document.getElementById("rep-include-charts")?.checked;
      const chartStylePdf = document.getElementById("rep-chart-style")?.value || "both";
      if (includeChartsPdf) {
        const chartH = Math.round(INNER_W * (420 / 1112));
        if (y + 54 + chartH > H - 90) { ({ ctx } = newPage()); y = 60; }
        y = drawSectionTitle(ctx, "المخطط البياني المالي", y);
        const chartCanvas = renderReportChartsCanvas(r, chartStylePdf);
        ctx.drawImage(chartCanvas, M, y, INNER_W, chartH);
        y += chartH + 22;
      }

      // Spending Faults & Leaks Diagnosis Box
      const diagPdf = buildSpendingFaults(r);
      if (diagPdf && diagPdf.items && diagPdf.items.length) {
        ctx.font = `17px ${FONT}`;
        const fLines = [];
        const isCleanPdf = diagPdf.status === "clean";
        wrapCanvasTextRtl(ctx, stripHtmlToPlain(diagPdf.summary), INNER_W - 44).forEach(l => fLines.push({ txt: l, bold: true, col: isCleanPdf ? "#047857" : "#b91c1c" }));
        diagPdf.items.slice(0, 6).forEach(it => {
          wrapCanvasTextRtl(ctx, "• " + stripHtmlToPlain(it.title), INNER_W - 44).forEach(l => fLines.push({ txt: l, bold: true, col: "#0f172a" }));
          wrapCanvasTextRtl(ctx, "  " + stripHtmlToPlain(it.detail) + " | الحل: " + stripHtmlToPlain(it.fix), INNER_W - 44).forEach(l => fLines.push({ txt: l, bold: false, col: "#334155" }));
        });
        const fBoxH = 24 + fLines.length * 26 + 14;
        if (y + 44 + fBoxH > H - 90) { ({ ctx } = newPage()); y = 60; }
        y = drawSectionTitle(ctx, `تشخيص الخلل ونقاط التسرب بالصرفيات (${stripHtmlToPlain(diagPdf.badgeText)})`, y);
        ctx.fillStyle = isCleanPdf ? "#f0fdf4" : "#fef2f2";
        ctx.fillRect(M, y, INNER_W, fBoxH);
        ctx.strokeStyle = isCleanPdf ? "#059669" : "#dc2626";
        ctx.lineWidth = 2;
        ctx.strokeRect(M, y, INNER_W, fBoxH);
        let fy = y + 26;
        for (const l of fLines) {
          ctx.fillStyle = l.col;
          ctx.font = `${l.bold ? "bold " : ""}16px ${FONT}`;
          ctx.textAlign = "right";
          ctx.fillText(l.txt, W - M - 20, fy);
          fy += 26;
        }
        y += fBoxH + 20;
      }

      // AI Analysis Box
      if (ai && ai.insights) {
        ctx.font = `17px ${FONT}`;
        const aiLines = [];
        wrapCanvasTextRtl(ctx, stripHtmlToPlain(ai.headline), INNER_W - 44).forEach(l => aiLines.push({ txt: l, bold: true, col: "#0f766e" }));
        ai.insights.slice(0, 5).forEach(ins => {
          wrapCanvasTextRtl(ctx, "- " + stripHtmlToPlain(ins.text), INNER_W - 44).forEach(l => aiLines.push({ txt: l, bold: false, col: "#0f172a" }));
        });
        ai.actions.slice(0, 4).forEach((act, idx) => {
          wrapCanvasTextRtl(ctx, `${idx + 1}. ` + stripHtmlToPlain(act), INNER_W - 44).forEach(l => aiLines.push({ txt: l, bold: false, col: "#1e293b" }));
        });
        const boxH = 26 + aiLines.length * 28 + 14;
        if (y + 54 + boxH > H - 90) { ({ ctx } = newPage()); y = 60; }
        y = drawSectionTitle(ctx, `تحليل الذكاء الصناعي وخطة التوفير (${ai.score}/100 - ${stripHtmlToPlain(ai.grade.label)})`, y);
        ctx.fillStyle = "#f0fdfa";
        ctx.fillRect(M, y, INNER_W, boxH);
        ctx.strokeStyle = "#0f766e";
        ctx.lineWidth = 2;
        ctx.strokeRect(M, y, INNER_W, boxH);
        let ly = y + 28;
        for (const l of aiLines) {
          ctx.fillStyle = l.col;
          ctx.font = `${l.bold ? "bold " : ""}17px ${FONT}`;
          ctx.textAlign = "right";
          ctx.fillText(l.txt, W - M - 20, ly);
          ly += 28;
        }
        y += boxH + 22;
      }

      // Categories Breakdown Table
      if (y + 130 > H - 85) { ({ ctx } = newPage()); y = 60; }
      y = drawSectionTitle(ctx, "2. توزيع الصرف حسب الأقسام", y);
      const catCols = [
        { label: "القسم", w: INNER_W * 0.28 },
        { label: "النوع", w: INNER_W * 0.14 },
        { label: "الميزانية", w: INNER_W * 0.17 },
        { label: "المصروف", w: INNER_W * 0.17 },
        { label: "المتبقي", w: INNER_W * 0.15 },
        { label: "النسبة", w: INNER_W * 0.09 }
      ];
      y = drawTableHeader(ctx, catCols, y, 42);
      if (r.catRows.length) {
        r.catRows.forEach((x, idx) => {
          if (y + 40 > H - 85) {
            ({ ctx } = newPage());
            y = 60;
            y = drawTableHeader(ctx, catCols, y, 42);
          }
          y = drawTableRow(ctx, catCols, [
            x.cat.name,
            x.cat.defaultType === "essential" ? "أساسي" : "كماليات",
            x.budget > 0 ? fmtIQD(x.budget) : "-",
            fmtIQD(x.spent),
            x.budget > 0 ? fmtIQD(x.rem) : "-",
            `${x.pct}%`
          ], y, 40, idx % 2 === 1, x.budget > 0 && x.spent > x.budget ? { 3: "#dc2626", 4: "#dc2626" } : null);
        });
      } else {
        y = drawTableRow(ctx, catCols, ["لا توجد بيانات", "-", "-", "-", "-", "-"], y, 40, false);
      }
      y += 24;

      // Detailed Transactions Table (omitted in summary-only mode)
      if (!isSummaryOnly) {
        const txCols = [
          { label: "التاريخ", w: INNER_W * 0.15 },
          { label: "القسم", w: INNER_W * 0.22 },
          { label: "النوع", w: INNER_W * 0.12 },
          { label: "المبلغ", w: INNER_W * 0.18 },
          { label: "الملاحظة", w: INNER_W * 0.33 }
        ];
        if (y + 120 > H - 85) { ({ ctx } = newPage()); y = 60; }
        y = drawSectionTitle(ctx, `3. جدول العمليات التفصيلي (${r.txs.length} عملية)`, y);
        y = drawTableHeader(ctx, txCols, y, 42);
        if (r.txs.length) {
          r.txs.forEach((t, idx) => {
            if (y + 38 > H - 85) {
              ({ ctx } = newPage());
              y = 60;
              ctx.fillStyle = "#475569";
              ctx.font = `bold 18px ${FONT}`;
              ctx.textAlign = "right";
              ctx.fillText(`تابع: جدول العمليات التفصيلي (${r.scopeLabel})`, W - M, y + 12);
              y += 30;
              y = drawTableHeader(ctx, txCols, y, 42);
            }
            const c = getCategory(t.category);
            y = drawTableRow(ctx, txCols, [
              t.date,
              c.name,
              t.type === "essential" ? "أساسي" : "كماليات",
              fmtIQD(t.amount),
              t.note || "-"
            ], y, 38, idx % 2 === 1);
          });
        } else {
          y = drawTableRow(ctx, txCols, ["-", "لا توجد عمليات", "-", "-", "-"], y, 40, false);
        }
      }

      // Stamp page footers
      const totalP = pages.length;
      const pageJpegs = pages.map((canvas, i) => {
        const pctx = canvas.getContext("2d");
        pctx.strokeStyle = "#cbd5e1";
        pctx.lineWidth = 1;
        pctx.beginPath(); pctx.moveTo(M, H - 56); pctx.lineTo(W - M, H - 56); pctx.stroke();
        pctx.fillStyle = "#64748b";
        pctx.font = `16px ${FONT}`;
        pctx.textAlign = "center";
        pctx.fillText(`${appName}  |  صفحة ${i + 1} من ${totalP}`, W / 2, H - 30);
        return { bytes: dataUrlToUint8Array(canvas.toDataURL("image/jpeg", 0.82)), width: W, height: H };
      });

      return assembleJpegPagesToPdfBlob(pageJpegs);
    }

    async function buildReportFileArtifact(format) {
      const r = buildReportData(currentReportScope);
      const rawName = document.getElementById("rep-save-filename")?.value;
      const base = sanitizeReportFilename(rawName, getDefaultReportBaseName());
      const fmt = format || document.getElementById("rep-save-format")?.value || "pdf";

      if (fmt === "pdf") {
        const blob = buildDirectPdfBlob(r);
        return { blob, filename: `${base}.pdf`, mime: "application/pdf", label: "PDF", report: r };
      }
      if (fmt === "excel") {
        const xlsHtml = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl}table{border-collapse:collapse;margin-bottom:16px}th,td{border:1px solid #94a3b8;padding:6px 10px;text-align:right}th{background:#0f766e;color:#ffffff;font-weight:bold}</style></head><body>${buildPrintableReportHtml(r, { forExcel: true })}</body></html>`;
        const blob = new Blob([xlsHtml], { type: "application/vnd.ms-excel;charset=utf-8" });
        return { blob, rawText: xlsHtml, filename: `${base}.xls`, mime: "application/vnd.ms-excel", label: "Excel", report: r };
      }
      if (fmt === "word") {
        const docHtml = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar"><head><meta charset="UTF-8"><style>body{font-family:Tahoma,Arial,sans-serif;direction:rtl;color:#0f172a}h1{color:#0f766e;font-size:18pt}h2{color:#0f766e;font-size:13pt;border-bottom:1px solid #0f766e;padding-bottom:4px;margin-top:16px}table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:10.5pt}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:right}th{background:#f1f5f9;font-weight:bold}.p-kpi-grid{width:100%;margin:10px 0}.p-kpi{border:1px solid #cbd5e1;padding:8px;margin-bottom:6px;background:#f8fafc}</style></head><body>${buildPrintableReportHtml(r)}</body></html>`;
        const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
        return { blob, rawText: docHtml, filename: `${base}.doc`, mime: "application/msword", label: "Word", report: r };
      }
      if (fmt === "html") {
        const standaloneHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(r.title)}</title><style>body{font-family:system-ui,Tahoma,Arial,sans-serif;background:#f8fafc;color:#0f172a;padding:20px;margin:0;direction:rtl}.sheet{max-width:900px;margin:0 auto;background:#fff;padding:24px;border:1px solid #cbd5e1;border-radius:12px}table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:12px}th,td{border:1px solid #cbd5e1;padding:7px 9px;text-align:right}th{background:#f1f5f9;font-weight:700}.p-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}.p-kpi{border:1px solid #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc}h1{font-size:20px;color:#0f766e;margin:0}h2{font-size:15px;margin:16px 0 8px;border-bottom:2px solid #0f766e;padding-bottom:4px}@media print{body{background:#fff;padding:0}.sheet{border:none;padding:0}}</style></head><body><div class="sheet">${buildPrintableReportHtml(r)}</div></body></html>`;
        const blob = new Blob([standaloneHtml], { type: "text/html;charset=utf-8" });
        return { blob, rawText: standaloneHtml, filename: `${base}.html`, mime: "text/html", label: "HTML", report: r };
      }
      const header = ["التاريخ", "القسم", "النوع", "المبلغ (د.ع)", "الملاحظة"];
      const lines = [header, ...r.txs.map(t => { const c = getCategory(t.category); return [t.date, c.name, t.type === "essential" ? "أساسي" : "كماليات", t.amount, (t.note || "").replace(/"/g, '""')]; })]
        .map(row => row.map(v => `"${String(v)}"`).join(",")).join("\n");
      const csvText = "\uFEFF" + lines;
      const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
      return { blob, rawText: csvText, filename: `${base}.csv`, mime: "text/csv", label: "CSV", report: r };
    }

    async function saveReportFileNow() {
      const btn = document.getElementById("btn-save-report-file");
      const origTxt = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "جاري تجهيز الملف..."; }
      try {
        const fmt = document.getElementById("rep-save-format")?.value || "pdf";
        const art = await buildReportFileArtifact(fmt);
        await saveBlobToDevice(art.blob, art.filename, art.rawText);
        showToast(`تم حفظ الملف (${art.filename}) في جهازك بنجاح 💾`);
      } catch (e) {
        showToast("تعذّر حفظ الملف — جرّب صيغة أخرى أو زر الطباعة");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = origTxt || "💾 حفظ الملف بالجهاز"; }
      }
    }

    async function quickSaveReportFile(fmt) {
      const sel = document.getElementById("rep-save-format");
      if (sel && ["pdf","excel","word","html","csv"].includes(fmt)) sel.value = fmt;
      await saveReportFileNow();
    }

    async function shareReportFileNow() {
      try {
        const fmt = document.getElementById("rep-save-format")?.value || "pdf";
        const art = await buildReportFileArtifact(fmt);
        const shared = await shareBlobOrFallback(art.blob, art.filename, art.report.title, art.report.title);
        if (shared) {
          showToast(`تم فتح مشاركة الملف (${art.filename}) 📤`);
          return;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
      await saveReportFileNow();
    }

    function exportReportPDF() { return quickSaveReportFile("pdf"); }
    function exportReportExcel() { return quickSaveReportFile("excel"); }
    function exportReportWord() { return quickSaveReportFile("word"); }
    function exportReportCSV() { return quickSaveReportFile("csv"); }

    // =========================================================================
    // INCOME-GENERATING INVESTMENTS WINDOW
    // =========================================================================
    let investRiskFilter = "all";
    const INVEST_IDEAS = [
      { id: "islamic_deposit", icon: "🏦", title: "ودائع وصكوك مصرفية إسلامية", risk: "low", riskLabel: "🟢 منخفض المخاطرة", minCap: 1000000, rateLow: 5, rateHigh: 8, desc: "استثمار مضاربة/مرابحة لدى مصرف مرخّص يعطي عائداً سنوياً شبه ثابت مع إمكانية السحب عند الحاجة.", tip: "مناسب كخطوة أولى لجزء من مدخراتك التي لا تحتاجها لمدة 6–12 شهراً." },
      { id: "gold_dca", icon: "🪙", title: "الادخار التدريجي بالذهب (سبائك / ليرات)", risk: "low", riskLabel: "🟢 حفظ قيمة وآمن", minCap: 500000, rateLow: 6, rateHigh: 11, desc: "شراء دوري منتظم لسبائك أو ليرات ذهب عيار 21–24 بدون أجور صياغة عالية لحماية القوة الشرائية من التضخم.", tip: "الشراء الشهري بمبلغ ثابت يقلل مخاطرة تقلب السعر." },
      { id: "ecom_local", icon: "🛍️", title: "متجر إلكتروني متخصص (مبيعات محلية)", risk: "mid", riskLabel: "🟡 دخل شهري متوسط", minCap: 750000, rateLow: 18, rateHigh: 35, desc: "استيراد أو شراء جملة لمنتجات مطلوبة يومياً (إكسسوارات، مستلزمات منزل، عطور) وبيعها بالتوصيل داخل المحافظات.", tip: "ابدأ باختبار 3 منتجات بميزانية صغيرة قبل التوسع." },
      { id: "div_etf", icon: "📈", title: "صناديق المؤشرات والأسهم الموزّعة للأرباح", risk: "mid", riskLabel: "🟡 نمو + توزيعات", minCap: 1500000, rateLow: 7, rateHigh: 11, desc: "استثمار طويل المدى في صناديق مؤشرات عالمية متوافقة شرعياً (مثل SPUS/HLAL) توزع أرباحاً ربع سنوية وتنمو مركباً.", tip: "تأكد من استخدام وسيط مالي دولي مرخّص ولا تستثمر أموالاً تحتاجها قريباً." },
      { id: "rental_share", icon: "🏠", title: "عقار مدرّ للإيجار أو شراكة عقارية", risk: "mid", riskLabel: "🟡 دخل إيجاري ثابت", minCap: 25000000, rateLow: 6, rateHigh: 9, desc: "شراء شقة/محل صغير أو الدخول بشراكة موثقة بعقد رسمي لتوليد إيجار شهري ثابت مع ارتفاع قيمة العقار.", tip: "احسب صافي الإيجار بعد الصيانة والضرائب قبل الشراء." },
      { id: "micro_service", icon: "⚙️", title: "مشروع خدمي صغير أو تأجير معدات", risk: "mid", riskLabel: "🟡 تدفق نقدي يومي", minCap: 3000000, rateLow: 20, rateHigh: 36, desc: "مشاريع ذات طلب مستمر مثل تأجير معدات عمل/تصوير، ماكينة قهوة، أو خدمات صيانة سريعة بدوران رأس مال سريع.", tip: "الموقع والإدارة اليومية هما سر استمرارية الربح." },
      { id: "digital_assets", icon: "💻", title: "أصول رقمية ومهارات مدرة للدخل", risk: "skill", riskLabel: "🟣 رقمي / بأقل رأس مال", minCap: 250000, rateLow: 25, rateHigh: 60, desc: "تطوير مهارة عالية الطلب (برمجة، تصميم، إعلانات ممولة، متجر منتجات رقمية أو دورات) تحقق دخلاً شهرياً بهامش ربح عالٍ.", tip: "الاستثمار بتعلم مهارة أو أداة عمل غالباً يحقق أعلى عائد مقارنة برأس المال." }
    ];
    function syncInvestFromMyData() {
      const m = getMonthRead(currentMonth);
      const inc = m.salary + m.incentive + m.extra;
      const sp = m.transactions.reduce((s, t) => s + t.amount, 0);
      const surplus = Math.max(0, inc - sp);
      const savedGoals = state.goals.reduce((s, g) => s + g.saved, 0);
      document.getElementById("inv-capital").value = savedGoals > 0 ? savedGoals : Math.max(1000000, surplus * 6);
      document.getElementById("inv-monthly").value = surplus > 0 ? surplus : 250000;
      renderInvestModal();
      showToast("تمت تعبئة الأرقام من فائضك ومدخراتك الحالية ✓");
    }
    function openInvestModal() {
      const capEl = document.getElementById("inv-capital");
      if (!capEl.dataset.touched) {
        const m = getMonthRead(currentMonth);
        const surplus = Math.max(0, (m.salary + m.incentive + m.extra) - m.transactions.reduce((s, t) => s + t.amount, 0));
        const savedGoals = state.goals.reduce((s, g) => s + g.saved, 0);
        if (savedGoals > 0) capEl.value = savedGoals;
        if (surplus > 0) document.getElementById("inv-monthly").value = surplus;
        capEl.dataset.touched = "1";
      }
      renderInvestModal();
      openDialog("invest-modal");
    }
    function setInvestRiskFilter(r) {
      investRiskFilter = r;
      document.querySelectorAll("#inv-risk-tabs .subtab-btn").forEach(b => b.classList.toggle("active", b.dataset.risk === r));
      renderInvestModal();
    }
    function renderInvestModal() {
      const cap = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inv-capital").value)));
      const monthly = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inv-monthly").value)));
      const years = Math.max(1, Math.round(parseFlexNumber(document.getElementById("inv-years").value)) || 3);

      // Emergency fund readiness check
      const m = getMonthRead(currentMonth);
      const essSpent = m.transactions.filter(t => t.type === "essential").reduce((s, t) => s + t.amount, 0) || m.transactions.reduce((s, t) => s + t.amount, 0);
      const emergencyTarget = essSpent * 3;
      const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
      const readyBox = document.getElementById("invest-readiness-box");
      if (emergencyTarget > 0) {
        const ok = (savedTotal + cap) >= emergencyTarget;
        readyBox.innerHTML = `<div class="between wrap"><span style="font-weight:700;font-size:12px">${ok ? "✅ جاهزيتك المالية ممتازة للاستثمار" : "🛡️ نصيحة أمان قبل الاستثمار"}</span><span class="pill ${ok ? "pill-ok" : "pill-warn"} tabular">احتياطي الطوارئ المقترح (3 أشهر): ${fmtIQD(emergencyTarget)}</span></div><p class="muted">${ok ? "لديك غطاء مالي جيد يتيح لك توجيه الفائض الشهري إلى أصول مدرة للدخل بالتدريج." : "يفضّل تخصيص جزء من فائضك الشهري لبناء صندوق طوارئ أولاً، والبدء باستثمارات منخفضة المخاطرة."}</p>`;
      } else {
        readyBox.innerHTML = `<p class="muted">💡 أدخل رأس المال والإضافة الشهرية أدناه لمعرفة العائد الشهري والسنوي التقديري لكل فرصة استثمارية.</p>`;
      }

      // Compound growth simulation (10% annual benchmark)
      const rate = 0.10, monthsTotal = years * 12, rMonth = rate / 12;
      const yearlyPoints = [{ yr: 0, deposited: cap, total: cap }];
      let bal = cap, dep = cap;
      for (let mo = 1; mo <= monthsTotal; mo++) {
        bal = bal * (1 + rMonth) + monthly;
        dep += monthly;
        if (mo % 12 === 0) yearlyPoints.push({ yr: mo / 12, deposited: Math.round(dep), total: Math.round(bal) });
      }
      const finalTotal = yearlyPoints[yearlyPoints.length - 1].total;
      const finalProfit = Math.max(0, finalTotal - dep);
      const estMonthlyPassive = Math.round((finalTotal * rate) / 12);
      document.getElementById("inv-proj-summary").textContent = `إيداعاتك: ${fmtIQD(dep)} • القيمة المتوقعة بعد ${years} سنوات: ${fmtIQD(finalTotal)} (أرباح تقريبية +${fmtIQD(finalProfit)})`;
      document.getElementById("inv-monthly-passive").textContent = `دخل شهري تقديري: ${fmtIQD(estMonthlyPassive)}/شهر`;
      renderInvestGrowthChart(yearlyPoints);

      // Render filtered investment cards
      const list = INVEST_IDEAS.filter(it => investRiskFilter === "all" || it.risk === investRiskFilter);
      document.getElementById("invest-cards-list").innerHTML = list.map(it => {
        const avgRate = (it.rateLow + it.rateHigh) / 200;
        const baseCap = Math.max(cap, it.minCap);
        const estMonth = Math.round((baseCap * avgRate) / 12);
        const estYear = Math.round(baseCap * avgRate);
        const fitsCap = cap >= it.minCap;
        const riskCls = it.risk === "low" ? "risk-low" : (it.risk === "mid" ? "risk-mid" : "risk-skill");
        return `<div class="invest-card">
          <div class="between">
            <span style="font-size:20px">${it.icon}</span>
            <span class="pill ${riskCls}" style="font-size:11px">${it.riskLabel}</span>
          </div>
          <p style="font-weight:800;font-size:13.5px">${escapeHtml(it.title)}</p>
          <p class="muted" style="line-height:1.45">${escapeHtml(it.desc)}</p>
          <div class="subcard col" style="gap:4px;padding:8px 10px;font-size:11.5px">
            <div class="between"><span class="muted">العائد السنوي التقديري:</span><strong class="tabular">${it.rateLow}% – ${it.rateHigh}%</strong></div>
            <div class="between"><span class="muted">رأس مال مقترح للبدء:</span><strong class="tabular" style="color:${fitsCap ? "var(--success)" : "var(--warning)"}">${fmtIQD(it.minCap)} ${fitsCap ? "✓" : ""}</strong></div>
            <div class="between"><span class="muted">دخل شهري تقديري (${fmtShort(baseCap)}):</span><strong class="tabular" style="color:var(--primary)">~${fmtIQD(estMonth)}/شهر</strong></div>
            <div class="between"><span class="muted">عائد سنوي تقديري:</span><strong class="tabular">~${fmtIQD(estYear)}/سنة</strong></div>
          </div>
          <p class="muted" style="font-size:11px">💡 ${escapeHtml(it.tip)}</p>
          <button type="button" onclick="addInvestAsGoal('${it.id}')" class="btn btn-outline" style="margin-top:auto">+ أضف كهدف توفير للبدء</button>
        </div>`;
      }).join("");
    }
    function renderInvestGrowthChart(pts) {
      const el = document.getElementById("inv-growth-chart");
      const maxV = Math.max(...pts.map(p => p.total), 1);
      const w = 520, h = 128, padL = 16, padR = 16, padT = 14, padB = 24, plotH = h - padT - padB;
      const stepX = (w - padL - padR) / Math.max(1, pts.length - 1);
      const totPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${(padL + i * stepX).toFixed(1)},${(padT + plotH - (p.total / maxV) * plotH).toFixed(1)}`).join(" ");
      const depPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${(padL + i * stepX).toFixed(1)},${(padT + plotH - (p.deposited / maxV) * plotH).toFixed(1)}`).join(" ");
      const areaPath = `${totPath} L${(padL + (pts.length - 1) * stepX).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
      const labels = pts.map((p, i) => `<text x="${(padL + i * stepX).toFixed(1)}" y="${h - 6}" text-anchor="middle" fill="var(--muted)" font-size="11">${p.yr === 0 ? "الآن" : `س${p.yr}`}</text>`).join("");
      const dots = pts.map((p, i) => `<circle cx="${(padL + i * stepX).toFixed(1)}" cy="${(padT + plotH - (p.total / maxV) * plotH).toFixed(1)}" r="3.8" fill="var(--primary)" stroke="var(--surface)" stroke-width="1.5"><title>السنة ${p.yr}: ${fmtIQD(p.total)}</title></circle>`).join("");
      el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:280px;height:128px">
        <defs><linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--primary)" stop-opacity="0.30"/><stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02"/></linearGradient></defs>
        <path d="${areaPath}" fill="url(#invGrad)"/>
        <path d="${depPath}" fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="4 3"/>
        <path d="${totPath}" fill="none" stroke="var(--primary)" stroke-width="2.5"/>
        ${dots}${labels}
      </svg>`;
    }
    function addInvestAsGoal(ideaId) {
      const it = INVEST_IDEAS.find(x => x.id === ideaId);
      if (!it) return;
      const cap = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inv-capital").value)));
      state.goals.push({
        id: genId("goal"),
        name: `استثمار: ${it.title}`,
        icon: it.icon,
        color: "#0f766e",
        target: Math.max(it.minCap, cap),
        saved: 0,
        deadline: "",
        history: []
      });
      saveState();
      closeDialog("invest-modal");
      switchTab("finance");
      switchFinanceSub("goals");
      showToast(`تمت إضافة «${it.title}» إلى أهداف التوفير 🎯`);
    }

    function filterCategoryAndGo(catId) { document.getElementById("tx-filter-cat").value = catId; document.getElementById("tx-filter-type").value = "all"; switchTab("transactions"); }
    function filterMicroAndGo() { document.getElementById("tx-filter-cat").value = "all"; document.getElementById("tx-filter-type").value = "micro"; switchTab("transactions"); }
    function clearTxFilters() {
      document.getElementById("tx-search").value = "";
      document.getElementById("tx-filter-cat").value = "all";
      document.getElementById("tx-filter-type").value = "all";
      document.getElementById("tx-sort").value = "date_desc";
      const allChk = document.getElementById("tx-search-all-months");
      if (allChk) allChk.checked = false;
      renderTransactions();
    }

    // =========================================================================
    // TAB 2: TRANSACTIONS & TAB 3: BUDGETS
    // =========================================================================
    function renderTransactions() {
      const allMonths = !!document.getElementById("tx-search-all-months")?.checked;
      const q = normalizeArabic(document.getElementById("tx-search").value || "");
      const fCat = document.getElementById("tx-filter-cat").value, fType = document.getElementById("tx-filter-type").value, sort = document.getElementById("tx-sort").value;
      const microLimit = state.settings.microLimit;

      let sourceTxs = [];
      if (allMonths) {
        const keys = Object.keys(state.months || {}).sort().reverse();
        keys.forEach(mk => {
          const mm = state.months[mk];
          if (mm && Array.isArray(mm.transactions)) {
            mm.transactions.forEach(t => sourceTxs.push({ ...t, _mk: mk }));
          }
        });
      } else {
        const m = getMonthRead(currentMonth);
        sourceTxs = m.transactions.map(t => ({ ...t, _mk: currentMonth }));
      }

      const filtered = sourceTxs.filter(t => {
        const cat = getCategory(t.category);
        if (fCat !== "all" && t.category !== fCat) return false;
        if (fType === "essential" && t.type !== "essential") return false;
        if (fType === "luxury" && t.type !== "luxury") return false;
        if (fType === "micro" && t.amount > microLimit) return false;
        if (fType === "mismatch" && t.type === cat.defaultType) return false;
        if (q && !normalizeArabic(`${t.note} ${cat.name} ${t.amount} ${t.date} ${formatMonthLabel(t._mk)} ${t.approvedFrom || ""}`).includes(q)) return false;
        return true;
      });
      filtered.sort((a, b) => sort === "date_desc" ? (b.date.localeCompare(a.date) || b.createdAt - a.createdAt) : sort === "date_asc" ? (a.date.localeCompare(b.date) || a.createdAt - b.createdAt) : sort === "amount_desc" ? b.amount - a.amount : a.amount - b.amount);
      document.getElementById("btn-clear-filters").classList.toggle("hidden", !(q || fCat !== "all" || fType !== "all" || allMonths));
      document.getElementById("tx-summary-count").textContent = allMonths
        ? `عرض ${filtered.length} من أصل ${sourceTxs.length} عملية (كل الأشهر)`
        : `عرض ${filtered.length} من أصل ${sourceTxs.length} عملية`;
      document.getElementById("tx-summary-total").textContent = `المجموع: ${fmtIQD(filtered.reduce((s, t) => s + t.amount, 0))}`;

      const list = document.getElementById("tx-list");
      if (!filtered.length) { list.innerHTML = `<div class="card" style="text-align:center;padding:28px"><p style="font-weight:700">لا توجد عمليات مطابقة</p><p class="muted" style="margin-top:4px">${sourceTxs.length ? "جرّب مسح الفلاتر." : "أضف أول عملية صرف لهذا الشهر."}</p></div>`; return; }
      list.innerHTML = filtered.map(t => {
        const cat = getCategory(t.category), mismatch = t.type !== cat.defaultType, isMicro = t.amount <= microLimit;
        const monthBadge = allMonths ? `<span class="pill" style="background:var(--primary-soft);color:var(--primary)">📅 ${escapeHtml(formatMonthLabel(t._mk))}</span>` : "";
        return `<div class="tx-item"><div class="row min-w-0"><div class="icon-box" style="background:${cat.color}22">${cat.icon}</div><div class="min-w-0"><div class="row wrap" style="gap:6px"><strong class="truncate">${escapeHtml(t.note || cat.name)}</strong>${monthBadge}<span class="pill">${t.type === "essential" ? "أساسي" : "كماليات"}</span>${isMicro ? `<span class="pill">نثريات</span>` : ""}${t.approvedFrom ? `<span class="pill">💐 ${escapeHtml(t.approvedFrom)}</span>` : ""}${mismatch ? `<span class="pill pill-warn">⚠️ تعارض نوع</span>` : ""}</div><p class="muted truncate" style="margin-top:2px">${escapeHtml(cat.name)} • <span class="tabular">${t.date}</span></p></div></div><div class="row" style="flex-shrink:0"><strong class="tabular secret-num">${fmtIQD(t.amount)}</strong><button onclick="openTxModal('${t.id}','${t._mk}')" class="btn-ghost" title="تعديل">✏️</button><button onclick="deleteTransaction('${t.id}','${t._mk}')" class="btn-ghost" title="حذف">🗑️</button></div></div>`;
      }).join("");
    }

    function renderBudgets() {
      document.getElementById("budgets-month-name").textContent = formatMonthLabel(currentMonth);
      const m = getMonthRead(currentMonth), income = m.salary + m.incentive + m.extra;
      const catTotals = {}; m.transactions.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount; });
      const totalBudget = state.categories.reduce((s, c) => s + getCategoryBudget(c.id, currentMonth), 0);
      const totalSpent = m.transactions.reduce((s, t) => s + t.amount, 0), diff = income - totalBudget;

      document.getElementById("budget-strip").innerHTML = `<div class="row wrap" style="gap:16px"><span>المخطط: <strong class="tabular secret-num">${fmtIQD(totalBudget)}</strong></span><span>المصروف: <strong class="tabular secret-num">${fmtIQD(totalSpent)}</strong></span><span>الدخل: <strong class="tabular secret-num">${fmtIQD(income)}</strong></span></div><strong class="tabular secret-num" style="color:${diff < 0 ? "var(--error)" : "var(--success)"}">${diff < 0 ? `⚠️ عجز مخطط: ${fmtIQD(Math.abs(diff))}` : `✅ فائض مخطط: ${fmtIQD(diff)}`}</strong>`;

      document.getElementById("budgets-grid").innerHTML = state.categories.map(c => {
        const spent = catTotals[c.id] || 0, budget = getCategoryBudget(c.id, currentMonth);
        const hasBudget = budget > 0;
        const pct = hasBudget ? Math.round((spent / budget) * 100) : 0;
        const rem = budget - spent;
        const isOver = hasBudget && spent > budget;
        const barColor = isOver ? "var(--error)" : (hasBudget && pct >= 85) ? "var(--warning)" : c.color;
        const statusTxt = !hasBudget
          ? `<strong style="color:var(--muted)">بدون سقف محدد</strong>`
          : isOver
          ? `<strong style="color:var(--error)">تجاوز ${fmtIQD(Math.abs(rem))}</strong>`
          : `<strong style="color:var(--muted)">باقي ${fmtIQD(rem)} (${pct}%)</strong>`;
        return `<div class="card col"><div class="between"><div class="row min-w-0"><span class="icon-box" style="background:${c.color}22">${c.icon}</span><div class="min-w-0"><div class="row" style="gap:6px"><h3 class="truncate">${escapeHtml(c.name)}</h3><span class="pill">${c.defaultType === "essential" ? "أساسي" : "كماليات"}</span></div><p class="muted">${isBudgetOverridden(c.id, currentMonth) ? "ميزانية مخصصة لهذا الشهر" : "الميزانية الافتراضية"}</p></div></div><button onclick="openCatModal('${c.id}')" class="btn btn-outline">تعديل</button></div><div class="progress-track"><div class="progress-fill" style="width:${hasBudget ? Math.min(100, pct) : (spent > 0 ? 100 : 0)}%;background:${barColor}"></div></div><div class="between tabular secret-num" style="font-size:12px"><span>المصروف: <strong>${fmtIQD(spent)}</strong>${hasBudget ? ` / ${fmtIQD(budget)}` : ""}</span>${statusTxt}</div></div>`;
      }).join("");
    }

    // =========================================================================
    // TAB 4: MONTH-TO-MONTH COMPARISON (NEW!)
    // =========================================================================
    let cmpMonthAManual = false;
    let cmpMonthBManual = false;
    function onCompareMonthChange(which) {
      if (which === "a") cmpMonthAManual = true;
      else if (which === "b") cmpMonthBManual = true;
      renderCompare();
    }
    function renderCompare() {
      const inpA = document.getElementById("cmp-month-a");
      const inpB = document.getElementById("cmp-month-b");
      if (!cmpMonthAManual || !/^\d{4}-\d{2}$/.test(inpA.value || "")) inpA.value = currentMonth;
      if (!cmpMonthBManual || !/^\d{4}-\d{2}$/.test(inpB.value || "")) inpB.value = shiftMonthKey(inpA.value, -1);
      const mkA = inpA.value, mkB = inpB.value;
      const mA = getMonthRead(mkA), mB = getMonthRead(mkB);

      document.getElementById("cmp-lbl-a").textContent = formatMonthLabel(mkA);
      document.getElementById("cmp-lbl-b").textContent = formatMonthLabel(mkB);

      const calc = (m) => {
        const inc = m.salary + m.incentive + m.extra;
        const spent = m.transactions.reduce((s, t) => s + t.amount, 0);
        const lux = m.transactions.filter(t => t.type === "luxury").reduce((s, t) => s + t.amount, 0);
        return { inc, spent, rem: inc - spent, lux, count: m.transactions.length };
      };
      const a = calc(mA), b = calc(mB);

      const diffTag = (vA, vB, lowerIsBetter) => {
        const d = vA - vB;
        if (d === 0) return `<span class="muted">متساوي (0%)</span>`;
        const pct = vB > 0 ? Math.round((Math.abs(d) / vB) * 100) : null;
        const good = lowerIsBetter ? d < 0 : d > 0;
        const arrow = d > 0 ? "▲" : "▼";
        return `<span class="tabular secret-num" style="color:${good ? "var(--success)" : "var(--error)"};font-weight:700;font-size:12px">${arrow} ${fmtShort(Math.abs(d))}${pct !== null ? ` (${pct}%)` : ""}</span>`;
      };

      const cards = [
        { title: "إجمالي الدخل", vA: a.inc, vB: b.inc, lower: false },
        { title: "إجمالي الصرف", vA: a.spent, vB: b.spent, lower: true },
        { title: "صافي المتبقي", vA: a.rem, vB: b.rem, lower: false },
        { title: "صرف الكماليات", vA: a.lux, vB: b.lux, lower: true }
      ];
      document.getElementById("cmp-kpi-grid").innerHTML = cards.map(c => `
        <div class="card col" style="gap:6px">
          <span class="muted">${c.title}</span>
          <p class="tabular secret-num" style="font-size:17px;font-weight:800">${fmtIQD(c.vA)}</p>
          <p class="muted tabular secret-num">مقابل ${fmtIQD(c.vB)}</p>
          <div>${diffTag(c.vA, c.vB, c.lower)}</div>
        </div>`).join("");

      const mapA = {}, mapB = {};
      mA.transactions.forEach(t => { mapA[t.category] = (mapA[t.category] || 0) + t.amount; });
      mB.transactions.forEach(t => { mapB[t.category] = (mapB[t.category] || 0) + t.amount; });

      const rows = state.categories.map(c => ({
        cat: c, valA: mapA[c.id] || 0, valB: mapB[c.id] || 0, diff: (mapA[c.id] || 0) - (mapB[c.id] || 0)
      })).filter(r => r.valA > 0 || r.valB > 0).sort((x, y) => Math.max(y.valA, y.valB) - Math.max(x.valA, x.valB));

      const insBox = document.getElementById("cmp-insights");
      if (rows.length && (a.spent > 0 || b.spent > 0)) {
        const biggestUp = [...rows].sort((x, y) => y.diff - x.diff)[0];
        const biggestSave = [...rows].sort((x, y) => x.diff - y.diff)[0];
        insBox.classList.remove("hidden");
        insBox.innerHTML = `
          <h3>💡 خلاصة المقارنة الذكية</h3>
          <div class="row wrap" style="gap:12px;font-size:12px">
            ${biggestUp && biggestUp.diff > 0 ? `<span class="pill">🔺 أكبر زيادة: ${biggestUp.cat.icon} ${escapeHtml(biggestUp.cat.name)} (+${fmtShort(biggestUp.diff)})</span>` : ""}
            ${biggestSave && biggestSave.diff < 0 ? `<span class="pill pill-ok">🔻 أكبر توفير: ${biggestSave.cat.icon} ${escapeHtml(biggestSave.cat.name)} (−${fmtShort(Math.abs(biggestSave.diff))})</span>` : ""}
            <span class="pill">🧾 عدد العمليات: ${a.count} مقابل ${b.count}</span>
          </div>`;
      } else {
        insBox.classList.add("hidden");
      }

      const maxCat = Math.max(...rows.flatMap(r => [r.valA, r.valB]), 1);
      const list = document.getElementById("cmp-categories-list");
      if (!rows.length) {
        list.innerHTML = `<p class="muted" style="text-align:center;padding:24px">لا توجد مصاريف مسجلة في هذين الشهرين للمقارنة. جرّب اختيار شهرين يحتويان على بيانات.</p>`;
        return;
      }
      list.innerHTML = rows.map(r => {
        const wA = Math.round((r.valA / maxCat) * 100);
        const wB = Math.round((r.valB / maxCat) * 100);
        return `
          <div class="cmp-bar-row">
            <div class="between wrap">
              <strong style="font-size:13px">${r.cat.icon} ${escapeHtml(r.cat.name)}</strong>
              <div>${diffTag(r.valA, r.valB, true)}</div>
            </div>
            <div class="col" style="gap:4px">
              <div class="row" style="gap:8px;font-size:12px">
                <span class="muted" style="width:92px;flex-shrink:0">${shortMonthLabel(mkA)} ${mkA.slice(0, 4)}</span>
                <div class="progress-track" style="flex:1"><div class="progress-fill" style="width:${wA}%;background:var(--primary)"></div></div>
                <strong class="tabular secret-num" style="width:88px;text-align:left">${fmtShort(r.valA)}</strong>
              </div>
              <div class="row" style="gap:8px;font-size:12px">
                <span class="muted" style="width:92px;flex-shrink:0">${shortMonthLabel(mkB)} ${mkB.slice(0, 4)}</span>
                <div class="progress-track" style="flex:1"><div class="progress-fill" style="width:${wB}%;background:var(--gold)"></div></div>
                <strong class="tabular secret-num" style="width:88px;text-align:left">${fmtShort(r.valB)}</strong>
              </div>
            </div>
          </div>`;
      }).join("");
    }

    // =========================================================================
    // TAB 5: SAVINGS GOALS, DEBTS & RECURRING (NEW!)
    // =========================================================================
    function renderFinance() {
      if (currentFinanceSub === "goals") renderGoals();
      else if (currentFinanceSub === "debts") renderDebts();
      else renderRecurring();
    }

    function renderGoals() {
      const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
      const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
      const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
      document.getElementById("goals-summary").innerHTML = `
        <div class="row wrap" style="gap:16px">
          <span>إجمالي المدخرات: <strong class="tabular secret-num" style="color:var(--success)">${fmtIQD(totalSaved)}</strong></span>
          <span>إجمالي الأهداف: <strong class="tabular secret-num">${fmtIQD(totalTarget)}</strong></span>
        </div>
        <span class="pill pill-ok">الإنجاز العام: ${overallPct}%</span>`;

      const grid = document.getElementById("goals-grid");
      if (!state.goals.length) {
        grid.innerHTML = `<div class="card muted" style="text-align:center;padding:28px;grid-column:1/-1">لا توجد أهداف ادخار بعد. أضف هدفك الأول لتتابع تقدمك شهرياً!</div>`;
        return;
      }
      grid.innerHTML = state.goals.map(g => {
        const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
        const rem = Math.max(0, g.target - g.saved);
        let monthlyHint = "";
        let deadlineTxt = "بدون موعد محدد";
        if (g.deadline && isValidDateISO(g.deadline)) {
          deadlineTxt = `الهدف: ${g.deadline}`;
          if (rem > 0) {
            const [dy, dm, dd] = g.deadline.split("-").map(Number);
            const targetDt = new Date(dy, dm - 1, dd, 23, 59, 59);
            const diffDays = Math.ceil((targetDt - new Date()) / (1000 * 60 * 60 * 24));
            if (diffDays <= 0) {
              monthlyHint = `⏰ تجاوز الموعد`;
            } else {
              const monthsLeft = Math.max(1, Math.ceil(diffDays / 30));
              monthlyHint = `المطلوب شهرياً: ${fmtShort(rem / monthsLeft)} (${monthsLeft} شهر)`;
            }
          }
        }
        return `
          <div class="card col">
            <div class="between">
              <div class="row min-w-0">
                <span class="icon-box" style="background:${g.color}22">${escapeHtml(g.icon)}</span>
                <div class="min-w-0">
                  <h3 class="truncate">${escapeHtml(g.name)}</h3>
                  <p class="muted">${deadlineTxt}${monthlyHint ? ` • ${monthlyHint}` : ""}</p>
                </div>
              </div>
              <span class="pill ${pct >= 100 ? "pill-ok" : ""}">${pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${g.color}"></div></div>
            <div class="between tabular secret-num" style="font-size:12px">
              <span>المدخر: <strong>${fmtIQD(g.saved)}</strong> / ${fmtIQD(g.target)}</span>
              <span class="muted">${rem === 0 ? "🎉 مكتمل!" : `باقي ${fmtIQD(rem)}`}</span>
            </div>
            <div class="between divider wrap">
              <div class="row" style="gap:6px">
                <button onclick="openGoalMoveModal('${g.id}','deposit')" class="btn btn-primary">+ إيداع</button>
                <button onclick="openGoalMoveModal('${g.id}','withdraw')" class="btn btn-outline">− سحب</button>
              </div>
              <div class="row" style="gap:4px">
                <button onclick="openGoalModal('${g.id}')" class="btn-ghost">تعديل</button>
                <button onclick="deleteGoal('${g.id}')" class="btn-danger">حذف</button>
              </div>
            </div>
          </div>`;
      }).join("");
    }

    function openGoalModal(id) {
      document.getElementById("goal-id").value = id || "";
      if (id) {
        const g = state.goals.find(x => x.id === id); if (!g) return;
        document.getElementById("goal-modal-title").textContent = "تعديل هدف الادخار";
        document.getElementById("goal-icon").value = g.icon; document.getElementById("goal-name").value = g.name;
        document.getElementById("goal-target").value = g.target; document.getElementById("goal-saved").value = g.saved;
        document.getElementById("goal-deadline").value = g.deadline || ""; document.getElementById("goal-color").value = g.color;
      } else {
        document.getElementById("goal-modal-title").textContent = "🏦 هدف ادخار جديد";
        document.getElementById("goal-icon").value = "🎯"; document.getElementById("goal-name").value = "";
        document.getElementById("goal-target").value = 1000000; document.getElementById("goal-saved").value = 0;
        document.getElementById("goal-deadline").value = ""; document.getElementById("goal-color").value = "#0f766e";
      }
      openDialog("goal-modal");
    }
    function saveGoal(e) {
      e.preventDefault();
      const id = document.getElementById("goal-id").value;
      const name = document.getElementById("goal-name").value.trim();
      const target = Math.round(parseFlexNumber(document.getElementById("goal-target").value));
      const saved = Math.max(0, Math.round(parseFlexNumber(document.getElementById("goal-saved").value)));
      const rawDeadline = (document.getElementById("goal-deadline").value || "").trim();
      if (!name) { showToast("يرجى كتابة اسم هدف الادخار"); document.getElementById("goal-name").focus(); return; }
      if (!target || target <= 0) { showToast("يرجى إدخال المبلغ المستهدف بشكل صحيح"); document.getElementById("goal-target").focus(); return; }
      if (rawDeadline && !isValidDateISO(rawDeadline)) { showToast("يرجى إدخال تاريخ هدف صحيح"); document.getElementById("goal-deadline").focus(); return; }
      const obj = {
        icon: document.getElementById("goal-icon").value.trim() || "🎯",
        name,
        target,
        saved,
        deadline: rawDeadline,
        color: document.getElementById("goal-color").value || "#0f766e"
      };
      if (id) { const g = state.goals.find(x => x.id === id); if (g) Object.assign(g, obj); showToast("تم حفظ تعديلات الهدف والتاريخ بنجاح ✅"); }
      else { state.goals.push({ id: genId("goal"), ...obj, history: [] }); showToast("تمت إضافة هدف التوفير بنجاح ✅"); }
      saveState(); closeDialog("goal-modal"); renderAll();
    }
    function openGoalMoveModal(goalId, type) {
      const g = state.goals.find(x => x.id === goalId); if (!g) return;
      document.getElementById("gm-goal-id").value = goalId;
      document.getElementById("gm-type").value = type;
      document.getElementById("gm-title").textContent = type === "deposit" ? `إيداع في: ${g.name}` : `سحب من: ${g.name}`;
      document.getElementById("gm-amount").value = "";
      document.getElementById("gm-note").value = "";
      const logWrap = document.getElementById("gm-log-tx-wrap");
      const logChk = document.getElementById("gm-log-tx");
      if (logWrap) logWrap.classList.toggle("hidden", type !== "deposit");
      if (logChk) logChk.checked = false;
      openDialog("goal-move-modal");
    }
    function submitGoalMove(e) {
      e.preventDefault();
      const g = state.goals.find(x => x.id === document.getElementById("gm-goal-id").value); if (!g) return;
      const type = document.getElementById("gm-type").value;
      const amt = Math.round(parseFlexNumber(document.getElementById("gm-amount").value));
      if (!amt || amt <= 0) { showToast("يرجى إدخال المبلغ بشكل صحيح"); document.getElementById("gm-amount").focus(); return; }
      const noteTxt = document.getElementById("gm-note").value.trim();
      const todayIso = getLocalDateISO();
      g.saved = type === "deposit" ? g.saved + amt : Math.max(0, g.saved - amt);
      if (!Array.isArray(g.history)) g.history = [];
      g.history.push({ date: todayIso, amount: amt, type, note: noteTxt });
      let loggedTx = false;
      if (type === "deposit" && document.getElementById("gm-log-tx")?.checked) {
        const tm = getLocalMonthKey();
        const txDate = tm === currentMonth ? todayIso : `${currentMonth}-01`;
        const saveCat = state.categories.find(c => c.id === "saving" || c.id === "savings" || c.id === "misc") || state.categories[0];
        ensureMonthWrite(currentMonth).transactions.push({
          id: genId("tx"),
          amount: amt,
          category: saveCat.id,
          type: "essential",
          date: txDate,
          note: noteTxt ? `إيداع هدف: ${g.name} — ${noteTxt}` : `إيداع هدف: ${g.name}`,
          createdAt: Date.now()
        });
        loggedTx = true;
      }
      saveState(); closeDialog("goal-move-modal"); renderAll();
      showToast(type === "deposit" ? (loggedTx ? `تم إيداع ${fmtIQD(amt)} في الهدف وتسجيله بحركة الشهر ✅` : `تم إيداع ${fmtIQD(amt)} في الهدف`) : `تم سحب ${fmtIQD(amt)}`);
    }
    function deleteGoal(id) {
      const idx = state.goals.findIndex(g => g.id === id);
      if (idx < 0) return;
      const removed = clone(state.goals[idx]);
      state.goals.splice(idx, 1);
      saveState(); renderAll();
      showToast(`تم حذف الهدف «${removed.name}»`, () => {
        state.goals.splice(Math.min(idx, state.goals.length), 0, removed);
        saveState(); renderAll(); showToast("تم التراجع واستعادة الهدف ✅");
      });
    }

    function renderDebts() {
      const owe = state.debts.filter(d => d.direction === "owe");
      const owed = state.debts.filter(d => d.direction === "owed");
      const oweRem = owe.reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
      const owedRem = owed.reduce((s, d) => s + Math.max(0, d.total - d.paid), 0);
      const monthlyOwe = owe.filter(d => d.total > d.paid).reduce((s, d) => s + d.monthly, 0);

      document.getElementById("debts-summary").innerHTML = `
        <div class="card"><span class="muted">متبقي عليك (ديون وأقساط)</span><p class="kpi-val tabular secret-num" style="color:var(--error)">${fmtIQD(oweRem)}</p></div>
        <div class="card"><span class="muted">مجموع الأقساط الشهرية</span><p class="kpi-val tabular secret-num">${fmtIQD(monthlyOwe)}</p></div>
        <div class="card"><span class="muted">متبقي لك (عند الآخرين)</span><p class="kpi-val tabular secret-num" style="color:var(--success)">${fmtIQD(owedRem)}</p></div>`;

      const grid = document.getElementById("debts-grid");
      if (!state.debts.length) {
        grid.innerHTML = `<div class="card muted" style="text-align:center;padding:28px;grid-column:1/-1">لا توجد ديون أو أقساط مسجلة.</div>`;
        return;
      }
      grid.innerHTML = state.debts.map(d => {
        const rem = Math.max(0, d.total - d.paid);
        const pct = d.total > 0 ? Math.min(100, Math.round((d.paid / d.total) * 100)) : 100;
        const leftInst = d.monthly > 0 && rem > 0 ? Math.ceil(rem / d.monthly) : 0;
        const isOwe = d.direction === "owe";
        return `
          <div class="card col">
            <div class="between">
              <div class="min-w-0">
                <div class="row wrap" style="gap:6px">
                  <h3 class="truncate">${isOwe ? "📄" : "🤝"} ${escapeHtml(d.name)}</h3>
                  <span class="pill ${isOwe ? "pill-warn" : "pill-ok"}">${isOwe ? "عليّ" : "لي"}</span>
                </div>
                <p class="muted" style="margin-top:2px">
                  ${d.monthly ? `قسط شهري: ${fmtShort(d.monthly)} • يوم ${d.dueDay}` : "دفعات مرنة"}
                  ${leftInst ? ` • باقي ~${leftInst} قسط` : ""}
                </p>
              </div>
              <span class="pill ${rem === 0 ? "pill-ok" : ""}">${pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${rem === 0 ? "var(--success)" : (isOwe ? "var(--warning)" : "var(--primary)")}"></div></div>
            <div class="between tabular secret-num" style="font-size:12px">
              <span>المدفوع: <strong>${fmtIQD(d.paid)}</strong> / ${fmtIQD(d.total)}</span>
              <strong style="color:${rem === 0 ? "var(--success)" : "var(--error)"}">${rem === 0 ? "✅ مسدّد بالكامل" : `متبقي ${fmtIQD(rem)}`}</strong>
            </div>
            ${d.note ? `<p class="muted">${escapeHtml(d.note)}</p>` : ""}
            <div class="between divider wrap">
              ${rem > 0 ? `<button onclick="openDebtPayModal('${d.id}')" class="btn btn-primary">✓ تسجيل دفعة${d.monthly ? ` (${fmtShort(Math.min(d.monthly, rem))})` : ""}</button>` : `<span class="muted">تم التسديد 🎉</span>`}
              <div class="row" style="gap:4px">
                <button onclick="openDebtModal('${d.id}')" class="btn-ghost">تعديل</button>
                <button onclick="deleteDebt('${d.id}')" class="btn-danger">حذف</button>
              </div>
            </div>
          </div>`;
      }).join("");
    }

    function openDebtModal(id) {
      document.getElementById("debt-id").value = id || "";
      if (id) {
        const d = state.debts.find(x => x.id === id); if (!d) return;
        document.getElementById("debt-modal-title").textContent = "تعديل قسط / دين";
        document.getElementById("debt-name").value = d.name;
        const dirEl = document.querySelector(`input[name="debt-dir"][value="${d.direction === "owed" ? "owed" : "owe"}"]`);
        if (dirEl) dirEl.checked = true;
        document.getElementById("debt-total").value = d.total; document.getElementById("debt-paid").value = d.paid;
        document.getElementById("debt-monthly").value = d.monthly; document.getElementById("debt-day").value = d.dueDay;
        document.getElementById("debt-note").value = d.note || "";
      } else {
        document.getElementById("debt-modal-title").textContent = "💳 قسط / دين جديد";
        document.getElementById("debt-name").value = "";
        const dirEl = document.querySelector('input[name="debt-dir"][value="owe"]');
        if (dirEl) dirEl.checked = true;
        document.getElementById("debt-total").value = ""; document.getElementById("debt-paid").value = 0;
        document.getElementById("debt-monthly").value = 0; document.getElementById("debt-day").value = 1;
        document.getElementById("debt-note").value = "";
      }
      openDialog("debt-modal");
    }
    function saveDebt(e) {
      e.preventDefault();
      const id = document.getElementById("debt-id").value;
      const name = document.getElementById("debt-name").value.trim();
      const total = Math.max(0, Math.round(parseFlexNumber(document.getElementById("debt-total").value)));
      const rawPaid = Math.max(0, Math.round(parseFlexNumber(document.getElementById("debt-paid").value)));
      if (!name) { showToast("يرجى كتابة اسم الدين أو القسط"); document.getElementById("debt-name").focus(); return; }
      if (!total || total <= 0) { showToast("يرجى إدخال إجمالي المبلغ بشكل صحيح"); document.getElementById("debt-total").focus(); return; }
      const clampedPaid = Math.min(total, rawPaid);
      const obj = {
        name,
        direction: document.querySelector('input[name="debt-dir"]:checked')?.value || "owe",
        total,
        paid: clampedPaid,
        monthly: Math.max(0, Math.round(parseFlexNumber(document.getElementById("debt-monthly").value))),
        dueDay: Math.min(31, Math.max(1, Math.round(parseFlexNumber(document.getElementById("debt-day").value)) || 1)),
        note: document.getElementById("debt-note").value.trim()
      };
      if (id) { const d = state.debts.find(x => x.id === id); if (d) Object.assign(d, obj); showToast(rawPaid > total ? "تم التحديث وضبط المدفوع لحد الإجمالي ✅" : "تم تحديث السجل ✅"); }
      else { state.debts.push({ id: genId("debt"), ...obj, history: [] }); showToast(rawPaid > total ? "تمت الإضافة وضبط المدفوع لحد الإجمالي ✅" : "تمت إضافة الالتزام ✅"); }
      saveState(); closeDialog("debt-modal"); renderAll();
    }
    function openDebtPayModal(debtId) {
      const d = state.debts.find(x => x.id === debtId); if (!d) return;
      const rem = Math.max(0, d.total - d.paid);
      document.getElementById("dp-debt-id").value = debtId;
      document.getElementById("dp-title").textContent = `تسجيل دفعة: ${d.name}`;
      document.getElementById("dp-amount").value = d.monthly ? Math.min(d.monthly, rem) : rem;
      document.getElementById("dp-date").value = getLocalDateISO();
      document.getElementById("dp-log-tx-wrap").classList.toggle("hidden", d.direction !== "owe");
      document.getElementById("dp-log-tx").checked = d.direction === "owe";
      openDialog("debt-pay-modal");
    }
    function submitDebtPayment(e) {
      e.preventDefault();
      const d = state.debts.find(x => x.id === document.getElementById("dp-debt-id").value); if (!d) return;
      const rem = Math.max(0, d.total - d.paid);
      if (rem <= 0) { showToast("هذا الالتزام مسدّد بالكامل بالفعل ✅"); closeDialog("debt-pay-modal"); return; }
      const rawAmt = Math.max(0, Math.round(parseFlexNumber(document.getElementById("dp-amount").value)));
      const date = (document.getElementById("dp-date").value || "").trim();
      if (!rawAmt || rawAmt <= 0) { showToast("يرجى إدخال مبلغ الدفعة بشكل صحيح"); document.getElementById("dp-amount").focus(); return; }
      if (!isValidDateISO(date)) { showToast("يرجى تحديد تاريخ دفعة صحيح"); document.getElementById("dp-date").focus(); return; }
      const amt = Math.min(rawAmt, rem);
      d.paid = Math.min(d.total, d.paid + amt);
      if (!Array.isArray(d.history)) d.history = [];
      d.history.push({ date, amount: amt, note: "دفعة مسجلة" });
      if (d.direction === "owe" && document.getElementById("dp-log-tx").checked) {
        const mk = date.slice(0, 7);
        const debtCat = state.categories.find(c => c.id === "debt") || state.categories[0];
        ensureMonthWrite(mk).transactions.push({
          id: genId("tx"), amount: amt, category: debtCat.id, type: debtCat.defaultType, date, note: d.name, debtId: d.id, createdAt: Date.now()
        });
      }
      saveState(); closeDialog("debt-pay-modal"); renderAll();
      showToast(rawAmt > rem ? `تم تسجيل المتبقي فقط (${fmtIQD(amt)}) وإغلاق الدين ✅` : `تم تسجيل دفعة ${fmtIQD(amt)} بنجاح ✅`);
    }
    function deleteDebt(id) {
      const idx = state.debts.findIndex(d => d.id === id);
      if (idx < 0) return;
      const removed = clone(state.debts[idx]);
      state.debts.splice(idx, 1);
      saveState(); renderAll();
      showToast(`تم حذف «${removed.name}»`, () => {
        state.debts.splice(Math.min(idx, state.debts.length), 0, removed);
        saveState(); renderAll(); showToast("تم التراجع واستعادة السجل ✅");
      });
    }

    // Recurring
    function isRecurringApplied(rec, mk) {
      const m = getMonthRead(mk);
      const recTitle = String(rec.title || "").trim();
      return m.transactions.some(t =>
        (t.recurringId && t.recurringId === rec.id) ||
        (recTitle && t.note && t.note.trim() === recTitle)
      );
    }
    function getPendingRecurring(mk) { return state.recurring.filter(r => !isRecurringApplied(r, mk)); }
    function getClampedRecurringDate(mk, dayOfMonth) {
      const [yy, mm] = mk.split("-").map(Number);
      const maxDay = new Date(yy, mm, 0).getDate();
      const day = String(Math.min(maxDay, Math.max(1, Number(dayOfMonth) || 1))).padStart(2, "0");
      return `${mk}-${day}`;
    }
    function renderRecurring() {
      const list = document.getElementById("recurring-list");
      if (!state.recurring.length) { list.innerHTML = `<div class="card muted" style="text-align:center;padding:28px;grid-column:1/-1">لا توجد مصاريف ثابتة مسجلة.</div>`; return; }
      list.innerHTML = state.recurring.map(r => {
        const cat = getCategory(r.category), applied = isRecurringApplied(r, currentMonth);
        return `<div class="card between"><div class="row min-w-0"><span class="icon-box" style="background:${cat.color}22">${escapeHtml(cat.icon)}</span><div class="min-w-0"><p class="truncate" style="font-weight:700">${escapeHtml(r.title)}</p><p class="muted">${escapeHtml(cat.name)} • يوم ${r.dayOfMonth} من كل شهر</p><p class="tabular secret-num" style="font-weight:800;font-size:13px;margin-top:2px">${fmtIQD(r.amount)}</p></div></div><div class="col" style="align-items:flex-end;gap:6px;flex-shrink:0">${applied ? `<span class="pill pill-ok">✓ مضاف للشهر</span>` : `<button onclick="applySingleRecurring('${r.id}')" class="btn btn-primary">+ أضف لـ ${currentMonth}</button>`}<div class="row" style="gap:4px"><button onclick="openRecModal('${r.id}')" class="btn-ghost">تعديل</button><button onclick="deleteRecurring('${r.id}')" class="btn-danger">حذف</button></div></div></div>`;
      }).join("");
    }
    function applySingleRecurring(recId, targetMk) {
      const mk = (targetMk && isValidMonthKey(targetMk)) ? targetMk : currentMonth;
      const rec = state.recurring.find(r => r.id === recId); if (!rec || isRecurringApplied(rec, mk)) return;
      const m = ensureMonthWrite(mk), cat = getCategory(rec.category);
      m.transactions.push({ id: genId("tx"), amount: rec.amount, category: rec.category, type: cat.defaultType, date: getClampedRecurringDate(mk, rec.dayOfMonth), note: rec.title, recurringId: rec.id, createdAt: Date.now() });
      saveState(); renderAll(); showToast(`تمت إضافة «${rec.title}»`);
    }
    function applyAllRecurring() {
      const pending = getPendingRecurring(currentMonth); if (!pending.length) { showToast("كل الثوابت مضافة بالفعل"); return; }
      const m = ensureMonthWrite(currentMonth);
      pending.forEach((rec, i) => {
        const cat = getCategory(rec.category);
        m.transactions.push({ id: genId("tx") + i, amount: rec.amount, category: rec.category, type: cat.defaultType, date: getClampedRecurringDate(currentMonth, rec.dayOfMonth), note: rec.title, recurringId: rec.id, createdAt: Date.now() + i });
      });
      saveState(); renderAll(); showToast(`تمت إضافة ${pending.length} مصاريف ثابتة`);
    }

    // =========================================================================
    // TAB 6: SHARE APP & SPOUSE APPROVAL WORKFLOW (ZERO SERVER!)
    // =========================================================================
    function renderShare() {
      if (currentShareSub === "inbox") renderApprovalsInbox();
      else if (currentShareSub === "spouse") renderSpouseDrafts();
    }

    function encodeProposalCode(obj) {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      return "SARFIYATI_REQ:" + bytesToB64(bytes);
    }
    function decodeProposalCode(rawText) {
      const trimmed = String(rawText || "").trim();
      if (trimmed.startsWith("SARFIYATI_REQ:")) {
        const b64 = trimmed.slice("SARFIYATI_REQ:".length).replace(/\s+/g, "");
        return JSON.parse(new TextDecoder().decode(b64ToBytes(b64)));
      }
      // Also accept if someone pasted a full WhatsApp message containing SARFIYATI_REQ:...
      const match = trimmed.match(/SARFIYATI_REQ:([A-Za-z0-9+/=]+)/);
      if (match) return JSON.parse(new TextDecoder().decode(b64ToBytes(match[1])));
      return JSON.parse(trimmed);
    }

    function ingestProposalObj(obj) {
      if (!obj || obj.format !== "sarfiyati-proposal-v1" || !Array.isArray(obj.items) || !obj.items.length) {
        throw new Error("invalid-proposal");
      }
      const batch = {
        id: genId("req"),
        senderName: String(obj.senderName || "الزوجة"),
        receivedAt: new Date().toISOString(),
        items: obj.items.map(it => ({
          itemId: String(it.itemId || genId("pit")),
          amount: Math.max(0, Number(it.amount) || 0),
          category: String(it.category || (state.categories[0]?.id || "misc")),
          type: it.type === "luxury" ? "luxury" : (it.type === "essential" ? "essential" : (getCategory(it.category).defaultType || "essential")),
          date: isValidDateISO(it.date) ? String(it.date).trim() : (currentMonth + "-01"),
          note: String(it.note || ""),
          status: "pending"
        })).filter(it => it.amount > 0)
      };
      if (!batch.items.length) throw new Error("empty");
      state.pendingApprovals.unshift(batch);
      saveState();
      renderAll();
      showToast(`وصلت ${batch.items.length} صرفيات من «${batch.senderName}» بانتظار موافقتك`);
    }

    function importProposalFromText() {
      const inp = document.getElementById("proposal-paste-input");
      try {
        ingestProposalObj(decodeProposalCode(inp.value));
        inp.value = "";
      } catch {
        showToast("الكود غير صالح — تأكد من نسخ كود SARFIYATI_REQ بالكامل");
      }
    }
    function importProposalFromFile(e) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { ingestProposalObj(decodeProposalCode(String(r.result || "").replace(/^\uFEFF/, ""))); }
        catch { showToast("ملف المقترحات غير صالح"); }
        e.target.value = "";
      };
      r.onerror = () => { showToast("تعذّرت قراءة ملف المقترحات"); e.target.value = ""; };
      r.readAsText(f);
    }

    function renderApprovalsInbox() {
      const box = document.getElementById("approvals-list");
      const activeBatches = state.pendingApprovals.filter(b => b.items.some(i => i.status === "pending"));
      if (!activeBatches.length) {
        box.innerHTML = `<div class="card muted" style="text-align:center;padding:28px">صندوق الموافقات فارغ حالياً — أي صرفيات ترسلها زوجتك ستظهر هنا لمراجعتها والموافقة عليها.</div>`;
        return;
      }
      box.innerHTML = activeBatches.map(batch => {
        const pendingItems = batch.items.filter(i => i.status === "pending");
        const sum = pendingItems.reduce((s, i) => s + i.amount, 0);
        return `
          <div class="card col">
            <div class="between wrap">
              <div>
                <h3>💐 طلب من: ${escapeHtml(batch.senderName)} (${pendingItems.length} عمليات)</h3>
                <p class="muted tabular secret-num">الإجمالي المقترح: ${fmtIQD(sum)}</p>
              </div>
              <div class="row wrap">
                <button onclick="approveAllInBatch('${batch.id}')" class="btn btn-ok">✓ موافقة على الكل</button>
                <button onclick="rejectAllInBatch('${batch.id}')" class="btn btn-outline">✕ رفض الكل</button>
              </div>
            </div>
            <div class="col" style="gap:8px">
              ${pendingItems.map(it => {
                const cat = getCategory(it.category);
                return `
                  <div class="subcard between wrap">
                    <div class="row min-w-0">
                      <span class="icon-box" style="width:36px;height:36px;background:${cat.color}22">${cat.icon}</span>
                      <div class="min-w-0">
                        <strong class="truncate">${escapeHtml(it.note || cat.name)}</strong>
                        <p class="muted">${escapeHtml(cat.name)} • <span class="tabular">${it.date}</span> • <strong class="tabular secret-num" style="color:var(--text)">${fmtIQD(it.amount)}</strong></p>
                      </div>
                    </div>
                    <div class="row" style="gap:6px">
                      <button onclick="approveProposalItem('${batch.id}','${it.itemId}')" class="btn btn-ok">✓ موافقة</button>
                      <button onclick="editBeforeApprove('${batch.id}','${it.itemId}')" class="btn btn-outline">✏️ تعديل</button>
                      <button onclick="rejectProposalItem('${batch.id}','${it.itemId}')" class="btn-danger">✕ رفض</button>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </div>`;
      }).join("");
    }

    function approveProposalItem(batchId, itemId) {
      const b = state.pendingApprovals.find(x => x.id === batchId);
      const it = b?.items.find(x => x.itemId === itemId);
      if (!it || it.status !== "pending") return;
      const mk = it.date.slice(0, 7);
      ensureMonthWrite(mk).transactions.push({
        id: genId("tx"), amount: it.amount, category: it.category, type: it.type,
        date: it.date, note: it.note, createdAt: Date.now(), approvedFrom: b.senderName
      });
      it.status = "approved";
      cleanupEmptyBatches(); saveState(); renderAll();
      showToast(`تمت الموافقة وإضافة ${fmtIQD(it.amount)}`);
    }
    function editBeforeApprove(batchId, itemId) {
      const b = state.pendingApprovals.find(x => x.id === batchId);
      const it = b?.items.find(x => x.itemId === itemId);
      if (!it) return;
      populateCategorySelects();
      const form = document.getElementById("tx-form"); form.reset();
      document.getElementById("tx-id").value = "";
      document.getElementById("tx-approve-ref").value = `${batchId}|${itemId}`;
      document.getElementById("tx-modal-title").textContent = `مراجعة وتعديل قبل الموافقة (${b.senderName})`;
      document.getElementById("tx-submit-btn").textContent = "موافقة وحفظ";
      document.getElementById("tx-amount").value = it.amount;
      document.getElementById("tx-category").value = state.categories.some(c => c.id === it.category) ? it.category : state.categories[0].id;
      document.getElementById("tx-date").value = it.date;
      document.getElementById("tx-note").value = it.note;
      form.querySelector(`input[name="tx-type"][value="${it.type}"]`).checked = true;
      updateTxTypeHint();
      openDialog("tx-modal");
    }
    function rejectProposalItem(batchId, itemId) {
      const b = state.pendingApprovals.find(x => x.id === batchId);
      const it = b?.items.find(x => x.itemId === itemId);
      if (!it) return;
      it.status = "rejected";
      cleanupEmptyBatches(); saveState(); renderAll(); showToast("تم رفض العملية");
    }
    function approveAllInBatch(batchId) {
      const b = state.pendingApprovals.find(x => x.id === batchId); if (!b) return;
      let count = 0;
      b.items.filter(i => i.status === "pending").forEach((it, idx) => {
        ensureMonthWrite(it.date.slice(0, 7)).transactions.push({
          id: genId("tx") + idx, amount: it.amount, category: it.category, type: it.type,
          date: it.date, note: it.note, createdAt: Date.now() + idx, approvedFrom: b.senderName
        });
        it.status = "approved"; count++;
      });
      cleanupEmptyBatches(); saveState(); renderAll(); showToast(`تمت الموافقة على ${count} عمليات`);
    }
    function rejectAllInBatch(batchId) {
      state.pendingApprovals = state.pendingApprovals.filter(b => b.id !== batchId);
      saveState(); renderAll(); showToast("تم رفض الطلب بالكامل");
    }
    function cleanupEmptyBatches() {
      state.pendingApprovals = state.pendingApprovals.filter(b => b.items.some(i => i.status === "pending"));
    }

    // Spouse Drafts (Contributor Mode)
    function openSpouseDraftModal(draftId) {
      populateCategorySelects();
      document.getElementById("sp-id").value = draftId || "";
      if (draftId) {
        const d = state.spouseDrafts.find(x => x.id === draftId); if (!d) return;
        document.getElementById("sp-amount").value = d.amount;
        document.getElementById("sp-category").value = state.categories.some(c => c.id === d.category) ? d.category : state.categories[0].id;
        document.getElementById("sp-date").value = d.date;
        document.getElementById("sp-note").value = d.note;
      } else {
        document.getElementById("sp-amount").value = "";
        document.getElementById("sp-date").value = getLocalDateISO();
        document.getElementById("sp-note").value = "";
      }
      openDialog("spouse-tx-modal");
    }
    function saveSpouseDraft(e) {
      e.preventDefault();
      const id = document.getElementById("sp-id").value;
      const amount = Math.max(0, Math.round(parseFlexNumber(document.getElementById("sp-amount").value)));
      const category = document.getElementById("sp-category").value;
      const date = (document.getElementById("sp-date").value || "").trim();
      const note = document.getElementById("sp-note").value.trim();
      if (!amount || amount <= 0) { showToast("يرجى إدخال المبلغ بشكل صحيح"); document.getElementById("sp-amount").focus(); return; }
      if (!isValidDateISO(date)) { showToast("يرجى تحديد تاريخ صحيح"); document.getElementById("sp-date").focus(); return; }
      if (!note) { showToast("يرجى كتابة وصف الصرف"); document.getElementById("sp-note").focus(); return; }
      const type = getCategory(category).defaultType;
      if (id) { const d = state.spouseDrafts.find(x => x.id === id); if (d) Object.assign(d, { amount, category, type, date, note }); }
      else { state.spouseDrafts.push({ id: genId("spd"), amount, category, type, date, note }); }
      saveState(); closeDialog("spouse-tx-modal"); renderSpouseDrafts();
      showToast("تمت الإضافة لقائمة المقترحات ✅");
    }
    function deleteSpouseDraft(id) { state.spouseDrafts = state.spouseDrafts.filter(x => x.id !== id); saveState(); renderSpouseDrafts(); }
    function clearSpouseDrafts() { state.spouseDrafts = []; saveState(); renderSpouseDrafts(); showToast("تم مسح المسودة"); }

    function renderSpouseDrafts() {
      const box = document.getElementById("spouse-drafts-list");
      const bar = document.getElementById("spouse-send-bar");
      if (!state.spouseDrafts.length) {
        box.innerHTML = `<div class="subcard muted" style="text-align:center;padding:22px">لا توجد صرفيات في المسودة بعد. اضغطي «+ إضافة صرف للمقترحات» للبدء.</div>`;
        bar.classList.add("hidden");
        return;
      }
      bar.classList.remove("hidden");
      const total = state.spouseDrafts.reduce((s, d) => s + d.amount, 0);
      document.getElementById("spouse-drafts-summary").textContent = `${state.spouseDrafts.length} عمليات جاهزة للإرسال • المجموع: ${fmtIQD(total)}`;
      box.innerHTML = state.spouseDrafts.map(d => {
        const cat = getCategory(d.category);
        return `<div class="subcard between"><div class="row min-w-0"><span class="icon-box" style="width:34px;height:34px;background:${cat.color}22">${escapeHtml(cat.icon)}</span><div class="min-w-0"><strong>${escapeHtml(d.note || cat.name)}</strong><p class="muted">${escapeHtml(cat.name)} • ${d.date}</p></div></div><div class="row" style="flex-shrink:0"><strong class="tabular">${fmtIQD(d.amount)}</strong><button onclick="openSpouseDraftModal('${d.id}')" class="btn-ghost">✏️</button><button onclick="deleteSpouseDraft('${d.id}')" class="btn-ghost">🗑️</button></div></div>`;
      }).join("");
    }
    function buildSpouseProposalObj() {
      const sender = (document.getElementById("spouse-sender-name").value || "زوجتي").trim();
      return {
        format: "sarfiyati-proposal-v1",
        senderName: sender,
        sentAt: new Date().toISOString(),
        items: state.spouseDrafts.map(d => ({ itemId: d.id, amount: d.amount, category: d.category, type: d.type, date: d.date, note: d.note }))
      };
    }
    async function copySpouseProposalCode() {
      if (!state.spouseDrafts.length) return;
      const code = encodeProposalCode(buildSpouseProposalObj());
      if (await copyTextToClipboard(code)) showToast("تم نسخ كود الطلب — ألصقيه في واتساب الآن! 📋");
      else prompt("انسخي هذا الكود وأرسليه عبر واتساب:", code);
    }
    async function shareSpouseProposalNative() {
      if (!state.spouseDrafts.length) return;
      const code = encodeProposalCode(buildSpouseProposalObj());
      if (navigator.share) {
        try { await navigator.share({ title: "صرفيات للموافقة — صرفياتي", text: code }); return; } catch {}
      }
      copySpouseProposalCode();
    }
    async function downloadSpouseProposalFile() {
      if (!state.spouseDrafts.length) return;
      const jsonText = JSON.stringify(buildSpouseProposalObj(), null, 2);
      const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
      await saveBlobToDevice(blob, `sarfiyati-proposal-${getLocalDateISO()}.json`, jsonText);
      showToast("تم حفظ ملف المقترحات");
    }

    // Export Clean Standalone HTML App (ZERO Personal Data Leak!)
    async function buildCleanShareableHtml(targetRole) {
      const cleanSeed = {
        version: 3,
        settings: { microLimit: 25000, luxuryLimitPct: 25 },
        categories: state.categories.map(c => ({
          id: c.id, name: c.name, icon: c.icon, color: c.color, defaultType: c.defaultType,
          budget: targetRole === "spouse" ? 0 : c.budget
        })),
        recurring: [], goals: [], debts: [], pendingApprovals: [], spouseDrafts: [], months: {}
      };
      const modeVal = targetRole === "spouse" ? '"spouse"' : '"owner"';
      let out = await getPristineHtmlTemplate();
      out = out.replace(/\/\*__BOOT_MODE__\*\/[\s\S]*?\/\*__BOOT_MODE_END__\*\//, () => `/*__BOOT_MODE__*/${modeVal}/*__BOOT_MODE_END__*/`);
      out = out.replace(/\/\*__BRAND_START__\*\/[\s\S]*?\/\*__BRAND_END__\*\//, () => `/*__BRAND_START__*/${JSON.stringify(state.branding, null, 2)}/*__BRAND_END__*/`);
      out = out.replace(/\/\*__SEED_START__\*\/[\s\S]*?\/\*__SEED_END__\*\//, () => `/*__SEED_START__*/${JSON.stringify(cleanSeed, null, 2)}/*__SEED_END__*/`);
      return out;
    }
    async function exportCleanApp(targetRole, tryNativeShare) {
      const html = await buildCleanShareableHtml(targetRole);
      const filename = targetRole === "spouse" ? "sarfiyati-for-spouse.html" : "sarfiyati-clean-app.html";
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      if (tryNativeShare) {
        const shared = await shareBlobOrFallback(
          blob, filename,
          state.branding.name || "تطبيق صرفياتي",
          targetRole === "spouse" ? "نسخة إضافة الصرفيات للموافقة" : "تطبيق مستقل لإدارة المصاريف بدون إنترنت"
        );
        if (shared) return;
      }
      await saveBlobToDevice(blob, filename, html);
      showToast(targetRole === "spouse" ? "تم تنزيل نسخة الزوجة النظيفة (بدون بياناتك الخاصة)" : "تم تنزيل نسخة نظيفة فارغة للمشاركة");
    }

    // =========================================================================
    // TAB 7: SETTINGS, BACKUP & CRUD
    // =========================================================================
    function renderSettings() {
      document.getElementById("set-micro-limit").value = state.settings.microLimit;
      document.getElementById("set-lux-limit").value = state.settings.luxuryLimitPct;
      updatePinUI();
      renderVaultStatusUI();
      renderBrandingEditor();
      const keys = Object.keys(state.months).sort().reverse(), box = document.getElementById("months-table");
      box.innerHTML = keys.length ? keys.map(mk => {
        const m = state.months[mk], empty = isMonthEmpty(m), inc = m.salary + m.incentive + m.extra, sp = m.transactions.reduce((s, t) => s + t.amount, 0);
        return `<button onclick="currentMonth='${mk}'; switchTab('overview'); renderAll();" class="subcard" style="text-align:right"><div class="between"><strong style="font-size:13px">${formatMonthLabel(mk)}</strong><span class="muted tabular">${mk}</span></div><p class="muted tabular secret-num" style="margin-top:4px">${empty ? "⚠️ شهر فارغ" : `دخل ${fmtShort(inc)} • صرف ${fmtShort(sp)} (${m.transactions.length})`}</p></button>`;
      }).join("") : `<p class="muted">لا توجد أشهر مخزونة.</p>`;
    }
    function saveSettings() {
      state.settings.microLimit = Math.max(0, Math.round(parseFlexNumber(document.getElementById("set-micro-limit").value)));
      state.settings.luxuryLimitPct = Math.min(100, Math.max(1, Math.round(parseFlexNumber(document.getElementById("set-lux-limit").value)) || 25));
      document.getElementById("set-micro-limit").value = state.settings.microLimit;
      document.getElementById("set-lux-limit").value = state.settings.luxuryLimitPct;
      saveState(); renderAll(); showToast("تم حفظ الإعدادات ✅");
    }
    async function exportJSON() {
      const filename = `sarfiyati-v5-backup-${getLocalDateISO()}.json`;
      const jsonText = JSON.stringify(buildFullBackupObject(), null, 2);
      const blob = new Blob([jsonText], { type: "application/json" });
      await saveBlobToDevice(blob, filename, jsonText);
      recordExternalBackup("JSON");
      showToast(`تم حفظ «${filename}» في التنزيلات 💾`);
    }
    async function exportCSV() {
      const m = getMonthRead(currentMonth), rows = [["التاريخ", "القسم", "النوع", "المبلغ (د.ع)", "الملاحظة"]];
      [...m.transactions].sort((a, b) => a.date.localeCompare(b.date)).forEach(t => rows.push([t.date, getCategory(t.category).name, t.type === "essential" ? "أساسي" : "كماليات", t.amount, (t.note || "").replace(/"/g, '""')]));
      const csvText = "\uFEFF" + rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
      const blob = new Blob([csvText], { type: "text/csv" });
      await saveBlobToDevice(blob, `sarfiyati-${currentMonth}.csv`, csvText);
      showToast("تم تصدير جدول الشهر CSV في التنزيلات");
    }
    function encodeFullBackupCode() {
      const payload = JSON.stringify(buildFullBackupObject());
      const bytes = new TextEncoder().encode(payload);
      return "SARFIYATI_BACKUP_V1:" + bytesToB64(bytes);
    }
    function decodeBackupTransferText(rawText) {
      const clean = String(rawText || "").replace(/^\uFEFF/, "").trim();
      if (!clean) return "";
      const m = clean.match(/SARFIYATI_BACKUP_V1:([A-Za-z0-9+/=\s]+)/);
      if (m) {
        const b64 = m[1].replace(/\s+/g, "");
        return new TextDecoder().decode(b64ToBytes(b64));
      }
      return clean;
    }
    async function copyFullBackupToClipboard() {
      try {
        const code = encodeFullBackupCode();
        if (window.SarfiyatiNative && typeof window.SarfiyatiNative.copyText === "function") {
          window.SarfiyatiNative.copyText(code);
          recordExternalBackup("نسخ سريع");
          showToast("تم نسخ كل بياناتك! افتح التطبيق الجديد واضغط «📥 لصق واستيراد بياناتي» 📋");
          return;
        }
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(code);
          recordExternalBackup("نسخ سريع");
          showToast("تم نسخ كل بياناتك! افتح تطبيق الأندرويد واضغط «📥 لصق واستيراد بياناتي» 📋");
          return;
        }
        throw new Error("no-clip");
      } catch (e) {
        const code = encodeFullBackupCode();
        const ta = document.getElementById("paste-import-input");
        if (ta) {
          ta.value = code;
          openDialog("paste-import-modal");
          setTimeout(() => { ta.focus(); ta.select(); }, 80);
          showToast("حدّد الكود واضغط «نسخ»، ثم ألصقه في التطبيق الجديد 📋");
        }
      }
    }
    function openPasteImportModal() {
      const ta = document.getElementById("paste-import-input");
      if (ta) ta.value = "";
      openDialog("paste-import-modal");
    }
    async function pasteBackupFromClipboard() {
      const ta = document.getElementById("paste-import-input");
      try {
        let txt = "";
        if (window.SarfiyatiNative && typeof window.SarfiyatiNative.readClipboard === "function") {
          txt = String(window.SarfiyatiNative.readClipboard() || "");
        } else if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
          txt = String(await navigator.clipboard.readText() || "");
        }
        if (txt && txt.trim()) {
          if (ta) ta.value = txt.trim();
          showToast("تم اللصق من الحافظة — اضغط «✅ استيراد البيانات الآن» 📋");
        } else {
          showToast("الحافظة فارغة — انسخ بياناتك أولاً أو ألصق يدوياً بالمربع");
        }
      } catch {
        showToast("اضغط ضغطة مطوّلة داخل المربع واختر «لصق» 📋");
        if (ta) ta.focus();
      }
    }
    function submitPasteImport() {
      const ta = document.getElementById("paste-import-input");
      const raw = ta ? ta.value : "";
      if (!raw || !raw.trim()) {
        showToast("ألصق كود البيانات أو نص JSON أولاً");
        return;
      }
      if (importBackupJsonText(raw)) {
        closeDialog("paste-import-modal");
      }
    }
    function importBackupJsonText(rawText) {
      let decoded = "";
      try {
        decoded = decodeBackupTransferText(rawText);
      } catch {
        showToast("كود النسخة غير مكتمل — تأكد من نسخه بالكامل");
        return false;
      }
      const clean = String(decoded || "").replace(/^\uFEFF/, "").trim();
      if (!clean) { showToast("الملف فارغ أو تعذّرت قراءته"); return false; }
      try {
        const p = JSON.parse(clean);
        if (p && p.format === "sarfiyati-encrypted-v1") {
          pendingEncryptedEnvelope = p;
          openCryptoModal("import", true);
          return true;
        }
        if (p && p.format === "sarfiyati-proposal-v1") {
          ingestProposalObj(p);
          switchTab("share");
          switchShareSub("inbox");
          return true;
        }
        if (!p || !Array.isArray(p.categories) || typeof p.months !== "object") throw new Error("bad");
        state = normalizeData(p);
        restoreBackupExtras(p);
        currentMonth = pickInitialMonth(state);
        healthBannerDismissed = false;
        saveState({ forceOverwriteVault: true });
        recordExternalBackup("استيراد");
        renderAll();
        showToast("تم استيراد النسخة الاحتياطية بنجاح! ✅");
        return true;
      } catch {
        showToast("الملف أو النص المختار ليس نسخة احتياطية صالحة من صرفياتي");
        return false;
      }
    }
    window.__onNativePickedBackup = function(rawText) {
      importBackupJsonText(rawText);
    };
    function openQuickImportPicker() {
      if (window.SarfiyatiNative && typeof window.SarfiyatiNative.pickBackupFileNative === "function") {
        window.SarfiyatiNative.pickBackupFileNative();
        return;
      }
      const inp = document.getElementById("import-file");
      if (!inp) return;
      inp.value = "";
      inp.click();
    }
    let cachedNativeDownloadsList = [];
    function openNativeDownloadsPicker() {
      if (!(window.SarfiyatiNative && typeof window.SarfiyatiNative.listSavedBackups === "function")) {
        openQuickImportPicker();
        return;
      }
      const listEl = document.getElementById("downloads-picker-list");
      let items = [];
      try {
        items = JSON.parse(window.SarfiyatiNative.listSavedBackups() || "[]");
      } catch (e) { items = []; }
      cachedNativeDownloadsList = Array.isArray(items) ? items : [];
      if (listEl) {
        if (!cachedNativeDownloadsList.length) {
          listEl.innerHTML = `<div class="subcard col" style="gap:5px;text-align:right">
            <p style="font-weight:700">ملاحظة نظام أندرويد:</p>
            <p class="muted">نظام أندرويد يخفي ملفات متصفح كروم عن الفحص التلقائي لحماية الخصوصية. عندك 3 طرق سريعة شغالة فوراً:</p>
            <p class="muted">1) اضغط <strong>«📥 لصق البيانات»</strong> بالأسفل بعد ما تنسخها من كروم (الأسرع — 3 ثوانٍ!).</p>
            <p class="muted">2) أو اضغط <strong>«📂 فتح مدير الملفات»</strong> بالأسفل واختر الملف من التنزيلات.</p>
            <p class="muted">3) أو من تطبيق <strong>ملفاتي ← التنزيلات</strong> اضغط على الملف ← <strong>مشاركة ← صرفياتي</strong>.</p>
          </div>`;
        } else {
          listEl.innerHTML = cachedNativeDownloadsList.map((it, idx) => {
            const kb = Math.max(1, Math.round((Number(it.size) || 0) / 1024));
            const dt = it.modified ? new Date(it.modified).toLocaleDateString("ar-IQ", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
            return `<button type="button" onclick="importNativeBackupByIndex(${idx})" class="subcard between" style="text-align:right;cursor:pointer;gap:8px">
              <div class="min-w-0">
                <p class="truncate" style="font-weight:700;font-size:12.5px">📄 ${escapeHtml(it.name)}</p>
                <p class="muted tabular" style="font-size:11px">${dt}${dt ? " • " : ""}${kb} KB</p>
              </div>
              <span class="pill pill-ok" style="flex-shrink:0">استيراد</span>
            </button>`;
          }).join("");
        }
      }
      openDialog("downloads-picker-modal");
    }
    function importNativeBackupByIndex(idx) {
      const it = cachedNativeDownloadsList[idx];
      if (!it || !window.SarfiyatiNative || typeof window.SarfiyatiNative.readSavedBackup !== "function") return;
      const raw = window.SarfiyatiNative.readSavedBackup(it.ref);
      closeDialog("downloads-picker-modal");
      if (!raw) {
        showToast("تعذّرت قراءة الملف — جرّب «📂 فتح مدير الملفات»");
        return;
      }
      importBackupJsonText(raw);
    }
    function handleImportFile(e) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        importBackupJsonText(String(r.result || ""));
        e.target.value = "";
      };
      r.onerror = () => {
        showToast("تعذّرت قراءة الملف من الذاكرة — حاول مرة أخرى");
        e.target.value = "";
      };
      r.readAsText(f);
    }
    function resetToOriginalBackup() { confirmWipeAll(); }

    // Transactions, Income, Categories, Recurring Modals
    let txEditSourceMonth = "";
    function openTxModal(txId, txMk) {
      populateCategorySelects();
      const form = document.getElementById("tx-form"); form.reset();
      txCategoryManuallyPicked = !!txId;
      const autoBadge = document.getElementById("tx-auto-cat-badge");
      if (autoBadge) autoBadge.classList.add("hidden");
      document.getElementById("tx-id").value = txId || "";
      document.getElementById("tx-approve-ref").value = "";
      document.getElementById("tx-submit-btn").textContent = "حفظ العملية";
      const srcMk = (txMk && isValidMonthKey(txMk)) ? txMk : currentMonth;
      txEditSourceMonth = txId ? srcMk : "";
      if (txId) {
        const tx = getMonthRead(srcMk).transactions.find(t => t.id === txId); if (!tx) return;
        document.getElementById("tx-modal-title").textContent = "تعديل عملية صرف";
        document.getElementById("tx-amount").value = tx.amount;
        document.getElementById("tx-category").value = state.categories.some(c => c.id === tx.category) ? tx.category : state.categories[0].id;
        document.getElementById("tx-date").value = tx.date; document.getElementById("tx-note").value = tx.note || "";
        const typeEl = form.querySelector(`input[name="tx-type"][value="${tx.type === "luxury" ? "luxury" : "essential"}"]`);
        if (typeEl) typeEl.checked = true;
      } else {
        document.getElementById("tx-modal-title").textContent = "إضافة صرف جديد";
        const today = new Date(), tm = getLocalMonthKey(today);
        document.getElementById("tx-date").value = tm === currentMonth ? getLocalDateISO(today) : `${currentMonth}-01`;
        onTxCategoryChange();
      }
      updateTxTypeHint(); openDialog("tx-modal");
    }
    function onTxCategoryChange() {
      const cat = getCategory(document.getElementById("tx-category").value);
      const r = document.querySelector(`input[name="tx-type"][value="${cat.defaultType}"]`); if (r) r.checked = true;
      updateTxTypeHint();
    }
    function updateTxTypeHint() {
      const cat = getCategory(document.getElementById("tx-category").value);
      const chosen = document.querySelector('input[name="tx-type"]:checked')?.value, hint = document.getElementById("tx-type-hint");
      if (chosen && chosen !== cat.defaultType) { hint.textContent = "⚠️ يختلف عن افتراضي القسم"; hint.style.color = "var(--warning)"; }
      else { hint.textContent = "مطابق لنوع القسم ✓"; hint.style.color = "var(--muted)"; }
    }
    function saveTransaction(e) {
      e.preventDefault();
      const id = document.getElementById("tx-id").value;
      const approveRef = document.getElementById("tx-approve-ref").value;
      const amount = Math.max(0, Math.round(parseFlexNumber(document.getElementById("tx-amount").value)));
      const category = document.getElementById("tx-category").value;
      const date = (document.getElementById("tx-date").value || "").trim();
      const type = document.querySelector('input[name="tx-type"]:checked')?.value || getCategory(category).defaultType;
      const note = document.getElementById("tx-note").value.trim();
      if (!amount || amount <= 0) { showToast("يرجى إدخال المبلغ بشكل صحيح"); document.getElementById("tx-amount").focus(); return; }
      if (!isValidDateISO(date)) { showToast("يرجى تحديد تاريخ عملية صحيح"); document.getElementById("tx-date").focus(); return; }
      const targetMonth = date.slice(0, 7);
      if (note) learnMerchantCategory(note, category);

      if (approveRef) {
        const [batchId, itemId] = approveRef.split("|");
        const b = state.pendingApprovals.find(x => x.id === batchId);
        const it = b?.items.find(x => x.itemId === itemId);
        ensureMonthWrite(targetMonth).transactions.push({
          id: genId("tx"), amount, category, type, date, note, createdAt: Date.now(), approvedFrom: b?.senderName || "الزوجة"
        });
        if (it) it.status = "approved";
        cleanupEmptyBatches();
        showToast("تمت الموافقة وحفظ العملية المعدّلة ✅");
      } else if (id) {
        const srcMk = (txEditSourceMonth && isValidMonthKey(txEditSourceMonth)) ? txEditSourceMonth : currentMonth;
        const old = getMonthRead(srcMk), idx = old.transactions.findIndex(t => t.id === id);
        let movedMonth = false;
        if (idx >= 0) {
          const orig = old.transactions[idx];
          const updated = { ...orig, amount, category, type, date, note, createdAt: orig.createdAt, updatedAt: Date.now() };
          if (targetMonth === srcMk) state.months[srcMk].transactions[idx] = updated;
          else { state.months[srcMk].transactions.splice(idx, 1); ensureMonthWrite(targetMonth).transactions.push(updated); movedMonth = true; }
        }
        txEditSourceMonth = "";
        showToast(movedMonth ? `تم تحديث ونقل العملية إلى ${formatMonthLabel(targetMonth)} ✅` : "تم تحديث العملية ✅");
      } else {
        ensureMonthWrite(targetMonth).transactions.push({ id: genId("tx"), amount, category, type, date, note, createdAt: Date.now() });
        currentMonth = targetMonth; showToast("تمت إضافة عملية الصرف ✅");
      }
      saveState(); closeDialog("tx-modal"); renderAll();
    }
    function deleteTransaction(id, txMk) {
      const mk = (txMk && isValidMonthKey(txMk)) ? txMk : currentMonth;
      const m = state.months[mk]; if (!m) return;
      const idx = m.transactions.findIndex(t => t.id === id);
      if (idx < 0) return;
      const removed = clone(m.transactions[idx]);
      m.transactions.splice(idx, 1);

      let debtRollback = null;
      if (removed.debtId) {
        const debt = state.debts.find(d => d.id === removed.debtId);
        if (debt) {
          const prevPaid = debt.paid;
          const prevHistory = clone(Array.isArray(debt.history) ? debt.history : []);
          debt.paid = Math.max(0, debt.paid - removed.amount);
          if (Array.isArray(debt.history)) {
            let hIdx = debt.history.findIndex(h => h.amount === removed.amount && h.date === removed.date);
            if (hIdx < 0) hIdx = debt.history.findIndex(h => h.amount === removed.amount);
            if (hIdx >= 0) debt.history.splice(hIdx, 1);
          }
          debtRollback = { debtId: debt.id, prevPaid, prevHistory };
        }
      }

      saveState(); renderAll();
      const msg = debtRollback
        ? `تم حذف العملية (${fmtIQD(removed.amount)}) وتحديث سجل الدين`
        : `تم حذف العملية (${fmtIQD(removed.amount)})`;
      showToast(msg, () => {
        const target = ensureMonthWrite(mk);
        target.transactions.splice(Math.min(idx, target.transactions.length), 0, removed);
        if (debtRollback) {
          const debt = state.debts.find(d => d.id === debtRollback.debtId);
          if (debt) {
            debt.paid = debtRollback.prevPaid;
            debt.history = debtRollback.prevHistory;
          }
        }
        saveState(); renderAll(); showToast("تم التراجع واستعادة العملية ✅");
      });
    }

    function openIncomeModal() {
      const m = getMonthRead(currentMonth);
      document.getElementById("inc-month-lbl").textContent = formatMonthLabel(currentMonth);
      document.getElementById("inc-salary").value = m.salary; document.getElementById("inc-incentive").value = m.incentive; document.getElementById("inc-extra").value = m.extra;
      openDialog("income-modal");
    }
    function saveIncome(e) {
      e.preventDefault(); const m = ensureMonthWrite(currentMonth);
      m.salary = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inc-salary").value)));
      m.incentive = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inc-incentive").value)));
      m.extra = Math.max(0, Math.round(parseFlexNumber(document.getElementById("inc-extra").value)));
      saveState(); closeDialog("income-modal"); renderAll(); showToast("تم تحديث الدخل الشهري ✅");
    }
    function openCatModal(catId) {
      document.getElementById("cat-id").value = catId || "";
      document.getElementById("cat-scope-month").textContent = formatMonthLabel(currentMonth);
      const del = document.getElementById("btn-delete-cat"), sync = document.getElementById("cat-sync-type-wrap"), scope = document.getElementById("cat-budget-scope-wrap");
      if (catId) {
        const c = getCategory(catId);
        document.getElementById("cat-modal-title").textContent = `تعديل قسم: ${c.name}`;
        document.getElementById("cat-icon").value = c.icon; document.getElementById("cat-name").value = c.name;
        document.getElementById("cat-type").value = c.defaultType; document.getElementById("cat-color").value = c.color;
        document.getElementById("cat-budget").value = getCategoryBudget(catId, currentMonth); document.getElementById("cat-sync-type").checked = false;
        const scopeVal = isBudgetOverridden(catId, currentMonth) ? "month" : "global";
        const scopeRadio = document.querySelector(`input[name="cat-budget-scope"][value="${scopeVal}"]`);
        if (scopeRadio) scopeRadio.checked = true;
        del.classList.remove("hidden"); sync.classList.remove("hidden"); scope.classList.remove("hidden");
      } else {
        document.getElementById("cat-modal-title").textContent = "إضافة قسم جديد";
        document.getElementById("cat-icon").value = "📌"; document.getElementById("cat-name").value = "";
        document.getElementById("cat-type").value = "essential"; document.getElementById("cat-color").value = "#06b6d4";
        document.getElementById("cat-budget").value = 50000;
        del.classList.add("hidden"); sync.classList.add("hidden"); scope.classList.add("hidden");
      }
      openDialog("cat-modal");
    }
    function saveCategory(e) {
      e.preventDefault();
      const id = document.getElementById("cat-id").value, icon = document.getElementById("cat-icon").value.trim() || "📌";
      const name = document.getElementById("cat-name").value.trim(), defaultType = document.getElementById("cat-type").value;
      const color = document.getElementById("cat-color").value, budget = Math.max(0, Math.round(parseFlexNumber(document.getElementById("cat-budget").value)));
      if (!name) { showToast("يرجى كتابة اسم القسم"); document.getElementById("cat-name").focus(); return; }
      if (id) {
        const c = state.categories.find(x => x.id === id);
        if (c) {
          Object.assign(c, { icon, name, defaultType, color });
          const sc = document.querySelector('input[name="cat-budget-scope"]:checked')?.value || "month";
          if (sc === "month") { const m = ensureMonthWrite(currentMonth); if (!m.budgets) m.budgets = {}; m.budgets[id] = budget; }
          else { c.budget = budget; if (state.months[currentMonth]?.budgets) delete state.months[currentMonth].budgets[id]; }
          if (document.getElementById("cat-sync-type").checked) {
            for (const m of Object.values(state.months)) m.transactions.forEach(t => { if (t.category === id) { t.type = defaultType; t.updatedAt = Date.now(); } });
          }
        }
        showToast("تم تحديث القسم ✅");
      } else { state.categories.push({ id: genId("cat"), name, icon, color, defaultType, budget }); showToast("تمت إضافة القسم ✅"); }
      saveState(); closeDialog("cat-modal"); renderAll();
    }
    function deleteCategory() {
      const id = document.getElementById("cat-id").value; if (!id || state.categories.length <= 1) return;
      const used = Object.values(state.months).reduce((s, m) => s + m.transactions.filter(t => t.category === id).length, 0);
      if (used > 0) { showToast(`لا يمكن الحذف لوجود ${used} عمليات مرتبطة به`); return; }
      const usedRec = state.recurring.filter(r => r.category === id).length;
      if (usedRec > 0) { showToast(`لا يمكن الحذف لوجود ${usedRec} مصاريف ثابتة مرتبطة به`); return; }
      const usedPending = (state.pendingApprovals || []).reduce((s, b) => s + (Array.isArray(b.items) ? b.items.filter(it => it.category === id && it.status === "pending").length : 0), 0);
      if (usedPending > 0) { showToast(`لا يمكن الحذف لوجود ${usedPending} طلبات موافقة معلّقة مرتبطة به`); return; }
      const usedDrafts = (state.spouseDrafts || []).filter(d => d.category === id).length;
      if (usedDrafts > 0) { showToast(`لا يمكن الحذف لوجود ${usedDrafts} مسودات زوجة مرتبطة به`); return; }
      state.categories = state.categories.filter(c => c.id !== id);
      for (const m of Object.values(state.months)) {
        if (m.budgets && Object.prototype.hasOwnProperty.call(m.budgets, id)) delete m.budgets[id];
      }
      saveState(); closeDialog("cat-modal"); renderAll(); showToast("تم حذف القسم");
    }
    function openRecModal(recId) {
      populateCategorySelects(); document.getElementById("rec-id").value = recId || "";
      if (recId) {
        const r = state.recurring.find(x => x.id === recId); if (!r) return;
        document.getElementById("rec-modal-title").textContent = "تعديل مصروف ثابت";
        document.getElementById("rec-title").value = r.title; document.getElementById("rec-amount").value = r.amount;
        document.getElementById("rec-day").value = r.dayOfMonth;
        document.getElementById("rec-category").value = state.categories.some(c => c.id === r.category) ? r.category : state.categories[0].id;
      } else {
        document.getElementById("rec-modal-title").textContent = "إضافة مصروف ثابت شهري";
        document.getElementById("rec-title").value = ""; document.getElementById("rec-amount").value = ""; document.getElementById("rec-day").value = 1;
      }
      openDialog("rec-modal");
    }
    function saveRecurring(e) {
      e.preventDefault();
      const id = document.getElementById("rec-id").value, title = document.getElementById("rec-title").value.trim();
      const amount = Math.max(0, Math.round(parseFlexNumber(document.getElementById("rec-amount").value)));
      const dayOfMonth = Math.min(31, Math.max(1, Math.round(parseFlexNumber(document.getElementById("rec-day").value)) || 1));
      const category = document.getElementById("rec-category").value;
      if (!title) { showToast("يرجى كتابة وصف المصروف الثابت"); document.getElementById("rec-title").focus(); return; }
      if (!amount || amount <= 0) { showToast("يرجى إدخال المبلغ بشكل صحيح"); document.getElementById("rec-amount").focus(); return; }
      if (id) { const r = state.recurring.find(x => x.id === id); if (r) Object.assign(r, { title, amount, dayOfMonth, category }); showToast("تم تحديث الثابت ✅"); }
      else { state.recurring.push({ id: genId("rec"), title, amount, dayOfMonth, category }); showToast("تمت إضافة المصروف الثابت ✅"); }
      saveState(); closeDialog("rec-modal"); renderAll();
    }
    function deleteRecurring(id) {
      const idx = state.recurring.findIndex(r => r.id === id);
      if (idx < 0) return;
      const removed = clone(state.recurring[idx]);
      state.recurring.splice(idx, 1);
      saveState(); renderAll();
      showToast(`تم حذف الثابت «${removed.title}»`, () => {
        state.recurring.splice(Math.min(idx, state.recurring.length), 0, removed);
        saveState(); renderAll(); showToast("تم التراجع واستعادة المصروف الثابت ✅");
      });
    }

    // =========================================================================
    // Privacy, Local PIN Lock & Offline-Safe Encryption
    // =========================================================================
    function bytesToB64(bytes) { let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); }
    function b64ToBytes(b64) { const bin = atob(b64), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
    function randBytes(len) { const out = new Uint8Array(len); if (window.crypto?.getRandomValues) window.crypto.getRandomValues(out); else for (let i = 0; i < len; i++) out[i] = Math.floor(Math.random() * 256); return out; }

    function sha256Sync(inputBytes) {
      const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
      let H0=0x6a09e667,H1=0xbb67ae85,H2=0x3c6ef372,H3=0xa54ff53a,H4=0x510e527f,H5=0x9b05688c,H6=0x1f83d9ab,H7=0x5be0cd19;
      const l = inputBytes.length, bitLen = l * 8, padLen = ((l + 9 + 63) >> 6) << 6;
      const msg = new Uint8Array(padLen); msg.set(inputBytes); msg[l] = 0x80;
      const dv = new DataView(msg.buffer);
      dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false); dv.setUint32(padLen - 4, bitLen >>> 0, false);
      const W = new Uint32Array(64);
      for (let i = 0; i < padLen; i += 64) {
        for (let t = 0; t < 16; t++) W[t] = dv.getUint32(i + t * 4, false);
        for (let t = 16; t < 64; t++) {
          const s0 = ((W[t-15]>>>7)|(W[t-15]<<25)) ^ ((W[t-15]>>>18)|(W[t-15]<<14)) ^ (W[t-15]>>>3);
          const s1 = ((W[t-2]>>>17)|(W[t-2]<<15)) ^ ((W[t-2]>>>19)|(W[t-2]<<13)) ^ (W[t-2]>>>10);
          W[t] = (W[t-16] + s0 + W[t-7] + s1) >>> 0;
        }
        let a=H0,b=H1,c=H2,d=H3,e=H4,f=H5,g=H6,h=H7;
        for (let t = 0; t < 64; t++) {
          const S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
          const ch = (e & f) ^ ((~e) & g);
          const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
          const S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const temp2 = (S0 + maj) >>> 0;
          h=g; g=f; f=e; e=(d+temp1)>>>0; d=c; c=b; b=a; a=(temp1+temp2)>>>0;
        }
        H0=(H0+a)>>>0; H1=(H1+b)>>>0; H2=(H2+c)>>>0; H3=(H3+d)>>>0; H4=(H4+e)>>>0; H5=(H5+f)>>>0; H6=(H6+g)>>>0; H7=(H7+h)>>>0;
      }
      const out = new Uint8Array(32), odv = new DataView(out.buffer);
      [H0,H1,H2,H3,H4,H5,H6,H7].forEach((v, idx) => odv.setUint32(idx * 4, v, false));
      return out;
    }
    function hmacSha256Sync(keyBytes, dataBytes) {
      let k = keyBytes.length > 64 ? sha256Sync(keyBytes) : keyBytes;
      const ipad = new Uint8Array(64), opad = new Uint8Array(64);
      for (let i = 0; i < 64; i++) { const b = k[i] || 0; ipad[i] = b ^ 0x36; opad[i] = b ^ 0x5c; }
      const inner = new Uint8Array(64 + dataBytes.length); inner.set(ipad); inner.set(dataBytes, 64);
      const outer = new Uint8Array(64 + 32); outer.set(opad); outer.set(sha256Sync(inner), 64);
      return sha256Sync(outer);
    }
    function deriveKeySync(passwordStr, saltBytes, iterations) {
      const pw = new TextEncoder().encode(passwordStr);
      const block = new Uint8Array(saltBytes.length + 4); block.set(saltBytes); block[saltBytes.length + 3] = 1;
      let u = hmacSha256Sync(pw, block); const out = new Uint8Array(u);
      for (let i = 1; i < iterations; i++) { u = hmacSha256Sync(pw, u); for (let j = 0; j < 32; j++) out[j] ^= u[j]; }
      return out;
    }
    function hashPinSync(pinStr, saltB64) { return bytesToB64(deriveKeySync("sarfiyati-pin:" + pinStr, b64ToBytes(saltB64), 2500)); }

    async function encryptBackupPayload(plainObj, password) {
      const plainBytes = new TextEncoder().encode(JSON.stringify(plainObj)), salt = randBytes(16), iv = randBytes(12);
      if (window.crypto?.subtle) {
        try {
          const baseKey = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
          const aesKey = await window.crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, baseKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
          const ct = new Uint8Array(await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, plainBytes));
          return { format: "sarfiyati-encrypted-v1", alg: "AES-GCM-256", iter: 100000, salt: bytesToB64(salt), iv: bytesToB64(iv), data: bytesToB64(ct), exportedAt: new Date().toISOString() };
        } catch {}
      }
      const iter = 4000, master = deriveKeySync(password, salt, iter);
      const encKey = hmacSha256Sync(master, new TextEncoder().encode("enc")), macKey = hmacSha256Sync(master, new TextEncoder().encode("mac"));
      const ct = new Uint8Array(plainBytes.length);
      for (let off = 0, ctr = 0; off < plainBytes.length; off += 32, ctr++) {
        const ctrBuf = new Uint8Array(iv.length + 4); ctrBuf.set(iv); new DataView(ctrBuf.buffer).setUint32(iv.length, ctr, false);
        const ks = hmacSha256Sync(encKey, ctrBuf);
        for (let j = 0; j < 32 && off + j < plainBytes.length; j++) ct[off + j] = plainBytes[off + j] ^ ks[j];
      }
      const macIn = new Uint8Array(iv.length + ct.length); macIn.set(iv); macIn.set(ct, iv.length);
      return { format: "sarfiyati-encrypted-v1", alg: "SHA256-CTR-HMAC", iter, salt: bytesToB64(salt), iv: bytesToB64(iv), data: bytesToB64(ct), tag: bytesToB64(hmacSha256Sync(macKey, macIn)), exportedAt: new Date().toISOString() };
    }
    async function decryptBackupPayload(env, password) {
      if (!env || env.format !== "sarfiyati-encrypted-v1") throw new Error("not-encrypted");
      const salt = b64ToBytes(env.salt), iv = b64ToBytes(env.iv), ct = b64ToBytes(env.data);
      if (env.alg === "AES-GCM-256") {
        if (!window.crypto?.subtle) throw new Error("need-webcrypto");
        const baseKey = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
        const aesKey = await window.crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: env.iter || 100000, hash: "SHA-256" }, baseKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
        return JSON.parse(new TextDecoder().decode(new Uint8Array(await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, aesKey, ct))));
      }
      if (env.alg === "SHA256-CTR-HMAC") {
        const master = deriveKeySync(password, salt, env.iter || 4000);
        const encKey = hmacSha256Sync(master, new TextEncoder().encode("enc")), macKey = hmacSha256Sync(master, new TextEncoder().encode("mac"));
        const macIn = new Uint8Array(iv.length + ct.length); macIn.set(iv); macIn.set(ct, iv.length);
        if (bytesToB64(hmacSha256Sync(macKey, macIn)) !== env.tag) throw new Error("wrong-password");
        const pt = new Uint8Array(ct.length);
        for (let off = 0, ctr = 0; off < ct.length; off += 32, ctr++) {
          const ctrBuf = new Uint8Array(iv.length + 4); ctrBuf.set(iv); new DataView(ctrBuf.buffer).setUint32(iv.length, ctr, false);
          const ks = hmacSha256Sync(encKey, ctrBuf);
          for (let j = 0; j < 32 && off + j < ct.length; j++) pt[off + j] = ct[off + j] ^ ks[j];
        }
        return JSON.parse(new TextDecoder().decode(pt));
      }
      throw new Error("unsupported-alg");
    }

    function initPrivacyBlur() {
      const hidden = localStorage.getItem(PRIVACY_KEY) === "1";
      document.body.classList.toggle("privacy-blur", hidden);
      if (hidden) document.documentElement.setAttribute("data-privacy-blur", "1");
      else document.documentElement.removeAttribute("data-privacy-blur");
      document.getElementById("btn-privacy").textContent = hidden ? "🙈" : "👁️";
    }
    function togglePrivacyBlur() {
      const next = !document.body.classList.contains("privacy-blur");
      document.body.classList.toggle("privacy-blur", next);
      if (next) document.documentElement.setAttribute("data-privacy-blur", "1");
      else document.documentElement.removeAttribute("data-privacy-blur");
      try { localStorage.setItem(PRIVACY_KEY, next ? "1" : "0"); } catch {}
      document.getElementById("btn-privacy").textContent = next ? "🙈" : "👁️";
      showToast(next ? "تم إخفاء المبالغ" : "تم إظهار المبالغ");
    }

    function getStoredPin() { try { return JSON.parse(localStorage.getItem(PIN_KEY) || "null"); } catch { return null; } }
    function updatePinUI() {
      const hasPin = !!getStoredPin();
      document.getElementById("btn-lock-now").classList.toggle("hidden", !hasPin);
      const pill = document.getElementById("pin-status-pill");
      pill.textContent = hasPin ? "🔒 قفل PIN مفعّل" : "قفل PIN غير مفعّل";
      pill.className = hasPin ? "pill pill-ok" : "pill";
      document.getElementById("btn-set-pin").textContent = hasPin ? "تغيير الرمز السري" : "تعيين رمز سري";
      document.getElementById("btn-remove-pin").classList.toggle("hidden", !hasPin);
    }
    function openPinModal() { document.getElementById("pin-new").value = ""; document.getElementById("pin-confirm").value = ""; document.getElementById("pin-form-err").classList.add("hidden"); openDialog("pin-modal"); }
    function savePin(e) {
      e.preventDefault();
      const p1 = normalizeDigits(document.getElementById("pin-new").value.trim());
      const p2 = normalizeDigits(document.getElementById("pin-confirm").value.trim());
      const err = document.getElementById("pin-form-err");
      if (!/^\d{4,8}$/.test(p1)) { err.textContent = "الرمز يجب أن يكون من 4 إلى 8 أرقام"; err.classList.remove("hidden"); return; }
      if (p1 !== p2) { err.textContent = "الرمزان غير متطابقين"; err.classList.remove("hidden"); return; }
      const salt = bytesToB64(randBytes(16));
      try { localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash: hashPinSync(p1, salt) })); } catch {}
      mirrorStateToIndexedDB(JSON.stringify(state));
      closeDialog("pin-modal"); updatePinUI(); showToast("تم تفعيل القفل برمز سري 🔒");
    }
    function removePin() {
      try { localStorage.removeItem(PIN_KEY); } catch {}
      document.documentElement.removeAttribute("data-pin-locked");
      mirrorStateToIndexedDB(JSON.stringify(state));
      updatePinUI(); showToast("تم إلغاء القفل");
    }
    let pinHiddenAt = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        pinHiddenAt = Date.now();
      } else if (document.visibilityState === "visible") {
        if (pinHiddenAt && (Date.now() - pinHiddenAt) > 3 * 60 * 1000 && getStoredPin()) {
          lockAppNow();
        }
        pinHiddenAt = 0;
      }
    });
    function lockAppNow() {
      if (!getStoredPin()) return;
      document.documentElement.setAttribute("data-pin-locked", "1");
      const ls = document.getElementById("lock-screen"), app = document.getElementById("app-shell"), nav = document.getElementById("main-nav");
      document.getElementById("unlock-pin-input").value = ""; document.getElementById("unlock-error").classList.add("hidden");
      ls.classList.remove("hidden"); ls.style.display = "flex";
      app.classList.add("hidden"); app.style.display = "none";
      if (nav) { nav.classList.add("hidden"); nav.style.display = "none"; }
      setTimeout(() => document.getElementById("unlock-pin-input").focus(), 50);
    }
    function unlockWithPin(e) {
      e.preventDefault();
      const stored = getStoredPin(), ls = document.getElementById("lock-screen"), app = document.getElementById("app-shell"), nav = document.getElementById("main-nav");
      const entered = normalizeDigits(document.getElementById("unlock-pin-input").value.trim());
      if (!stored || hashPinSync(entered, stored.salt) === stored.hash) {
        document.documentElement.removeAttribute("data-pin-locked");
        ls.classList.add("hidden"); ls.style.display = "none";
        app.classList.remove("hidden"); app.style.display = "";
        if (nav && appMode !== "spouse") { nav.classList.remove("hidden"); nav.style.display = ""; }
        document.getElementById("unlock-error").classList.add("hidden");
      } else { document.getElementById("unlock-error").classList.remove("hidden"); document.getElementById("unlock-pin-input").value = ""; }
    }

    function openCryptoModal(mode, fromPendingFile) {
      document.getElementById("crypto-mode").value = mode;
      document.getElementById("crypto-password").value = ""; document.getElementById("crypto-err").classList.add("hidden");
      const fw = document.getElementById("crypto-file-wrap"), fi = document.getElementById("crypto-file-input"); if (fi) fi.value = "";
      const shareBtn = document.getElementById("crypto-share-btn");
      if (mode === "export") {
        pendingEncryptedEnvelope = null;
        document.getElementById("crypto-modal-title").textContent = "🔑 تصدير نسخة احتياطية مشفّرة";
        document.getElementById("crypto-modal-desc").textContent = "أدخل كلمة مرور لتشفير ملف النسخة (آمنة 100% للحفظ بالجهاز أو إرسالها لنفسك بتليكرام/واتساب).";
        document.getElementById("crypto-submit-btn").textContent = "تشفير وتنزيل"; fw.classList.add("hidden");
        if (shareBtn) shareBtn.classList.remove("hidden");
      } else {
        document.getElementById("crypto-modal-title").textContent = "🔓 استيراد نسخة احتياطية مشفّرة";
        document.getElementById("crypto-modal-desc").textContent = fromPendingFile ? "أدخل كلمة المرور لفك التشفير." : "اختر الملف المشفّر وأدخل كلمة المرور.";
        document.getElementById("crypto-submit-btn").textContent = "فك التشفير والاستيراد"; fw.classList.toggle("hidden", !!fromPendingFile);
        if (shareBtn) shareBtn.classList.add("hidden");
      }
      openDialog("crypto-modal");
    }
    async function submitCryptoShareAction() {
      const password = document.getElementById("crypto-password").value, err = document.getElementById("crypto-err");
      err.classList.add("hidden");
      if (password.length < 4) { err.textContent = "كلمة المرور يجب أن تكون 4 أحرف على الأقل"; err.classList.remove("hidden"); return; }
      try {
        const env = await encryptBackupPayload(buildFullBackupObject(), password);
        const filename = `sarfiyati-encrypted-${getLocalDateISO()}.json`;
        const blob = new Blob([JSON.stringify(env, null, 2)], { type: "application/json;charset=utf-8" });
        await shareBlobOrFallback(blob, filename, "نسخة احتياطية مشفّرة — صرفياتي", "نسخة مشفّرة AES-256 لبيانات تطبيق صرفياتي");
        recordExternalBackup("مشفّرة");
        closeDialog("crypto-modal");
        showToast("تم تجهيز النسخة المشفّرة للمشاركة والحفظ 🔐");
      } catch {
        err.textContent = "تعذّر التشفير أو المشاركة";
        err.classList.remove("hidden");
      }
    }
    async function submitCryptoAction(e) {
      e.preventDefault();
      const mode = document.getElementById("crypto-mode").value, password = document.getElementById("crypto-password").value, err = document.getElementById("crypto-err");
      err.classList.add("hidden");
      if (password.length < 4) { err.textContent = "كلمة المرور يجب أن تكون 4 أحرف على الأقل"; err.classList.remove("hidden"); return; }
      if (mode === "export") {
        try {
          const env = await encryptBackupPayload(buildFullBackupObject(), password);
          const filename = `sarfiyati-encrypted-${getLocalDateISO()}.json`;
          const jsonText = JSON.stringify(env, null, 2);
          const blob = new Blob([jsonText], { type: "application/json" });
          await saveBlobToDevice(blob, filename, jsonText);
          recordExternalBackup("مشفّرة");
          closeDialog("crypto-modal"); showToast(`تم حفظ «${filename}» في التنزيلات 🔐`);
        } catch { err.textContent = "تعذّر التشفير"; err.classList.remove("hidden"); }
        return;
      }
      try {
        let env = pendingEncryptedEnvelope;
        if (!env) { const f = document.getElementById("crypto-file-input").files?.[0]; if (!f) { err.textContent = "اختر الملف أولاً"; err.classList.remove("hidden"); return; } env = JSON.parse(String(await f.text()).replace(/^\uFEFF/, "")); }
        const dec = await decryptBackupPayload(env, password);
        if (!dec || !Array.isArray(dec.categories) || typeof dec.months !== "object") throw new Error("invalid");
        state = normalizeData(dec); restoreBackupExtras(dec); currentMonth = pickInitialMonth(state); healthBannerDismissed = false; pendingEncryptedEnvelope = null;
        saveState({ forceOverwriteVault: true }); recordExternalBackup("استيراد مشفّر"); closeDialog("crypto-modal"); renderAll(); showToast("تم فك التشفير والاستيراد بنجاح 🔓");
      } catch { err.textContent = "كلمة المرور غير صحيحة أو الملف غير صالح"; err.classList.remove("hidden"); }
    }
    function confirmWipeAll() { openDialog("wipe-modal"); }
    function executeWipeAll() {
      state = normalizeData({ version: 3, settings: { microLimit: 25000, luxuryLimitPct: 25 }, categories: clone(ORIGINAL_BACKUP.categories), recurring: [], goals: [], debts: [], pendingApprovals: [], spouseDrafts: [], months: {} });
      try {
        localStorage.removeItem(PIN_KEY);
        localStorage.removeItem(SMART_DICT_KEY);
        localStorage.removeItem(VAULT_META_KEY);
      } catch {}
      document.documentElement.removeAttribute("data-pin-locked");
      currentMonth = getLocalMonthKey();
      healthBannerDismissed = false; saveState({ forceOverwriteVault: true }); closeDialog("wipe-modal"); updatePinUI(); renderVaultStatusUI(); updateBackupReminderBanner(); renderAll();
      showToast("تم مسح جميع البيانات المحلية");
    }

    // =========================================================================
    // App Name & Icon Customizer + Editable Source Code Download
    // =========================================================================
    const BRAND_PRESETS = [
      { id: "wallet", label: "محفظة", paths: `<rect x="24" y="38" width="80" height="58" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="5"/><path d="M34 38v-6c0-5 4-9 9-9h38c5 0 9 4 9 9v6" fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/><rect x="74" y="57" width="32" height="20" rx="8" fill="#f59e0b"/><circle cx="86" cy="67" r="4.5" fill="#0f172a"/><circle cx="50" cy="67" r="11" fill="#fbbf24"/><path d="M46 67h8M50 63v8" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>` },
      { id: "vault", label: "خزنة", paths: `<rect x="24" y="24" width="80" height="80" rx="18" fill="#ffffff" fill-opacity="0.15" stroke="#ffffff" stroke-width="5"/><circle cx="64" cy="64" r="22" fill="none" stroke="#fbbf24" stroke-width="6"/><circle cx="64" cy="64" r="7" fill="#ffffff"/><path d="M64 42v9M64 77v9M42 64h9M77 64h9" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>` },
      { id: "chart", label: "مخطط", paths: `<rect x="24" y="72" width="16" height="30" rx="6" fill="#ffffff" fill-opacity="0.85"/><rect x="56" y="50" width="16" height="52" rx="6" fill="#fbbf24"/><rect x="88" y="30" width="16" height="72" rx="6" fill="#ffffff"/><path d="M26 56l26-18 20 10 26-22" fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` },
      { id: "home", label: "البيت", paths: `<path d="M22 62L64 26l42 36" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 56v42c0 4 3 7 7 7h46c4 0 7-3 7-7V56" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-width="5"/><circle cx="64" cy="76" r="14" fill="#fbbf24"/><path d="M59 76h10M64 71v10" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>` },
      { id: "shield", label: "درع", paths: `<path d="M64 20l38 14v30c0 24-16 40-38 46-22-6-38-22-38-46V34z" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><path d="M46 66l12 12 24-26" fill="none" stroke="#fbbf24" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` },
      { id: "gem", label: "جوهرة", paths: `<polygon points="40,28 88,28 106,54 64,104 22,54" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><polyline points="22,54 106,54" fill="none" stroke="#fbbf24" stroke-width="4.5"/><polyline points="40,28 52,54 64,104 76,54 88,28" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linejoin="round"/>` }
    ];

    let brandingDraft = null;

    function darkenHex(hex, factor) {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#0f766e");
      if (!m) return "#064e3b";
      const r = Math.max(0, Math.round(parseInt(m[1], 16) * factor));
      const g = Math.max(0, Math.round(parseInt(m[2], 16) * factor));
      const b = Math.max(0, Math.round(parseInt(m[3], 16) * factor));
      return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
    }

    function buildBrandSvgMarkup(b, uid, sizePx) {
      const color = b.color || "#0f766e";
      const dark = darkenHex(color, 0.58);
      const sz = sizePx ? `width="${sizePx}" height="${sizePx}"` : "";
      if (b.iconType === "image" && b.customImage) {
        return `<img src="${b.customImage}" alt="${escapeHtml(b.name || "أيقونة")}" class="brand-icon" style="width:100%;height:100%;object-fit:cover;border-radius:24%" />`;
      }
      if (b.iconType === "emoji") {
        const txt = escapeHtml((b.emoji || "💰").slice(0, 4));
        return `<svg class="brand-icon" style="width:100%;height:100%" ${sz} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="${dark}"/></linearGradient></defs><rect width="128" height="128" rx="30" fill="url(#bg_${uid})"/><text x="64" y="82" text-anchor="middle" fill="#ffffff" font-size="56" font-weight="900" font-family="system-ui,sans-serif">${txt}</text></svg>`;
      }
      const preset = BRAND_PRESETS.find(p => p.id === b.preset) || BRAND_PRESETS[0];
      return `<svg class="brand-icon" style="width:100%;height:100%" ${sz} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="${dark}"/></linearGradient></defs><rect width="128" height="128" rx="30" fill="url(#bg_${uid})"/>${preset.paths}</svg>`;
    }

    function updateFaviconAndTouchIcon(b) {
      try {
        const fav = document.getElementById("app-favicon");
        const apple = document.getElementById("apple-icon-link");
        if (b.iconType === "image" && b.customImage) {
          if (fav) { fav.type = "image/png"; fav.href = b.customImage; }
          if (apple) apple.href = b.customImage;
          return;
        }
        const svgStr = buildBrandSvgMarkup(b, "fav", 128);
        const svgUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
        if (fav) { fav.type = "image/svg+xml"; fav.href = svgUri; }
        // Rasterize to 192x192 PNG for iOS/Android Home Screen icon
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement("canvas"); c.width = 192; c.height = 192;
            c.getContext("2d").drawImage(img, 0, 0, 192, 192);
            if (apple) apple.href = c.toDataURL("image/png");
          } catch {}
        };
        img.src = svgUri;
      } catch {}
    }

    function applyBranding(bObj) {
      const b = bObj || state.branding || DEFAULT_BRANDING;
      const name = (b.name || "صرفياتي").trim();
      const sub = (b.subtitle || "مستقل بدون إنترنت • بيانات خاصة بجهازك فقط").trim();
      const hdrName = document.getElementById("hdr-app-name"); if (hdrName) hdrName.textContent = name;
      const hdrSub = document.getElementById("header-subtitle");
      if (hdrSub && sub && sub !== DEFAULT_BRANDING.subtitle) hdrSub.textContent = sub;
      const lockTitle = document.getElementById("lock-app-title"); if (lockTitle) lockTitle.textContent = `${name} مقفل`;
      const hdrSlot = document.getElementById("hdr-brand-slot"); if (hdrSlot) hdrSlot.innerHTML = buildBrandSvgMarkup(b, "hdr");
      const lockSlot = document.getElementById("lock-brand-slot"); if (lockSlot) lockSlot.innerHTML = buildBrandSvgMarkup(b, "lck");
      document.title = `${name} — تطبيق مستقل لإدارة المصاريف`;
      const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (appleTitle) appleTitle.setAttribute("content", name);
      updateFaviconAndTouchIcon(b);
      if (typeof updateFastBootSnapshot === "function") updateFastBootSnapshot();
    }

    function renderBrandingEditor() {
      brandingDraft = clone(state.branding || DEFAULT_BRANDING);
      document.getElementById("brand-name-input").value = brandingDraft.name;
      document.getElementById("brand-sub-input").value = brandingDraft.subtitle;
      document.getElementById("brand-emoji-input").value = brandingDraft.emoji || "💰";
      document.getElementById("brand-color-input").value = brandingDraft.color || "#3f7d72";
      setBrandIconType(brandingDraft.iconType || "preset", true);
      updateBrandPreviewUI();
    }

    function setBrandIconType(type, skipSync) {
      if (!brandingDraft) brandingDraft = clone(state.branding || DEFAULT_BRANDING);
      brandingDraft.iconType = type;
      document.querySelectorAll('[data-icontype]').forEach(btn => btn.classList.toggle("active", btn.dataset.icontype === type));
      document.getElementById("brand-preset-wrap").classList.toggle("hidden", type !== "preset");
      document.getElementById("brand-emoji-wrap").classList.toggle("hidden", type !== "emoji");
      document.getElementById("brand-image-wrap").classList.toggle("hidden", type !== "image");
      if (!skipSync) updateBrandPreviewUI();
    }

    function selectBrandPreset(presetId) {
      if (!brandingDraft) brandingDraft = clone(state.branding || DEFAULT_BRANDING);
      brandingDraft.iconType = "preset";
      brandingDraft.preset = presetId;
      updateBrandPreviewUI();
    }
    function pickBrandEmoji(em) {
      document.getElementById("brand-emoji-input").value = em;
      previewBrandingDraft();
    }
    function pickBrandColor(hex) {
      document.getElementById("brand-color-input").value = hex;
      previewBrandingDraft();
    }
    function handleBrandImageUpload(e) {
      const f = e.target.files?.[0]; if (!f) return;
      if (!brandingDraft) brandingDraft = clone(state.branding || DEFAULT_BRANDING);
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas"); c.width = 192; c.height = 192;
          const ctx = c.getContext("2d");
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 192, 192);
          brandingDraft.customImage = c.toDataURL("image/png", 0.9);
          brandingDraft.iconType = "image";
          updateBrandPreviewUI();
          showToast("تم تجهيز الصورة — اضغط «حفظ الاسم والأيقونة»");
          e.target.value = "";
        };
        img.onerror = () => {
          showToast("الملف المختار ليس صورة صالحة");
          e.target.value = "";
        };
        img.src = String(reader.result);
      };
      reader.onerror = () => { showToast("تعذّرت قراءة الصورة"); e.target.value = ""; };
      reader.readAsDataURL(f);
    }
    function previewBrandingDraft() {
      if (!brandingDraft) brandingDraft = clone(state.branding || DEFAULT_BRANDING);
      brandingDraft.name = document.getElementById("brand-name-input").value.trim() || "صرفياتي";
      brandingDraft.subtitle = document.getElementById("brand-sub-input").value.trim() || "مستقل بدون إنترنت • بيانات خاصة بجهازك فقط";
      brandingDraft.emoji = document.getElementById("brand-emoji-input").value.trim() || "💰";
      brandingDraft.color = document.getElementById("brand-color-input").value || "#3f7d72";
      updateBrandPreviewUI();
    }
    function updateBrandPreviewUI() {
      const b = brandingDraft || state.branding;
      const prev = document.getElementById("brand-preview-slot");
      if (prev) prev.innerHTML = buildBrandSvgMarkup(b, "prv");
      const grid = document.getElementById("brand-preset-wrap");
      if (grid) {
        grid.innerHTML = BRAND_PRESETS.map(p => {
          const active = b.iconType === "preset" && b.preset === p.id;
          return `<button type="button" onclick="selectBrandPreset('${p.id}')" class="icon-opt ${active ? "active" : ""}"><div style="width:36px;height:36px">${buildBrandSvgMarkup({ ...b, iconType: "preset", preset: p.id }, "opt_" + p.id)}</div><span>${p.label}</span></button>`;
        }).join("");
      }
      const targetRgb = b.color ? `rgb(${hexToRgbTuple(b.color).join(", ")})` : "";
      const targetHex = String(b.color || "").toLowerCase();
      document.querySelectorAll(".swatch-btn").forEach(btn => {
        const bg = String(btn.style.backgroundColor || btn.style.background || "").toLowerCase();
        const attrHex = (btn.getAttribute("onclick") || "").match(/#[a-f0-9]{6}/i)?.[0]?.toLowerCase() || "";
        const isMatch = (targetHex && attrHex === targetHex) || (targetRgb && bg === targetRgb.toLowerCase());
        btn.classList.toggle("active", !!isMatch);
      });
    }
    function saveBranding() {
      previewBrandingDraft();
      state.branding = clone(brandingDraft);
      saveState();
      applyBranding(state.branding);
      if (state.branding.subtitle === DEFAULT_BRANDING.subtitle) updateConnectivityUI();
      showToast(`تم حفظ التخصيص: «${state.branding.name}» ✨`);
    }
    function resetBranding() {
      state.branding = clone(DEFAULT_BRANDING);
      saveState();
      applyBranding(state.branding);
      updateConnectivityUI();
      renderBrandingEditor();
      showToast("تمت استعادة الاسم والأيقونة الافتراضية");
    }

    // Editable Source Code Downloader
    async function buildEditableSourceHtml(includePersonalData) {
      const seedData = includePersonalData ? clone(state) : {
        version: 3,
        settings: clone(state.settings),
        categories: state.categories.map(c => ({ id: c.id, name: c.name, icon: c.icon, color: c.color, defaultType: c.defaultType, budget: c.budget })),
        recurring: [], goals: [], debts: [], pendingApprovals: [], spouseDrafts: [], months: {}
      };
      let out = await getPristineHtmlTemplate();
      out = out.replace(/\/\*__BOOT_MODE__\*\/[\s\S]*?\/\*__BOOT_MODE_END__\*\//, () => `/*__BOOT_MODE__*/"owner"/*__BOOT_MODE_END__*/`);
      out = out.replace(/\/\*__BRAND_START__\*\/[\s\S]*?\/\*__BRAND_END__\*\//, () => `/*__BRAND_START__*/${JSON.stringify(state.branding, null, 2)}/*__BRAND_END__*/`);
      out = out.replace(/\/\*__SEED_START__\*\/[\s\S]*?\/\*__SEED_END__\*\//, () => `/*__SEED_START__*/${JSON.stringify(seedData, null, 2)}/*__SEED_END__*/`);
      const safeName = escapeHtml(state.branding.name || "صرفياتي");
      out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${safeName} — تطبيق مستقل لإدارة المصاريف</title>`);
      out = out.replace(/(<meta\s+name="apple-mobile-web-app-title"\s+content=")[^"]*(")/, (_, p1, p2) => `${p1}${safeName}${p2}`);
      return out;
    }
    function formatFileSizeKb(bytes) {
      const kb = Math.max(1, bytes / 1024);
      return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`;
    }
    function renderSourceExportStatus(info) {
      const box = document.getElementById("src-export-status");
      if (!box) return;
      const nowTime = new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const borderCol = info.isError ? "var(--error)" : (info.mode === "clipboard" ? "var(--primary)" : "var(--success)");
      const pillCls = info.isError ? "pill pill-err" : (info.mode === "clipboard" ? "pill" : "pill pill-ok");
      box.style.borderInlineStartColor = borderCol;
      box.innerHTML = `
        <div class="between wrap" style="gap:6px">
          <strong style="font-size:12.5px">${escapeHtml(info.title || "")}</strong>
          <span class="${pillCls}">${escapeHtml(info.statusLabel || "")}</span>
        </div>
        ${info.note ? `<p class="muted" style="font-size:11.5px">${escapeHtml(info.note)}</p>` : ""}
        ${info.filename ? `<div class="col" style="gap:3px;font-size:11.5px">
          <div><span class="muted">اسم الملف:</span> <strong class="code-box">${escapeHtml(info.filename)}</strong></div>
          ${info.showPath !== false ? `<div><span class="muted">مكان الحفظ:</span> <strong>مدير الملفات ← التنزيلات / Downloads</strong></div>` : ""}
          <div class="row wrap" style="gap:12px">
            <span><span class="muted">الحجم:</span> <strong class="tabular">${escapeHtml(formatFileSizeKb(info.sizeBytes || 0))}</strong></span>
            <span><span class="muted">الوقت:</span> <strong class="tabular">${escapeHtml(nowTime)}</strong></span>
          </div>
        </div>` : ""}
      `;
      box.classList.remove("hidden");
    }
    async function downloadSourceCode() {
      try {
        const includeData = !!document.getElementById("src-include-data")?.checked;
        const html = await buildEditableSourceHtml(includeData);
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const filename = includeData ? "sarfiyati-source-with-data.html" : "sarfiyati-source-code.html";
        await saveBlobToDevice(blob, filename, html);
        renderSourceExportStatus({
          mode: "file",
          title: "✅ تم حفظ كود البرنامج كملف جاهز",
          statusLabel: "تم الحفظ كملف",
          filename,
          sizeBytes: blob.size,
          note: includeData ? "يتضمن بياناتك الحالية ومضغوط في ملف HTML واحد." : "نسخة كود نظيفة بدون بياناتك الخاصة جاهزة للتعديل."
        });
        showToast(`تم حفظ «${filename}» (${formatFileSizeKb(blob.size)}) في التنزيلات 💻`);
      } catch (err) {
        renderSourceExportStatus({
          isError: true,
          title: "⚠️ تعذّر تحميل كود البرنامج",
          statusLabel: "فشل التحميل",
          note: "حاول مرة أخرى أو استخدم زر «📤 مشاركة ملف الكود»."
        });
        showToast("تعذّر تحميل ملف الكود — جرّب زر المشاركة 📤");
      }
    }
    async function copySourceCode() {
      try {
        const includeData = !!document.getElementById("src-include-data")?.checked;
        const html = await buildEditableSourceHtml(includeData);
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const filename = includeData ? "sarfiyati-source-with-data.html" : "sarfiyati-source-code.html";
        const sizeLabel = formatFileSizeKb(blob.size);
        const copied = await copyTextToClipboard(html);
        if (copied) {
          renderSourceExportStatus({
            mode: "clipboard",
            title: "📋 تم نسخ الكود الكامل للحافظة",
            statusLabel: "نُسخ للحافظة",
            filename,
            sizeBytes: blob.size,
            showPath: false,
            note: "الكود جاهز الآن للصق المباشر في أي محرر كود."
          });
          showToast(`تم نسخ الكود الكامل للحافظة بنجاح (${sizeLabel})! 📋`);
        } else {
          await saveBlobToDevice(blob, filename, html);
          renderSourceExportStatus({
            mode: "file",
            title: "💾 حجم الكود كبير على الحافظة — تم حفظه كملف جاهز",
            statusLabel: "تم الحفظ كملف",
            filename,
            sizeBytes: blob.size,
            note: `حجم الكود (${sizeLabel}) يتجاوز حد الحافظة على الجهاز، فتم حفظه تلقائياً كملف جاهز في التنزيلات.`
          });
          showToast(`حجم الكود (${sizeLabel}) كبير على الحافظة — تم حفظه كملف «${filename}» في التنزيلات 💾`);
        }
      } catch (err) {
        renderSourceExportStatus({
          isError: true,
          title: "⚠️ تعذّر نسخ أو حفظ كود البرنامج",
          statusLabel: "تعذّرت العملية",
          note: "جرّب زر «📤 مشاركة ملف الكود» لإرساله مباشرة إلى Google Drive أو تليكرام."
        });
        showToast("تعذّر نسخ الكود — جرّب زر المشاركة 📤");
      }
    }
    async function shareSourceCode() {
      try {
        const includeData = !!document.getElementById("src-include-data")?.checked;
        const html = await buildEditableSourceHtml(includeData);
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const filename = includeData ? "sarfiyati-source-with-data.html" : "sarfiyati-source-code.html";
        const sizeLabel = formatFileSizeKb(blob.size);
        const shared = await shareBlobOrFallback(
          blob,
          filename,
          includeData ? "كود تطبيق صرفياتي (مع البيانات)" : "كود تطبيق صرفياتي للتعديل",
          `ملف HTML كامل لتطبيق صرفياتي (${sizeLabel})`
        );
        if (shared) {
          renderSourceExportStatus({
            mode: "file",
            title: "📤 تم تجهيز ملف الكود للمشاركة",
            statusLabel: "تمت المشاركة",
            filename,
            sizeBytes: blob.size,
            showPath: false,
            note: "يمكنك إرساله مباشرة إلى Google Drive أو تليكرام أو واتساب."
          });
          showToast(`تم فتح نافذة مشاركة «${filename}» (${sizeLabel}) 📤`);
        } else {
          renderSourceExportStatus({
            mode: "file",
            title: "💾 تم حفظ ملف الكود في التنزيلات",
            statusLabel: "تم الحفظ كملف",
            filename,
            sizeBytes: blob.size,
            note: "المتصفح لا يدعم المشاركة المباشرة للملفات، فتم حفظه مباشرة في التنزيلات."
          });
          showToast(`تم حفظ «${filename}» (${sizeLabel}) في التنزيلات 💾`);
        }
      } catch (err) {
        renderSourceExportStatus({
          isError: true,
          title: "⚠️ تعذّرت مشاركة ملف الكود",
          statusLabel: "فشل المشاركة",
          note: "حاول استخدام زر «⬇️ تحميل الكود (.html)»."
        });
        showToast("تعذّرت مشاركة ملف الكود — جرّب التحميل المباشر");
      }
    }
    function openCodeGuideModal() { openDialog("code-guide-modal"); }

    window.__handleAndroidBack = function() {
      const openModal = document.querySelector(".modal-overlay:not(.hidden)");
      if (openModal && openModal.id) {
        closeDialog(openModal.id);
        return true;
      }
      if (typeof currentTab === "string" && currentTab !== "overview" && appMode !== "spouse") {
        goBackTab();
        return true;
      }
      return false;
    };

    // Boot — zero-block first paint, then defer non-critical health scan & SW setup
    initPrivacyBlur();
    applyBranding();
    initTheme();
    updatePinUI();
    initConnectivityAndUpdates();
    if (BOOT_MODE === "spouse") switchAppMode("spouse");
    else { switchTab("overview"); renderAll({ deferSecondary: true }); }
    if (getStoredPin()) lockAppNow();
    function initSettingsAccordion() {
      const acc = document.getElementById("settings-accordion");
      if (!acc || acc.__bound) return;
      acc.__bound = true;
      acc.querySelectorAll("details.set-group").forEach(det => {
        det.addEventListener("toggle", () => {
          if (det.open) {
            acc.querySelectorAll("details.set-group").forEach(other => {
              if (other !== det && other.open) other.open = false;
            });
          }
        });
      });
    }

    function updateInstallButtonsVisibility() {
      const standalone = isNativeAndroidApp()
        || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
        || window.navigator.standalone === true;
      const hdrInst = document.getElementById("btn-install-hdr");
      const setInst = document.getElementById("btn-install-set");
      if (hdrInst) hdrInst.classList.toggle("hidden", standalone);
      if (setInst) setInst.classList.toggle("hidden", standalone);
    }

    initSafeVault();
    initSettingsAccordion();
    updateInstallButtonsVisibility();
    requestAnimationFrame(() => buildAppIconsAndManifest());
  
