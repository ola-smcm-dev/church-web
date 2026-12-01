/* =====================================================
   SONG TAGS + MASS SONG LISTS — part of the Songs section of the Parishioners page (js/songs.js plugs these in)

   What it adds to the Songs page:
     • "Songs for Mass": a list of songs for each Mass date (#songs/mass=YYYY-MM-DD), grouped by part of the Mass.
     • Filters: Season / Occasion / Use tags (any tag inside a group, all groups together).
     • For the choir: Add tags (Mass date + part + note, or Use / Season / Occasion tags), edit the lists, Undo,
       Recent changes. For choir leaders also: Publish, new tags, tag many songs at once.
   Everything is stored by the Parishioners API (Code.gs, section 6) in the parish's own Google Sheet. This page only shows
   buttons; the script decides who may change what on every save (the "Choir" column of the Parishioners tab).
   All text from the server is written with textContent (never innerHTML).
   ===================================================== */
(function () {
  "use strict";

  var Hub = window.OLAHub = window.OLAHub || {};
  var sg = Hub.sg;
  if (!sg || !sg.hooks) return;
  var H = sg.hooks;
  var $ = function (id) { return document.getElementById(id); };
  var elPick = $("stPick"), elMass = $("stMass"), elFilter = $("stFilter"), elTools = $("stTools"), elSong = $("stSong"),
      elMV = $("stMassView"), elOv = $("stOv"), elToast = $("stToast");
  if (!elPick || !elMass || !elFilter || !elTools || !elSong || !elMV || !elOv || !elToast) return;

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var GROUP_ORDER = ["season", "occasion", "use"];          // order of the groups in the filter panel
  var DLG_ORDER = ["use", "season", "occasion"];            // order of the tabs when tagging a song
  var REFRESH_MS = 45000;
  var BULK_CHUNK = 200;

  var T, D = null, noteEdit = null, toastTimer = 0, lastFocus = null;
  function fresh() {
    return { ready: false, loading: false, role: "", key: "", groups: {}, sets: {}, songMap: {}, lists: {}, used: {}, parts: [], partTags: {},
             today: "", f: {}, fopen: false, pick: null, busy: false, loadedAt: 0, songId: 0, mvDate: "" };
  }
  T = fresh();

  /* ── tiny helpers ── */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parts(iso) { var p = String(iso).split("-"); return { y: +p[0], m: +p[1], d: +p[2] }; }
  function wday(iso) { var p = parts(iso); return new Date(Date.UTC(p.y, p.m - 1, p.d, 12)).getUTCDay(); }
  function shortDate(iso) { var p = parts(iso); return DAYS[wday(iso)].slice(0, 3) + " " + MONTHS[p.m - 1].slice(0, 3) + " " + p.d; }
  function longDate(iso) { var p = parts(iso); return DAYS[wday(iso)] + ", " + MONTHS[p.m - 1] + " " + p.d + ", " + p.y; }
  function addDays(iso, n) { var p = parts(iso), d = new Date(Date.UTC(p.y, p.m - 1, p.d + n, 12)); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function diffDays(a, b) { var x = parts(a), y = parts(b); return Math.round((Date.UTC(x.y, x.m - 1, x.d) - Date.UTC(y.y, y.m - 1, y.d)) / 86400000); }
  function todayStr() {
    if (T.today) return T.today;
    var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function nextSunday(iso) { var w = wday(iso); return w === 0 ? iso : addDays(iso, 7 - w); }
  function isChoir() { return !!T.role; }
  function isLeader() { return T.role === "leader"; }
  function groupIds() { return GROUP_ORDER.filter(function (g) { return T.groups[g]; }); }
  function groupLabel(g) { return (T.groups[g] && T.groups[g].label) || g; }
  function titleOf(id) { return sg.titleOf(id) || ("Song " + id); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function button(text, cls, fn, label) {
    var b = el("button", cls, text); b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    if (fn) b.addEventListener("click", fn);
    return b;
  }
  function songLink(id, cls) { var a = el("a", cls, titleOf(id)); a.href = "#songs/song=" + id; return a; }
  function goTo(hash) { if (location.hash === hash) { try { window.dispatchEvent(new Event("hashchange")); } catch (e) { /* ignore */ } } else location.hash = hash; }

  /* ── the data ── */
  function applyData(d) {
    T.role = d.role || ""; T.today = d.today || ""; T.parts = d.parts || []; T.partTags = d.partTags || {};
    T.groups = d.groups || {}; T.lists = d.lists || {};
    T.sets = {}; T.songMap = {};
    Object.keys(d.tags || {}).forEach(function (g) {
      T.sets[g] = {};
      Object.keys(d.tags[g]).forEach(function (t) {
        var s = T.sets[g][t] = {};
        d.tags[g][t].forEach(function (id) { s[id] = true; (T.songMap[id] = T.songMap[id] || []).push([g, t]); });
      });
    });
    groupIds().forEach(function (g) { if (!T.f[g]) T.f[g] = []; });
    pruneFilters();
    buildUsed();
  }
  function setSongPairs(id, pairs) {
    (T.songMap[id] || []).forEach(function (p) { if (T.sets[p[0]] && T.sets[p[0]][p[1]]) delete T.sets[p[0]][p[1]][id]; });
    if (pairs && pairs.length) {
      T.songMap[id] = pairs.map(function (p) { return [p[0], p[1]]; });
      pairs.forEach(function (p) { (T.sets[p[0]] = T.sets[p[0]] || {}); (T.sets[p[0]][p[1]] = T.sets[p[0]][p[1]] || {})[id] = true; });
    } else delete T.songMap[id];
  }
  function pruneFilters() {            // a tag that was hidden meanwhile cannot stay selected
    groupIds().forEach(function (g) {
      var have = {}; ((T.groups[g] && T.groups[g].tags) || []).forEach(function (x) { have[x.t] = true; });
      T.f[g] = (T.f[g] || []).filter(function (t) { return have[t]; });
    });
  }
  function buildUsed() {
    T.used = {};
    Object.keys(T.lists).forEach(function (d) {
      (T.lists[d].items || []).forEach(function (it) { (T.used[it.s] = T.used[it.s] || []).push({ d: d, part: it.p, st: T.lists[d].st, i: it.i }); });
    });
    Object.keys(T.used).forEach(function (k) { T.used[k].sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); });
  }
  function hasTag(id, g, t) { return !!(T.sets[g] && T.sets[g][t] && T.sets[g][t][id]); }
  function tagsOf(id) { return T.songMap[id] || []; }

  function load(force) {
    if (T.loading) return;
    T.loading = true;
    Hub.call({ action: "tagsdata", have: force ? "" : T.key }).then(function (r) {
      T.loading = false; T.loadedAt = Date.now();
      if (r.same) { T.role = r.role || ""; renderAll(); return; }
      if (r.ready === false) { T.ready = false; renderAll(); return; }
      applyData(r); T.key = r.key || ""; T.ready = true;
      renderAll(); sg.rebuild();
    }, function () { T.loading = false; T.loadedAt = Date.now(); });     // the songs still work without tags
  }

  /* ── saving ── */
  function setBusy(on) { T.busy = on; elOv.classList.toggle("is-busy", on); elMV.classList.toggle("is-busy", on); }
  function save(ops, msg, o) {
    o = o || {};
    if (T.busy) return Promise.resolve(null);
    setBusy(true);
    return Hub.call({ action: "tagwrite", ops: ops }).then(function (r) {
      setBusy(false);
      Object.keys(r.songTags || {}).forEach(function (id) { setSongPairs(+id, r.songTags[id]); });
      Object.keys(r.lists || {}).forEach(function (d) { if (r.lists[d]) T.lists[d] = r.lists[d]; else delete T.lists[d]; });
      if (r.groups) { T.groups = r.groups; groupIds().forEach(function (g) { if (!T.f[g]) T.f[g] = []; }); pruneFilters(); }
      T.key = ""; buildUsed();
      toast(msg || "Saved", o.noUndo ? null : r.undo);
      renderAll(); sg.rebuild();
      return r;
    }, function (e) {
      setBusy(false);
      if (e && (e.code === "session" || e.code === "not_listed")) return null;
      toast((e && e.message) || "That could not be saved. Please try again.", null, true);
      load(true);                       // look at what is really saved now
      return null;
    });
  }
  function toast(msg, undoOps, bad) {
    clear(elToast); clearTimeout(toastTimer);
    elToast.className = "st-toast" + (bad ? " is-bad" : "");
    elToast.appendChild(el("span", "st-toast-t", msg));
    if (undoOps && undoOps.length) {
      elToast.appendChild(button("Undo", "st-toast-b", function () { hideToast(); save(undoOps, "Undone", { noUndo: true }); }));
    }
    elToast.appendChild(button("✕", "st-toast-x", hideToast, "Dismiss"));
    elToast.hidden = false;
    toastTimer = setTimeout(hideToast, bad ? 12000 : 10000);
  }
  function hideToast() { elToast.hidden = true; clear(elToast); clearTimeout(toastTimer); }

  /* ── filters (js/songs.js asks these three) ── */
  H.active = function () { return T.ready && groupIds().some(function (g) { return (T.f[g] || []).length; }); };
  H.pass = function (id) {
    if (!T.ready) return true;
    return groupIds().every(function (g) {
      var sel = T.f[g] || [];
      return !sel.length || sel.some(function (t) { return hasTag(id, g, t); });
    });
  };
  H.describe = function () {
    return groupIds().filter(function (g) { return (T.f[g] || []).length; }).map(function (g) { return T.f[g].join(" or "); }).join(" + ");
  };

  /* ── a row of the list: tags and "last sung" ── */
  function sortedTags(id) {
    var order = { use: 0, occasion: 1, season: 2 };
    return tagsOf(id).slice().sort(function (a, b) { return (order[a[0]] || 0) - (order[b[0]] || 0); });
  }
  function usedInfo(id) {
    var u = T.used[id] || [], t = todayStr(), last = null, next = null;
    u.forEach(function (x) {
      if (x.d <= t && x.st === "P") last = x;
      if (x.d > t && !next) next = x;
    });
    return { last: last, next: next };
  }
  H.row = function (li, id, a) {
    if (!T.ready) return;
    var info = usedInfo(id), bits = [];
    if (info.last) bits.push("Last sung " + shortDate(info.last.d) + " (" + info.last.part + ")");
    if (info.next) bits.push((isChoir() ? "Planned " : "Coming up ") + shortDate(info.next.d) + " (" + info.next.part + ")");
    if (bits.length) a.appendChild(el("span", "st-meta", bits.join(" · ")));
    var tg = sortedTags(id);
    if (tg.length) {
      var w = el("span", "st-tags");
      tg.slice(0, 5).forEach(function (p) { w.appendChild(el("span", "st-tg st-tg--" + p[0], p[1])); });
      if (tg.length > 5) w.appendChild(el("span", "st-tg", "+" + (tg.length - 5)));
      a.appendChild(w);
    }
    if (T.pick) {
      li.classList.add("st-picking");
      li.appendChild(button("Add", "st-btn st-btn--gold st-addbtn", function () { pickAdd(id); }, "Add " + titleOf(id) + " to " + T.pick.part));
    }
  };

  /* ── "Songs for Mass": the dates ── */
  function listDates() { return Object.keys(T.lists).sort(); }
  function renderMass() {
    clear(elMass);
    var dates = listDates();
    var show = T.ready && !T.pick && (dates.length || isChoir());
    elMass.hidden = !show;
    if (!show) return;
    elMass.appendChild(el("h3", "st-lab", "Songs for Mass"));
    var chips = el("div", "st-chips"), t = todayStr();
    var upcoming = dates.filter(function (d) { return d >= t; }), past = dates.filter(function (d) { return d < t; }).reverse();
    var withSongs = function (d) { return T.lists[d].items.length > 0; };
    var nextD = upcoming.filter(withSongs)[0] || past.filter(withSongs)[0] || "";
    if (nextD) {
      var nx = el("a", "st-chip st-chip--next", (nextD >= t ? "Next Mass" : "Latest Mass") + " · " + shortDate(nextD));
      nx.href = "#songs/mass=" + nextD; chips.appendChild(nx);
    }
    var pick = upcoming.slice(0, 3).concat(past.slice(0, 2));
    pick.forEach(function (d) {
      if (d === nextD) return;
      var l = T.lists[d], draft = l.st !== "P";
      var a = el("a", "st-chip st-chip--date" + (draft ? " is-draft" : ""), shortDate(d) + (draft ? (l.items.length ? " · Draft" : " · Not started") : ""));
      a.href = "#songs/mass=" + d; chips.appendChild(a);
    });
    chips.appendChild(button("All dates…", "st-chip st-chip--ghost", function (e) { openDates(e.currentTarget); }));
    elMass.appendChild(chips);
    if (isChoir()) elMass.appendChild(el("p", "st-hint", "Dashed dates are drafts. Only the choir can see them until a choir leader publishes."));
  }

  /* ── filters block ── */
  function countFor(g, t) {
    var set = (T.sets[g] && T.sets[g][t]) || {}, others = groupIds().filter(function (x) { return x !== g && (T.f[x] || []).length; });
    var ids = Object.keys(set);
    if (!others.length) return ids.length;
    return ids.filter(function (id) {
      return others.every(function (x) { return T.f[x].some(function (tt) { return hasTag(+id, x, tt); }); });
    }).length;
  }
  function anyTags() { return Object.keys(T.songMap).length > 0; }
  function renderFilter() {
    clear(elFilter);
    var show = T.ready && (anyTags() || isChoir());
    elFilter.hidden = !show;
    if (!show) return;
    var n = 0; groupIds().forEach(function (g) { n += (T.f[g] || []).length; });
    var row = el("div", "st-frow");
    var fb = button("Filters", "st-btn st-btn--line st-fbtn", function () { T.fopen = !T.fopen; renderFilter(); });
    fb.setAttribute("aria-expanded", T.fopen ? "true" : "false"); fb.setAttribute("aria-controls", "stFPanel");
    if (n) fb.appendChild(el("span", "st-badge", String(n)));
    fb.appendChild(el("span", "st-caret", T.fopen ? " ▲" : " ▼"));
    row.appendChild(fb);
    groupIds().forEach(function (g) {
      (T.f[g] || []).forEach(function (t) {
        row.appendChild(button(t, "st-chip is-on st-chip--x", function () { toggleFilter(g, t); }, "Remove filter " + t));
      });
    });
    if (n) row.appendChild(button("Clear all", "st-link", function () { groupIds().forEach(function (g) { T.f[g] = []; }); renderFilter(); sg.rebuild(); }));
    elFilter.appendChild(row);
    if (T.fopen) {
      var panel = el("div", "st-panel"); panel.id = "stFPanel";
      groupIds().forEach(function (g) {
        var grp = el("div", "st-grp"); grp.appendChild(el("div", "st-gl", groupLabel(g)));
        var cs = el("div", "st-chips");
        T.groups[g].tags.forEach(function (x) {
          if (x.h) return;
          var on = (T.f[g] || []).indexOf(x.t) >= 0, c = countFor(g, x.t);
          var b = button(x.t, "st-chip" + (on ? " is-on" : "") + (c === 0 && !on ? " is-dim" : ""), function () { toggleFilter(g, x.t); });
          b.setAttribute("aria-pressed", on ? "true" : "false");
          b.appendChild(el("span", "st-n", String(c)));
          cs.appendChild(b);
        });
        grp.appendChild(cs); panel.appendChild(grp);
      });
      panel.appendChild(el("p", "st-hint", "Pick several tags in one group to see songs with any of them. Pick tags in different groups to see songs that match all of them (for example Christmas and Carol)."));
      elFilter.appendChild(panel);
    }
  }
  function toggleFilter(g, t) {
    var a = T.f[g] = T.f[g] || [], i = a.indexOf(t);
    if (i >= 0) a.splice(i, 1); else a.push(t);
    renderFilter(); sg.rebuild();
  }

  /* ── choir tools ── */
  function renderTools() {
    clear(elTools);
    var show = T.ready && isChoir() && !T.pick;
    elTools.hidden = !show;
    if (!show) return;
    elTools.appendChild(el("div", "st-lab", "Choir tools"));
    var row = el("div", "st-frow");
    row.appendChild(button("Recent changes", "st-btn st-btn--line st-btn--small", function (e) { openChanges(e.currentTarget); }));
    row.appendChild(button("Start a Mass list", "st-btn st-btn--line st-btn--small", function (e) { openDates(e.currentTarget); }));
    if (isLeader()) row.appendChild(button("Bulk tag songs", "st-btn st-btn--line st-btn--small", function (e) { openBulk(e.currentTarget); }));
    else row.appendChild(el("span", "st-hint", "Publishing and bulk tagging are for choir leaders."));
    elTools.appendChild(row);
  }

  /* ── "adding to the Mass" mode ── */
  function startPick(date, part) {
    T.pick = { date: date, part: part, also: true };
    groupIds().forEach(function (g) { T.f[g] = []; });      // start from the whole list of songs
    T.fopen = false;
    var q = $("sgQ"); if (q) { q.value = ""; var c = $("sgClear"); if (c) c.hidden = true; }
    renderAll();
    goTo("#songs");
    sg.rebuild();
    try { $("sgQ").focus(); } catch (e) { /* ignore */ }
  }
  function renderPick() {
    clear(elPick);
    elPick.hidden = !T.pick;
    if (!T.pick) return;
    var p = T.pick, line = el("p", "st-pick-t");
    line.appendChild(document.createTextNode("Adding to "));
    line.appendChild(el("strong", null, p.part));
    line.appendChild(document.createTextNode(" · " + shortDate(p.date)));
    elPick.appendChild(line);
    elPick.appendChild(el("p", "st-pick-s", "Search or filter, then tap Add next to a song."));
    var pt = T.partTags[p.part];
    if (pt && T.groups[pt[0]]) {
      var lab = el("label", "st-check"), cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = !!p.also;
      cb.addEventListener("change", function () { p.also = cb.checked; });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(" Also tag the song as " + pt[1] + " (" + groupLabel(pt[0]) + ")"));
      elPick.appendChild(lab);
    }
    elPick.appendChild(button("Cancel", "st-btn st-btn--line st-btn--small", function () { var d = p.date; T.pick = null; renderAll(); sg.rebuild(); goTo("#songs/mass=" + d); }));
  }
  function pickAdd(id) {
    var p = T.pick; if (!p) return;
    var ti = titleOf(id), ops = [{ k: "madd", date: p.date, part: p.part, song: id, ti: ti }], pt = T.partTags[p.part];
    if (p.also && pt && T.groups[pt[0]] && !hasTag(id, pt[0], pt[1])) ops.push({ k: "tag", song: id, group: pt[0], tag: pt[1], ti: ti });
    save(ops, "Added “" + ti + "” to " + p.part).then(function (r) {
      if (!r) return;
      var d = p.date; T.pick = null; renderAll(); sg.rebuild(); goTo("#songs/mass=" + d);
    });
  }

  /* ── one song ── */
  H.song = function (id) { T.songId = id || 0; renderSong(); };
  function renderSong() {
    clear(elSong);
    var id = T.songId, show = T.ready && id;
    elSong.hidden = !show;
    if (!show) return;
    var any = false;
    groupIds().forEach(function (g) {
      var mine = tagsOf(id).filter(function (p) { return p[0] === g; });
      if (!mine.length) return;
      any = true;
      var row = el("div", "st-srow");
      row.appendChild(el("span", "st-slab", groupLabel(g)));
      mine.forEach(function (p) {
        row.appendChild(button(p[1], "st-chip st-chip--small", function () { filterBy(g, p[1]); }, "Show songs tagged " + p[1]));
      });
      elSong.appendChild(row);
    });
    var u = (T.used[id] || []).slice().reverse();
    if (u.length) {
      var r2 = el("div", "st-srow"); r2.appendChild(el("span", "st-slab", "Mass dates"));
      u.slice(0, 8).forEach(function (x) {
        var a = el("a", "st-chip st-chip--small st-chip--date" + (x.st !== "P" ? " is-draft" : ""), shortDate(x.d) + " · " + x.part + (x.st !== "P" ? " (draft)" : ""));
        a.href = "#songs/mass=" + x.d; r2.appendChild(a);
      });
      elSong.appendChild(r2);
    }
    if (!any && !u.length && !isChoir()) { elSong.hidden = true; return; }
    if (isChoir()) {
      var row3 = el("div", "st-srow");
      if (!any && !u.length) row3.appendChild(el("span", "st-hint", "No tags yet."));
      row3.appendChild(button("+ Add tags", "st-btn st-btn--gold", function (e) { openTags(id, e.currentTarget); }));
      elSong.appendChild(row3);
    }
  }
  function filterBy(g, t) {
    groupIds().forEach(function (x) { T.f[x] = []; });
    T.f[g] = [t]; T.fopen = true;
    var q = $("sgQ"); if (q) q.value = "";
    renderFilter(); goTo("#songs"); sg.rebuild();
  }

  /* ── a Mass list ── */
  H.mass = function (date) {
    T.mvDate = date; T.pick = null; noteEdit = null;
    renderPick(); renderAll();
  };
  function canEdit(list) { return isChoir() && (isLeader() || !list || list.st !== "P"); }
  function repeatWarn(id, date) {
    var u = (T.used[id] || []).filter(function (x) { return x.st === "P" && x.d < date && diffDays(date, x.d) <= 28; });
    return u.length ? u[u.length - 1] : null;
  }
  function renderMV() {
    if (elMV.hidden && !T.mvDate) return;
    clear(elMV);
    var date = T.mvDate;
    if (!date) return;
    var back = el("a", "sg-back", "← All songs"); back.href = "#songs"; elMV.appendChild(back);
    var h = el("h2", "sg-title st-mh", longDate(date)); elMV.appendChild(h);
    if (!T.ready) { elMV.appendChild(el("p", "sg-msg", T.loading || !T.loadedAt ? "Loading…" : "The song lists are not available right now.")); return; }
    var list = T.lists[date] || null, items = list ? list.items : [], edit = canEdit(list);
    var pubd = !!(list && list.st === "P");
    if (isChoir()) {
      var bar = el("div", "st-frow");
      bar.appendChild(el("span", "st-status " + (pubd ? "st-status--pub" : "st-status--draft"), pubd ? "Published" : (list ? "Draft (choir only)" : "Not started")));
      if (isLeader() && list) {
        if (pubd) bar.appendChild(button("Unpublish", "st-btn st-btn--line st-btn--small", function () { save([{ k: "mpub", date: date, pub: false }], "Back to draft. Only the choir can see it."); }));
        else if (items.length) bar.appendChild(button("Publish to everyone", "st-btn st-btn--gold st-btn--small", function () { save([{ k: "mpub", date: date, pub: true }], "Published. Everyone who is signed in can see this list."); }));
      }
      elMV.appendChild(bar);
      if (!isLeader()) elMV.appendChild(el("p", "st-hint", pubd ? "This list is published. A choir leader can change it." : "A choir leader publishes the list when it is ready."));
    }
    if (!isChoir() && !items.length) { elMV.appendChild(el("p", "st-empty", "The songs for this Mass will be added soon.")); return; }
    var missing = T.parts.filter(function (p) { return p !== "Other" && !items.some(function (it) { return it.p === p; }); });
    if (isChoir() && edit && missing.length) elMV.appendChild(el("p", "st-summary", "Not chosen yet: " + missing.join(", ")));
    T.parts.forEach(function (part) {
      var mine = items.filter(function (it) { return it.p === part; });
      if (!mine.length && (!isChoir() || part === "Other" || !edit)) return;
      var box = el("section", "st-part" + (mine.length ? "" : " is-gap"));
      var head = el("div", "st-ph"); head.appendChild(el("h3", null, part));
      if (edit && mine.length) head.appendChild(button("+ Add", "st-btn st-btn--line st-btn--small", function () { startPick(date, part); }, "Add a song to " + part));
      box.appendChild(head);
      if (!mine.length) {
        var gap = el("div", "st-gapbox"); gap.appendChild(el("span", null, "Not chosen yet"));
        gap.appendChild(button("+ Add song", "st-btn st-btn--gold st-btn--small", function () { startPick(date, part); }, "Add a song to " + part));
        box.appendChild(gap);
      }
      mine.forEach(function (it, k) {
        var row = el("div", "st-item");
        row.appendChild(el("span", "st-no", String(k + 1)));
        var main = el("div", "st-main");
        main.appendChild(songLink(it.s, "st-it"));
        if (noteEdit && noteEdit.date === date && noteEdit.item === it.i) {
          var inp = document.createElement("input"); inp.type = "text"; inp.className = "st-in"; inp.maxLength = 80; inp.value = it.n || ""; inp.id = "stNoteIn";
          inp.setAttribute("aria-label", "Note for " + titleOf(it.s)); inp.placeholder = "Short note, for example verses 1 and 3";
          var act = el("div", "st-ctl");
          var doSave = function () { var v = inp.value; noteEdit = null; save([{ k: "mnote", date: date, item: it.i, note: v, ti: titleOf(it.s) }], "Note saved"); };
          inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doSave(); } else if (e.key === "Escape") { noteEdit = null; renderMV(); } });
          act.appendChild(button("Save note", "st-sm", doSave));
          act.appendChild(button("Cancel", "st-sm", function () { noteEdit = null; renderMV(); }));
          main.appendChild(inp); main.appendChild(act);
          setTimeout(function () { try { inp.focus(); } catch (e) { /* ignore */ } }, 0);
        } else {
          if (it.n) main.appendChild(el("div", "st-nt", it.n));
          var w = isChoir() ? repeatWarn(it.s, date) : null;
          if (w) main.appendChild(el("div", "st-warn", "Also sung " + shortDate(w.d) + " (" + w.part + ")"));
          if (edit) {
            var ctl = el("div", "st-ctl"), t = titleOf(it.s);
            if (k > 0) ctl.appendChild(button("▲ Up", "st-sm", function () { save([{ k: "mmove", date: date, item: it.i, dir: -1, ti: t }], "Moved up"); }, "Move " + t + " up"));
            if (k < mine.length - 1) ctl.appendChild(button("▼ Down", "st-sm", function () { save([{ k: "mmove", date: date, item: it.i, dir: 1, ti: t }], "Moved down"); }, "Move " + t + " down"));
            ctl.appendChild(button(it.n ? "Edit note" : "Note", "st-sm", function () { noteEdit = { date: date, item: it.i }; renderMV(); }, "Note for " + t));
            ctl.appendChild(button("Remove", "st-sm st-sm--red", function () { save([{ k: "mrm", date: date, item: it.i, ti: t }], "Removed “" + t + "”"); }, "Remove " + t));
            main.appendChild(ctl);
          }
        }
        row.appendChild(main); box.appendChild(row);
      });
      elMV.appendChild(box);
    });
    if (isChoir() && !edit) elMV.appendChild(el("p", "st-hint", "Only a choir leader can change a published list."));
  }

  /* ── dialogs ── */
  function closeDlg() {
    D = null; clear(elOv); elOv.hidden = true; document.body.classList.remove("st-noscroll");
    if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) { /* ignore */ } }
    lastFocus = null;
  }
  function openDlg(opener, state) {
    lastFocus = opener || document.activeElement; D = state;
    elOv.hidden = false; document.body.classList.add("st-noscroll");
    renderDlg(true);
  }
  function dlgShell(title, sub) {
    var sheet = el("div", "st-sheet"); sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "stDlgT");
    sheet.appendChild(button("×", "st-x", closeDlg, "Close"));
    var h = el("h3", "st-dt", title); h.id = "stDlgT"; h.tabIndex = -1; sheet.appendChild(h);
    if (sub) sheet.appendChild(el("p", "st-ds", sub));
    return sheet;
  }
  function renderDlg(first) {
    if (!D) return;
    var keep = document.activeElement && document.activeElement.id, caret = null;
    try { caret = document.activeElement.selectionStart; } catch (e) { /* ignore */ }
    clear(elOv);
    var sheet = D.kind === "tags" ? dlgTags() : D.kind === "bulk" ? dlgBulk() : D.kind === "changes" ? dlgChanges() : dlgDates();
    elOv.appendChild(sheet);
    if (first) { var t = $("stDlgT"); if (t) t.focus(); }
    else if (keep) { var e = $(keep); if (e) { e.focus(); try { if (caret != null) e.setSelectionRange(caret, caret); } catch (x) { /* ignore */ } } }
  }
  elOv.addEventListener("click", function (e) { if (e.target === elOv) closeDlg(); });
  document.addEventListener("keydown", function (e) {
    if (!D) return;
    if (e.key === "Escape") { e.preventDefault(); closeDlg(); return; }
    if (e.key === "Tab") {                            // keep the keyboard inside the open dialog
      var f = elOv.querySelectorAll("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])"), vis = [];
      for (var i = 0; i < f.length; i++) if (!f[i].disabled && f[i].offsetParent !== null) vis.push(f[i]);
      if (!vis.length) return;
      var first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement.id === "stDlgT")) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  function footer(sheet, label) {
    var f = el("div", "st-sticky"); f.appendChild(button(label || "Done", "st-btn st-btn--line", closeDlg)); sheet.appendChild(f);
  }
  function callout(text, cls) { return el("div", "st-callout" + (cls ? " st-callout--" + cls : ""), text); }
  function field(labelText, forId) { var f = el("div", "st-fld"); var l = el("label", null, labelText); if (forId) l.htmlFor = forId; f.appendChild(l); return f; }

  /* — Add tags — */
  function defaultDate() {
    var t = todayStr(), ds = listDates().filter(function (d) { return d >= t; });
    return ds[0] || nextSunday(t);
  }
  function openTags(id, opener) {
    openDlg(opener, { kind: "tags", song: id, tab: "mass", mt: { date: defaultDate(), part: "", also: true, note: "" }, nt: null, msg: "" });
  }
  function dlgTags() {
    var id = D.song, title = titleOf(id), sheet = dlgShell("Add tags", title);
    var tabs = el("div", "st-tabs"); tabs.setAttribute("role", "tablist");
    [["mass", "Mass date"]].concat(DLG_ORDER.filter(function (g) { return T.groups[g]; }).map(function (g) { return [g, groupLabel(g)]; })).forEach(function (t) {
      var b = button(t[1], "st-tab" + (D.tab === t[0] ? " is-on" : ""), function () { D.tab = t[0]; D.nt = null; D.msg = ""; renderDlg(); });
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", D.tab === t[0] ? "true" : "false"); tabs.appendChild(b);
    });
    sheet.appendChild(tabs);
    if (D.msg) sheet.appendChild(callout(D.msg, "ok"));
    if (D.tab === "mass") dlgMassTab(sheet, id, title); else dlgGroupTab(sheet, id, title, D.tab);
    footer(sheet);
    return sheet;
  }
  function dlgMassTab(sheet, id, title) {
    var m = D.mt, list = T.lists[m.date] || null;
    var f1 = el("div", "st-fld"); f1.appendChild(el("div", "st-fl", "1. Part of the Mass"));
    var chips = el("div", "st-chips");
    T.parts.forEach(function (p) {
      var b = button(p, "st-chip" + (m.part === p ? " is-on" : ""), function () { m.part = p; m.also = true; D.msg = ""; renderDlg(); });
      b.setAttribute("aria-pressed", m.part === p ? "true" : "false"); chips.appendChild(b);
    });
    f1.appendChild(chips); sheet.appendChild(f1);
    var f2 = field("2. Mass date", "stDate"), di = document.createElement("input");
    di.type = "date"; di.id = "stDate"; di.value = m.date; di.className = "st-in st-in--date";
    di.addEventListener("change", function () { if (di.value) { m.date = di.value; D.msg = ""; renderDlg(); } });
    f2.appendChild(di); if (m.date) f2.appendChild(el("span", "st-ds st-inline", " " + longDate(m.date)));
    sheet.appendChild(f2);
    var blocked = !!(list && list.st === "P" && !isLeader());
    if (m.date) {
      sheet.appendChild(callout(list ? (list.st === "P" ? "This list is published. Changes show to everyone straight away." : "A draft list exists for this date (" + plural(list.items.length, "song", "songs") + ").") : "There is no list for this date yet. One will be started as a draft.", list ? "" : "ok"));
      var w = repeatWarn(id, m.date);
      if (w) sheet.appendChild(callout("Heads up: this song was sung on " + shortDate(w.d) + " (" + w.part + ").", ""));
      var inList = list && list.items.filter(function (x) { return x.s === id; })[0];
      if (inList) sheet.appendChild(callout("It is already in this list under " + inList.p + ". Saving moves it to the new part.", ""));
      if (blocked) sheet.appendChild(callout("This list is published, so only a choir leader can change it.", "bad"));
    }
    var pt = m.part && T.partTags[m.part], hasPT = pt && T.groups[pt[0]] && T.groups[pt[0]].tags.some(function (x) { return x.t === pt[1] && !x.h; });
    if (hasPT && !hasTag(id, pt[0], pt[1])) {
      var lab = el("label", "st-check"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!m.also;
      cb.addEventListener("change", function () { m.also = cb.checked; });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(" Also tag the song as " + pt[1] + " (" + groupLabel(pt[0]) + ")"));
      var f3 = el("div", "st-fld"); f3.appendChild(lab); sheet.appendChild(f3);
    }
    var f4 = field("3. Note (optional)", "stNote"), ni = document.createElement("input");
    ni.type = "text"; ni.id = "stNote"; ni.className = "st-in st-in--wide"; ni.maxLength = 80; ni.value = m.note; ni.placeholder = "For example: verses 1 and 3";
    ni.addEventListener("input", function () { m.note = ni.value; });
    f4.appendChild(ni); sheet.appendChild(f4);
    var bar = el("div", "st-sticky");
    var go = button(m.part && m.date ? "Add to " + shortDate(m.date) + " · " + m.part : "Choose a part first", "st-btn st-btn--gold", function () {
      var ops = [{ k: "madd", date: m.date, part: m.part, song: id, note: m.note, ti: title }];
      if (hasPT && m.also && !hasTag(id, pt[0], pt[1])) ops.push({ k: "tag", song: id, group: pt[0], tag: pt[1], ti: title });
      var date = m.date, part = m.part;
      save(ops, "Added to " + part + " · " + shortDate(date)).then(function (r) {
        if (r && D) { D.msg = "Added to " + part + " on " + shortDate(date) + "."; m.part = ""; m.note = ""; renderDlg(); }
      });
    });
    go.disabled = !(m.part && m.date) || blocked; bar.appendChild(go);
    if (list && list.items.length) {
      var vl = el("a", "st-btn st-btn--line", "View that list"); vl.href = "#songs/mass=" + m.date; vl.addEventListener("click", closeDlg); bar.appendChild(vl);
    }
    sheet.appendChild(bar);
    var used = (T.used[id] || []);
    var tg = el("div", "st-tagged"); tg.appendChild(el("div", "st-fl", "Already tagged for Mass dates"));
    if (!used.length) tg.appendChild(el("p", "st-ds", "None yet."));
    used.forEach(function (x) {
      var r = el("div", "st-frow");
      r.appendChild(el("span", "st-tg st-tg--mass", shortDate(x.d) + " · " + x.part + (x.st !== "P" ? " (draft)" : "")));
      var can = isLeader() || x.st !== "P";
      if (can) r.appendChild(button("Remove", "st-link", function () { save([{ k: "mrm", date: x.d, item: x.i, ti: title }], "Removed from " + shortDate(x.d)); }, "Remove from " + shortDate(x.d)));
      tg.appendChild(r);
    });
    sheet.appendChild(tg);
  }
  function dlgGroupTab(sheet, id, title, g) {
    var f = el("div", "st-fld"); f.appendChild(el("div", "st-fl", groupLabel(g) + " tags (tap to add or remove)"));
    var chips = el("div", "st-chips");
    T.groups[g].tags.forEach(function (x) {
      var on = hasTag(id, g, x.t);
      if (x.h && !on) return;
      var b = button((on ? "✓ " : "") + x.t + (x.h ? " (hidden)" : ""), "st-chip" + (on ? " is-on" : "") + (x.h ? " is-draft" : ""), function () {
        save([{ k: "tag", song: id, group: g, tag: x.t, on: !on, ti: title }], on ? "Removed " + x.t : "Tagged as " + x.t);
      });
      b.setAttribute("aria-pressed", on ? "true" : "false"); chips.appendChild(b);
    });
    if (isLeader()) chips.appendChild(button("+ New tag", "st-chip st-chip--ghost", function () { D.nt = { g: g, v: "", err: "" }; renderDlg(); setTimeout(function () { var i = $("stNewTag"); if (i) i.focus(); }, 0); }));
    f.appendChild(chips); sheet.appendChild(f);
    if (!isLeader()) sheet.appendChild(el("p", "st-hint", "New tags are created by a choir leader."));
    if (isLeader() && D.nt && D.nt.g === g) {
      var nf = field("New " + groupLabel(g).toLowerCase() + " tag", "stNewTag"), row = el("div", "st-frow"), inp = document.createElement("input");
      inp.type = "text"; inp.id = "stNewTag"; inp.className = "st-in"; inp.maxLength = 24; inp.value = D.nt.v; inp.placeholder = "For example: Good Friday";
      inp.addEventListener("input", function () { D.nt.v = inp.value; });
      var create = function () {
        var v = inp.value.replace(/\s+/g, " ").trim();
        if (v.length < 2) { D.nt.err = "Please type at least 2 letters."; renderDlg(); return; }
        save([{ k: "newtag", group: g, tag: v }, { k: "tag", song: id, group: g, tag: v, ti: title }], "Created the tag " + v).then(function (r) {
          if (r && D) { D.nt = null; renderDlg(); }
          else if (D && D.nt) { D.nt.err = "That tag could not be created. It may be the same as one that exists."; renderDlg(); }
        });
      };
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); create(); } });
      row.appendChild(inp); row.appendChild(button("Create and add", "st-btn st-btn--gold st-btn--small", create));
      nf.appendChild(row);
      if (D.nt.err) nf.appendChild(callout(D.nt.err, "bad"));
      nf.appendChild(el("p", "st-hint", "Tags that mean the same as one that exists (for example Xmas) are not allowed."));
      sheet.appendChild(nf);
    }
    if (isLeader()) {
      var det = document.createElement("details"); det.className = "st-manage";
      det.appendChild(el("summary", null, "Manage the " + groupLabel(g).toLowerCase() + " tags (hide ones that are not used)"));
      T.groups[g].tags.forEach(function (x) {
        var r = el("div", "st-frow"); r.appendChild(el("span", "st-mname", x.t + (x.h ? " (hidden)" : "")));
        r.appendChild(button(x.h ? "Show again" : "Hide", "st-sm", function () {
          save([{ k: "hidetag", group: g, tag: x.t, hide: !x.h }], x.h ? x.t + " is back" : x.t + " is hidden");
        }, (x.h ? "Show " : "Hide ") + x.t));
        det.appendChild(r);
      });
      det.appendChild(el("p", "st-hint", "Hiding keeps the tag on the songs that have it, but nobody can add it to more songs and it is not shown as a filter."));
      sheet.appendChild(det);
    }
  }

  /* — Bulk tag (leaders) — */
  function openBulk(opener) {
    var g = DLG_ORDER.filter(function (x) { return T.groups[x]; })[1] || groupIds()[0];
    var first = firstTag(g);
    openDlg(opener, { kind: "bulk", kw: "", results: null, picked: {}, g: g, t: first, loading: false, seq: 0 });
  }
  function firstTag(g) { var a = (T.groups[g] && T.groups[g].tags || []).filter(function (x) { return !x.h; }); return a.length ? a[0].t : ""; }
  var bulkTimer = 0;
  function bulkSearch() {
    var kw = D.kw, seq = ++D.seq;
    if (kw.trim().length < 2) { D.results = null; D.loading = false; renderBulkResults(); return; }
    D.loading = true; renderBulkResults();
    sg.find(kw, 400).then(function (res) {
      if (!D || D.kind !== "bulk" || seq !== D.seq) return;
      D.results = res; D.loading = false; D.picked = {};
      res.forEach(function (r) { if (!hasTag(r.id, D.g, D.t)) D.picked[r.id] = true; });
      renderBulkResults();
    }, function () { if (D && seq === D.seq) { D.loading = false; D.results = []; renderBulkResults(); } });
  }
  function dlgBulk() {
    var sheet = dlgShell("Bulk tag songs", "Find songs by a word in the title or the first lines, then tag many at once. Nothing is tagged until you confirm.");
    var f1 = field("1. Word to look for", "stBkKw"), kw = document.createElement("input");
    kw.type = "text"; kw.id = "stBkKw"; kw.className = "st-in st-in--wide"; kw.value = D.kw; kw.placeholder = "For example: Bethlahem"; kw.setAttribute("autocomplete", "off");
    kw.addEventListener("input", function () { D.kw = kw.value; clearTimeout(bulkTimer); bulkTimer = setTimeout(bulkSearch, 250); });
    f1.appendChild(kw); sheet.appendChild(f1);
    var f2 = el("div", "st-fld"); f2.appendChild(el("div", "st-fl", "2. Tag to add"));
    var row = el("div", "st-frow"), sg1 = document.createElement("select"), sg2 = document.createElement("select");
    sg1.id = "stBkG"; sg1.className = "st-in"; sg1.setAttribute("aria-label", "Tag group");
    sg2.id = "stBkT"; sg2.className = "st-in"; sg2.setAttribute("aria-label", "Tag");
    groupIds().forEach(function (g) { var o = document.createElement("option"); o.value = g; o.textContent = groupLabel(g); if (g === D.g) o.selected = true; sg1.appendChild(o); });
    (T.groups[D.g].tags || []).forEach(function (x) { if (x.h) return; var o = document.createElement("option"); o.value = x.t; o.textContent = x.t; if (x.t === D.t) o.selected = true; sg2.appendChild(o); });
    sg1.addEventListener("change", function () { D.g = sg1.value; D.t = firstTag(D.g); retick(); renderDlg(); });
    sg2.addEventListener("change", function () { D.t = sg2.value; retick(); renderBulkResults(); fillSelects(); });
    row.appendChild(sg1); row.appendChild(sg2); f2.appendChild(row); sheet.appendChild(f2);
    var f3 = el("div", "st-fld"); f3.appendChild(el("div", "st-fl", "3. Tick the songs")); var box = el("div", "st-bkbox"); box.id = "stBkBox"; f3.appendChild(box); sheet.appendChild(f3);
    var bar = el("div", "st-sticky"); bar.id = "stBkBar"; sheet.appendChild(bar);
    setTimeout(renderBulkResults, 0);
    return sheet;
  }
  function fillSelects() { /* the tag select already shows the chosen value */ }
  function retick() { D.picked = {}; (D.results || []).forEach(function (r) { if (!hasTag(r.id, D.g, D.t)) D.picked[r.id] = true; }); }
  function renderBulkResults() {
    var box = $("stBkBox"), bar = $("stBkBar");
    if (!box || !bar || !D || D.kind !== "bulk") return;
    clear(box); clear(bar);
    if (D.loading) box.appendChild(el("p", "st-ds", "Searching…"));
    else if (D.results === null) box.appendChild(el("p", "st-ds", "Type a word above."));
    else if (!D.results.length) box.appendChild(el("p", "st-ds", "No songs found."));
    var n = 0;
    (D.results || []).slice(0, 200).forEach(function (r) {
      var already = hasTag(r.id, D.g, D.t), on = !!D.picked[r.id] && !already; if (on) n++;
      var lab = el("label", "st-bk"), cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = on; cb.disabled = already;
      cb.addEventListener("change", function () { if (cb.checked) D.picked[r.id] = true; else delete D.picked[r.id]; renderBulkResults(); });
      lab.appendChild(cb);
      var sp = el("span", null, r.title + (r.lines ? " (found in the first lines)" : "") + (already ? " — already tagged" : ""));
      lab.appendChild(sp); box.appendChild(lab);
    });
    if (D.results && D.results.length > 200) box.appendChild(el("p", "st-ds", "Showing the first 200 of " + D.results.length + ". Use a longer word to narrow it down."));
    var ids = Object.keys(D.picked).filter(function (k) { return D.picked[k] && !hasTag(+k, D.g, D.t); }).map(Number);
    var apply = button("Add “" + (D.t || "?") + "” to " + plural(ids.length, "song", "songs"), "st-btn st-btn--gold", function () {
      var ops = [], kw = D.kw.trim().slice(0, 40);
      for (var i = 0; i < ids.length; i += BULK_CHUNK) ops.push({ k: "bulk", group: D.g, tag: D.t, songs: ids.slice(i, i + BULK_CHUNK), kw: kw });
      var tag = D.t;
      save(ops, "Tagged " + plural(ids.length, "song", "songs") + " as " + tag).then(function (r) { if (r) closeDlg(); });
    });
    apply.disabled = !ids.length || !D.t; bar.appendChild(apply); bar.appendChild(button("Cancel", "st-btn st-btn--line", closeDlg));
  }

  /* — Recent changes — */
  function openChanges(opener) {
    openDlg(opener, { kind: "changes", rows: null, err: "" });
    Hub.call({ action: "tagchanges" }).then(function (r) { if (D && D.kind === "changes") { D.rows = r.changes || []; renderDlg(); } },
      function (e) { if (D && D.kind === "changes") { D.rows = []; D.err = (e && e.message) || "Could not load the changes."; renderDlg(); } });
  }
  function dlgChanges() {
    var sheet = dlgShell("Recent changes", "Who changed what. Use Undo right after a change to put it back.");
    if (D.rows === null) sheet.appendChild(el("p", "st-ds", "Loading…"));
    else if (D.err) sheet.appendChild(callout(D.err, "bad"));
    else if (!D.rows.length) sheet.appendChild(el("p", "st-ds", "No changes yet."));
    (D.rows || []).forEach(function (r) {
      var d = el("div", "st-log"); d.appendChild(el("div", null, r[2]));
      d.appendChild(el("small", null, r[1] + " · " + r[0])); sheet.appendChild(d);
    });
    footer(sheet, "Close");
    return sheet;
  }

  /* — All dates / start a list — */
  function openDates(opener) { openDlg(opener, { kind: "dates" }); }
  function dlgDates() {
    var sheet = dlgShell("Songs for Mass: all dates", "");
    var f = el("div", "st-fld"), chips = el("div", "st-chips");
    var ds = listDates().reverse();
    if (!ds.length) f.appendChild(el("p", "st-ds", "No lists yet."));
    ds.forEach(function (d) {
      var l = T.lists[d], draft = l.st !== "P";
      var a = el("a", "st-chip st-chip--date" + (draft ? " is-draft" : ""), shortDate(d) + (draft ? " · Draft" : ""));
      a.href = "#songs/mass=" + d; a.addEventListener("click", closeDlg); chips.appendChild(a);
    });
    f.appendChild(chips); sheet.appendChild(f);
    if (isChoir()) {
      var f2 = field("Start or open a list for a date", "stGoDate"), row = el("div", "st-frow"), di = document.createElement("input");
      di.type = "date"; di.id = "stGoDate"; di.className = "st-in"; di.value = defaultDate();
      var go = button("Open", "st-btn st-btn--gold st-btn--small", function () { if (di.value) { var d = di.value; closeDlg(); goTo("#songs/mass=" + d); } });
      row.appendChild(di); row.appendChild(go); f2.appendChild(row);
      f2.appendChild(el("p", "st-hint", "The list is saved as a draft once the first song is added."));
      sheet.appendChild(f2);
    }
    footer(sheet, "Close");
    return sheet;
  }

  /* ── drawing everything ── */
  function renderAll() {
    renderMass(); renderFilter(); renderTools(); renderPick(); renderSong();
    if (!elMV.hidden) renderMV();
    if (D) renderDlg();
  }

  /* ── page events ── */
  H.ready = function () { load(false); };
  H.shown = function () { if (Date.now() - T.loadedAt > 60000) load(false); };
  H.reset = function () {
    T = fresh(); D = null; noteEdit = null; hideToast(); clear(elOv); elOv.hidden = true; document.body.classList.remove("st-noscroll");
    [elPick, elMass, elFilter, elTools, elSong].forEach(function (n) { clear(n); n.hidden = true; });
    clear(elMV);
  };
  setInterval(function () {      // the page open at practice: pick up what others changed
    if (!T.ready || T.busy || D || noteEdit || document.hidden || elMV.hidden) return;
    if (Date.now() - T.loadedAt > REFRESH_MS) load(false);
  }, 15000);
})();
