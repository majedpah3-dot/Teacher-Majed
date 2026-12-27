(function () {
  const THEMES = {
    peach:  { name: "🌸 وردي خوخي (افتراضي)", bg: "#fff6f3", card: "#ffffff", text: "#2b2d42", muted: "#5c6370", primary: "#e07a5f", primaryDark: "#c45b40", border: "#f2d5cc", soft: "#fdece6" },
    dark:   { name: "🌙 الوضع الليلي",        bg: "#0f172a", card: "#1e293b", text: "#f1f5f9", muted: "#94a3b8", primary: "#38bdf8", primaryDark: "#0284c7", border: "#334155", soft: "#0c4a6e" },
    ocean:  { name: "🌊 أزرق كلاسيكي",       bg: "#f0f7ff", card: "#ffffff", text: "#1e293b", muted: "#475569", primary: "#2563eb", primaryDark: "#1d4ed8", border: "#dbeafe", soft: "#eff6ff" },
    mint:   { name: "🌿 أخضر هادئ",          bg: "#f0fdf4", card: "#ffffff", text: "#14532d", muted: "#4b5563", primary: "#10b981", primaryDark: "#059669", border: "#bbf7d0", soft: "#dcfce7" },
    violet: { name: "💜 بنفسجي أنيق",        bg: "#faf5ff", card: "#ffffff", text: "#2e1065", muted: "#5b21b6", primary: "#8b5cf6", primaryDark: "#7c3aed", border: "#e9d5ff", soft: "#f3e8ff" }
  };

  function applyTheme(key) {
    const t = THEMES[key] || THEMES.peach;
    const root = document.documentElement;
    root.style.setProperty("--bg", t.bg);
    root.style.setProperty("--card", t.card);
    root.style.setProperty("--navy", t.text);
    root.style.setProperty("--text", t.text);
    root.style.setProperty("--muted", t.muted);
    root.style.setProperty("--primary", t.primary);
    root.style.setProperty("--primary-dark", t.primaryDark);
    root.style.setProperty("--border", t.border);
    root.style.setProperty("--soft", t.soft);
    document.body.style.background = t.bg;
    document.body.style.color = t.text;
    document.documentElement.setAttribute("data-theme", key);
    localStorage.setItem("tm_theme", key);
  }

  function injectPicker() {
    if (document.getElementById("tm-theme-bar")) return;
    const bar = document.createElement("div");
    bar.id = "tm-theme-bar";
    bar.style.cssText = "position:fixed;bottom:16px;left:16px;z-index:9999;display:flex;align-items:center;gap:6px;background:var(--card,#fff);border:1px solid var(--border,#ddd);padding:6px 10px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,0.12);font-family:inherit;";
    const select = document.createElement("select");
    select.id = "tm-theme-select";
    select.setAttribute("aria-label", "اختيار الثيم");
    select.style.cssText = "border:none;background:transparent;color:var(--text,#222);font-size:13px;font-weight:600;cursor:pointer;outline:none;font-family:inherit;";
    Object.keys(THEMES).forEach(k => {
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = THEMES[k].name;
      select.appendChild(opt);
    });
    const saved = localStorage.getItem("tm_theme") || "peach";
    select.value = THEMES[saved] ? saved : "peach";
    select.addEventListener("change", () => applyTheme(select.value));
    bar.appendChild(select);
    document.body.appendChild(bar);
    applyTheme(select.value);
  }

  // دالة مساعدة لاختيار صوت أنثوي واضح للنطق الإنجليزي
  window.tmSpeak = function (text, lang = "en-US") {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const female = voices.find(v => v.lang.startsWith("en") && /female|zira|samantha|aria|jenny|ava|susan|hazel/i.test(v.name));
    if (female) u.voice = female;
    window.speechSynthesis.speak(u);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectPicker);
  } else {
    injectPicker();
  }
})();
