// ============================================================
//  Creative Writing Assistant — Application Controller
// ============================================================


/* ════════════════════════════════════════════════════════════════
   DATA STRUCTURE — ANALYSIS HISTORY STACK  (LIFO)
   Stores a complete snapshot of every analysis run so the writer
   can click "Previous" to retrieve and compare an older result.
════════════════════════════════════════════════════════════════ */

class AnalysisHistoryStack {
  constructor(maxSize = 10) {
    this._items   = [];
    this._maxSize = maxSize;
  }

  push(snapshot) {
    if (this._items.length >= this._maxSize) this._items.shift();
    this._items.push(snapshot);
  }

  pop()     { return this._items.length > 0 ? this._items.pop()                          : null; }
  peek()    { return this._items.length > 0 ? this._items[this._items.length - 1]        : null; }
  isEmpty() { return this._items.length === 0; }
  size()    { return this._items.length; }
}


/* ── Page navigation ────────────────────────────────────────── */
function goToApp() {
  const hero = document.getElementById("hero-page");
  const app  = document.getElementById("app-page");
  hero.classList.add("hide");
  setTimeout(() => {
    hero.style.display = "none";
    app.style.display  = "block";
    window.scrollTo(0, 0);
  }, 380);
}

function goToHero() {
  const hero = document.getElementById("hero-page");
  const app  = document.getElementById("app-page");
  app.style.display   = "none";
  hero.style.display  = "flex";
  hero.classList.remove("hide");
  window.scrollTo(0, 0);
}

/* ── State ──────────────────────────────────────────────────── */
const history = new AnalysisHistoryStack(10);

/* ── DOM ────────────────────────────────────────────────────── */
const textInput      = document.getElementById("text-input");
const resultsSection = document.getElementById("results-section");
const wordCountEl    = document.getElementById("word-count");


/* ════════════════════════════════════════════════════════════════
   MAIN ANALYSIS CONTROLLER
════════════════════════════════════════════════════════════════ */

function runAnalysis() {
  const text = textInput.value.trim();
  if (!text) { showToast("Please enter some text first."); return; }

  const freqResults  = wordFrequencyAnalysis(text, 2);
  const allitResults = alliterationSearch(text);
  const sentResults  = sentenceLengthAnalysis(text);
  const qualScore    = writingQualityScore(freqResults, sentResults);

  const snapshot = {
    timestamp:  new Date().toLocaleTimeString(),
    wordCount:  countWords(text),
    freqResults,
    allitResults,
    sentResults,
    qualScore,
  };

  history.push(snapshot);
  renderSnapshot(snapshot);
  resultsSection.style.display = "block";
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  updateHistoryControls();
}

function renderSnapshot(snap) {
  renderQualityScore(snap.qualScore, snap.freqResults, snap.allitResults, snap.sentResults, snap.wordCount);
  renderFreqResults(snap.freqResults);
  renderAllitResults(snap.allitResults);
  renderSentResults(snap.sentResults);
  const ts = document.getElementById("result-timestamp");
  if (ts) ts.textContent = snap.timestamp + " · " + snap.wordCount + " words";
}


/* ════════════════════════════════════════════════════════════════
   RENDER: WRITING QUALITY SCORE BANNER
════════════════════════════════════════════════════════════════ */

function renderQualityScore(score, freq, allit, sent, wc) {
  const { grade, color } = scoreGrade(score);
  const ring  = document.getElementById("score-ring");
  const numEl = document.getElementById("score-number");
  const grEl  = document.getElementById("score-grade");
  const stats = document.getElementById("quality-stats");
  const fb    = document.getElementById("quality-feedback");

  // Conic gradient progress ring — fills by score %
  ring.style.background = `conic-gradient(${color} ${score}%, #e5e7eb ${score}%)`;
  numEl.textContent = score;
  grEl.textContent  = grade;
  numEl.style.color = color;
  grEl.style.color  = color;

  const overColor  = freq.length  > 0 ? "#dc2626" : "#059669";
  const flagColor  = sent && sent.flagged > 0 ? "#d97706" : "#059669";

  stats.innerHTML = `
    <div class="qs-box"><div class="qs-val">${wc}</div><div class="qs-lbl">Words</div></div>
    <div class="qs-box"><div class="qs-val" style="color:${overColor}">${freq.length}</div><div class="qs-lbl">Overused</div></div>
    <div class="qs-box"><div class="qs-val" style="color:#059669">${allit.length}</div><div class="qs-lbl">Alliterations</div></div>
    <div class="qs-box"><div class="qs-val" style="color:${flagColor}">${sent ? sent.flagged : 0}</div><div class="qs-lbl">Flagged</div></div>`;

  const meta = {
    "A+": { icon: "🌟", msg: "Outstanding! Excellent word variety and sentence rhythm." },
    "A":  { icon: "✅", msg: "Great quality. Minor repetition — check suggestions below." },
    "B":  { icon: "📝", msg: "Good writing. A few overused words are weakening your prose." },
    "C":  { icon: "⚠️", msg: "Needs work. Address repeated words and vary sentence lengths." },
    "D":  { icon: "🔧", msg: "Significant repetition found. Use the synonym chips to improve." },
  };
  const { icon, msg } = meta[grade] || { icon: "📄", msg: "" };
  fb.innerHTML = `<div class="quality-msg"><span class="quality-msg-icon">${icon}</span>${msg}</div>`;
}


