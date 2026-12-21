let unitData = null;
let currentDialect = localStorage.getItem("tm_dialect") || "en-US";
let currentTheme = localStorage.getItem("tm_theme") || "blush-peach";
let currentSpeed = 1;
let speakingIndex = 0;
let availableVoices = [];
let convWords = [];
let dialogueIndex = 0;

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

let GRAMMAR = [];
let VERBS = [];

const LISTENING_LABS = [
  {
    title: "1. تحية الصباح (Morning Greeting)",
    dialogue: [
      { speaker: "Sarah", text: "Good morning! How are you today?" },
      { speaker: "Nora", text: "Good morning! I am very well, thank you. Coffee or water?" },
      { speaker: "Sarah", text: "Water, please. I already had coffee at home." },
      { speaker: "Nora", text: "Great! Here is your water. Have a nice day!" }
    ],
    questions: [
      { q: "ماذا طلبت سارة من نورا؟", options: ["Coffee (قهوة)", "Water (ماء)"], answer: 1 },
      { q: "أين شربت سارة القهوة؟", options: ["في المنزل (at home)", "في العمل (at work)"], answer: 0 }
    ]
  },
  {
    title: "2. في المقهى (At the Café)",
    dialogue: [
      { speaker: "Barista", text: "Hello! Welcome to our café. What would you like to order?" },
      { speaker: "Guest", text: "Hello! I would like a cup of green tea and a cheese sandwich, please." },
      { speaker: "Barista", text: "Sure! Anything else?" },
      { speaker: "Guest", text: "No, thank you. How much is the bill?" },
      { speaker: "Barista", text: "That will be eight dollars, please." }
    ],
    questions: [
      { q: "ماذا طلب الزبون مع الشاي الأخضر؟", options: ["ساندوتش جبن", "كيكة شوكولاتة"], answer: 0 },
      { q: "كم قيمة الفاتورة؟", options: ["5 دولارات", "8 دولارات"], answer: 1 }
    ]
  },
  {
    title: "3. في المطار (At the Airport)",
    dialogue: [
      { speaker: "Officer", text: "Good afternoon. May I see your passport and ticket, please?" },
      { speaker: "Traveler", text: "Yes, of course. Here they are." },
      { speaker: "Officer", text: "Thank you. Where are you flying today?" },
      { speaker: "Traveler", text: "I am flying to London for a business meeting." },
      { speaker: "Officer", text: "Great! Your gate is number twelve. Have a safe flight!" }
    ],
    questions: [
      { q: "إلى أين يسافر المسافر؟", options: ["لندن (London)", "باريس (Paris)"], answer: 0 },
      { q: "ما رقم البوابة؟", options: ["12 (twelve)", "20 (twenty)"], answer: 0 }
    ]
  },
  {
    title: "4. في العمل (At the Office)",
    dialogue: [
      { speaker: "Manager", text: "Hi Majed, are you ready for the team meeting?" },
      { speaker: "Majed", text: "Yes, I am ready. I prepared the report and sent it by email." },
      { speaker: "Manager", text: "Excellent work! The meeting starts at ten o'clock." },
      { speaker: "Majed", text: "Thank you. I will be there early." }
    ],
    questions: [
      { q: "كيف أرسل ماجد التقرير؟", options: ["عبر البريد الإلكتروني (email)", "ورقياً"], answer: 0 },
      { q: "متى يبدأ الاجتماع؟", options: ["الساعة 9", "الساعة 10"], answer: 1 }
    ]
  }
];

// === تحميل الأصوات الأنثوية بدقة ===
function loadVoices() {
  if ("speechSynthesis" in window) {
    availableVoices = window.speechSynthesis.getVoices() || [];
  }
}
if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function getBestFemaleVoice(dialect) {
  if (!availableVoices.length) loadVoices();
  const target = dialect.toLowerCase().replace("_", "-");
  const femaleRegex = /female|aria|jenny|zira|samantha|victoria|karen|moira|tessa|libby|sonia|hazel|kate|serena|martha|natasha|ava|emma|olivia|google uk english female|google us english/i;

  const langVoices = availableVoices.filter((v) => v.lang.toLowerCase().replace("_", "-") === target || v.lang.toLowerCase().replace("_", "-").startsWith(target));
  // 1. صوت أنثوي مطابق تماماً للهجة
  let v = langVoices.find((voice) => femaleRegex.test(voice.name));
  if (v) return v;
  // 2. أي صوت أنثوي إنجليزي
  const enVoices = availableVoices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  v = enVoices.find((voice) => femaleRegex.test(voice.name));
  if (v) return v;
  // 3. أي صوت مطابق للهجة
  if (langVoices.length) return langVoices[0];
  // 4. أي صوت إنجليزي متاح
  return enVoices[0] || null;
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
  u.pitch = 1.08; // نبرة أنثوية ناعمة وواضحة
  const match = getBestFemaleVoice(currentDialect);
  if (match) {
    u.voice = match;
    u.lang = match.lang;
  }
  window.speechSynthesis.speak(u);
}

