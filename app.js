let unitData = null;
let currentDialect = localStorage.getItem("tm_dialect") || "en-US";
let currentTheme = localStorage.getItem("tm_theme") || "blush-peach";
let currentSpeed = 1;
let speakingIndex = 0;
let availableVoices = [];
let convWords = [];

const $ = (s) => document.querySelector(s);

const LEVELS = [
  { code: "A1", name: "مبتدئ مطلق (Beginner)", desc: "الحروف، التحيات، الكلمات الأساسية، والجمل القصيرة اليومية.", active: true },
  { code: "A2", name: "مبتدئ متقدم (Elementary)", desc: "الروتين اليومي، التسوق، الطقس، والماضي البسيط.", active: false },
  { code: "B1", name: "متوسط (Intermediate)", desc: "السفر، العمل، التعبير عن الرأي، والأفعال المركبة.", active: false },
  { code: "B2", name: "فوق المتوسط (Upper-Intermediate)", desc: "المحادثات السريعة، النقاشات، والمصطلحات اليومية.", active: false },
  { code: "C1", name: "متقدم (Advanced)", desc: "الطلاقة العالية في العمل والدراسة والنقاشات الرسمية.", active: false },
  { code: "C2", name: "إتقان تام (Mastery)", desc: "فهم دقيق للهجات والفروق اللغوية كالمتحدث الأصلي.", active: false }
];

const ALPHABET = [
  ["A a", "إي", "Apple", "🍎"], ["B b", "بي", "Book", "📘"], ["C c", "سي", "Cat", "🐱"],
  ["D d", "دي", "Door", "🚪"], ["E e", "إي", "Egg", "🥚"], ["F f", "إف", "Fish", "🐟"],
  ["G g", "جي", "Girl", "👧"], ["H h", "إتش", "Home", "🏠"], ["I i", "آي", "Ice", "🧊"],
  ["J j", "جيه", "Juice", "🧃"], ["K k", "كيه", "Key", "🔑"], ["L l", "إل", "Lion", "🦁"],
  ["M m", "إم", "Moon", "🌙"], ["N n", "إن", "Nose", "👃"], ["O o", "أو", "Orange", "🍊"],
  ["P p", "بي (مهموسة)", "Pen", "🖊️"], ["Q q", "كيو", "Queen", "👑"], ["R r", "آر", "Rain", "🌧️"],
  ["S s", "إس", "Sun", "☀️"], ["T t", "تي", "Tea", "🍵"], ["U u", "يو", "Umbrella", "☂️"],
  ["V v", "في", "Van", "🚐"], ["W w", "دبليو", "Water", "💧"], ["X x", "إكس", "Box", "📦"],
  ["Y y", "واي", "Yes", "👍"], ["Z z", "زي / زِد", "Zebra", "🦓"]
];

let GRAMMAR = [
  { title: "ضمائر الفاعل (Subject Pronouns)", desc: "تُستخدم قبل الفعل لتحديد من يقوم بالفعل.", rule: "I • You • He • She • It • We • They", ex: "She is a student." },
  { title: "فعل الكينونة (Verb to Be)", desc: "يُستخدم لوصف الحالة أو الاسم أو المكان.", rule: "I am | He/She/It is | You/We/They are", ex: "I am happy today." }
];

let VERBS = [
  ["be", "was / were", "been", "يكون"],
  ["go", "went", "gone", "يذهب"],
  ["have", "had", "had", "يملك"]
];

// === تحميل الأصوات بشكل موثوق لدعم US و UK ===
function loadVoices() {
  if ("speechSynthesis" in window) {
    availableVoices = window.speechSynthesis.getVoices() || [];
  }
}
if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function getBestVoice(dialect) {
  if (!availableVoices.length) loadVoices();
  const target = dialect.toLowerCase().replace("_", "-");
  // 1. مطابقة تامة (en-GB أو en-US)
  let v = availableVoices.find((voice) => voice.lang.toLowerCase().replace("_", "-") === target);
  if (v) return v;
  // 2. مطابقة بالبداية
  v = availableVoices.find((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith(target));
  if (v) return v;
  // 3. مطابقة بالاسم (British / UK أو American / US)
  if (target === "en-gb") {
    v = availableVoices.find((voice) => /british|uk|england|hazel|george|libby|sonia/i.test(voice.name));
  } else {
    v = availableVoices.find((voice) => /american|us|united states|david|zira|mark|aria/i.test(voice.name));
  }
  if (v) return v;
  // 4. أي صوت إنجليزي متاح
  return availableVoices.find((voice) => voice.lang.toLowerCase().startsWith("en")) || null;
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
  const match = getBestVoice(currentDialect);
  if (match) {
    u.voice = match;
    u.lang = match.lang;
  }
  window.speechSynthesis.speak(u);
}

// === الثيم ===
function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("tm_theme", theme);
  const sel = $("#theme-select");
  if (sel) sel.value = theme;
}

