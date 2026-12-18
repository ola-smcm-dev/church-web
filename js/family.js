/* =====================================================
   FAMILY PROFILE — a section of the Parishioners page.

   A family lists its members (first and last name, relationship, birthday, phone, email), the family address and the
   wedding anniversary. Everything is optional except the family head (name and email). Dates are month and day only,
   chosen from drop-downs so they are always written the same way ("MM-DD").
   The Parishioners API (Code.gs) checks everything again and keeps the data in the parish's own private Google Sheet.
   If another family listed your email, this page asks whether you want to join that family: nothing is linked before you say Yes.
   All text from the server is written with textContent (never innerHTML).
   ===================================================== */
(function () {
  "use strict";

  var Hub = window.OLAHub = window.OLAHub || {};
  Hub.mods = Hub.mods || {};
  var root = document.getElementById("pzFamilyRoot");
  if (!root) return;

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var RELS = ["Family head", "Spouse", "Child", "Parent", "Other"];
  var P = null, rows = [], anniv = { m: "", d: "" }, swap = false, loading = false, busy = false, remBusy = false, uid = 0;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function split(md) { var m = /^(\d{2})-(\d{2})$/.exec(md || ""); return m ? { m: m[1], d: m[2] } : { m: "", d: "" }; }

  /* ── form controls ── */
  function field(label, input, id, hint) {
    var w = el("div", "fp-f");
    var l = el("label", "pz-lab", label); l.setAttribute("for", id);
    w.appendChild(l);
    w.appendChild(input);
    if (hint) w.appendChild(el("p", "pz-fine fp-hint", hint));
    return w;
  }
  function textIn(id, value, max, extra) {
    var i = el("input", "pz-ain"); i.type = "text"; i.id = id; i.value = value || ""; i.maxLength = max; i.autocomplete = "off";
    if (extra) Object.keys(extra).forEach(function (k) { i.setAttribute(k, extra[k]); });
    return i;
  }
  function selectIn(id, options, value, firstLabel) {
    var s = el("select", "pz-ain"); s.id = id;
    var o0 = el("option", null, firstLabel); o0.value = ""; s.appendChild(o0);
    options.forEach(function (o) { var op = el("option", null, o.label); op.value = o.value; s.appendChild(op); });
    s.value = value || "";
    return s;
  }
  function monthOpts() { return MONTHS.map(function (n, i) { return { value: two(i + 1), label: n }; }); }
  function dayOpts() { var a = []; for (var i = 1; i <= 31; i++) a.push({ value: two(i), label: String(i) }); return a; }
  function dateRow(idBase, label, md, noun) {
    var w = el("div", "fp-f");
    w.appendChild(el("span", "pz-lab", label));
    var line = el("div", "fp-date");
    var m = selectIn(idBase + "M", monthOpts(), md.m, "Month"), d = selectIn(idBase + "D", dayOpts(), md.d, "Day");
    m.setAttribute("aria-label", noun + " month"); d.setAttribute("aria-label", noun + " day");
    line.appendChild(m); line.appendChild(d);
    w.appendChild(line);
    return w;
  }
  function val(id) { var n = document.getElementById(id); return n ? n.value : ""; }

  /* ── state <-> screen ── */
  function rowsFromProfile(p) {
    var out = (p.members || []).map(function (m) {
      var b = split(m.bday);
      return { key: ++uid, id: m.id, first: m.first, last: m.last, rel: m.rel, bm: b.m, bd: b.d, phone: m.phone, email: m.email, you: !!m.you };
    });
    if (!p.has || p.youMissing) {
      out.push({ key: ++uid, id: "", first: "", last: "", rel: p.has ? "" : "Family head", bm: "", bd: "", phone: "", email: p.you, you: true });
    }
    return out;
  }
  function sync() {          // copy what is typed on the screen into `rows`
    rows.forEach(function (r) {
      var k = "fpR" + r.key;
      if (!document.getElementById(k + "F")) return;
      r.first = val(k + "F"); r.last = val(k + "L"); r.rel = val(k + "R"); r.bm = val(k + "BM"); r.bd = val(k + "BD"); r.phone = val(k + "P");
      if (!r.you) r.email = val(k + "E");
    });
    if (document.getElementById("fpAddr")) { P.address = val("fpAddr"); anniv.m = val("fpAnM"); anniv.d = val("fpAnD"); }
  }

  function personCard(r, n) {
    var k = "fpR" + r.key;
    var box = el("fieldset", "fp-person");
    var lg = el("legend", "fp-leg", "Person " + n + (r.you ? " (you)" : ""));
    box.appendChild(lg);
    var g = el("div", "fp-grid");
    g.appendChild(field("First name", textIn(k + "F", r.first, 25, { autocapitalize: "words" }), k + "F"));
    g.appendChild(field("Last name", textIn(k + "L", r.last, 25, { autocapitalize: "words" }), k + "L"));
    g.appendChild(field("Relationship", selectIn(k + "R", RELS.map(function (x) { return { value: x, label: x }; }), r.rel, "Choose\u2026"), k + "R"));
    g.appendChild(dateRow(k + "B", "Birthday", { m: r.bm, d: r.bd }, "Birthday"));
    g.appendChild(field("Phone", textIn(k + "P", r.phone, 25, { inputmode: "tel", type: "tel" }), k + "P"));
    var em = textIn(k + "E", r.email, 120, { inputmode: "email", autocapitalize: "none" });
    if (r.you) { em.readOnly = true; em.setAttribute("aria-readonly", "true"); }
    g.appendChild(field("Email", em, k + "E", r.you ? "This is your sign-in email. It cannot be changed here." : "Needed for the family head. Others: optional; the person can then join the family."));
    box.appendChild(g);
    if (!r.you) {
      var rm = el("button", "pz-link fp-remove", "Remove this person"); rm.type = "button";
      rm.addEventListener("click", function () { sync(); rows = rows.filter(function (x) { return x !== r; }); render(""); });
      box.appendChild(rm);
    }
    return box;
  }

  function displayNow() {
    var h = "", s = "";
    rows.forEach(function (r) { var f = (r.first || "").trim(); if (r.rel === "Family head" && !h) h = f; else if (r.rel === "Spouse" && !s) s = f; });
    return (swap ? [s, h] : [h, s]).filter(Boolean).join(" & ");
  }

  /* ── email preferences: one box that saves by itself (it does not need a profile, and it never rebuilds the form) ── */
  function prefsBox() {
    var box = el("div", "fp-prefs");
    box.appendChild(el("h3", "fp-prefs-h", "Email preferences"));
    var line = el("label", "fp-check");
    var cb = el("input"); cb.type = "checkbox"; cb.id = "fpRem"; cb.checked = !!P.rem.on;
    line.appendChild(cb);
    line.appendChild(el("span", null, P.rem.label || "Send me reminder emails."));
    box.appendChild(line);
    if (P.rem.hint) box.appendChild(el("p", "pz-fine", P.rem.hint));
    var msg = el("p", "pz-msg"); msg.id = "fpRemMsg"; msg.setAttribute("role", "status");
    box.appendChild(msg);
    cb.addEventListener("change", function () { saveRem(cb, msg); });
    return box;
  }
  function saveRem(cb, msg) {
    var want = cb.checked;
    if (remBusy) { cb.checked = !want; return; }
    remBusy = true; cb.disabled = true;
    msg.className = "pz-msg"; msg.textContent = "Saving\u2026";
    Hub.call({ action: "prefs", reminders: want }).then(function (r) {
      remBusy = false; cb.disabled = false;
      if (P && r.rem) P.rem = r.rem;
      msg.className = "pz-msg pz-msg--info";
      msg.textContent = want ? "Saved. You will get reminder emails." : "Saved. You will not get reminder emails.";
    }, function (e) {
      remBusy = false; cb.disabled = false; cb.checked = !want;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      msg.className = "pz-msg pz-msg--error";
      msg.textContent = (e && e.message) || "That could not be saved. Please try again.";
    });
  }

  function render(msg, kind) {
    clear(root);
    var card = el("div", "pz-card");
    card.appendChild(el("h2", "pz-h", "Family Profile"));
    if (!P) { card.appendChild(el("p", null, "Loading\u2026")); root.appendChild(card); return; }

    // invitations: nothing is linked until the person says Yes
    if (!P.has && P.invites && P.invites.length) {
      P.invites.forEach(function (inv) {
        var box = el("div", "fp-invite");
        box.appendChild(el("p", "fp-invite-t", inv.by + " listed you as part of their family."));
        box.appendChild(el("p", "pz-fine", "If you join, you will see and be able to change this family's profile. If you say No, nothing is shared and you will not be asked again."));
        var yes = el("button", "pz-btn", "Yes, join them"), no = el("button", "pz-btn fp-no", "No, thanks");
        yes.type = "button"; no.type = "button";
        yes.addEventListener("click", function () { answer(inv.mid, "yes"); });
        no.addEventListener("click", function () { answer(inv.mid, "no"); });
        var line = el("div", "fp-actions"); line.appendChild(yes); line.appendChild(no);
        box.appendChild(line);
        card.appendChild(box);
      });
      card.appendChild(el("p", "pz-fine", "You can also create your own family profile below."));
    }

    card.appendChild(el("p", "pz-intro", "Only your family can see this page. Everything is optional except the family head's name and email."));
    if (P.has) {
      var info = el("p", "pz-fine", "Family ID: " + P.id);
      card.appendChild(info);
      if (P.logins && P.logins.length) card.appendChild(el("p", "pz-fine", "Email addresses that sign in for this family: " + P.logins.join(", ") + ". To change these, please contact the parish office."));
    }

    var form = el("form", "fp-form"); form.noValidate = true;
    form.appendChild(field("Family address (optional)", textIn("fpAddr", P.address, 160, { autocomplete: "street-address" }), "fpAddr"));

    var list = el("div", "fp-people");
    rows.forEach(function (r, i) { list.appendChild(personCard(r, i + 1)); });
    form.appendChild(list);
    var add = el("button", "pz-btn", "Add another person"); add.type = "button";
    add.disabled = rows.length >= (P.max || 12);
    add.addEventListener("click", function () { sync(); rows.push({ key: ++uid, id: "", first: "", last: "", rel: "", bm: "", bd: "", phone: "", email: "", you: false }); render(""); try { document.getElementById("fpR" + rows[rows.length - 1].key + "F").focus(); } catch (e) { /* ignore */ } });
    form.appendChild(add);

    form.appendChild(dateRow("fpAn", "Wedding anniversary (optional)", anniv, "Wedding anniversary"));

    var dn = displayNow();
    var nm = el("div", "fp-names");
    nm.appendChild(el("p", "fp-names-t", dn ? "Names shown on the calendar: " + dn : "Names shown on the calendar: (the family head and spouse first names)"));
    var sw = el("button", "pz-link", "Swap order"); sw.type = "button";
    sw.addEventListener("click", function () { sync(); swap = !swap; render(""); });
    nm.appendChild(sw);
    form.appendChild(nm);

    var save = el("button", "pz-btn pz-btn--primary", busy ? "Saving\u2026" : "Save profile"); save.type = "submit"; save.disabled = busy;
    form.appendChild(save);
    var m = el("p", "pz-msg" + (kind ? " pz-msg--" + kind : "")); m.id = "fpMsg"; m.setAttribute("role", "status");
    if (msg) m.textContent = msg;
    form.appendChild(m);
    form.addEventListener("submit", function (ev) { ev.preventDefault(); save_(); });
    card.appendChild(form);
    card.appendChild(el("p", "pz-fine", "Birthdays and the anniversary are month and day only. A person you remove here is deleted from the profile."));
    if (P.rem) card.appendChild(prefsBox());
    root.appendChild(card);
  }

  /* ── talking to the server ── */
  function applyProfile(p) {
    P = p; rows = rowsFromProfile(p); swap = !!p.swap;
    var a = split(p.anniv); anniv = { m: a.m, d: a.d };
    if (Hub.setFam) Hub.setFam({ has: !!p.has, invites: (p.invites || []).length });
  }
  function load(force) {
    if (loading) return;
    if (P && !force) return;
    loading = true;
    if (!P) render("");
    Hub.call({ action: "profile" }).then(function (r) { loading = false; applyProfile(r); render(""); }, function (e) {
      loading = false;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      if (P) return;
      clear(root);
      var card = el("div", "pz-card");
      card.appendChild(el("h2", "pz-h", "Family Profile"));
      card.appendChild(el("p", "pz-msg pz-msg--error", (e && e.message) || "The family profile could not be loaded. Please try again."));
      var b = el("button", "pz-btn", "Try again"); b.type = "button"; b.addEventListener("click", function () { load(true); });
      card.appendChild(b);
      root.appendChild(card);
    });
  }
  function answer(mid, a) {
    if (busy) return;
    busy = true;
    Hub.call({ action: "profilejoin", mid: mid, answer: a }).then(function (r) {
      busy = false; applyProfile(r);
      render(a === "yes" ? "You have joined the family. Please check the details below." : "Done. Nothing was shared.", "info");
    }, function (e) {
      busy = false;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      if (e && e.data && e.data.profile) applyProfile(e.data.profile);
      render((e && e.message) || "That did not work. Please try again.", "error");
    });
  }

  function problem() {       // the same checks as the server, so a mistake is shown before anything is sent
    var heads = 0, spouses = 0, i, r, n;
    for (i = 0; i < rows.length; i++) {
      r = rows[i]; n = "Person " + (i + 1);
      if (!String(r.first).trim()) return n + ": please type a first name, or remove this person.";
      if (r.rel === "Family head") heads++;
      if (r.rel === "Spouse") spouses++;
      if ((r.bm && !r.bd) || (!r.bm && r.bd)) return n + ": please choose both the month and the day of the birthday, or neither.";
      if (r.bm && Number(r.bd) > DAYS_IN[Number(r.bm) - 1]) return n + ": that birthday date does not exist.";
    }
    if (heads !== 1) return "Please choose exactly one family head.";
    if (spouses > 1) return "Only one person can be the spouse.";
    if ((anniv.m && !anniv.d) || (!anniv.m && anniv.d)) return "Please choose both the month and the day of the wedding anniversary, or neither.";
    if (anniv.m && Number(anniv.d) > DAYS_IN[Number(anniv.m) - 1]) return "That wedding anniversary date does not exist.";
    for (i = 0; i < rows.length; i++) if (rows[i].rel === "Family head" && !String(rows[i].email).trim()) return "Please add the email address of the family head.";
    return "";
  }
  function save_() {
    if (busy) return;
    sync();
    var pr = problem();
    if (pr) { render(pr, "error"); var mm = document.getElementById("fpMsg"); if (mm && mm.scrollIntoView) mm.scrollIntoView({ block: "center" }); return; }
    busy = true; render("");
    var body = {
      action: "profilesave", v: P.v || 0, address: P.address || "", anniv: anniv.m && anniv.d ? anniv.m + "-" + anniv.d : "", swap: swap,
      members: rows.map(function (r) { return { id: r.id, first: r.first, last: r.last, rel: r.rel, bday: r.bm && r.bd ? r.bm + "-" + r.bd : "", phone: r.phone, email: r.email }; })
    };
    Hub.call(body).then(function (r) {
      busy = false; applyProfile(r); render("Saved. Thank you.", "info");
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    }, function (e) {
      busy = false;
      if (e && (e.code === "session" || e.code === "not_listed")) return;
      if (e && e.code === "stale" && e.data && e.data.profile) { applyProfile(e.data.profile); render(e.message, "error"); return; }
      render((e && e.message) || "The profile could not be saved. Please try again.", "error");
    });
  }

  function show() { render(""); load(false); }
  function leave() {}
  function reset() { P = null; rows = []; busy = false; remBusy = false; loading = false; swap = false; anniv = { m: "", d: "" }; clear(root); }

  Hub.mods.family = { show: show, leave: leave, reset: reset };
})();