// دوال الشرح الصوتي للأفعال والكلمات الشاذة
function speakVerbExplain(base, past, pp) {
  const cleanPast = String(past).replace(" / ", " or ");
  speakText(`The base verb is ${base}. The past tense is ${cleanPast}. And the past participle is ${pp}.`);
}
function speakPluralExplain(single, plural) {
  speakText(`One ${single}. Two or more ${plural}.`);
}
function speakCompExplain(adj, comp, sup) {
  speakText(`The adjective is ${adj}. Comparative is ${comp}. And superlative is ${sup}.`);
}

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("tm_theme", theme);
  const sel = $("#theme-select");
  if (sel) sel.value = theme;
}

function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((el) => el.classList.toggle("active", el.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === "tab-" + tabName));
}

function setDialectUI() {
  document.querySelectorAll(".dialect-btn").forEach((b) => b.classList.toggle("active", b.dataset.dialect === currentDialect));
}

function renderLevels() {
  const el = $("#levels-grid");
  if (!el) return;
  el.innerHTML = LEVELS.map((lv) => `
    <article class="card level-card">
      <span class="level-status ${lv.active ? "status-active" : "status-soon"}">${lv.active ? " متاح الآن" : " قريباً"}</span>
      <div class="level-code">${lv.code}</div>
      <h4>${lv.name}</h4>
      <p style="font-size:15px;color:var(--muted);margin:8px 0 12px;">${lv.desc}</p>
      ${lv.active
        ? `<button class="btn btn-primary" onclick="switchTab('vocab')">ابدأ المستوى ${lv.code}</button>`
        : `<button class="btn btn-outline" disabled style="opacity:.6;cursor:not-allowed;">قيد التجهيز</button>`}
    </article>`).join("");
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
    </article>`).join("");
}

function renderGrammar() {
  const el = $("#grammar-grid");
  if (!el) return;
  el.innerHTML = GRAMMAR.map((g) => `
    <article class="card">
      <div class="grammar-title">${g.title} ${g.level ? `<span class="badge" style="font-size:12px;">${g.level}</span>` : ""}</div>
      <p style="font-size:15px;color:var(--navy);line-height:1.8;margin-bottom:8px;">${g.desc}</p>
      <div class="grammar-rule" dir="ltr">${g.rule}</div>
      <div class="vocab-example" dir="ltr">
        <strong>${g.ex}</strong>
        ${g.exAr ? `<div style="color:var(--muted);font-size:14px;margin-top:4px;" dir="rtl">${g.exAr}</div>` : ""}
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="speakText('${String(g.ex).replace(/'/g, "\\'")}')">🔊 استمع للمثال</button>
      </div>
    </article>`).join("");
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
      <td><button class="btn btn-outline" style="padding:5px 12px;font-size:14px;" onclick="speakVerbExplain('${base}', '${past}', '${pp}')">🔊 شرح ونطق</button></td>
    </tr>`).join("");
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
    </article>`).join("");
}

function renderListening() {
  const lab = LISTENING_LABS[dialogueIndex];
  const card = document.querySelector("#tab-listening .lab-card");
  if (!card) return;
  const h3 = card.querySelector("h3");
  if (h3) h3.textContent = `🎧 ${lab.title} (${dialogueIndex + 1} من ${LISTENING_LABS.length})`;

  let nav = document.querySelector("#dialogue-nav");
  if (!nav) {
    nav = document.createElement("div");
    nav.id = "dialogue-nav";
    nav.className = "btn-row";
    nav.style.marginBottom = "12px";
    nav.innerHTML = LISTENING_LABS.map((l, i) => `<button class="btn btn-outline" style="font-size:14px;padding:6px 12px;" onclick="selectDialogue(${i})">محادثة ${i + 1}</button>`).join("");
    h3.insertAdjacentElement("afterend", nav);
  }

  $("#transcript").innerHTML = lab.dialogue.map((line) => `<p><strong>${line.speaker}:</strong> ${line.text}</p>`).join("");
  $("#quiz-container").innerHTML = lab.questions.map((q, qi) => `
    <div class="quiz-item">
      <p><strong>${qi + 1}. ${q.q}</strong></p>
      ${q.options.map((opt, oi) => `<button class="quiz-opt" data-q="${qi}" data-o="${oi}">${opt}</button>`).join("")}
    </div>`).join("");

  document.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const isRight = Number(btn.dataset.o) === lab.questions[Number(btn.dataset.q)].answer;
      btn.classList.remove("correct", "wrong");
      btn.classList.add(isRight ? "correct" : "wrong");
    });
  });
}

function selectDialogue(i) {
  dialogueIndex = i;
  renderListening();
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
    res.textContent = ok ? `🟢 ممتاز! سمع المتصفح: "${heard}"` : `🟠 قريب جداً! سمع المتصفح: "${heard}" — أعد المحاولة بوضوح.`;
  };
  rec.onerror = () => {
    res.className = "result-box warn";
    res.textContent = "لم يتم التقاط صوت واضح. تأكد من صلاحية الميكروفون وأعد المحاولة.";
  };
  rec.start();
}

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
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakPluralExplain('${s}', '${p}')">🔊 شرح ونطق</button></td>
        </tr>`).join("");
    }
    if (cBody && data.comparatives) {
      cBody.innerHTML = data.comparatives.map(([a, b, c, ar]) => `
        <tr>
          <td dir="ltr"><strong>${a}</strong></td>
          <td dir="ltr">${b}</td>
          <td dir="ltr">${c}</td>
          <td>${ar}</td>
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakCompExplain('${a}', '${b}', '${c}')">🔊 شرح ونطق</button></td>
        </tr>`).join("");
    }
    if (vBody && data.verbs) {
      vBody.innerHTML = data.verbs.map(([a, b, c, ar]) => `
        <tr>
          <td dir="ltr"><strong>${a}</strong></td>
          <td dir="ltr">${b}</td>
          <td dir="ltr">${c}</td>
          <td>${ar}</td>
          <td><button class="btn btn-outline" style="padding:4px 10px;font-size:14px;" onclick="speakVerbExplain('${a}', '${b}', '${c}')">🔊 شرح ونطق</button></td>
        </tr>`).join("");
    }
  } catch (e) { console.warn("irregular.json:", e); }
}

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
      sel.innerHTML = '<option value="all">جميع التصنيفات</option>';
      cats.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", renderConvWords);
    }
    $("#cw-search")?.addEventListener("input", renderConvWords);
    renderConvWords();
  } catch (e) { console.warn("conversation-words.json:", e); }
}