// === التبديل بين الأيقونات / التبويبات ===
function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === "tab-" + tabName);
  });
}

function setDialectUI() {
  document.querySelectorAll(".dialect-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.dialect === currentDialect);
  });
}

// === العرض ===
function renderLevels() {
  const el = $("#levels-grid");
  if (!el) return;
  el.innerHTML = LEVELS.map((lv) => `
    <article class="card level-card">
      <span class="level-status ${lv.active ? "status-active" : "status-soon"}">
        ${lv.active ? "✅ متاح الآن" : "🔒 قريباً"}
      </span>
      <div class="level-code">${lv.code}</div>
      <h4>${lv.name}</h4>
      <p style="font-size:15px;color:var(--muted);margin:8px 0 12px;">${lv.desc}</p>
      ${lv.active
        ? `<button class="btn btn-primary" onclick="switchTab('vocab')">ابدأ المستوى ${lv.code}</button>`
        : `<button class="btn btn-outline" disabled style="opacity:.6;cursor:not-allowed;">قيد التجهيز</button>`}
    </article>
  `).join("");
}

function renderAlphabet() {
  const el = $("#alphabet-grid");
  if (!el) return;
  el.innerHTML = ALPHABET.map(([ch, ar, ex, emoji]) => `
    <article class="card letter-card">
      <div class="letter-big" dir="ltr">${ch}</div>
      <div class="letter-ar">${ar}</div>
      <div class="letter-ex" dir="ltr">${emoji} ${ex}</div>
      <button class="btn btn-primary" style="padding:6px 12px;font-size:14px;" onclick="speakText('${ch.split(" ")[0]}. ${ex}')">🔊 استمع</button>
    </article>
  `).join("");
}

function renderGrammar() {
  const el = $("#grammar-grid");
  if (!el) return;
  el.innerHTML = GRAMMAR.map((g) => `
    <article class="card">
      <div class="grammar-title">${g.title}</div>
      <p style="font-size:15px;color:var(--muted);">${g.desc}</p>
      <div class="grammar-rule" dir="ltr">${g.rule}</div>
      <div class="vocab-example" dir="ltr">مثال: <strong>${g.ex}</strong></div>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="speakText('${String(g.ex).replace(/'/g, "\\'")}')">🔊 استمع للمثال</button>
      </div>
    </article>
  `).join("");
}

function renderVerbs() {
  const el = $("#verbs-tbody");
  if (!el) return;
  el.innerHTML = VERBS.map(([base, past, pp, ar]) => `
    <tr>
      <td dir="ltr"><strong>${base}</strong></td>
      <td dir="ltr">${past}</td>
      <td dir="ltr">${pp}</td>
      <td>${ar}</td>
      <td><button class="btn btn-outline" style="padding:5px 12px;font-size:14px;" onclick="speakText('${base}, ${String(past).replace(" / ", " or ")}, ${pp}')">🔊</button></td>
    </tr>
  `).join("");
}

function renderVocab() {
  const grid = $("#vocab-grid");
  if (!grid || !unitData) return;
  grid.innerHTML = unitData.vocabulary.map((item) => `
    <article class="card">
      <div class="vocab-emoji">${item.emoji}</div>
      <div class="vocab-word" dir="ltr">${item.word}</div>
      <div class="vocab-ar">${item.meaningAr}</div>
      <div class="vocab-pron">النطق: ${item.pronunciationAr}</div>
      <div class="vocab-example" dir="ltr">${item.example}</div>
      <div class="dialect-note">💡 ${(item.dialectNote && item.dialectNote[currentDialect]) || ""}</div>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="speakText('${item.word.replace(/'/g, "\\'")}')">🔊 استمع</button>
        <button class="btn btn-outline" onclick="speakText('${item.example.replace(/'/g, "\\'")}')">مثال مسموع</button>
      </div>
    </article>
  `).join("");
}

