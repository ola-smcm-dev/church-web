/* =====================================================
   SONGS — part of the Parishioners page (parishioners.html, section "songs")
   A–Z index, search, Malayalam / Manglish lyrics.

   The song text is NOT on the public website. After sign-in the Parishioners API hands out these files from a private
   Drive folder, one request each (action "songdata"):
     index       { v, sp, songs:[[id, title, chunk], ...] }   sorted by title
     search-K    { mg:[...], ml:[...] }  first 4 lines of each song, 1,500 songs per file (K = 0 .. sp-1), same order as index
     c-NNN       { "<id>": [malayalamBlocks, manglishBlocks] }, block = [role, [lines]] — loaded when a song is opened
   Files are kept on THIS device (IndexedDB) for a day so the next visit is quick; they are removed when the person
   presses Sign out. Everything typed or loaded is written with textContent / text nodes (no HTML is built from data).

   The Parishioners page (js/parishioners.js) owns the sign-in and the address. It calls  OLAHub.mods.songs.show(sub)
   whenever the address is  #songs  or  #songs/<sub>:
        #songs                browse / search
        #songs/letter=A       songs starting with A
        #songs/song=123       one song (shareable link; the person must sign in first)
   js/songtags.js (loaded after this file) adds the choir tags and the Mass song lists. It plugs in through  OLAHub.sg  (see the
   bottom of this file): filters for the list, extra bits on each row and on the song page, and the address  #songs/mass=YYYY-MM-DD.
   Remembered on this device only: language (ola_songs_lang_v1) and text size (ola_songs_size_v1).
   ===================================================== */