function renderConvWords() {
  const tbody = $("#cw-tbody");
  if (!tbody) return;
  const q = ($("#cw-search")?.value || "").trim().toLowerCase();
  const cat = $("#cw-cat")?.value || "all";
  const filtered = convWords.filter((item) => (cat === "all" || item.cat === cat) && (!q || item.word.toLowerCase().includes(q) || item.ar.includes(q)));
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

const WB_KEY = "tm_wordbank";
function getWordBank() {
  const saved = localStorage.getItem(WB_KEY);
  if (saved) return JSON.parse(saved);
  return [
    { word: "Good morning", meaning: "صباح الخير", category: "تحيات", learned: false },
    { word: "Thank you", meaning: "شكراً لك", category: "تحيات", learned: false },
    { word: "Excuse me", meaning: "لو سمحت / عفواً", category: "تحيات", learned: false },
    { word: "Water", meaning: "ماء", category: "يومي", learned: false },
    { word: "Coffee", meaning: "قهوة", category: "يومي", learned: false },
    { word: "Bread", meaning: "خبز", category: "طعام", learned: false },
    { word: "Breakfast", meaning: "إفطار", category: "طعام", learned: false },
    { word: "Family", meaning: "عائلة", category: "يومي", learned: false },
    { word: "Friend", meaning: "صديق", category: "يومي", learned: false },
    { word: "Work", meaning: "عمل", category: "عمل", learned: false },
    { word: "Study", meaning: "يدرس", category: "دراسة", learned: false },
    { word: "Teacher", meaning: "معلم", category: "دراسة", learned: false },
    { word: "Question", meaning: "سؤال", category: "دراسة", learned: false },
    { word: "Answer", meaning: "إجابة", category: "دراسة", learned: false },
    { word: "Airport", meaning: "مطار", category: "سفر", learned: false },
    { word: "Ticket", meaning: "تذكرة", category: "سفر", learned: false },
    { word: "Passport", meaning: "جواز سفر", category: "سفر", learned: false },
    { word: "Happy", meaning: "سعيد", category: "مشاعر", learned: false },
    { word: "Ready", meaning: "جاهز", category: "صفات", learned: false },
    { word: "Success", meaning: "نجاح", category: "أهداف", learned: false }
  ];
}
function saveWordBank(list) { localStorage.setItem(WB_KEY, JSON.stringify(list)); }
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
function toggleWordLearned(i) { const list = getWordBank(); list[i].learned = !list[i].learned; saveWordBank(list); renderWordBank(); }
function deleteWord(i) { const list = getWordBank(); list.splice(i, 1); saveWordBank(list); renderWordBank(); }
function initWordBank() {
  renderWordBank();
  $("#wb-add")?.addEventListener("click", () => {
    const w = $("#wb-word").value.trim();
    const m = $("#wb-meaning").value.trim();
    const c = $("#wb-category").value.trim() || "عام";
    if (!w || !m) return alert("اكتب الكلمة بالإنجليزية والمعنى بالعربية أولاً.");
    const list = getWordBank();
    list.unshift({ word: w, meaning: m, category: c, learned: false });
    saveWordBank(list);
    $("#wb-word").value = ""; $("#wb-meaning").value = ""; $("#wb-category").value = "";
    renderWordBank();
  });
}

async function init() {
  applyTheme(currentTheme);
  setDialectUI();
  $("#theme-select")?.addEventListener("change", (e) => applyTheme(e.target.value));
  $("#speed-select")?.addEventListener("change", (e) => { currentSpeed = Number(e.target.value); });
  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => switchTab(tab.dataset.tab)));
  document.querySelectorAll(".dialect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentDialect = btn.dataset.dialect;
      localStorage.setItem("tm_dialect", currentDialect);
      setDialectUI();
      renderVocab();
      loadVoices();
    });
  });

  renderLevels();
  renderAlphabet();
  renderListening();
  initWordBank();

  $("#play-dialogue")?.addEventListener("click", () => {
    const lab = LISTENING_LABS[dialogueIndex];
    speakText(lab.dialogue.map((d) => d.text).join(". "));
  });
  $("#stop-audio")?.addEventListener("click", () => window.speechSynthesis.cancel());
  $("#toggle-transcript")?.addEventListener("click", () => $("#transcript")?.classList.toggle("hidden"));
  $("#listen-target")?.addEventListener("click", () => { if (unitData) speakText(unitData.speaking[speakingIndex]); });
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

  try { const r = await fetch("data/en/a1-u1.json"); if (r.ok) { unitData = await r.json(); renderVocab(); updateSpeakingPhrase(); } } catch (e) {}
  try { const gr = await fetch("data/en/grammar.json"); if (gr.ok) { GRAMMAR = await gr.json(); renderGrammar(); } } catch (e) {}
  try { const vr = await fetch("data/en/verbs.json"); if (vr.ok) { VERBS = await vr.json(); renderVerbs(); } } catch (e) {}
  loadIrregular();
  loadConvWords();
}

