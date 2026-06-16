// Space Clicker v2 - STABILITY FIX + SYSTEMS

(function () {
  const KEY = "space_clicker_v2_save";

  // =========================
  // SAFE ENVIRONMENT
  // =========================

  window.Telegram = window.Telegram || {};
  window.Telegram.WebApp = window.Telegram.WebApp || null;

  const tg = window.Telegram?.WebApp;

  window.IS_TELEGRAM = !!(tg && tg.initDataUnsafe && tg.initDataUnsafe.user);

  window.USER = window.IS_TELEGRAM
    ? tg.initDataUnsafe.user
    : { id: "guest", first_name: "Guest", username: "guest" };

  // safe modal fallback
  window.showModal = window.showModal || function (text) {
    console.log("[MODAL]", text);
    alert(text);
  };

  // crash protection
  window.onerror = function (msg) {
    console.log("JS ERROR:", msg);
    return true;
  };

  window.addEventListener("unhandledrejection", e => {
    console.log("PROMISE ERROR:", e.reason);
  });

  // =========================
  // SAVE SYSTEM
  // =========================

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      console.log("SAVE ERROR", e);
    }
  }

  let data = load();

  // base state
  data.coins = data.coins || 0;
  data.energy = data.energy || 100;
  data.lastLogin = data.lastLogin || Date.now();
  data.streak = data.streak || 1;
  data.lastDaily = data.lastDaily || 0;

  // sync with global game state if exists
  function syncFromGame() {
    if (window.state) {
      data.coins = window.state.coins ?? data.coins;
      data.energy = window.state.energy ?? data.energy;
    }
  }

  function syncToGame() {
    if (window.state) {
      window.state.coins = data.coins;
      window.state.energy = data.energy;
    }
  }

  // =========================
  // OFFLINE INCOME
  // =========================

  const now = Date.now();
  const diff = Math.min(now - data.lastLogin, 12 * 60 * 60 * 1000);
  const offlineGain = Math.floor(diff / 1000 / 10);

  if (diff > 5000) {
    data.coins += offlineGain;

    window.addEventListener("load", () => {
      setTimeout(() => {
        showModal("💤 Offline income: +" + offlineGain + " coins");
      }, 800);
    });
  }

  // =========================
  // DAILY REWARD
  // =========================

  function checkDaily() {
    const day = 24 * 60 * 60 * 1000;

    if (Date.now() - data.lastDaily > day) {
      data.streak = (data.streak % 7) + 1;
      data.lastDaily = Date.now();

      const reward = 500 * data.streak;
      data.coins += reward;

      window.addEventListener("load", () => {
        setTimeout(() => {
          showModal("🎁 Daily reward day " + data.streak + ": +" + reward);
        }, 1200);
      });
    }
  }

  checkDaily();

  // =========================
  // CRITICAL TAP
  // =========================

  window.addEventListener("click", function () {
    if (Math.random() < 0.05) {
      data.coins += 10;
      console.log("CRITICAL TAP!");
    }
  });

  // =========================
  // RANDOM EVENTS
  // =========================

  setInterval(() => {
    if (Math.random() < 0.15) {
      const reward = Math.floor(Math.random() * 500) + 50;
      data.coins += reward;
      console.log("Cosmic event +" + reward);
    }
  }, 15000);

  // =========================
  // AUTO SAVE LOOP
  // =========================

  setInterval(() => {
    syncFromGame();
    syncToGame();
    save(data);
  }, 5000);

  // =========================
  // START HOOK
  // =========================

  window.addEventListener("load", () => {
    syncToGame();
    console.log("Phase 2 FIXED systems loaded");
  });

})();