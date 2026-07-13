// ============================================================
//  Creative Writing Assistant — Core Algorithms
//
//  Four original algorithms:
//    1. WORD-FREQUENCY-ANALYSIS  — uses WEIGHTED-INSERTION-SORT
//    2. ALLITERATION-STREAK-SEARCH — linear streak scan (searching)
//    3. WRITING-QUALITY-SCORE    — combines analyses into 0-100 score
//    4. SUGGEST-ALTERNATIVES     — freshness-aware ranked word suggestions
//
//  Two explicit searching algorithms:
//    • LINEAR-SEARCH  — finds a word in the unique-word list
//    • BINARY-SEARCH-SYNONYM — finds synonyms in a sorted thesaurus
//
//  Two explicit sorting algorithms:
//    • WEIGHTED-INSERTION-SORT — sorts records by .score descending (small n)
//    • MERGE-SORT — alphabetises the 274-entry thesaurus at startup (large n)
//
//  One dynamic-programming algorithm:
//    • LEVENSHTEIN-DISTANCE — fuzzy typo-tolerant synonym fallback
// ============================================================


/* ── Helpers ────────────────────────────────────────────────── */

function tokenise(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .map(w => w.replace(/^'+|'+$/g, ""))
    .filter(w => w.length > 0);
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|(?<=[.!?])$/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

/* ═══════════════════════════════════════════════════════════════
   SORTING ALGORITHM 2 — MERGE-SORT   (Cormen et al. Ch. 2.3)
   ═══════════════════════════════════════════════════════════════
   Divide-and-conquer sort used to alphabetically order the LARGE
   thesaurus (~275 entries) at load time. Merge sort's guaranteed
   O(n log n) makes it the right choice for a big array — unlike
   insertion sort's O(n²), which we reserve for the small (<30)
   flagged-word result sets.

   MERGE(A, p, q, r) merges the two sorted subarrays
   A[p..q] and A[q+1..r] back into a single sorted A[p..r].
═══════════════════════════════════════════════════════════════ */

function merge(A, p, q, r) {
  const n1 = q - p + 1;          // length of left subarray
  const n2 = r - q;              // length of right subarray
  const L = new Array(n1);
  const R = new Array(n2);

  for (let i = 0; i < n1; i++) L[i] = A[p + i];      // copy left half
  for (let j = 0; j < n2; j++) R[j] = A[q + 1 + j];  // copy right half

  let i = 0, j = 0, k = p;
  // Merge back while both halves still have elements
  while (i < n1 && j < n2) {
    if (L[i].word <= R[j].word) { A[k] = L[i]; i++; }
    else                        { A[k] = R[j]; j++; }
    k++;
  }
  while (i < n1) { A[k] = L[i]; i++; k++; }   // drain remaining left
  while (j < n2) { A[k] = R[j]; j++; k++; }   // drain remaining right
}

function mergeSort(A, p, r) {
  if (p < r) {
    const q = Math.floor((p + r) / 2);  // midpoint
    mergeSort(A, p, q);                  // sort left half
    mergeSort(A, q + 1, r);              // sort right half
    merge(A, p, q, r);                   // merge the two sorted halves
  }
  return A;
}

// Build the thesaurus array, then MERGE-SORT it alphabetically so
// BINARY-SEARCH-SYNONYM can run in O(log n).
const THESAURUS_ARRAY = Object.keys(THESAURUS)
  .map(word => ({ word, synonyms: THESAURUS[word] }));
mergeSort(THESAURUS_ARRAY, 0, THESAURUS_ARRAY.length - 1);


/* ═══════════════════════════════════════════════════════════════
   DYNAMIC-PROGRAMMING ALGORITHM — LEVENSHTEIN-DISTANCE
   ═══════════════════════════════════════════════════════════════
   Computes the minimum number of single-character edits (insertions,
   deletions, substitutions) to turn string a into string b.
   Classic O(m×n) dynamic-programming table (Cormen Ch. 15 territory).

   Used as a FUZZY FALLBACK: when BINARY-SEARCH-SYNONYM finds no exact
   match, we scan the thesaurus for the closest word within edit
   distance ≤ 2, so "walkd" still resolves to "walked".
═══════════════════════════════════════════════════════════════ */

function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;

  // dp[i][j] = edit distance between a[0..i-1] and b[0..j-1]
  const dp = [];
  for (let i = 0; i <= m; i++) dp[i] = new Array(n + 1);

  for (let i = 0; i <= m; i++) dp[i][0] = i;   // deleting all of a
  for (let j = 0; j <= n; j++) dp[0][j] = j;   // inserting all of b

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;   // 0 if chars match
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,        // deletion
        dp[i][j - 1] + 1,        // insertion
        dp[i - 1][j - 1] + cost  // substitution (or match)
      );
    }
  }
  return dp[m][n];
}