function renderListening() {
  if (!unitData) return;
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
  if (!unitData) return;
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
  if (!unitData) return;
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

// === الكلمات الشاذة ===
async function loadIrregular() {
  try {
    const r = await fetch("data/en/irregular.json");
    if (!r.ok) return;
    const data = await r.json();
    const pBody = $("#irregular-plurals-tbody");
    const cBody = $("#irregular-comp-tbody");
    const vBody = $("#irregular-verbs-tbody");
    if (pBody && data.plurals) {
      pBody.innerHTML = data.plurals.map(([s, p, ar]) => `
        <tr>
          <td dir="ltr"><strong>${s}</strong></td>
          <td dir="ltr">${p}</td>
          <td>${ar}</td>
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${s}, ${p}')">🔊</button></td>
        </tr>`).join("");
    }
    if (cBody && data.comparatives) {
      cBody.innerHTML = data.comparatives.map(([a, b, c, ar]) => `
        <tr>
          <td dir="ltr"><strong>${a}</strong></td>
          <td dir="ltr">${b}</td>
          <td dir="ltr">${c}</td>
          <td>${ar}</td>
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${a}, ${b}, ${c}')">🔊</button></td>
        </tr>`).join("");
    }
    if (vBody && data.verbs) {
      vBody.innerHTML = data.verbs.map(([a, b, c, ar]) => `
        <tr>
          <td dir="ltr"><strong>${a}</strong></td>
          <td dir="ltr">${b}</td>
          <td dir="ltr">${c}</td>
          <td>${ar}</td>
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${a}, ${b.replace(" / ", " or ")}, ${c}')">🔊</button></td>
        </tr>`).join("");
    }
  } catch (e) {
    console.warn("irregular.json load failed:", e);
  }
}

// === بنك كلمات المحادثة ===
async function loadConvWords() {
  const tbody = $("#cw-tbody");
  if (!tbody) return;
  try {
    const r = await fetch("data/en/conversation-words.json");
    if (!r.ok) return;
    convWords = await r.json();
    const cats = [...new Set(convWords.map((w) => w.cat))];
    const sel = $("#cw-cat");
    if (sel) {
      cats.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", renderConvWords);
    }
    const search = $("#cw-search");
    if (search) search.addEventListener("input", renderConvWords);
    renderConvWords();
  } catch (e) {
    console.warn("conversation-words.json load failed:", e);
  }
}

function renderConvWords() {
  const tbody = $("#cw-tbody");
  if (!tbody) return;
  const q = ($("#cw-search")?.value || "").trim().toLowerCase();
  const cat = $("#cw-cat")?.value || "all";
  const filtered = convWords.filter((item) => {
    const matchCat = cat === "all" || item.cat === cat;
    const matchQ = !q || item.word.toLowerCase().includes(q) || item.ar.includes(q);
    return matchCat && matchQ;
  });
  if ($("#cw-count")) $("#cw-count").textContent = filtered.length;
  tbody.innerHTML = filtered.map((item) => `
    <tr>
      <td dir="ltr"><strong>${item.word}</strong></td>
      <td>${item.ar}</td>
      <td>${item.pron}</td>
      <td>${item.cat}</td>
      <td dir="ltr" style="font-size:14px;">${item.ex}</td>
      <td>
        <button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${item.word.replace(/'/g, "\\'")}')">🔊 كلمة</button>
        <button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${item.ex.replace(/'/g, "\\'")}')">جملة</button>
      </td>
    </tr>`).join("");
}

// === جدول حفظ الكلمات ===
const WB_KEY = "tm_wordbank";
function getWordBank() {
  const saved = localStorage.getItem(WB_KEY);
  if (saved) return JSON.parse(saved);
  return [
    { word: "Good morning", meaning: "صباح الخير", category: "تحيات", learned: false },
    { word: "Water", meaning: "ماء", category: "يومي", learned: false },
    { word: "Coffee", meaning: "قهوة", category: "يومي", learned: false },
    { word: "Thank you", meaning: "شكراً لك", category: "تحيات", learned: false }
  ];
}
function saveWordBank(list) {
  localStorage.setItem(WB_KEY, JSON.stringify(list));
}
function renderWordBank() {
  const tbody = $("#wb-tbody");
  if (!tbody) return;
  const list = getWordBank();
  if ($("#wb-total")) $("#wb-total").textContent = list.length;
  if ($("#wb-done")) $("#wb-done").textContent = list.filter((x) => x.learned).length;
  tbody.innerHTML = list.map((item, i) => `
    <tr>
      <td><input type="checkbox" ${item.learned ? "checked" : ""} onchange="toggleWordLearned(${i})" style="width:20px;height:20px;cursor:pointer;" /></td>
      <td dir="ltr"><strong>${item.word}</strong></td>
      <td>${item.meaning}</td>
      <td>${item.category || "-"}</td>
      <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakText('${item.word.replace(/'/g, "\\'")}')">🔊</button></td>
      <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="deleteWord(${i})">🗑️</button></td>
    </tr>`).join("");
}
function toggleWordLearned(i) {
  const list = getWordBank();
  list[i].learned = !list[i].learned;
  saveWordBank(list);
  renderWordBank();
}
function deleteWord(i) {
  const list = getWordBank();
  list.splice(i, 1);
  saveWordBank(list);
  renderWordBank();
}
function initWordBank() {
  renderWordBank();
  const addBtn = $("#wb-add");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const w = $("#wb-word").value.trim();
      const m = $("#wb-meaning").value.trim();
      const c = $("#wb-category").value.trim() || "عام";
      if (!w || !m) return alert("اكتب الكلمة بالإنجليزية والمعنى بالعربية أولاً.");
      const list = getWordBank();
      list.unshift({ word: w, meaning: m, category: c, learned: false });
      saveWordBank(list);
      $("#wb-word").value = "";
      $("#wb-meaning").value = "";
      $("#wb-category").value = "";
      renderWordBank();
    });
  }
}

