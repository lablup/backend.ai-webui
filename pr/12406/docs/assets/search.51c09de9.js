/* docs-toolkit client search.
 * Loads search-index.json (relative), tokenizes queries with CJK bigram
 * + Thai bigram support, and renders results in a dropdown.
 *
 * Localized strings (placeholder, "no results", etc.) are owned by the page
 * — this script reads `noResults` from `#search-input[data-no-results]` so
 * the script itself stays language-agnostic and can be content-hashed once
 * and shared across every page.
 *
 * Behavior must stay byte-identical with the previously inlined IIFE:
 *   - CJK + Thai bigram tokenization
 *   - Latin word split with min-length 2
 *   - 200ms debounce on input
 *   - Cmd-K / Ctrl-K focus shortcut (only on palette-less pages — see below)
 *   - Escape blurs and hides results
 *   - URL allow-list ('./...' or '/...') guards rendered links
 */
(function () {
  var CJK = /[一-鿿가-힯぀-ゟ゠-ヿ]/;
  var THAI = /[฀-๿]/;
  var idx = null;
  var inp = document.getElementById('search-input');
  var res = document.getElementById('search-results');
  if (!inp || !res) return;
  // Set only on pages below the language folder, where the index lives.
  var langRoot = document.body.getAttribute('data-lang-root') || './';
  // `website.searchUnit: section`: one entry per heading, loaded on first use.
  var bySection = document.body.getAttribute('data-search-unit') === 'section';
  var noResultsText =
    (inp.getAttribute('data-no-results') || 'No results found');

  // Keep in sync with the identical helper in interactions.js. These are
  // two independently content-hashed standalone scripts with no shared
  // module, so the duplication is deliberate.
  //
  // For MODIFIER CHORDS ONLY (Cmd/Ctrl+K). Bare printable shortcuts must
  // keep matching on the produced character, or Shift variants collide —
  // e.g. Shift+/ reports key '?' with code 'Slash'.
  //
  // A chord must fire on the same physical key regardless of the active
  // input language. `e.key` is the *character the layout/IME produced*:
  // with a Hangul IME active, Cmd-K reports `e.key === 'ㅏ'` (or
  // 'Process' mid-composition), so a plain `e.key === 'k'` check
  // silently stops matching. `e.code` names the physical key ('KeyK')
  // and is layout- and IME-independent.
  //
  // We prefer `e.key` when the layout produced a Latin letter, so
  // non-QWERTY Latin layouts (Dvorak, Colemak) still trigger on the key
  // the user sees labeled 'K'. We fall back to `e.code` only when the
  // produced character is not a Latin letter — i.e. exactly the
  // non-Latin-layout / IME case this guards against.
  //
  // The Latin test is by Unicode script, not `[a-z]`: an accented Latin
  // layout that puts 'é' or 'ő' on this key is still Latin, so `e.key`
  // must be trusted there rather than falling through to `e.code` and
  // firing Cmd-K on Cmd-é. Property escapes need the `u` flag (already
  // the baseline for this asset — see `tokenize`).
  function matchesShortcutKey(e, code, char) {
    var k = e.key;
    if (typeof k === 'string' && k.length === 1) {
      if (k.toLowerCase() === char) return true;
      if (/\p{Script=Latin}/u.test(k)) return false;
    }
    return e.code === code;
  }

  function tokenize(t) {
    var tokens = [];
    var s = t.toLowerCase();
    var seg = '';
    var tp = 'l';
    function flush() {
      if (!seg) return;
      if (tp === 'c' || tp === 't') {
        for (var i = 0; i < seg.length - 1; i++) tokens.push(seg.slice(i, i + 2));
        if (seg.length === 1) tokens.push(seg);
      } else {
        seg.split(/[^\p{L}\p{N}]+/u).forEach(function (w) {
          if (w.length >= 2) tokens.push(w);
        });
      }
      seg = '';
    }
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (CJK.test(ch)) {
        if (tp !== 'c') {
          flush();
          tp = 'c';
        }
        seg += ch;
      } else if (THAI.test(ch)) {
        if (tp !== 't') {
          flush();
          tp = 't';
        }
        seg += ch;
      } else {
        if (tp !== 'l') {
          flush();
          tp = 'l';
        }
        seg += ch;
      }
    }
    flush();
    return tokens;
  }

  function search(toks) {
    if (!idx) return [];
    if (!toks.length) return [];
    var scores = {};
    toks.forEach(function (tok) {
      var entries = idx.index[tok];
      if (!entries) return;
      entries.forEach(function (e) {
        scores[e.doc] = (scores[e.doc] || 0) + e.freq;
      });
    });
    return Object.keys(scores)
      .map(function (d) {
        return { doc: +d, score: scores[d] };
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 10);
  }

  /* Number of times `word` is in `text`, up to `max`. A word that starts with
   * a letter or digit outside CJK and Thai must start a word there too. */
  function countWord(text, word, max) {
    var inWord = CJK.test(word[0]) || THAI.test(word[0]);
    var n = 0;
    var i = text.indexOf(word);
    while (i !== -1 && n < max) {
      if (
        inWord ||
        i === 0 ||
        !/[\p{L}\p{N}]/u.test(word[0]) ||
        !/[\p{L}\p{N}]/u.test(text[i - 1]) ||
        CJK.test(text[i - 1]) ||
        THAI.test(text[i - 1])
      )
        n++;
      i = text.indexOf(word, i + word.length);
    }
    return n;
  }

  /* A word as typed, without the punctuation around it, and without a Korean
   * particle at its end ("헤드를" also finds "헤드"). */
  function wordForms(word) {
    var bare = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '') || word;
    var stem = bare.replace(
      /([\p{L}\p{N}]{2})(?:에서|에게|으로|까지|부터|처럼|보다|은|는|이|가|을|를|의|에|로|와|과|도|만)$/u,
      '$1',
    );
    return [word, bare, stem].filter(function (form, i, all) {
      return all.indexOf(form) === i;
    });
  }

  /* Scan the sections: those with every word of the query come first. */
  function searchSections(q, toks) {
    if (!idx) return [];
    var words = q.toLowerCase().split(/\s+/).map(wordForms);
    var forms = [].concat.apply([], words);
    var parts = words.map(function (w) {
      return tokenize(w[w.length - 1]).filter(function (tok) {
        return tok.length > 1;
      });
    });
    var found = [];
    idx.sections.forEach(function (s) {
      var page = idx.pages[s[0]];
      var fields = s.lower;
      var whole = 0;
      var score = 0;
      var near = false;
      function has(w) {
        return fields.some(function (f) {
          return countWord(f, w, 1);
        });
      }
      words.forEach(function (w, i) {
        if (w.some(has)) whole++;
        // Written with other spaces: most of its parts are there.
        else if (!near)
          near = parts[i].filter(has).length * 2 > parts[i].length;
      });
      if (!whole && !near) return;
      forms.concat(toks).forEach(function (w) {
        score +=
          8 * countWord(fields[0], w, 1) +
          3 * countWord(fields[1], w, 1) +
          countWord(fields[2], w, 5);
      });
      found.push({
        whole: whole,
        score: score,
        title: s[2] || page[0],
        path: [page[2], s[2] ? page[0] : '']
          .filter(function (name, i, all) {
            return name && name !== all[i - 1];
          })
          .join(' › '),
        url: page[1] + (s[1] ? '#' + encodeURIComponent(s[1]) : ''),
        body: s[3],
        marks: forms.filter(function (w) {
          return countWord(fields[2], w, 1);
        }),
      });
    });
    return found
      .sort(function (a, b) {
        return b.whole - a.whole || b.score - a.score;
      })
      .slice(0, 20);
  }

  /* Case-insensitive match ranges of `toks` within `text`, merged so that
   * overlapping/adjacent hits (e.g. CJK bigrams) collapse into one span.
   * Indices are computed on the lower-cased copy but applied to the
   * original text — safe because the scripts we tokenize preserve length
   * under toLowerCase(). */
  function matchRanges(text, toks) {
    var lower = text.toLowerCase();
    var ranges = [];
    toks.forEach(function (tok) {
      if (!tok) return;
      var from = 0;
      var i;
      while ((i = lower.indexOf(tok, from)) !== -1) {
        ranges.push([i, i + tok.length]);
        from = i + 1; // step by 1 so overlapping bigrams are all captured
      }
    });
    if (!ranges.length) return ranges;
    ranges.sort(function (a, b) {
      return a[0] - b[0];
    });
    var merged = [ranges[0].slice()];
    for (var k = 1; k < ranges.length; k++) {
      var last = merged[merged.length - 1];
      if (ranges[k][0] <= last[1]) {
        if (ranges[k][1] > last[1]) last[1] = ranges[k][1];
      } else {
        merged.push(ranges[k].slice());
      }
    }
    return merged;
  }

  /* Append `text` to `parent`, wrapping matched ranges in <mark>. Builds
   * DOM nodes (not innerHTML) so the same XSS-safe contract as textContent
   * is preserved. */
  function appendHighlighted(parent, text, toks) {
    var ranges = matchRanges(text, toks);
    if (!ranges.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    var pos = 0;
    ranges.forEach(function (rg) {
      if (rg[0] > pos)
        parent.appendChild(document.createTextNode(text.slice(pos, rg[0])));
      var m = document.createElement('mark');
      m.className = 'search-highlight';
      m.textContent = text.slice(rg[0], rg[1]);
      parent.appendChild(m);
      pos = rg[1];
    });
    if (pos < text.length)
      parent.appendChild(document.createTextNode(text.slice(pos)));
  }

  /* Build a ~120-char snippet window centred on the first matched token so
   * the highlighted term is actually visible; falls back to the head of the
   * body when nothing matches (e.g. title-only hits). */
  function buildSnippet(body, toks) {
    var text = body || '';
    if (!text) return '';
    var lower = text.toLowerCase();
    var first = -1;
    toks.forEach(function (tok) {
      if (!tok) return;
      var i = lower.indexOf(tok);
      if (i !== -1 && (first === -1 || i < first)) first = i;
    });
    var WINDOW = 120;
    var start = first > 40 ? first - 40 : 0;
    var slice = text.slice(start, start + WINDOW);
    return (
      (start > 0 ? '…' : '') +
      slice +
      (start + WINDOW < text.length ? '…' : '')
    );
  }

  function render(results, toks) {
    while (res.firstChild) res.removeChild(res.firstChild);
    if (!results.length) {
      var nr = document.createElement('div');
      nr.className = 'search-no-results';
      nr.textContent = noResultsText;
      res.appendChild(nr);
      res.hidden = false;
      return;
    }
    results.forEach(function (r) {
      var d = bySection ? r : idx.documents[r.doc];
      if (!d) return;
      if (
        typeof d.url !== 'string' ||
        !(d.url.startsWith('./') || d.url.startsWith('/'))
      )
        return;
      var marks = d.marks && d.marks.length ? d.marks : toks;
      var snippet = buildSnippet(d.body, marks);
      var a = document.createElement('a');
      a.className = 'search-result-item';
      a.href = d.url.replace(/^\.\//, langRoot);
      var t = document.createElement('div');
      t.className = 'search-result-title';
      appendHighlighted(t, d.title, toks);
      var s = document.createElement('div');
      s.className = 'search-result-snippet';
      appendHighlighted(s, snippet, marks);
      a.appendChild(t);
      if (d.path) {
        var p = document.createElement('div');
        p.className = 'search-result-snippet search-result-path';
        p.textContent = d.path;
        a.appendChild(p);
      }
      a.appendChild(s);
      res.appendChild(a);
    });
    res.hidden = false;
  }

  var timer;
  inp.addEventListener('input', function () {
    clearTimeout(timer);
    var q = inp.value.trim();
    if (!q) {
      res.hidden = true;
      return;
    }
    timer = setTimeout(run, 200);
  });
  function run() {
    var q = inp.value.trim();
    // Without this, a query typed while the index loads shows "no results".
    if (!q || (bySection && !idx)) return;
    var toks = tokenize(q);
    render(bySection ? searchSections(q, toks) : search(toks), toks);
  }
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      res.hidden = true;
      inp.blur();
    }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.doc-search')) res.hidden = true;
  });
  // Cmd-K / Ctrl-K.
  //
  // On website builds the input lives inside the search palette overlay,
  // which is `hidden` until interactions.js opens it. Focusing a node
  // inside a `hidden` subtree is a no-op, so this handler could never
  // do anything useful there — and worse, it *broke* the shortcut
  // outright: this script is emitted before interactions.js (both
  // `defer`, so document order = execution order), its listener ran
  // first, and its `preventDefault()` made interactions.js skip its own
  // `openPalette()` via that handler's `!e.defaultPrevented` guard.
  //
  // The palette owns the shortcut whenever it is present. Only legacy /
  // preview pages that render a bare, always-visible #search-input keep
  // the focus-only behavior here.
  if (!document.querySelector('[data-search-palette]')) {
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && matchesShortcutKey(e, 'KeyK', 'k')) {
        e.preventDefault();
        inp.focus();
      }
    });
  }
  var loading = false;
  function load() {
    if (loading) return;
    loading = true;
    fetch(langRoot + 'search-index.json')
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        if (bySection) {
          d.sections.forEach(function (s) {
            s.lower = [s[2], d.pages[s[0]][0], s[3]].map(function (text) {
              return text.toLowerCase();
            });
          });
        }
        idx = d;
        if (bySection) run();
      })
      .catch(function (err) {
        loading = false;
        console.error('Failed to load search-index.json', err);
      });
  }
  if (bySection) {
    inp.addEventListener('focus', load);
    inp.addEventListener('input', load);
  } else {
    load();
  }
})();