/**
 * Fuzzy fallback: find the thesaurus word closest to `word`
 * within maxDist edits. Returns its synonyms, or [] if none close.
 */
function fuzzySynonymFallback(word, maxDist = 2) {
  let best = null;
  let bestDist = maxDist + 1;

  for (let i = 0; i < THESAURUS_ARRAY.length; i++) {
    const candidate = THESAURUS_ARRAY[i].word;
    // Quick length pre-filter — skip words that cannot be within maxDist
    if (Math.abs(candidate.length - word.length) > maxDist) continue;

    const d = levenshteinDistance(word, candidate);

    // Take a strictly closer word; on a TIE, prefer one sharing the first
    // letter (so "wlaked" resolves to "walked", not the alphabetically
    // earlier "liked").
    const sharesFirst = candidate[0] === word[0];
    const better = d < bestDist ||
      (d === bestDist && best !== null && sharesFirst && best.word[0] !== word[0]);

    if (better) {
      bestDist = d;
      best = THESAURUS_ARRAY[i];
      if (d === 1 && sharesFirst) break;   // ideal match — stop early
    }
  }
  return best ? best.synonyms : [];
}


/* ═══════════════════════════════════════════════════════════════
   SEARCHING ALGORITHM 1 — LINEAR-SEARCH
   ═══════════════════════════════════════════════════════════════
   Used inside WORD-FREQUENCY-ANALYSIS to check whether a word
   has already been recorded in the unique-word list.
   Time complexity: O(n).
═══════════════════════════════════════════════════════════════ */

/**
 * Searches wordList[0..m-1] for the string v.
 * Returns the index if found, -1 if absent.
 *
 * @param {string[]} wordList
 * @param {number}   m         — number of entries currently filled
 * @param {string}   v         — word to search for
 * @returns {number} index or -1
 */
function linearSearch(wordList, m, v) {
  for (let i = 0; i < m; i++) {
    if (wordList[i] === v) return i;
  }
  return -1;          // NIL in pseudocode
}


/* ═══════════════════════════════════════════════════════════════
   SEARCHING ALGORITHM 2 — BINARY-SEARCH-SYNONYM
   ═══════════════════════════════════════════════════════════════
   Searches the alphabetically sorted THESAURUS_ARRAY for a word.
   Returns its synonyms array if found, [] if not present.
   Time complexity: O(log n).
═══════════════════════════════════════════════════════════════ */

/**
 * Binary searches the sorted thesaurus for `word`.
 *
 * @param {string} word
 * @returns {string[]} synonyms, or [] if word not in thesaurus
 */
function binarySearchSynonym(word) {
  let low  = 0;
  let high = THESAURUS_ARRAY.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const cmp = THESAURUS_ARRAY[mid].word.localeCompare(word);

    if (cmp === 0)  return THESAURUS_ARRAY[mid].synonyms; // exact match found
    if (cmp > 0)    high = mid - 1;                        // search left
    else            low  = mid + 1;                        // search right
  }

  // No exact match — try the LEVENSHTEIN fuzzy fallback (typos/variants)
  return fuzzySynonymFallback(word, 2);
}


