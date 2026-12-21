let unitData = null;
let currentDialect = localStorage.getItem("tm_dialect") || "en-US";
let currentTheme = localStorage.getItem("tm_theme") || "blush-peach";
let currentSpeed = 1;
let speakingIndex = 0;

const $ = (s) => document.querySelector(s);

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("tm_theme", theme);
  const sel = $("#theme-select");
  if (sel) sel.value = theme;
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    alert("المتصفح لا يدعم النطق الصوتي.");
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = currentDialect;
  u.rate = currentSpeed;
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(currentDialect.toLowerCase()));
  if (match) u.voice = match;
  window.speechSynthesis.speak(u);
}

function renderVocab() {
  const grid = $("#vocab-grid");
  grid.innerHTML = unitData.vocabulary.map((item) => `
    <article class="card">
      <div class="vocab-emoji">${item.emoji}</div>
      <div class="vocab-word" dir="ltr">${item.word}</div>
      <div class="vocab-ar">${item.meaningAr}</div>
      <div class="vocab-pron">النطق: ${item.pronunciationAr}</div>
      <div class="vocab-example" dir="ltr">${item.example}</div>
      <div class="dialect-note">💡 ${item.dialectNote[currentDialect] || ""}</div>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="speakText('${item.word.replace(/'/g, "\\'")}')">🔊 استمع</button>
        <button class="btn btn-outline" onclick="speakText('${item.example.replace(/'/g, "\\'")}')">مثال مسموع</button>
      </div>
    </article>
  `).join("");
}

function renderListening() {
  const l = unitData.listening;
  $("#transcript").innerHTML = l.dialogue.map((line) => `<p><strong>${line.speaker}:</strong> ${line.text}</p>`).join("");
  $("#quiz-container").innerHTML = l.questions.map((q, qi) => `
    <div class="quiz-item">
      <p><strong>${qi + 1}. ${q.q}</strong></p>
      ${q.options.map((opt, oi) => `<button class="quiz-opt" data-q="${qi}" data-o="${oi}">${opt}</button>`).join("")}
    </div>
  `).join("");

  document.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const qi = Number(btn.dataset.q);
      const oi = Number(btn.dataset.o);
      const isRight = oi === l.questions[qi].answer;
      btn.classList.remove("correct", "wrong");
      btn.classList.add(isRight ? "correct" : "wrong");
    });
  });
}

function updateSpeakingPhrase() {
  $("#speaking-phrase").textContent = unitData.speaking[speakingIndex];
  const res = $("#speaking-result");
  res.className = "result-box";
  res.textContent = "اضغط على زر الميكروفون ثم انطق العبارة أعلاه.";
}

function normalize(str) {
  return str.toLowerCase().replace(/[^a-z\s]/g, "").trim().replace(/\s+/g, " ");
}

function startPronunciationTest() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const res = $("#speaking-result");
  if (!SR) {
    res.className = "result-box warn";
    res.textContent = "اختبار الميكروفون غير مدعوم في هذا المتصفح. افتح الموقع عبر Chrome أو Edge.";
    return;
  }
  const target = unitData.speaking[speakingIndex];
  const rec = new SR();
  rec.lang = currentDialect;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  res.className = "result-box";
  res.textContent = "🎙 جاري الاستماع... انطق الآن";

  rec.onresult = (e) => {
    const heard = e.results[0][0].transcript;
    const ok = normalize(heard) === normalize(target);
    res.className = "result-box " + (ok ? "ok" : "warn");
    res.textContent = ok
      ? `🟢 ممتاز! سمع المتصفح: "${heard}"`
      : `🟠 قريب جداً! سمع المتصفح: "${heard}" — أعد المحاولة بوضوح.`;
  };
  rec.onerror = () => {
    res.className = "result-box warn";
    res.textContent = "لم يتم التقاط صوت واضح. تأكد من صلاحية الميكروفون وأعد المحاولة.";
  };
  rec.start();
}

function setDialectUI() {
  document.querySelectorAll(".dialect-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.dialect === currentDialect);
  });
}

async function init() {
  applyTheme(currentTheme);
  $("#theme-select").addEventListener("change", (e) => applyTheme(e.target.value));

  const resp = await fetch("data/en/a1-u1.json");
  unitData = await resp.json();
  setDialectUI();
  renderVocab();
  renderListening();
  updateSpeakingPhrase();

  document.querySelectorAll(".dialect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentDialect = btn.dataset.dialect;
      localStorage.setItem("tm_dialect", currentDialect);
      setDialectUI();
      renderVocab();
    });
  });

  $("#speed-select").addEventListener("change", (e) => {
    currentSpeed = Number(e.target.value);
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab, .tab-panel").forEach((el) => el.classList.remove("active"));
      tab.classList.add("active");
      $("#tab-" + tab.dataset.tab).classList.add("active");
    });
  });

  $("#play-dialogue").addEventListener("click", () => {
    speakText(unitData.listening.dialogue.map((d) => d.text).join(". "));
  });
  $("#stop-audio").addEventListener("click", () => window.speechSynthesis.cancel());
  $("#toggle-transcript").addEventListener("click", () => $("#transcript").classList.toggle("hidden"));
  $("#listen-target").addEventListener("click", () => speakText(unitData.speaking[speakingIndex]));
  $("#start-mic").addEventListener("click", startPronunciationTest);
  $("#prev-phrase").addEventListener("click", () => {
    speakingIndex = (speakingIndex - 1 + unitData.speaking.length) % unitData.speaking.length;
    updateSpeakingPhrase();
  });
  $("#next-phrase").addEventListener("click", () => {
    speakingIndex = (speakingIndex + 1) % unitData.speaking.length;
    updateSpeakingPhrase();
  });
}

init();