document.addEventListener("DOMContentLoaded", init);

// === نافذة الشرح التفصيلي للقواعد ونطق الحروف ===
let PRON_RULES = [];

function openDetailModal(title, htmlContent) {
  const modal = $("#detail-modal");
  if (!modal) return;
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = htmlContent;
  modal.classList.remove("hidden");
}

function closeDetailModal() {
  $("#detail-modal")?.classList.add("hidden");
}

function openGrammarDetail(index) {
  const g = GRAMMAR[index];
  if (!g) return;
  const safeEx = String(g.ex).replace(/'/g, "\\'");
  openDetailModal(g.title, `
    <span class="badge">${g.level || "Grammar"}</span>
    <p style="margin:12px 0;line-height:1.9;">${g.desc}</p>
    <div class="case-box">
      <strong>القاعدة:</strong>
      <div dir="ltr" style="margin-top:6px;font-weight:700;color:var(--primary-dark);">${g.rule}</div>
    </div>
    <div class="case-box">
      <strong>مثال تطبيقي:</strong>
      <div dir="ltr" style="margin-top:6px;font-size:18px;font-weight:700;">${g.ex}</div>
      ${g.exAr ? `<div style="color:var(--muted);margin-top:4px;">${g.exAr}</div>` : ""}
      <button class="btn btn-primary" style="margin-top:10px;" onclick="speakText('${safeEx}')">🔊 استمع للمثال</button>
    </div>
  `);
}

function openPronRuleDetail(index) {
  const r = PRON_RULES[index];
  if (!r) return;
  const casesHtml = (r.cases || []).map((c) => `
    <div class="case-box">
      <strong>${c.label}</strong>
      <div style="margin-top:8px;">
        ${(c.examples || []).map((ex) => {
          const eng = ex.split(" (")[0].replace(/'/g, "\\'");
          return `<button class="ex-chip" onclick="speakText('${eng}')">🔊 <span dir="ltr">${ex}</span></button>`;
        }).join("")}
      </div>
    </div>`).join("");
  openDetailModal(r.title, `
    <p style="line-height:1.9;">${r.details}</p>
    ${casesHtml}
  `);
}

function renderPronRules() {
  const el = $("#pron-rules-grid");
  if (!el) return;
  el.innerHTML = PRON_RULES.map((r, i) => `
    <article class="card clickable-card" onclick="openPronRuleDetail(${i})">
      <div class="grammar-title">${r.title}</div>
      <p style="font-size:15px;color:var(--muted);margin-bottom:10px;">${r.short}</p>
      <span class="btn btn-outline" style="display:inline-block;font-size:14px;padding:6px 14px;">افتح الشرح والأمثلة ←</span>
    </article>`).join("");
}

// جعل بطاقات القواعد أيضاً قابلة للضغط
const _origRenderGrammar = renderGrammar;
renderGrammar = function () {
  const el = $("#grammar-grid");
  if (!el) return;
  el.innerHTML = GRAMMAR.map((g, i) => `
    <article class="card clickable-card" onclick="openGrammarDetail(${i})">
      <div class="grammar-title">${g.title} ${g.level ? `<span class="badge" style="font-size:12px;">${g.level}</span>` : ""}</div>
      <p style="font-size:15px;color:var(--muted);line-height:1.7;margin-bottom:8px;">${g.desc}</p>
      <div class="grammar-rule" dir="ltr">${g.rule}</div>
      <div class="btn-row">
        <span class="btn btn-outline" style="font-size:14px;padding:6px 14px;">اضغط لعرض الشرح والأمثلة ←</span>
        <button class="btn btn-primary" onclick="event.stopPropagation();speakText('${String(g.ex).replace(/'/g, "\\'")}')">🔊 استمع</button>
      </div>
    </article>`).join("");
};

async function loadPronRules() {
  try {
    const r = await fetch("data/en/pronunciation-rules.json");
    if (r.ok) {
      PRON_RULES = await r.json();
      renderPronRules();
    }
  } catch (e) { console.warn("pronunciation-rules.json:", e); }
}

document.addEventListener("DOMContentLoaded", () => {
  loadPronRules();
});

// === تحديث شريط التقدم العام ===
function updateGlobalProgress() {
  const bar = $("#global-progress-bar");
  const txt = $("#global-progress-text");
  if (!bar || !txt) return;
  const list = getWordBank();
  const learned = list.filter((x) => x.learned).length;
  const wordPct = list.length ? Math.min(100, Math.round((learned / list.length) * 100)) : 0;
  const bestQuiz = Number(localStorage.getItem("tm_best_quiz") || 0);
  const quizPct = Math.round((bestQuiz / 10) * 100);
  const totalPct = Math.round((wordPct * 0.5) + (quizPct * 0.5));
  bar.style.width = totalPct + "%";
  txt.textContent = `${totalPct}% (كلمات: ${learned}/${list.length} • اختبار: ${bestQuiz}/10)`;
}

// === إضافة كلمة مباشرة إلى جدول «كلماتي» ===
function addWordToBank(word, meaning, category) {
  const list = getWordBank();
  const exists = list.some((x) => x.word.toLowerCase() === word.toLowerCase());
  if (exists) {
    alert(`الكلمة "${word}" موجودة مسبقاً في جدول كلماتك.`);
    return;
  }
  list.unshift({ word, meaning, category: category || "محادثة", learned: false });
  saveWordBank(list);
  renderWordBank();
  updateGlobalProgress();
  alert(`✅ تمت إضافة "${word}" إلى جدول كلماتك!`);
}

// تحديث عرض جدول بنك كلمات المحادثة لإضافة زر "+ لكلماتي"
renderConvWords = function () {
  const tbody = $("#cw-tbody");
  if (!tbody) return;
  const q = ($("#cw-search")?.value || "").trim().toLowerCase();
  const cat = $("#cw-cat")?.value || "all";
  const filtered = convWords.filter((item) => (cat === "all" || item.cat === cat) && (!q || item.word.toLowerCase().includes(q) || item.ar.includes(q)));
  if ($("#cw-count")) $("#cw-count").textContent = filtered.length;
  tbody.innerHTML = filtered.map((item) => {
    const safeW = item.word.replace(/'/g, "\\'");
    const safeEx = item.ex.replace(/'/g, "\\'");
    const safeAr = item.ar.replace(/'/g, "\\'");
    const safeCat = item.cat.replace(/'/g, "\\'");
    return `
      <tr>
        <td dir="ltr"><strong>${item.word}</strong></td>
        <td>${item.ar}</td>
        <td>${item.pron}</td>
        <td>${item.cat}</td>
        <td dir="ltr" style="font-size:14px;">${item.ex}</td>
        <td>
          <button class="btn btn-outline" style="padding:4px 8px;font-size:13px;" onclick="speakText('${safeW}')">🔊 كلمة</button>
          <button class="btn btn-outline" style="padding:4px 8px;font-size:13px;" onclick="speakText('${safeEx}')">جملة</button>
          <button class="btn btn-primary" style="padding:4px 8px;font-size:13px;" onclick="addWordToBank('${safeW}', '${safeAr}', '${safeCat}')">+ لكلماتي</button>
        </td>
      </tr>`;
  }).join("");
};

// ربط تحديث شريط التقدم عند تعديل جدول «كلماتي»
const _origRenderWB = renderWordBank;
renderWordBank = function () {
  _origRenderWB();
  updateGlobalProgress();
};

// === بطاقات المراجعة السريعة (Flashcards) ===
let fcIndex = 0;
let fcFlipped = false;

function getFlashcardDeck() {
  if (convWords && convWords.length) return convWords;
  return [
    { word: "Good morning", ar: "صباح الخير", pron: "غود مورنينغ", cat: "تحيات", ex: "Good morning, everyone." },
    { word: "Thank you", ar: "شكراً لك", pron: "ثانك يو", cat: "تحيات", ex: "Thank you for your help." },
    { word: "Water", ar: "ماء", pron: "ووتر", cat: "يومي", ex: "Drink plenty of water." }
  ];
}
function renderFlashcard() {
  const deck = getFlashcardDeck();
  if (!deck.length || !$("#fc-main")) return;
  const item = deck[fcIndex % deck.length];
  $("#fc-counter").textContent = `${(fcIndex % deck.length) + 1} / ${deck.length}`;
  if (!fcFlipped) {
    $("#fc-face-label").textContent = "الوجه الأمامي (اضغط للتقليب)";
    $("#fc-main").setAttribute("dir", "ltr");
    $("#fc-main").textContent = item.word;
    $("#fc-sub").textContent = `النطق التقريبي: ${item.pron}`;
  } else {
    $("#fc-face-label").textContent = "الترجمة والمثال";
    $("#fc-main").setAttribute("dir", "rtl");
    $("#fc-main").textContent = item.ar;
    $("#fc-sub").innerHTML = `<span dir="ltr" style="display:block;font-weight:600;color:var(--navy);">${item.ex}</span>`;
  }
}
function flipFlashcard() { fcFlipped = !fcFlipped; renderFlashcard(); }
function nextFlashcard() { fcIndex = (fcIndex + 1) % getFlashcardDeck().length; fcFlipped = false; renderFlashcard(); }
function prevFlashcard() { const len = getFlashcardDeck().length; fcIndex = (fcIndex - 1 + len) % len; fcFlipped = false; renderFlashcard(); }
function speakCurrentFlashcard() { const item = getFlashcardDeck()[fcIndex % getFlashcardDeck().length]; speakText(fcFlipped ? item.ex : item.word); }
function saveCurrentFlashcard() { const item = getFlashcardDeck()[fcIndex % getFlashcardDeck().length]; addWordToBank(item.word, item.ar, item.cat); }

// === اختبار نهاية الوحدة (10 أسئلة) ===
const UNIT_QUIZ = [
  { q: "ما معنى كلمة (Excuse me)؟", options: ["شكراً لك", "عفواً / لو سمحت", "إلى اللقاء"], ans: 1 },
  { q: "كيف يُنطق حرف C في كلمة (City)؟", options: ["س (s)", "ك (k)", "ش (sh)"], ans: 0 },
  { q: "أي جملة صحيحة نحوياً؟", options: ["She are happy.", "She is happy.", "She am happy."], ans: 1 },
  { q: "ما هو الجمع الشاذ لكلمة (Child)؟", options: ["Childs", "Children", "Childes"], ans: 1 },
  { q: "ما هو الماضي من الفعل (Go)؟", options: ["Goed", "Gone", "Went"], ans: 2 },
  { q: "أي أداة نستخدم قبل كلمة (Apple)؟", options: ["a", "an", "the"], ans: 1 },
  { q: "ما معنى كلمة (Airport)؟", options: ["فندق", "مطار", "محطة"], ans: 1 },
  { q: "حرف الجر الصحيح مع الساعة (___ 8 o'clock):", options: ["in", "on", "at"], ans: 2 },
  { q: "ما معنى عبارة (Practice makes perfect)؟", options: ["الممارسة تصنع الإتقان", "لا وقت للعمل", "صباح الخير"], ans: 0 },
  { q: "ما هو التصريف الثالث من الفعل (Write)؟", options: ["Wrote", "Written", "Writed"], ans: 1 }
];
let quizAnswers = {};

function renderUnitQuiz() {
  const listEl = $("#unit-quiz-list");
  if (!listEl) return;
  quizAnswers = {};
  const best = localStorage.getItem("tm_best_quiz");
  if ($("#best-quiz-score")) $("#best-quiz-score").textContent = best ? `${best} / 10` : "لم يُختبر بعد";
  listEl.innerHTML = UNIT_QUIZ.map((item, qi) => `
    <div class="quiz-item" id="uq-item-${qi}">
      <p><strong>${qi + 1}. ${item.q}</strong></p>
      ${item.options.map((opt, oi) => `<button class="quiz-opt" data-uq="${qi}" data-uo="${oi}" onclick="pickUnitQuizOpt(${qi}, ${oi}, this)">${opt}</button>`).join("")}
    </div>`).join("");
}

function pickUnitQuizOpt(qi, oi, btn) {
  quizAnswers[qi] = oi;
  document.querySelectorAll(`[data-uq="${qi}"]`).forEach((b) => {
    b.style.borderColor = "var(--border)";
    b.style.background = "#fff";
  });
  btn.style.borderColor = "var(--primary)";
  btn.style.background = "var(--accent-bg)";
}

function gradeUnitQuiz() {
  let score = 0;
  UNIT_QUIZ.forEach((item, qi) => {
    const picked = quizAnswers[qi];
    const buttons = document.querySelectorAll(`[data-uq="${qi}"]`);
    buttons.forEach((b, oi) => {
      b.classList.remove("correct", "wrong");
      b.style.background = "";
      b.style.borderColor = "";
      if (oi === item.ans) b.classList.add("correct");
      else if (oi === picked && picked !== item.ans) b.classList.add("wrong");
    });
    if (picked === item.ans) score++;
  });
  const prevBest = Number(localStorage.getItem("tm_best_quiz") || 0);
  if (score > prevBest) localStorage.setItem("tm_best_quiz", String(score));
  if ($("#best-quiz-score")) $("#best-quiz-score").textContent = `${Math.max(score, prevBest)} / 10`;
  updateGlobalProgress();
  alert(`🎯 نتيجتك في اختبار الوحدة: ${score} من 10!`);
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    renderFlashcard();
    renderUnitQuiz();
    updateGlobalProgress();
  }, 300);
});

// === تحديث صيغة نطق الأفعال والكلمات الشاذة + اختيار الصوت اليدوي ===
let selectedVoiceName = localStorage.getItem("tm_voice_name") || "auto";

function populateVoiceSelect() {
  const sel = $("#voice-select");
  if (!sel || !("speechSynthesis" in window)) return;
  const voices = (window.speechSynthesis.getVoices() || []).filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  sel.innerHTML = `<option value="auto">🎙️ صوت تلقائي (${currentDialect === "en-GB" ? "UK" : "US"})</option>` +
    voices.map((v) => `<option value="${v.name}">${v.name} (${v.lang})</option>`).join("");
  if ([...sel.options].some((o) => o.value === selectedVoiceName)) {
    sel.value = selectedVoiceName;
  } else {
    sel.value = "auto";
  }
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.addEventListener("voiceschanged", populateVoiceSelect);
}

// إعادة تعريف speakText لاستخدام الصوت الذي اختاره المستخدم يدوياً إن وجد
speakText = function (text) {
  if (!("speechSynthesis" in window)) {
    alert("المتصفح لا يدعم النطق الصوتي.");
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = currentDialect;
  u.rate = currentSpeed;

  const allVoices = window.speechSynthesis.getVoices() || [];
  let chosen = null;
  if (selectedVoiceName && selectedVoiceName !== "auto") {
    chosen = allVoices.find((v) => v.name === selectedVoiceName) || null;
  }
  if (!chosen) {
    chosen = getBestFemaleVoice(currentDialect);
    u.pitch = 1.05;
  }
  if (chosen) {
    u.voice = chosen;
    u.lang = chosen.lang;
  }
  window.speechSynthesis.speak(u);
};

// صيغة نطق الأفعال المطلوبة تماماً
speakVerbExplain = function (base, past, pp) {
  const cleanPast = String(past).replace(" / ", " or ");
  speakText(`Present verb: ${base}. Past tense: ${cleanPast}. Past participle: ${pp}.`);
};

// ربط حدث تغيير الصوت وحفظه في المتصفح
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(populateVoiceSelect, 250);
  const sel = $("#voice-select");
  if (sel) {
    sel.addEventListener("change", (e) => {
      selectedVoiceName = e.target.value;
      localStorage.setItem("tm_voice_name", selectedVoiceName);
      speakText("Hello, this is your selected voice.");
    });
  }
});

// === المسار التفاعلي للمستوى A1 (5 خطوات مرتبة) ===
const A1_ROADMAP = [
  {
    step: "الخطوة 1",
    title: "الأساسيات والنطق",
    desc: "ابدأ بتعلم الحروف الإنجليزية الـ 26 وقواعد نطق الحروف المركبة والصامتة.",
    actions: [
      { label: "🔤 الحروف ونطقها", tab: "alphabet", primary: true },
      { label: "📌 قواعد النطق (C, G...)", tab: "alphabet", primary: false }
    ]
  },
  {
    step: "الخطوة 2",
    title: "بناء الكلمات",
    desc: "احفظ كلمات الوحدة الأساسية وكلمات المحادثة اليومية، وأضفها إلى جدول كلماتك.",
    actions: [
      { label: "📖 القاموس المرئي", tab: "vocab", primary: true },
      { label: "💬 كلمات المحادثة", tab: "convwords", primary: false },
      { label: "📓 جدول كلماتي", tab: "wordbank", primary: false }
    ]
  },
  {
    step: "الخطوة 3",
    title: "الفهم والقواعد",
    desc: "تعلّم أساسيات القواعد المشروحة بالتفصيل مع أهم الأفعال والكلمات الشاذة.",
    actions: [
      { label: "📘 القواعد", tab: "grammar", primary: true },
      { label: "⚡ الأفعال", tab: "verbs", primary: false },
      { label: "🔀 الكلمات الشاذة", tab: "irregular", primary: false }
    ]
  },
  {
    step: "الخطوة 4",
    title: "التدريب الصوتي",
    desc: "استمع إلى المحادثات اليومية وتدرّب على نطق العبارات بصوتك عبر الميكروفون.",
    actions: [
      { label: "🎧 مختبر الاستماع", tab: "listening", primary: true },
      { label: "🎤 مختبر النطق", tab: "speaking", primary: false }
    ]
  },
  {
    step: "الخطوة 5",
    title: "المراجعة والاختبار",
    desc: "ثبّت ما تعلمته ببطاقات المراجعة السريعة ثم اختبر نفسك لتحصل على درجتك.",
    actions: [
      { label: "🃏 بطاقات المراجعة", tab: "flashcards", primary: true },
      { label: "📝 اختبار الوحدة", tab: "quiz", primary: false }
    ]
  }
];

function openLevelRoadmap(code) {
  if (code !== "A1") return;
  $("#levels-grid")?.classList.add("hidden");
  const view = $("#level-roadmap-view");
  if (!view) return;
  view.classList.remove("hidden");
  const stepsEl = $("#roadmap-steps");
  if (stepsEl) {
    stepsEl.innerHTML = A1_ROADMAP.map((s) => `
      <article class="card">
        <span class="badge">${s.step}</span>
        <h4 style="font-size:20px;margin:8px 0 6px;color:var(--navy);">${s.title}</h4>
        <p style="font-size:15px;color:var(--muted);margin-bottom:14px;line-height:1.7;">${s.desc}</p>
        <div class="btn-row" style="justify-content:flex-start;">
          ${s.actions.map((a) => `
            <button class="btn ${a.primary ? "btn-primary" : "btn-outline"}" style="font-size:14px;padding:7px 14px;" onclick="switchTab('${a.tab}')">${a.label}</button>
          `).join("")}
        </div>
      </article>`).join("");
  }
}

function closeLevelRoadmap() {
  $("#level-roadmap-view")?.classList.add("hidden");
  $("#levels-grid")?.classList.remove("hidden");
}

// تحديث renderLevels ليفتح المسار التفاعلي عند الضغط على A1
renderLevels = function () {
  const el = $("#levels-grid");
  if (!el) return;
  el.innerHTML = LEVELS.map((lv) => `
    <article class="card level-card">
      <span class="level-status ${lv.active ? "status-active" : "status-soon"}">${lv.active ? "✅ متاح الآن" : "🔒 قريباً"}</span>
      <div class="level-code">${lv.code}</div>
      <h4>${lv.name}</h4>
      <p style="font-size:15px;color:var(--muted);margin:8px 0 12px;">${lv.desc}</p>
      ${lv.active
        ? `<button class="btn btn-primary" onclick="openLevelRoadmap('${lv.code}')">ابدأ المستوى ${lv.code}</button>`
        : `<button class="btn btn-outline" disabled style="opacity:.6;cursor:not-allowed;">قيد التجهيز</button>`}
    </article>`).join("");
};

document.addEventListener("DOMContentLoaded", () => {
  renderLevels();
});