/* ═══════════════════════════════════════════════════════════════
   SORTING ALGORITHM — WEIGHTED-INSERTION-SORT
   ═══════════════════════════════════════════════════════════════
   Sorts an array of records in DESCENDING order of .score.
   Adapts Cormen et al. Ch. 2 Insertion Sort (comparison reversed).
   Time complexity: O(n²) — suitable because the flagged-word count
   is always small in practice (< 30 entries).
═══════════════════════════════════════════════════════════════ */

/**
 * @param {Array}  A  — array of records with a numeric .score field
 * @param {number} n  — number of elements to sort
 * @returns {Array} A sorted in place
 */
function weightedInsertionSort(A, n) {
  for (let j = 1; j < n; j++) {
    const key = A[j];
    let i = j - 1;
    // Shift records with a LOWER score rightward to open a slot for key
    while (i >= 0 && A[i].score < key.score) {
      A[i + 1] = A[i];
      i = i - 1;
    }
    A[i + 1] = key;
  }
  return A;
}


/* ═══════════════════════════════════════════════════════════════
   ORIGINAL ALGORITHM 1 — WORD-FREQUENCY-ANALYSIS
   ═══════════════════════════════════════════════════════════════
   Scans all sentences, counts content-word occurrences, and
   computes an ORIGINAL WEIGHTED CLUSTERING SCORE:

     clusterPenalty = totalCount − uniqueSentenceCount
     score          = totalCount + clusterPenalty

   Words packed into ONE sentence score higher than the same count
   spread across many sentences — reflecting that concentrated
   repetition reads worse than distributed repetition.

   Uses LINEAR-SEARCH to track the unique-word list (pure arrays,
   no hash tables) and BINARY-SEARCH-SYNONYM to retrieve synonyms.
   Results are sorted by WEIGHTED-INSERTION-SORT.
═══════════════════════════════════════════════════════════════ */

/**
 * @param {string} text       — writer's full text
 * @param {number} threshold  — min raw count to flag (default 2)
 * @returns {Array} sorted records {word, count, score, synonyms}
 */
function wordFrequencyAnalysis(text, threshold = 2) {
  const sentences = splitSentences(text);

  // Parallel arrays — pure array approach (no hash maps)
  const wordList  = [];   // wordList[i]  = unique content word
  const freq      = [];   // freq[i]      = total count for wordList[i]
  const sentCount = [];   // sentCount[i] = unique sentence count for wordList[i]
  const lastSeen  = [];   // lastSeen[i]  = last sentence index for wordList[i]
  let m = 0;              // number of unique words recorded so far

  // ── PASS 1: build frequency and sentence-spread arrays ───────
  for (let s = 0; s < sentences.length; s++) {
    const words = tokenise(sentences[s]);

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (STOP_WORDS.has(w) || w.length <= 2) continue;

      // LINEAR-SEARCH: is w already in our unique-word list?
      let idx = linearSearch(wordList, m, w);

      if (idx === -1) {           // NIL — first time seeing this word
        wordList[m]  = w;
        freq[m]      = 0;
        sentCount[m] = 0;
        lastSeen[m]  = -1;
        idx          = m;
        m++;
      }

      freq[idx]++;

      // Track unique sentences: only increment if sentence changed
      if (lastSeen[idx] !== s) {
        sentCount[idx]++;
        lastSeen[idx] = s;
      }
    }
  }

  // ── PASS 2: compute weighted scores and build records array ───
  const records = [];
  let k = 0;

  for (let i = 0; i < m; i++) {
    if (freq[i] < threshold) continue;

    const clusterPenalty = freq[i] - sentCount[i];   // original formula
    const score          = freq[i] + clusterPenalty;

    // BINARY-SEARCH-SYNONYM: O(log n) retrieval from sorted thesaurus
    const synonyms = binarySearchSynonym(wordList[i]);

    records[k] = {
      word:     wordList[i],
      count:    freq[i],
      score:    score,
      synonyms: synonyms,
    };
    k++;
  }

  // ── PASS 3: sort descending by weighted score ─────────────────
  weightedInsertionSort(records, k);
  return records;
}