// === التهيئة الرئيسية (تربط الأزرار أولاً حتى لا تتعطل أبداً) ===
async function init() {
  // 1. تفعيل الثيم واللهجة والتبويبات فوراً
  applyTheme(currentTheme);
  setDialectUI();

  $("#theme-select")?.addEventListener("change", (e) => applyTheme(e.target.value));
  $("#speed-select")?.addEventListener("change", (e) => { currentSpeed = Number(e.target.value); });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });

  document.querySelectorAll(".dialect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentDialect = btn.dataset.dialect;
      localStorage.setItem("tm_dialect", currentDialect);
      setDialectUI();
      renderVocab();
      loadVoices();
    });
  });

  // 2. عرض الأقسام الفورية
  renderLevels();
  renderAlphabet();
  renderGrammar();
  renderVerbs();
  initWordBank();

  // 3. ربط أزرار المختبرات
  $("#play-dialogue")?.addEventListener("click", () => {
    if (unitData) speakText(unitData.listening.dialogue.map((d) => d.text).join(". "));
  });
  $("#stop-audio")?.addEventListener("click", () => window.speechSynthesis.cancel());
  $("#toggle-transcript")?.addEventListener("click", () => $("#transcript")?.classList.toggle("hidden"));
  $("#listen-target")?.addEventListener("click", () => {
    if (unitData) speakText(unitData.speaking[speakingIndex]);
  });
  $("#start-mic")?.addEventListener("click", startPronunciationTest);
  $("#prev-phrase")?.addEventListener("click", () => {
    if (!unitData) return;
    speakingIndex = (speakingIndex - 1 + unitData.speaking.length) % unitData.speaking.length;
    updateSpeakingPhrase();
  });
  $("#next-phrase")?.addEventListener("click", () => {
    if (!unitData) return;
    speakingIndex = (speakingIndex + 1) % unitData.speaking.length;
    updateSpeakingPhrase();
  });

  // 4. تحميل ملفات JSON بأمان (أي فشل في ملف لا يعطّل الباقي)
  try {
    const r = await fetch("data/en/a1-u1.json");
    if (r.ok) {
      unitData = await r.json();
      renderVocab();
      renderListening();
      updateSpeakingPhrase();
    }
  } catch (e) { console.warn("a1-u1.json:", e); }

  try {
    const gr = await fetch("data/en/grammar.json");
    if (gr.ok) { GRAMMAR = await gr.json(); renderGrammar(); }
  } catch (e) { console.warn("grammar.json:", e); }

  try {
    const vr = await fetch("data/en/verbs.json");
    if (vr.ok) { VERBS = await vr.json(); renderVerbs(); }
  } catch (e) { console.warn("verbs.json:", e); }

  loadIrregular();
  loadConvWords();
}

document.addEventListener("DOMContentLoaded", init);