(function () {
  "use strict";

  var Hub = window.OLAHub = window.OLAHub || {};
  Hub.mods = Hub.mods || {};
  var BASE = "#songs";         // the address of this section
  var CACHE_HOURS = 24;        // how long the files are kept on the device
  var CACHE_CHUNKS = 30;       // how many opened-song files are kept
  var PAGE = 60;            // list rows shown at a time
  var MAX_RESULTS = 400;    // search results kept (shown PAGE at a time)

  var $ = function (id) { return document.getElementById(id); };
  var elQ = $("sgQ"), elClear = $("sgClear"), elAZ = $("sgAZ"), elList = $("sgList"), elListHead = $("sgListHead"),
      elMore = $("sgMore"), elStatus = $("sgStatus"), elBrowse = $("sgBrowse"), elSong = $("sgSong"),
      elTitle = $("sgTitle"), elLyrics = $("sgLyrics"), elLangML = $("sgLangML"), elLangMG = $("sgLangMG"),
      elSmaller = $("sgSmaller"), elBigger = $("sgBigger"), elBack = $("sgBack"), elSongMsg = $("sgSongMsg"), elMassView = $("stMassView");
  if (!elQ || !elList || !elSong) return;

  var hooks = {};            // filled in by js/songtags.js (all optional)
  var booted = false, curSub = "";
  var songs = [];           // [id, title, chunk]
  var byId = {};            // id -> position in songs
  var ver = "", sp = 1;     // index version; number of search files
  var letters = {};         // "A" -> [positions]
  var searchData = null;    // { mg:[normalised...], ml:[normalised...], rawMg:[], rawMl:[] }
  var searchLoading = null;
  var chunkCache = {};      // chunk number -> Promise(obj)
  var shown = [];           // current list: [{pos, snip, snipML}]
  var shownCount = 0;
  var curLetter = "";
  var savedScroll = 0;
  var curSong = null;       // { id, title, ml, mg }
  var lang = store("ola_songs_lang_v1") === "mg" ? "mg" : "ml";
  var size = parseInt(store("ola_songs_size_v1"), 10); if (!(size >= 0 && size <= 4)) size = 2;

  /* ── tiny helpers ── */
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function say(msg) { elStatus.textContent = msg || ""; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ── the files come from the Parishioners API; a copy is kept on this device ── */
  var dbp = null;
  function db() {
    if (!dbp) dbp = new Promise(function (resolve) {
      try {
        var rq = indexedDB.open("ola_songs_v1", 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore("f"); };
        rq.onsuccess = function () { resolve(rq.result); };
        rq.onerror = rq.onblocked = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return dbp;
  }
  function idbDo(mode, fn) {          // never rejects: on any problem the answer is null
    return db().then(function (d) {
      if (!d) return null;
      return new Promise(function (resolve) {
        try {
          var tx = d.transaction("f", mode), st = tx.objectStore("f"), out = fn(st);
          tx.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : null); };
          tx.onerror = tx.onabort = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }
  function cacheGet(k) { return idbDo("readonly", function (st) { return st.get(k); }); }
  function cachePut(k, iv, v) {
    return idbDo("readwrite", function (st) { return st.put({ t: Date.now(), iv: iv, v: v }, k); }).then(function () {
      if (k.indexOf("c-") !== 0) return null;
      return idbDo("readonly", function (st) { return st.getAllKeys ? st.getAllKeys() : { result: [] }; }).then(function (keys) {
        var chunks = (keys || []).filter(function (x) { return String(x).indexOf("c-") === 0; });
        if (chunks.length <= CACHE_CHUNKS) return null;
        return Promise.all(chunks.map(function (c) { return cacheGet(c).then(function (e) { return { k: c, t: e ? e.t : 0 }; }); })).then(function (all) {
          all.sort(function (a, b) { return a.t - b.t; });
          var drop = all.slice(0, all.length - CACHE_CHUNKS);
          return idbDo("readwrite", function (st) { drop.forEach(function (d) { st.delete(d.k); }); return { result: 1 }; });
        });
      });
    });
  }
  function cacheClear() { return idbDo("readwrite", function (st) { return st.clear(); }); }

  // One file: from this device if it is fresh and belongs to the current list, else from the API
  function getData(f) {
    return cacheGet(f).then(function (hit) {
      var fresh = hit && hit.v && (Date.now() - hit.t) < CACHE_HOURS * 3600000 && (f === "index" || hit.iv === ver);
      if (fresh) return hit.v;
      return Hub.call({ action: "songdata", f: f }).then(function (r) {
        var data = r.data;
        cachePut(f, f === "index" ? (data && data.v) || "" : ver, data);
        return data;
      });
    });
  }
  function failText(e, dflt) { return e && e.code === "busy" && e.message ? e.message : dflt; }

  /* ── text normalisation for searching ──
     Manglish is spelt in many ways (Kaanum / Kanum, Yeshu / Yesu, Dhaivam / Daivam): both the typed words and the
     song text are reduced the same way, so those spellings find each other. */
  var ML_RE = /[ഀ-ൿ]/;
  var LEGACY = { "ണ": "ൺ", "ന": "ൻ", "ര": "ർ", "ല": "ൽ", "ള": "ൾ", "ക": "ൿ" };
  function normMG(s) {
    return String(s).toLowerCase()
      .replace(/aa+/g, "a").replace(/ee+/g, "i").replace(/ii+/g, "i").replace(/oo+/g, "u").replace(/uu+/g, "u")
      .replace(/h/g, "").replace(/w/g, "v").replace(/c/g, "k").replace(/[^a-z]+/g, " ")
      .replace(/([a-z])\1+/g, "$1").replace(/\s+/g, " ").trim();
  }
  function normML(s) {
    return String(s)
      .replace(/([ണനരലളക])്‍/g, function (m, c) { return LEGACY[c]; })
      .replace(/[‌‍]/g, "")
      .replace(/[^ഀ-ൿ]+/g, " ").replace(/\s+/g, " ").trim();
  }

  /* ── boot ── */
  function boot() {
    booted = true;
    say("Loading songs…");
    getData("index").then(function (d) {
      songs = (d && d.songs) || [];
      ver = (d && d.v) || "";
      sp = Math.max(1, parseInt(d && d.sp, 10) || 1);
      byId = {}; letters = {};
      songs.forEach(function (s, i) {
        byId[s[0]] = i;
        var c = s[1].charAt(0).toUpperCase();
        if (!/[A-Z]/.test(c)) c = "#";
        (letters[c] = letters[c] || []).push(i);
      });
      renderAZ();
      say("");
      $("sgTotal").textContent = fmt(songs.length) + " songs";
      if (hooks.ready) { try { hooks.ready(); } catch (e) { /* tags are optional */ } }
      route();
    }).catch(function (e) {
      booted = false;
      if (e && (e.code === "session" || e.code === "not_listed")) return;   // the page is already asking to sign in again
      clear(elStatus);
      elStatus.appendChild(document.createTextNode(failText(e, "Could not load the songs. Please check your connection and") + " "));
      var b = el("button", "sg-link-btn", "try again");
      b.type = "button";
      b.addEventListener("click", boot);
      elStatus.appendChild(b);
      elStatus.appendChild(document.createTextNode("."));
    });
  }

  /* ── A–Z index ── */
  function renderAZ() {
    clear(elAZ);
    var keys = Object.keys(letters).sort();
    keys.forEach(function (k) {
      var a = el("a", "sg-az-btn");
      a.href = BASE + "/letter=" + encodeURIComponent(k);
      a.setAttribute("data-letter", k);
      a.appendChild(el("span", "sg-az-l", k));
      a.appendChild(el("span", "sg-az-n", fmt(letters[k].length)));
      a.setAttribute("aria-label", "Songs starting with " + k + ", " + letters[k].length);
      elAZ.appendChild(a);
    });
  }
  function markLetter(k) {
    var items = elAZ.querySelectorAll(".sg-az-btn");
    for (var i = 0; i < items.length; i++) {
      var on = items[i].getAttribute("data-letter") === k;
      items[i].classList.toggle("is-on", on);
      if (on) items[i].setAttribute("aria-current", "true"); else items[i].removeAttribute("aria-current");
    }
  }

  /* ── list rendering (letters and search results share it) ── */
  function setList(headText, rows) {
    shown = rows; shownCount = 0;
    elListHead.textContent = headText;
    clear(elList);
    elMore.hidden = true;
    if (!rows.length) {
      elList.appendChild(el("li", "sg-empty", "No songs found. Try fewer words or a different spelling."));
      return;
    }
    renderMore();
  }
  function renderMore() {
    var end = Math.min(shown.length, shownCount + PAGE);
    for (var i = shownCount; i < end; i++) {
      var r = shown[i], s = songs[r.pos];
      var li = el("li", "sg-row");
      var a = el("a", "sg-item");
      a.href = BASE + "/song=" + s[0];
      a.appendChild(el("span", "sg-it", s[1]));
      if (r.snip) {
        var sn = el("span", "sg-snip", r.snip);
        if (r.snipML) sn.setAttribute("lang", "ml");
        a.appendChild(sn);
      }
      li.appendChild(a);
      if (hooks.row) { try { hooks.row(li, s[0], a); } catch (e) { /* optional */ } }
      elList.appendChild(li);
    }
    shownCount = end;
    var left = shown.length - shownCount;
    elMore.hidden = left <= 0;
    if (left > 0) elMore.textContent = "Show " + Math.min(PAGE, left) + " more (" + fmt(left) + " left)";
  }
  elMore.addEventListener("click", renderMore);

  /* the tag filters (from js/songtags.js) narrow every list: letters, search results, or all songs */
  function passes(pos) { return !hooks.pass || hooks.pass(songs[pos][0]); }
  function filtNote() { return hooks.describe ? hooks.describe() : ""; }
  function filtering() { return !!(hooks.active && hooks.active()); }

  function showLetter(k) {
    curLetter = k;
    markLetter(k);
    elQ.value = ""; elClear.hidden = true;
    var pos = (letters[k] || []).filter(passes), fn = filtNote();
    setList("Songs starting with " + k + (fn ? " tagged " + fn : "") + " (" + fmt(pos.length) + ")", pos.map(function (p) { return { pos: p }; }));
    say("");
  }
  function showFiltered() {
    curLetter = ""; markLetter("");
    var pos = [];
    for (var i = 0; i < songs.length; i++) if (passes(i)) pos.push(i);
    setList("Songs tagged " + filtNote() + " (" + fmt(pos.length) + ")", pos.map(function (p) { return { pos: p }; }));
    say("");
  }
  /** Shows the list again after a filter or the "adding to the Mass" mode changed. */
  function rebuild() {
    if (!songs.length) return;
    if (elQ.value.trim()) { runSearch(elQ.value); return; }
    if (curLetter) { showLetter(curLetter); return; }
    if (filtering()) { showFiltered(); return; }
    elListHead.textContent = ""; clear(elList); elMore.hidden = true; shown = []; shownCount = 0;
  }

  /* ── search ── */
  function loadSearch() {
    if (searchData) return Promise.resolve(searchData);
    if (searchLoading) return searchLoading;
    var jobs = [];
    for (var k = 0; k < sp; k++) jobs.push(getData("search-" + k));
    searchLoading = Promise.all(jobs).then(function (parts) {
      var rawMg = [], rawMl = [];
      parts.forEach(function (p) { rawMg = rawMg.concat((p && p.mg) || []); rawMl = rawMl.concat((p && p.ml) || []); });
      var n = songs.length;
      var sd = { mg: new Array(n), ml: new Array(n), rawMg: rawMg, rawMl: rawMl, title: new Array(n) };
      for (var i = 0; i < n; i++) {
        sd.title[i] = normMG(songs[i][1]);
        sd.mg[i] = normMG(rawMg[i] || "");
        sd.ml[i] = normML(rawMl[i] || "");
      }
      searchData = sd;
      return sd;
    }).catch(function (e) { searchLoading = null; throw e; });
    return searchLoading;
  }

  function matchLine(raw, norm, tokens) {
    var lines = String(raw || "").split("\n");
    for (var i = 0; i < lines.length; i++) {
      var n = norm(lines[i]);
      for (var t = 0; t < tokens.length; t++) if (n.indexOf(tokens[t]) > -1) return lines[i].replace(/\s+/g, " ").trim();
    }
    return lines[0] || "";
  }

  var searchSeq = 0;
  function runSearch(q) {
    var seq = ++searchSeq;
    var isML = ML_RE.test(q);
    var tokens = (isML ? normML(q) : normMG(q)).split(" ").filter(Boolean);
    if (!tokens.length || (tokens.join("").length < 2)) {
      if (!q.trim()) { clearSearch(); }
      else say("Type at least two letters.");
      return;
    }
    say("Searching…");
    loadSearch().then(function (sd) {
      if (seq !== searchSeq) return;
      var phrase = tokens.join(" ");
      var res = [];
      for (var i = 0; i < songs.length; i++) {
        var rank = 9, text;
        if (isML) {
          text = sd.ml[i];
          if (text.indexOf(phrase) > -1) rank = 2;
          else if (tokens.every(function (t) { return text.indexOf(t) > -1; })) rank = 3;
        } else {
          var tt = sd.title[i];
          text = tt + " " + sd.mg[i];
          if (tt.indexOf(phrase) === 0) rank = 0;
          else if (tokens.every(function (t) { return tt.indexOf(t) > -1; })) rank = 1;
          else if (sd.mg[i].indexOf(phrase) > -1) rank = 2;
          else if (tokens.every(function (t) { return text.indexOf(t) > -1; })) rank = 3;
        }
        if (rank < 9 && passes(i)) res.push({ pos: i, rank: rank });
      }
      res.sort(function (a, b) { return a.rank - b.rank || a.pos - b.pos; });
      var total = res.length;
      res = res.slice(0, MAX_RESULTS);
      res.forEach(function (r) {
        if (isML) { r.snip = matchLine(sd.rawMl[r.pos], normML, tokens); r.snipML = true; }
        else if (r.rank >= 2) { r.snip = matchLine(sd.rawMg[r.pos], normMG, tokens); }
      });
      curLetter = ""; markLetter("");
      var fn = filtNote();
      setList(total ? fmt(total) + (total === 1 ? " song" : " songs") + " found for “" + q.trim() + "”" + (fn ? ", tagged " + fn : "") +
                      (total > MAX_RESULTS ? " (showing the first " + MAX_RESULTS + ")" : "")
                    : "No results for “" + q.trim() + "”" + (fn ? " with these tags" : ""), res);
      say("");   // the list heading (a live region) announces the result count
    }).catch(function (e) {
      if (seq !== searchSeq) return;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      say(failText(e, "Could not load the search list. Please check your connection and try again."));
    });
  }
  function clearSearch() {
    searchSeq++;
    elQ.value = ""; elClear.hidden = true;
    elListHead.textContent = "";
    clear(elList); elMore.hidden = true; shown = []; shownCount = 0;
    curLetter = ""; markLetter("");
    say("");
    if (filtering()) showFiltered();
    if (curSub) { curSub = ""; try { history.replaceState(null, "", location.pathname + location.search + BASE); } catch (e) {} }
  }
  var timer = 0;
  elQ.addEventListener("input", function () {
    elClear.hidden = !elQ.value;
    clearTimeout(timer);
    timer = setTimeout(function () { runSearch(elQ.value); }, 150);
  });
  elQ.addEventListener("focus", function () { if (songs.length) loadSearch().catch(function () {}); });
  elClear.addEventListener("click", function () { clearSearch(); elQ.focus(); });
  $("sgSearchForm").addEventListener("submit", function (e) { e.preventDefault(); clearTimeout(timer); runSearch(elQ.value); });

  /* ── one song ── */
  function chunk(n) {
    if (!chunkCache[n]) {
      chunkCache[n] = getData("c-" + ("00" + n).slice(-3)).catch(function (e) { delete chunkCache[n]; throw e; });
    }
    return chunkCache[n];
  }
  var SEP_RE = /^[\s\-‐-―_=~.*]+$/;

  function renderLyrics() {
    clear(elLyrics);
    elLyrics.className = "sg-lyrics sg-s" + size;
    elLyrics.setAttribute("lang", lang === "ml" ? "ml" : "en");
    elLangML.setAttribute("aria-pressed", lang === "ml");
    elLangMG.setAttribute("aria-pressed", lang === "mg");
    elLangML.classList.toggle("is-on", lang === "ml");
    elLangMG.classList.toggle("is-on", lang === "mg");
    elSmaller.disabled = size <= 0;
    elBigger.disabled = size >= 4;
    if (!curSong) return;
    var data = lang === "ml" ? curSong.ml : curSong.mg;
    if (!data || !data.length) {
      elLyrics.appendChild(el("p", "sg-msg", lang === "ml" ? "Malayalam lyrics are not available for this song." : "Manglish lyrics are not available for this song."));
      return;
    }
    var anyRole = data.some(function (b) { return !!b[0]; });
    if (!anyRole) elLyrics.className += " sg-norole";    // no singer markers in this text: no empty column
    data.forEach(function (b) {
      var role = b[0], lines = b[1];
      if (lines.length === 1 && SEP_RE.test(lines[0])) { elLyrics.appendChild(el("hr", "sg-sep")); return; }
      var blk = el("div", "sg-blk");
      blk.appendChild(el("span", "sg-role", role || ""));
      var p = el("p", "sg-lines");
      lines.forEach(function (l, i) {
        if (i) p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode(l));
      });
      blk.appendChild(p);
      elLyrics.appendChild(blk);
    });
  }

  function openSong(id) {
    var pos = byId[id];
    elBrowse.hidden = true; elSong.hidden = false; if (elMassView) elMassView.hidden = true;
    clear(elLyrics); elSongMsg.textContent = "";
    if (pos === undefined) {
      curSong = null;
      if (hooks.song) { try { hooks.song(0, ""); } catch (e) { /* optional */ } }
      elTitle.textContent = "Song not found";
      elSongMsg.textContent = "That song is not in the list. Please go back and choose another.";
      document.title = "Songs — Our Lady Of Assumption";
      window.scrollTo(0, 0);
      return;
    }
    var s = songs[pos];
    elTitle.textContent = s[1];
    if (hooks.song) { try { hooks.song(id, s[1]); } catch (e) { /* optional */ } }
    document.title = s[1] + " — Songs — Our Lady Of Assumption";
    curSong = null;
    elLyrics.appendChild(el("p", "sg-msg", "Loading…"));
    window.scrollTo(0, 0);
    chunk(s[2]).then(function (obj) {
      if (curSub !== "song=" + id) return;
      var rec = obj[String(id)];
      curSong = { id: id, title: s[1], ml: rec ? rec[0] : [], mg: rec ? rec[1] : [] };
      renderLyrics();
      try { elTitle.focus({ preventScroll: true }); } catch (e) {}
    }).catch(function (e) {
      if (curSub !== "song=" + id) return;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      clear(elLyrics);
      var p = el("p", "sg-msg", failText(e, "Could not load this song.") + " ");
      var b = el("button", "sg-link-btn", "Try again");
      b.type = "button";
      b.addEventListener("click", function () { openSong(id); });
      p.appendChild(b);
      elLyrics.appendChild(p);
    });
  }

  elLangML.addEventListener("click", function () { lang = "ml"; store("ola_songs_lang_v1", lang); renderLyrics(); });
  elLangMG.addEventListener("click", function () { lang = "mg"; store("ola_songs_lang_v1", lang); renderLyrics(); });
  elSmaller.addEventListener("click", function () { if (size > 0) { size--; store("ola_songs_size_v1", size); renderLyrics(); } });
  elBigger.addEventListener("click", function () { if (size < 4) { size++; store("ola_songs_size_v1", size); renderLyrics(); } });
  var inPage = false;       // true once a song was opened from the list on this page (so Back can use the browser history)
  elBack.addEventListener("click", function (e) {
    e.preventDefault();
    if (inPage) { history.back(); return; }
    curSub = "";
    try { history.replaceState(null, "", location.pathname + location.search + BASE); } catch (err) { location.hash = BASE; }
    route();
  });

  /* ── routing on the page address ── */
  function showBrowse() {
    var wasSong = !elSong.hidden;
    elSong.hidden = true; elBrowse.hidden = false; if (elMassView) elMassView.hidden = true;
    document.title = "Songs — Our Lady Of Assumption Syro Malabar Mission, Fairfield CT";
    if (wasSong) window.scrollTo(0, savedScroll);
  }
  var firstRoute = true;
  function route() {
    if (!songs.length) return;
    var h = curSub, m;
    if (elMassView && hooks.mass && (m = /^mass=(\d{4}-\d{2}-\d{2})$/.exec(h))) {
      firstRoute = false;
      elBrowse.hidden = true; elSong.hidden = true; elMassView.hidden = false;
      document.title = "Songs for Mass — Our Lady Of Assumption";
      window.scrollTo(0, 0);
      hooks.mass(m[1]);
      return;
    }
    if ((m = /^song=(\d+)$/.exec(h))) {
      if (elSong.hidden) { savedScroll = window.pageYOffset || 0; if (!elBrowse.hidden && !firstRoute) inPage = true; }
      firstRoute = false;
      openSong(parseInt(m[1], 10));
      return;
    }
    showBrowse();
    firstRoute = false;
    if ((m = /^letter=(.+)$/.exec(h))) {
      var k = decodeURIComponent(m[1]).toUpperCase();
      if (letters[k] && k !== curLetter) showLetter(k);
      else if (letters[k]) markLetter(k);
    }
  }

  /* ── called by the Parishioners page ── */
  var baseTitle = "";
  function show(sub) {
    if (!baseTitle) baseTitle = document.title;
    curSub = sub || "";
    if (!booted) { boot(); return; }
    if (hooks.shown) { try { hooks.shown(); } catch (e) { /* optional */ } }
    route();
  }
  function leave() { if (baseTitle) document.title = baseTitle; }
  function reset(kind) {            // sign-out or an ended session: forget everything held in memory
    booted = false; curSub = ""; firstRoute = true; inPage = false;
    songs = []; byId = {}; letters = {}; searchData = null; searchLoading = null; chunkCache = {}; shown = []; shownCount = 0;
    curLetter = ""; curSong = null; ver = ""; sp = 1;
    clear(elAZ); clear(elList); clear(elLyrics); elListHead.textContent = ""; elMore.hidden = true; elQ.value = ""; elClear.hidden = true;
    elSong.hidden = true; elBrowse.hidden = false; if (elMassView) elMassView.hidden = true; say("");
    if (hooks.reset) { try { hooks.reset(kind); } catch (e) { /* optional */ } }
    if (kind === "signout") cacheClear();
  }
  Hub.mods.songs = { show: show, leave: leave, reset: reset };

  /* ── for js/songtags.js ── */
  /** Songs whose title or first four lines contain every word typed (used by "Bulk tag songs"). Resolves to [{ id, title, lines }]. */
  function findSongs(q, max) {
    var isML = ML_RE.test(q);
    var tokens = (isML ? normML(q) : normMG(q)).split(" ").filter(Boolean);
    if (!tokens.length || tokens.join("").length < 2) return Promise.resolve([]);
    return loadSearch().then(function (sd) {
      var out = [];
      for (var i = 0; i < songs.length && out.length < (max || 400); i++) {
        var inTitle = false, inLines = false;
        if (isML) inLines = tokens.every(function (t) { return sd.ml[i].indexOf(t) > -1; });
        else {
          inTitle = tokens.every(function (t) { return sd.title[i].indexOf(t) > -1; });
          if (!inTitle) inLines = tokens.every(function (t) { return (sd.title[i] + " " + sd.mg[i]).indexOf(t) > -1; });
        }
        if (inTitle || inLines) out.push({ id: songs[i][0], title: songs[i][1], lines: inTitle ? false : true });
      }
      return out;
    });
  }
  Hub.sg = {
    hooks: hooks,
    rebuild: rebuild,
    find: findSongs,
    count: function () { return songs.length; },
    has: function (id) { return byId[id] !== undefined; },
    titleOf: function (id) { var p = byId[id]; return p === undefined ? "" : songs[p][1]; },
    ready: function () { return booted && songs.length > 0; }
  };

  renderLyrics();
})();
