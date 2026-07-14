# ✍️ Creative Writing Assistant

A browser-based writing analysis tool that reads a draft and gives instant feedback on **overused words**, **alliteration**, **sentence rhythm**, and an overall **quality score out of 100** — with freshness-aware synonym suggestions for any word you type.

Built with vanilla HTML, CSS and JavaScript. No frameworks, no build step, no dependencies. Every algorithm is implemented from scratch.

> 🎓 **University project.** . The brief required original algorithms designed and documented in pseudocode (Cormen et al. conventions) before implementation — see [`PSEUDOCODE.txt`](PSEUDOCODE.txt).

---

## Demo

Open `index.html` in any modern browser — that's it.

```bash
git clone https://github.com/<your-username>/creative-writing-assistant.git
cd creative-writing-assistant
open index.html          # macOS
# xdg-open index.html    # Linux
# start index.html       # Windows
```

Or click **Load Example** in the app to analyse a sample passage.

---

## Features

| Feature | What it does |
|---|---|
| 🔁 **Repeated Words** | Flags overused words and ranks them by a weighted severity score, not just raw count |
| 🎵 **Alliteration** | Finds runs of consecutive content words sharing a first letter |
| 📏 **Sentence Lengths** | Reports mean, standard deviation, and flags sentences that are too short or too long |
| ⭐ **Quality Score** | Combines all three analyses into a single 0–100 score with a letter grade |
| 💡 **Word Explorer** | Type any word and get ranked alternatives — words you haven't used yet rank first |
| 🕐 **History Stack** | LIFO stack storing the last 10 analysis snapshots, retrievable with "Previous" |
| 📋 **Copy Report** | Copies a plain-text summary of the full analysis to the clipboard |

---

## Algorithms

The core of the project. All four original algorithms are specified in `PSEUDOCODE.txt` and implemented in `algorithms.js`.

### Original algorithms

**1. Word Frequency Analysis** — `wordFrequencyAnalysis()`
Counts content words across the draft while tracking how many *distinct sentences* each one appears in, then applies an original clustering penalty:

```
clusterPenalty = totalCount − uniqueSentenceCount
score          = totalCount + clusterPenalty
```

A word crammed into a single sentence scores worse than the same word spread evenly across a page — which is how a human reader actually experiences repetition.

**2. Alliteration Streak Search** — `alliterationSearch()`
Strips stop words *first* so they can't break a run (`"the brave bold knight"` → `[brave, bold]`), then does a two-pointer scan for consecutive same-initial content words. Run length is the score.

**3. Writing Quality Score** — `writingQualityScore()`
Starts at 100, subtracts penalties for each flagged word and each badly-sized sentence, and *rewards* a high standard deviation in sentence length — varied rhythm is good writing. Clamped to 0–100.

**4. Suggest Alternatives** — `suggestAlternatives()`
Freshness-aware ranking. Candidates you've already used in the draft are penalised, and candidates closer in length to the original rank higher:

```
score = 100 − 25 × (times already used) − 2 × (length difference)
```

### Supporting algorithms & data structures

| Component | Complexity | Purpose |
|---|---|---|
| **Merge Sort** | O(n log n) | Alphabetises the 274-entry thesaurus once at startup |
| **Binary Search** | O(log n) | Synonym lookup in the sorted thesaurus |
| **Levenshtein Distance** (DP) | O(m × n) | Fuzzy fallback so typos and variants still resolve |
| **Linear Search** | O(n) | Locating a word in the growing unique-word list |
| **Weighted Insertion Sort** | O(n²) | Ranking small result sets by score, descending |
| **Hash Set** | O(1) avg | Stop-word membership test |
| **Stack (LIFO)** | O(1) push/pop | Bounded analysis history |

Insertion sort is used deliberately where *n* is small (a handful of results); merge sort is used where *n* is large (the whole thesaurus). Choosing the right sort for the input size was part of the point.

---

## Project structure

```
├── index.html        # Hero page + app UI
├── styles.css        # All styling
├── data.js           # Stop-word set + 274-entry curated thesaurus
├── algorithms.js     # All algorithms — the heart of the project
├── app.js            # Controller, history stack, rendering
└── PSEUDOCODE.txt    # Formal pseudocode (Cormen conventions)
```

---

## Design notes

- **No libraries.** Sorting, searching, edit distance and the frequency counters are all hand-written; using `Array.prototype.sort` would have defeated the purpose.
- **Parallel arrays over hash maps** in the frequency pass, to make the linear search cost visible and analysable.
- **Pseudocode first, code second.** The `.txt` spec was written and reasoned about before a line of JavaScript existed, and the implementation follows it closely.

---

## Possible extensions

- Adverb and passive-voice detection
- Readability indices (Flesch–Kincaid)
- Persisting history to `localStorage`
- Swapping the static thesaurus for a WordNet-backed API

---

## Licence

MIT — free to use, learn from, and build on.