/* ═══════════════════════════════════════════════════════════════
   ORIGINAL ALGORITHM 2 — ALLITERATION-STREAK-SEARCH
   ═══════════════════════════════════════════════════════════════
   Searches every sentence for consecutive content words that share
   the same starting letter using a stop-word-aware streak scan.

   Two index pointers (i, j) walk the content-word array.
   i marks the streak start; j advances while words[j][0] = words[i][0].
   When j stalls, if j − i ≥ 2, a valid alliteration group is recorded.

   Original features:
     • Stop words removed BEFORE the scan — "the brave bold knight"
       correctly yields [brave, bold] on letter B.
     • Group score = streak length; longer streaks rank higher.
     • WEIGHTED-INSERTION-SORT reused to rank groups by score.
═══════════════════════════════════════════════════════════════ */

/**
 * @param {string} text — writer's full text
 * @returns {Array} groups {words, letter, sentence, score}, ranked by score
 */
function alliterationSearch(text) {
  const sentences = splitSentences(text);
  const groups    = [];
  let g = 0;

  for (let s = 0; s < sentences.length; s++) {
    // Build content-word array — stop words removed so they do not
    // break legitimate alliterative streaks
    const content = tokenise(sentences[s])
      .filter(w => w.length > 2 && !STOP_WORDS.has(w));

    const nc = content.length;
    if (nc < 2) continue;

    // ── STREAK-BASED LINEAR SCAN ──────────────────────────────
    let i = 0;
    while (i < nc) {
      const streak        = [content[i]];
      const currentLetter = content[i][0];
      let j = i + 1;

      // Extend j while consecutive words share the same initial letter
      while (j < nc && content[j][0] === currentLetter) {
        streak.push(content[j]);
        j++;
      }

      if (streak.length >= 2) {
        groups[g] = {
          words:    streak,
          letter:   currentLetter.toUpperCase(),
          sentence: sentences[s],
          score:    streak.length,     // longer streak = higher score
        };
        g++;
        i = j;        // jump past the streak
      } else {
        i++;
      }
    }
  }

  // Reuse WEIGHTED-INSERTION-SORT to rank groups by streak length
  weightedInsertionSort(groups, g);
  return groups.slice(0, g);
}


/* ═══════════════════════════════════════════════════════════════
   ORIGINAL ALGORITHM 3 — WRITING-QUALITY-SCORE
   ═══════════════════════════════════════════════════════════════
   Combines the outputs of both analyses into a single 0–100
   quality metric.

   Base score: 100
   Deductions:  each flagged word's weighted score × 2
                each flagged sentence × 3
   Bonus:       sentence stdDev > 8 → +10 (excellent rhythm variety)
                sentence stdDev > 4 → +5  (good rhythm variety)
   Clamped to [0, 100].
═══════════════════════════════════════════════════════════════ */

/**
 * @param {Array}       freqResults  — output of wordFrequencyAnalysis
 * @param {Object|null} sentData     — output of sentenceLengthAnalysis
 * @returns {number} score in [0, 100]
 */