/* ════════════════════════════════════════════════════════════════
   RENDER: REPEATED WORDS
════════════════════════════════════════════════════════════════ */

function renderFreqResults(records) {
  const badge = document.getElementById("badge-words");
  const panel = document.getElementById("panel-words");
  badge.textContent = records.length;

  if (records.length === 0) {
    panel.innerHTML = `<p class="empty-msg">✓ No overused words — great vocabulary variety!</p>`;
    return;
  }

  panel.innerHTML = records.map(r => {
    const cls  = r.score >= 8 ? "sev-high" : r.score >= 5 ? "sev-mid" : "sev-low";
    const syns = r.synonyms.length > 0
      ? `<div class="syn-row"><span class="syn-label">Try:</span>${
          r.synonyms.slice(0, 5).map(s => `<span class="syn-chip">${s}</span>`).join("")
        }</div>`
      : "";
    return `
      <div class="word-card ${cls}">
        <div class="word-card-top">
          <span class="word-text">${r.word}</span>
          <span class="word-pills">
            <span class="pill pill-count">${r.count}×</span>
            <span class="pill pill-score">score ${r.score}</span>
          </span>
        </div>
        ${syns}
      </div>`;
  }).join("");
}


/* ════════════════════════════════════════════════════════════════
   RENDER: ALLITERATION
════════════════════════════════════════════════════════════════ */

function renderAllitResults(groups) {
  const badge = document.getElementById("badge-alliteration");
  const panel = document.getElementById("panel-alliteration");
  badge.textContent = groups.length;

  if (groups.length === 0) {
    panel.innerHTML = `<p class="empty-msg">No alliteration detected.</p>`;
    return;
  }

  panel.innerHTML = groups.map(g => `
    <div class="allit-card">
      <div class="allit-letter">${g.letter}</div>
      <div class="allit-content">
        <div class="allit-words">
          ${g.words.map(w => `<span class="allit-word">${w}</span>`).join("")}
          <span class="streak-badge">${g.score}-word streak</span>
        </div>
        <div class="allit-quote">"${g.sentence}"</div>
      </div>
    </div>`).join("");
}


/* ════════════════════════════════════════════════════════════════
   RENDER: SENTENCE LENGTHS
════════════════════════════════════════════════════════════════ */

function renderSentResults(data) {
  const badge = document.getElementById("badge-sentences");
  const panel = document.getElementById("panel-sentences");

  if (!data) {
    badge.textContent = 0;
    panel.innerHTML   = `<p class="empty-msg">No sentences found.</p>`;
    return;
  }

  badge.textContent = data.flagged;

  panel.innerHTML = `
    <div class="sent-stats">
      <div class="stat-box"><div class="stat-val">${data.total}</div><div class="stat-lbl">Total</div></div>
      <div class="stat-box"><div class="stat-val">${data.mean}</div><div class="stat-lbl">Avg Words</div></div>
      <div class="stat-box"><div class="stat-val">${data.stdDev}</div><div class="stat-lbl">Std Dev</div></div>
      <div class="stat-box ${data.flagged > 0 ? "warn" : ""}">
        <div class="stat-val">${data.flagged}</div><div class="stat-lbl">Flagged</div>
      </div>
    </div>
    <div class="sent-list">
      ${data.results.map(r => {
        const cls   = r.status === "too-long" ? "sent-long" : r.status === "too-short" ? "sent-short" : "sent-good";
        const label = r.status === "too-long" ? "Too long"  : r.status === "too-short" ? "Too short"  : "✓ Good";
        const pct   = Math.min(100, r.wordCount * 2.5);
        return `
          <div class="sent-row ${cls}">
            <div class="sent-meta">
              <span class="sent-tag">${label}</span>
              <span class="sent-wc">${r.wordCount} words</span>
            </div>
            <div class="sent-track"><div class="sent-fill" style="width:${pct}%"></div></div>
            <div class="sent-text">${r.text}</div>
          </div>`;
      }).join("")}
    </div>`;
}


