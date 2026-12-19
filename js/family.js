/* =====================================================
   FAMILY PROFILE — a section of the Parishioners page.

   The page opens as a profile to look at (photo space, the names as they appear on the calendar, address and anniversary,
   the family members, their contact details, what is coming up). "Edit profile" opens the form; Save returns to the profile.
   A family with no profile yet (or an invitation to answer) goes straight to the form.

   A family lists its members (first and last name, relationship, birthday, phone, email), the family address and the
   wedding anniversary. Everything is optional except the family head (name and email). Dates are month and day only,
   chosen from drop-downs so they are always written the same way ("MM-DD").
   The Parishioners API (Code.gs) checks everything again and keeps the data in the parish's own private Google Sheet.
   If another family listed your email, this page asks whether you want to join that family: nothing is linked before you say Yes.

   The family photo is optional and only offered when the server says it is switched on. The page shrinks the picture
   (landscape 3:2, about 900 x 600, JPEG) before sending it; the server checks it again and keeps it private to the family.
   All text from the server is written with textContent (never innerHTML). Phone numbers and emails are shown as plain text
   (this page is for the family only, so there are no call or write links).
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
  var PHOTO_W = 900, PHOTO_H = 600, PHOTO_MAX_B64 = 195000;

  var P = null, rows = [], addr = "", anniv = { m: "", d: "" }, swap = false, loading = false, busy = false, remBusy = false, uid = 0;
  var mode = "view", base = "";                          // "view" | "edit"; `base` = what the form held when editing began
  var photoUrl = null, photoBusy = false, photoMsg = "", photoMsgKind = "", photoLoading = false;   // photoUrl: null = not asked yet, "" = none
  var soon = null, soonLoading = false;                   // the next entries of this family (null = not loaded)

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function split(md) { var m = /^(\d{2})-(\d{2})$/.exec(md || ""); return m ? { m: m[1], d: m[2] } : { m: "", d: "" }; }
  function byId(id) { return document.getElementById(id); }
  function monthDay(md, long) { var s = split(md); return s.m ? (long ? MONTHS[Number(s.m) - 1] : MONTHS[Number(s.m) - 1].slice(0, 3)) + " " + Number(s.d) : ""; }
  function gone(e) { return e && (e.code === "session" || e.code === "not_listed"); }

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
  function val(id) { var n = byId(id); return n ? n.value : ""; }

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
  function resetForm() {     // the form goes back to what is saved
    rows = rowsFromProfile(P); swap = !!P.swap; addr = P.address || "";
    var a = split(P.anniv); anniv = { m: a.m, d: a.d };
  }
  function sync() {          // copy what is typed on the screen into `rows`
    rows.forEach(function (r) {
      var k = "fpR" + r.key;
      if (!byId(k + "F")) return;
      r.first = val(k + "F"); r.last = val(k + "L"); r.rel = val(k + "R"); r.bm = val(k + "BM"); r.bd = val(k + "BD"); r.phone = val(k + "P");
      if (!r.you) r.email = val(k + "E");
    });
    if (byId("fpAddr")) { addr = val("fpAddr"); anniv.m = val("fpAnM"); anniv.d = val("fpAnD"); }
  }
  function snapshot() {
    return JSON.stringify([addr, anniv.m, anniv.d, !!swap, rows.map(function (r) { return [r.id, r.first, r.last, r.rel, r.bm, r.bd, r.phone, r.email]; })]);
  }
  function forcedEdit() { return !!P && (!P.has || !!P.youMissing); }       // no profile yet: only the form makes sense
  function editing() { return !!P && (forcedEdit() || mode === "edit"); }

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

  /* ── email preferences: one box that saves by itself (it does not need a profile, and it never rebuilds the page) ── */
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
      if (gone(e)) return;
      msg.className = "pz-msg pz-msg--error";
      msg.textContent = (e && e.message) || "That could not be saved. Please try again.";
    });
  }

  /* ── the profile to look at ── */
  function initial(m) { var c = String(m.first || m.last || "?").trim().charAt(0); return c ? c.toUpperCase() : "?"; }
  function badge(m, i) { var b = el("span", "fp-badge fp-bd" + (i % 4), initial(m)); b.setAttribute("aria-hidden", "true"); return b; }
  function fullName(m) { return [m.first, m.last].filter(Boolean).join(" "); }
  function familyName() {
    var h = null;
    (P.members || []).forEach(function (m) { if (!h && m.rel === "Family head") h = m; });
    return h && h.last ? h.last + " Family" : "";
  }
  function calendarNames() { return P.display || (P.members && P.members[0] && P.members[0].first) || "Your family"; }
  function initialsLine() {
    var n = calendarNames().split(" & ").map(function (x) { return x.trim().charAt(0).toUpperCase(); }).filter(Boolean);
    return n.join(" & ") || "\u2022";
  }

  function photoBlock() {
    var wrap = el("div", "fp-photowrap"); wrap.id = "fpPhotoWrap";
    paintPhoto(wrap);
    return wrap;
  }
  function paintPhoto(wrap) {
    wrap = wrap || byId("fpPhotoWrap");
    if (!wrap || !P) return;
    clear(wrap);
    var on = !!(P.photo && P.photo.on);
    var frame = el("div", "fp-photo" + (photoUrl ? " has-img" : " is-empty")); frame.id = "fpPhoto";
    if (photoUrl) {
      var img = el("img"); img.alt = "Family photo"; img.src = photoUrl; img.decoding = "async";
      frame.appendChild(img);
    } else {
      frame.appendChild(el("span", "fp-photo-ini", initialsLine()));
      if (on) frame.appendChild(el("span", "fp-photo-hint", photoLoading ? "Loading photo\u2026" : "Add a family photo"));
    }
    wrap.appendChild(frame);
    if (on) {
      var acts = el("div", "fp-photoacts");
      var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.id = "fpPhotoIn"; inp.hidden = true;
      inp.addEventListener("change", function () { var f = inp.files && inp.files[0]; inp.value = ""; if (f) uploadPhoto(f); });
      var add = el("button", "pz-btn pz-btn--sm", photoBusy ? "Saving\u2026" : (photoUrl ? "Change photo" : "Add photo")); add.type = "button"; add.id = "fpPhotoBtn"; add.disabled = photoBusy;
      add.addEventListener("click", function () { inp.click(); });
      acts.appendChild(inp); acts.appendChild(add);
      if (photoUrl) {
        var rm = el("button", "pz-btn pz-btn--sm pz-btn--danger", "Remove photo"); rm.type = "button"; rm.id = "fpPhotoDel"; rm.disabled = photoBusy;
        rm.addEventListener("click", removePhoto);
        acts.appendChild(rm);
      }
      wrap.appendChild(acts);
      var pm = el("p", "pz-msg" + (photoMsgKind ? " pz-msg--" + photoMsgKind : "")); pm.id = "fpPhotoMsg"; pm.setAttribute("role", "status");
      pm.textContent = photoMsg || "";
      wrap.appendChild(pm);
      if (!photoUrl && !photoMsg) wrap.appendChild(el("p", "pz-fine", "Optional. Only your family and the parish office can see it. It is cropped to a wide picture."));
    }
  }

  function aboutCard() {
    var c = el("section", "fp-card"); c.setAttribute("aria-label", "About");
    c.appendChild(el("h3", "fp-card-h", "About"));
    var dl = el("dl", "fp-dl");
    function row(k, v, empty) { dl.appendChild(el("dt", null, k)); var dd = el("dd", v ? null : "fp-none", v || empty); dl.appendChild(dd); }
    row("Address", P.address, "Not added yet");
    row("Wedding anniversary", monthDay(P.anniv, true), "Not added yet");
    c.appendChild(dl);
    return c;
  }
  function familyCard() {
    var c = el("section", "fp-card"); c.id = "fpFamilyCard"; c.setAttribute("aria-label", "Family");
    c.appendChild(el("h3", "fp-card-h", "Family"));
    var ul = el("ul", "fp-list");
    (P.members || []).forEach(function (m, i) {
      var li = el("li", "fp-li");
      li.appendChild(badge(m, i));
      var t = el("div", "fp-li-t");
      t.appendChild(el("p", "fp-li-n", fullName(m) + (m.you ? " (you)" : "")));
      var sub = [m.rel, m.bday ? "Birthday " + monthDay(m.bday, false) : ""].filter(Boolean).join(" \u00b7 ");
      if (sub) t.appendChild(el("p", "fp-li-s", sub));
      li.appendChild(t);
      ul.appendChild(li);
    });
    c.appendChild(ul);
    return c;
  }
  function contactsCard() {
    var c = el("section", "fp-card"); c.id = "fpContactsCard"; c.setAttribute("aria-label", "Contacts");
    c.appendChild(el("h3", "fp-card-h", "Contacts"));
    var ul = el("ul", "fp-list");
    (P.members || []).forEach(function (m, i) {
      var li = el("li", "fp-li");
      li.appendChild(badge(m, i));
      var t = el("div", "fp-li-t");
      t.appendChild(el("p", "fp-li-n", fullName(m) + (m.you ? " (you)" : "")));
      if (m.rel) t.appendChild(el("p", "fp-li-s", m.rel));
      var any = false;
      if (m.phone) { any = true; t.appendChild(el("p", "fp-contact fp-tel", m.phone)); }
      if (m.email) { any = true; t.appendChild(el("p", "fp-contact fp-mail", m.email)); }
      if (!any) {
        var add = el("button", "pz-link fp-addc", "Add phone or email"); add.type = "button";
        add.setAttribute("aria-label", "Add phone or email for " + (fullName(m) || "this person"));
        add.addEventListener("click", startEdit);
        t.appendChild(add);
      }
      li.appendChild(t);
      ul.appendChild(li);
    });
    c.appendChild(ul);
    if (P.logins && P.logins.length) {
      var lg = el("p", "pz-fine fp-logins", "Sign-in emails for this family: " + P.logins.join(", ") + ". The parish office manages these. To change them, please contact the parish office.");
      c.appendChild(lg);
    }
    return c;
  }
  function soonCard() {
    var c = el("section", "fp-card"); c.id = "fpSoonCard"; c.setAttribute("aria-label", "Coming up");
    c.appendChild(el("h3", "fp-card-h", "Coming up"));
    var body = el("div", "fp-soon"); body.id = "fpSoonBody";
    c.appendChild(body);
    paintSoon(body);
    return c;
  }
  function paintSoon(body) {
    body = body || byId("fpSoonBody");
    if (!body) return;
    clear(body);
    if (soon === null) { body.appendChild(el("p", "pz-fine", soonLoading ? "Loading\u2026" : "")); return; }
    if (!soon.length) body.appendChild(el("p", "pz-fine", "Nothing is booked for your family yet."));
    else {
      var ul = el("ul", "fp-list fp-soonlist");
      soon.forEach(function (i) {
        var li = el("li", "fp-soonrow");
        li.appendChild(el("span", "fp-soond", Hub.shortDate ? Hub.shortDate(i.d) : i.d));
        li.appendChild(el("span", "fp-soont", Hub.entryTitle ? Hub.entryTitle(i.k, i.t) : "Entry"));
        li.appendChild(el("span", "fp-soons" + (i.s === "c" ? " is-c" : ""), i.s === "c" ? "Confirmed" : "Waiting for approval"));
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
    var a = el("a", "fp-all", "See all in My entries"); a.href = "#calendar/mine";
    body.appendChild(a);
  }
  function loadSoon() {
    if (soonLoading || !P || !P.has) return;
    soonLoading = true;
    Hub.call({ action: "mine" }).then(function (r) {
      soonLoading = false;
      var t = r.today || "";
      soon = (r.items || []).filter(function (i) { return i.d >= t && i.s !== "x"; })
        .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }).slice(0, 3);
      paintSoon();
    }, function (e) {
      soonLoading = false;
      if (gone(e)) return;
      var c = byId("fpSoonCard"); if (c && c.parentNode) c.parentNode.removeChild(c);       // not important enough to show an error
    });
  }

  /* ── the family photo ── */
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type || "") || file.size > 30 * 1024 * 1024) { reject(new Error("type")); return; }
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var iw = img.naturalWidth, ih = img.naturalHeight;
          if (!iw || !ih) throw new Error("size");
          var c = document.createElement("canvas"); c.width = PHOTO_W; c.height = PHOTO_H;
          var g = c.getContext("2d");
          var s = Math.max(PHOTO_W / iw, PHOTO_H / ih), sw = PHOTO_W / s, sh = PHOTO_H / s;     // fill the 3:2 frame, cropping the edges
          g.fillStyle = "#ffffff"; g.fillRect(0, 0, PHOTO_W, PHOTO_H);
          g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, PHOTO_W, PHOTO_H);
          var out = "", q = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35], i;
          for (i = 0; i < q.length; i++) { out = c.toDataURL("image/jpeg", q[i]); if (out.length - 23 <= PHOTO_MAX_B64) break; }
          URL.revokeObjectURL(url);
          if (out.indexOf("data:image/jpeg;base64,") !== 0 || out.length - 23 > PHOTO_MAX_B64) reject(new Error("big")); else resolve(out);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("read")); };
      img.src = url;
    });
  }
  function photoSay(msg, kind) { photoMsg = msg || ""; photoMsgKind = kind || ""; }
  function uploadPhoto(file) {
    if (photoBusy || !P || !P.has) return;
    photoBusy = true; photoSay("Preparing your photo\u2026", "info"); paintPhoto();
    shrink(file).then(function (dataUrl) {
      return Hub.call({ action: "photoset", img: dataUrl.slice(dataUrl.indexOf(",") + 1) }).then(function (r) {
        photoBusy = false; photoUrl = dataUrl;
        if (P && r.photo) P.photo = r.photo;
        photoSay("Photo saved.", "info"); paintPhoto();
      });
    }).then(null, function (e) {
      photoBusy = false;
      if (gone(e)) return;
      var m = e && e.code && e.message && e.code !== "type" && e.code !== "read" && e.code !== "size" && e.code !== "big" ? e.message : "";
      photoSay(m || "That picture could not be used. Please choose a normal photo (JPEG or PNG).", "error"); paintPhoto();
    });
  }
  function removePhoto() {
    if (photoBusy || !P) return;
    photoBusy = true; photoSay("Removing\u2026", "info"); paintPhoto();
    Hub.call({ action: "photodel" }).then(function (r) {
      photoBusy = false; photoUrl = "";
      if (P && r.photo) P.photo = r.photo;
      photoSay("Photo removed.", "info"); paintPhoto();
    }, function (e) {
      photoBusy = false;
      if (gone(e)) return;
      photoSay((e && e.message) || "The photo could not be removed. Please try again.", "error"); paintPhoto();
    });
  }
  function loadPhoto() {
    if (!P || !P.has || !P.photo || !P.photo.on) { photoUrl = ""; return; }
    if (!P.photo.has) { photoUrl = ""; return; }
    if (photoUrl !== null || photoLoading) return;
    photoLoading = true;
    Hub.call({ action: "photoget" }).then(function (r) {
      photoLoading = false;
      photoUrl = (r && typeof r.img === "string" && r.img.indexOf("data:image/jpeg;base64,") === 0) ? r.img : "";
      paintPhoto();
    }, function (e) {
      photoLoading = false;
      if (gone(e)) return;
      photoUrl = ""; paintPhoto();
    });
  }

  /* ── screens ── */
  function head(card) {
    var h = el("h2", "pz-h", "Family Profile"); h.id = "fpTop"; h.tabIndex = -1;
    card.appendChild(h);
  }

  function viewScreen(msg, kind) {
    var card = el("div", "pz-card fp-viewcard");
    head(card);
    var hero = el("div", "fp-hero");
    hero.appendChild(photoBlock());
    var id = el("div", "fp-idrow");
    var who = el("div", "fp-who");
    who.appendChild(el("p", "fp-bigname", calendarNames()));
    var sub = [familyName(), P.id].filter(Boolean).join(" \u00b7 ");
    if (sub) who.appendChild(el("p", "fp-sub", sub));
    id.appendChild(who);
    var ed = el("button", "pz-btn pz-btn--primary", "Edit profile"); ed.type = "button"; ed.id = "fpEdit";
    ed.addEventListener("click", startEdit);
    id.appendChild(ed);
    hero.appendChild(id);
    card.appendChild(hero);
    var m = el("p", "pz-msg" + (kind ? " pz-msg--" + kind : "")); m.id = "fpMsg"; m.setAttribute("role", "status");
    if (msg) m.textContent = msg;
    card.appendChild(m);
    card.appendChild(el("p", "pz-fine", "Only your family and the parish office can see this page."));
    card.appendChild(aboutCard());
    card.appendChild(familyCard());
    card.appendChild(contactsCard());
    card.appendChild(soonCard());
    if (P.rem) card.appendChild(prefsBox());
    root.appendChild(card);
  }

  function editScreen(msg, kind) {
    var card = el("div", "pz-card");
    head(card);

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
      card.appendChild(el("p", "pz-fine", "Family ID: " + P.id));
      if (P.logins && P.logins.length) card.appendChild(el("p", "pz-fine", "Email addresses that sign in for this family: " + P.logins.join(", ") + ". To change these, please contact the parish office."));
    }

    var form = el("form", "fp-form"); form.noValidate = true;
    form.appendChild(field("Family address (optional)", textIn("fpAddr", addr, 160, { autocomplete: "street-address" }), "fpAddr"));

    var list = el("div", "fp-people");
    rows.forEach(function (r, i) { list.appendChild(personCard(r, i + 1)); });
    form.appendChild(list);
    var add = el("button", "pz-btn", "Add another person"); add.type = "button";
    add.disabled = rows.length >= (P.max || 12);
    add.addEventListener("click", function () { sync(); rows.push({ key: ++uid, id: "", first: "", last: "", rel: "", bm: "", bd: "", phone: "", email: "", you: false }); render(""); try { byId("fpR" + rows[rows.length - 1].key + "F").focus(); } catch (e) { /* ignore */ } });
    form.appendChild(add);

    form.appendChild(dateRow("fpAn", "Wedding anniversary (optional)", anniv, "Wedding anniversary"));

    var dn = displayNow();
    var nm = el("div", "fp-names");
    nm.appendChild(el("p", "fp-names-t", dn ? "Names shown on the calendar: " + dn : "Names shown on the calendar: (the family head and spouse first names)"));
    var sw = el("button", "pz-link", "Swap order"); sw.type = "button";
    sw.addEventListener("click", function () { sync(); swap = !swap; render(""); });
    nm.appendChild(sw);
    form.appendChild(nm);

    var acts = el("div", "fp-actions");
    var save = el("button", "pz-btn pz-btn--primary", busy ? "Saving\u2026" : "Save profile"); save.type = "submit"; save.disabled = busy; save.id = "fpSave";
    acts.appendChild(save);
    if (!forcedEdit()) {
      var cn = el("button", "pz-btn", "Cancel"); cn.type = "button"; cn.id = "fpCancel"; cn.disabled = busy;
      cn.addEventListener("click", cancelEdit);
      acts.appendChild(cn);
    }
    form.appendChild(acts);
    var dc = el("div", "fp-discard"); dc.id = "fpDiscard"; dc.hidden = true; dc.setAttribute("role", "alert");
    dc.appendChild(el("p", "fp-invite-t", "Discard your changes?"));
    var dl = el("div", "fp-actions");
    var yes = el("button", "pz-btn pz-btn--dangerfill", "Yes, discard"); yes.type = "button"; yes.id = "fpDiscardYes";
    var keep = el("button", "pz-btn", "Keep editing"); keep.type = "button"; keep.id = "fpDiscardNo";
    yes.addEventListener("click", leaveEdit);
    keep.addEventListener("click", function () { dc.hidden = true; try { byId("fpSave").focus(); } catch (e) { /* ignore */ } });
    dl.appendChild(yes); dl.appendChild(keep); dc.appendChild(dl);
    form.appendChild(dc);
    var m = el("p", "pz-msg" + (kind ? " pz-msg--" + kind : "")); m.id = "fpMsg"; m.setAttribute("role", "status");
    if (msg) m.textContent = msg;
    form.appendChild(m);
    form.addEventListener("submit", function (ev) { ev.preventDefault(); save_(); });
    card.appendChild(form);
    card.appendChild(el("p", "pz-fine", "Birthdays and the anniversary are month and day only. A person you remove here is deleted from the profile."));
    if (P.rem) card.appendChild(prefsBox());
    root.appendChild(card);
  }

  function render(msg, kind) {
    clear(root);
    if (!P) {
      var card = el("div", "pz-card");
      card.appendChild(el("h2", "pz-h", "Family Profile"));
      card.appendChild(el("p", null, "Loading\u2026"));
      root.appendChild(card);
      return;
    }
    if (editing()) editScreen(msg, kind); else viewScreen(msg, kind);
  }
  function toTop() { var h = byId("fpTop"); try { if (h) { h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); } } catch (e) { /* ignore */ } }

  /* ── moving between the profile and the form ── */
  function startEdit() {
    if (!P || !P.has) return;
    resetForm(); mode = "edit"; base = snapshot();
    render(""); toTop();
    var a = byId("fpAddr"); if (a && a.focus) { try { a.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function cancelEdit() {
    sync();
    if (snapshot() === base) { leaveEdit(); return; }
    var dc = byId("fpDiscard"); if (dc) { dc.hidden = false; try { byId("fpDiscardNo").focus(); } catch (e) { /* ignore */ } }
  }
  function leaveEdit() {
    resetForm(); mode = "view"; base = "";
    render(""); toTop();
    var b = byId("fpEdit"); if (b) { try { b.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    afterShow();
  }

  /* ── talking to the server ── */
  function applyProfile(p) {
    P = p; resetForm(); mode = "view"; base = "";
    if (!p.has) { photoUrl = ""; soon = null; }
    if (Hub.setFam) Hub.setFam({ has: !!p.has, invites: (p.invites || []).length });
  }
  function afterShow() {          // things the profile shows that come with a second request
    if (!P || !P.has || editing()) return;
    loadPhoto(); loadSoon();
    paintPhoto(); paintSoon();
  }
  function load(force) {
    if (loading) return;
    if (P && !force) return;
    loading = true;
    if (!P) render("");
    Hub.call({ action: "profile" }).then(function (r) { loading = false; applyProfile(r); render(""); afterShow(); }, function (e) {
      loading = false;
      if (gone(e)) return;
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
      if (a === "yes") { mode = "edit"; base = snapshot(); }       // "please check the details": the form is the right place
      render(a === "yes" ? "You have joined the family. Please check the details below." : "Done. Nothing was shared.", "info");
    }, function (e) {
      busy = false;
      if (gone(e)) return;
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
    if (pr) { render(pr, "error"); var mm = byId("fpMsg"); if (mm && mm.scrollIntoView) mm.scrollIntoView({ block: "center" }); return; }
    busy = true; render("");
    var body = {
      action: "profilesave", v: P.v || 0, address: addr || "", anniv: anniv.m && anniv.d ? anniv.m + "-" + anniv.d : "", swap: swap,
      members: rows.map(function (r) { return { id: r.id, first: r.first, last: r.last, rel: r.rel, bday: r.bm && r.bd ? r.bm + "-" + r.bd : "", phone: r.phone, email: r.email }; })
    };
    Hub.call(body).then(function (r) {
      busy = false; applyProfile(r); render("Saved. Thank you.", "info");
      toTop(); afterShow();
    }, function (e) {
      busy = false;
      if (gone(e)) return;
      if (e && e.code === "stale" && e.data && e.data.profile) { applyProfile(e.data.profile); mode = "edit"; base = snapshot(); render(e.message, "error"); return; }
      render((e && e.message) || "The profile could not be saved. Please try again.", "error");
    });
  }

  function show() {
    if (!photoBusy) photoSay("", "");
    render(""); load(false); afterShow();
  }
  function leave() { if (P && editing() && byId("fpAddr")) sync(); }       // a half-finished form is kept for when the person comes back
  function reset() {
    P = null; rows = []; busy = false; remBusy = false; loading = false; swap = false; addr = ""; anniv = { m: "", d: "" };
    mode = "view"; base = ""; photoUrl = null; photoBusy = false; photoMsg = ""; photoMsgKind = ""; photoLoading = false; soon = null; soonLoading = false;
    clear(root);
  }

  Hub.mods.family = { show: show, leave: leave, reset: reset };
})();