function writingQualityScore(freqResults, sentData) {
  let score = 100;

  // Penalise each overused word proportional to its severity score
  for (let i = 0; i < freqResults.length; i++) {
    score -= freqResults[i].score * 2;
  }

  if (sentData) {
    // Reward sentence length variety (higher stdDev = richer rhythm)
    if      (sentData.stdDev > 8) score += 10;
    else if (sentData.stdDev > 4) score += 5;

    // Penalise sentences outside the ideal length range
    score -= sentData.flagged * 3;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

/** Returns a letter grade and hex colour for a quality score. */
function scoreGrade(s) {
  if (s >= 90) return { grade: "A+", color: "#3fb950" };
  if (s >= 80) return { grade: "A",  color: "#3fb950" };
  if (s >= 70) return { grade: "B",  color: "#58a6ff" };
  if (s >= 60) return { grade: "C",  color: "#d29922" };
  return              { grade: "D",  color: "#f85149" };
}


/* ═══════════════════════════════════════════════════════════════
   ORIGINAL ALGORITHM 4 — SUGGEST-ALTERNATIVES
   ═══════════════════════════════════════════════════════════════
   Suggests better words for ANY word the writer looks up — not only
   overused ones. Its originality is a FRESHNESS-AWARE RANKING: an
   alternative the writer has ALREADY used in the current draft is
   pushed down, so the tool surfaces words that genuinely add variety.

   Pipeline (reuses the whole toolchain):
     1. BINARY-SEARCH-SYNONYM retrieves candidates (with the
        LEVENSHTEIN fuzzy fallback for typos).
     2. Each candidate is scored:  base 100
                                    − 25 per time already used in text
                                    −  2 per character of length mismatch
        (freshness dominates; length keeps register similar.)
     3. WEIGHTED-INSERTION-SORT ranks candidates best-first.

   Input:  word — the word to find alternatives for
           text — the writer's current draft (for freshness)
   Output: ranked records { word, score, alreadyUsed }
═══════════════════════════════════════════════════════════════ */

function suggestAlternatives(word, text) {
  const target = word.toLowerCase().trim();
  if (target.length === 0) return [];

  // 1. Retrieve candidate synonyms (exact binary search, else fuzzy)
  const candidates = binarySearchSynonym(target);
  if (candidates.length === 0) return [];

  // 2. Count how often each word already appears in the writer's draft,
  //    so we can reward alternatives they have NOT yet leaned on.
  const used = {};
  const tokens = tokenise(text || "");
  for (let i = 0; i < tokens.length; i++) {
    used[tokens[i]] = (used[tokens[i]] || 0) + 1;
  }

  // 3. Score every candidate — higher is better (fresher + closer register)
  const scored = [];
  for (let i = 0; i < candidates.length; i++) {
    const cand       = candidates[i];
    const timesUsed  = used[cand.split(" ")[0]] || 0;   // freshness check
    const lengthDiff = Math.abs(cand.length - target.length);
    const score      = 100 - timesUsed * 25 - lengthDiff * 2;
    scored[i] = { word: cand, score, alreadyUsed: timesUsed > 0 };
  }

  // 4. Rank best-first, reusing the insertion sort
  weightedInsertionSort(scored, scored.length);
  return scored;
}

/** True if `word` is an exact thesaurus entry (used to label lookups). */
function isExactThesaurusWord(word) {
  const w = word.toLowerCase().trim();
  let low = 0, high = THESAURUS_ARRAY.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const cmp = THESAURUS_ARRAY[mid].word.localeCompare(w);
    if (cmp === 0) return true;
    if (cmp > 0) high = mid - 1;
    else         low  = mid + 1;
  }
  return false;
}


/* ═══════════════════════════════════════════════════════════════
   SUPPORTING FEATURE — SENTENCE LENGTH ANALYSIS
═══════════════════════════════════════════════════════════════ */

function sentenceLengthAnalysis(text) {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return null;

  const lengths = sentences.map(s => tokenise(s).length);
  const total   = lengths.reduce((sum, l) => sum + l, 0);
  const mean    = total / lengths.length;

  const variance = lengths.reduce(
    (acc, l) => acc + (l - mean) ** 2, 0
  ) / lengths.length;
  const stdDev = Math.sqrt(variance);

  const results = sentences.map((s, idx) => ({
    text:      s.length > 90 ? s.slice(0, 87) + "…" : s,
    wordCount: lengths[idx],
    status:    lengths[idx] < 5  ? "too-short"
             : lengths[idx] > 35 ? "too-long"
             : "good",
  }));

  return {
    results,
    mean:    +mean.toFixed(1),
    stdDev:  +stdDev.toFixed(1),
    total:   sentences.length,
    flagged: results.filter(r => r.status !== "good").length,
  };
}