/* ════════════════════════════════════════════════════════════════
   WORD EXPLORER — SUGGEST-ALTERNATIVES for any word
════════════════════════════════════════════════════════════════ */

function exploreWord() {
  const input = document.getElementById("explorer-input");
  const panel = document.getElementById("explorer-results");
  const word  = input.value.trim();

  if (!word) { showToast("Type a word to explore."); return; }

  // Use the current draft so already-used words are down-ranked
  const suggestions = suggestAlternatives(word, textInput.value);

  if (suggestions.length === 0) {
    panel.innerHTML =
      `<p class="explorer-empty">No alternatives found for “<strong>${word}</strong>.”
       Try a common word like <em>said</em>, <em>walked</em>, or <em>big</em>.</p>`;
    return;
  }

  const exact  = isExactThesaurusWord(word);
  const header = exact
    ? `<span class="explorer-word">${word.toLowerCase()}</span>
       <span class="explorer-count">${suggestions.length} alternatives, ranked by freshness</span>`
    : `<span class="explorer-word">${word.toLowerCase()}</span>
       <span class="explorer-count explorer-fuzzy">closest match — ${suggestions.length} alternatives</span>`;

  const chips = suggestions.map(s =>
    `<span class="explorer-chip${s.alreadyUsed ? " chip-used" : ""}"
           title="${s.alreadyUsed ? "You already use this word in your draft" : "Fresh — not yet in your draft"}">
       ${s.word}${s.alreadyUsed ? ' <span class="used-tag">in use</span>' : ''}
     </span>`
  ).join("");

  panel.innerHTML =
    `<div class="explorer-head">${header}</div>
     <div class="explorer-chips">${chips}</div>`;
}


/* ════════════════════════════════════════════════════════════════
   HISTORY CONTROLS
════════════════════════════════════════════════════════════════ */

function previousAnalysis() {
  history.pop();
  const prev = history.peek();
  if (!prev) { showToast("No previous analysis."); updateHistoryControls(); return; }
  renderSnapshot(prev);
  updateHistoryControls();
  showToast("Showing analysis from " + prev.timestamp);
}

function updateHistoryControls() {
  const el = document.getElementById("history-size");
  const btn = document.getElementById("prev-btn");
  if (el)  el.textContent  = history.size();
  if (btn) btn.disabled    = history.size() <= 1;
}


/* ════════════════════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════════════════════ */

function countWords(text) {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function clearAll() {
  textInput.value              = "";
  wordCountEl.textContent      = "0";
  resultsSection.style.display = "none";
}

function loadExample() {
  textInput.value = `She said he said something important but then he said nothing more and walked away.
Dark shadows crept through the dark corridors as the dark silence fell around her.
The brave and bold knight walked slowly, and he walked with great determination through every dark and dangerous path.
Silent silver streams shimmered softly through the ancient valley below.
He began to run.
The mysterious old mansion at the edge of the twisted forgotten forest had a big door and an even bigger secret hidden deep within its many dark and shadow-filled ancient rooms that nobody had entered in years.`;

  wordCountEl.textContent = countWords(textInput.value);
  showToast("Example loaded — click Analyse Writing.");
}

function copyReport() {
  const snap = history.peek();
  if (!snap) { showToast("Run an analysis first."); return; }

  const lines = [
    "CREATIVE WRITING ASSISTANT — ANALYSIS REPORT",
    "Analysed at: " + snap.timestamp + " · " + snap.wordCount + " words",
    "Quality Score: " + snap.qualScore + " (" + scoreGrade(snap.qualScore).grade + ")",
    "",
    "OVERUSED WORDS (" + snap.freqResults.length + " found)",
    ...snap.freqResults.map(r =>
      `  • "${r.word}"  used ${r.count}×  score ${r.score}` +
      (r.synonyms.length ? "  → try: " + r.synonyms.slice(0,3).join(", ") : "")
    ),
    "",
    "ALLITERATION (" + snap.allitResults.length + " groups found)",
    ...snap.allitResults.map(g =>
      `  • [${g.letter}] ` + g.words.join(" · ")
    ),
    "",
    "SENTENCE LENGTHS",
    snap.sentResults
      ? `  Total: ${snap.sentResults.total}  Avg: ${snap.sentResults.mean} words  StdDev: ${snap.sentResults.stdDev}`
      : "  N/A",
  ];

  navigator.clipboard.writeText(lines.join("\n"))
    .then(() => showToast("Report copied to clipboard!"))
    .catch(() => showToast("Copy failed — try manually."));
}

textInput.addEventListener("input", () => {
  wordCountEl.textContent = countWords(textInput.value);
});

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2800);
}
