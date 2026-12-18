/* =====================================================
   PHOTOS — a section of the Parishioners page.

   Shows the photo albums of the parish (one Google Drive folder per event). The list of albums (name, date, link) comes
   from the Parishioners API after sign-in; the pictures themselves stay in Google Drive, which decides who may open them
   (the folder is shared with parishioners by e-mail). So this page only shows the list and a button that opens the album.
   All text from the server is written with textContent (never innerHTML); links are limited to drive.google.com.
   ===================================================== */
(function () {
  "use strict";

  var Hub = window.OLAHub = window.OLAHub || {};
  Hub.mods = Hub.mods || {};
  var root = document.getElementById("pzPhotosRoot");
  if (!root) return;

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DRIVE_RE = /^https:\/\/drive\.google\.com\/drive\/folders\/[A-Za-z0-9_%\-]+$/;
  var data = null, loading = false, loadedAt = 0;
  var REFRESH_MS = 5 * 60 * 1000;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function nice(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    var mo = Number(m[2]);
    if (mo < 1 || mo > 12) return "";
    return MONTHS[mo - 1] + " " + Number(m[3]) + ", " + m[1];
  }
  function openLink(url, label, cls) {
    var a = el("a", cls || "pz-btn", label);
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }
  function note() {
    var p = el("p", "pz-fine", "Photos open in Google Drive. If Drive says you need access, make sure you are signed in to the same Google account (Gmail) you use here, or contact the parish office.");
    return p;
  }

  function render() {
    clear(root);
    var card = el("div", "pz-card");
    card.appendChild(el("h2", "pz-h", "Photos"));
    if (!data) { card.appendChild(el("p", null, "Loading the photo albums…")); root.appendChild(card); return; }
    var list = (data.albums || []).filter(function (a) { return a && DRIVE_RE.test(String(a.url || "")); });
    if (!list.length) {
      card.appendChild(el("p", null, "No photo albums have been added yet. Please check back soon."));
    } else {
      card.appendChild(el("p", "pz-intro", "Albums from our parish events, newest first."));
      var ul = el("ul", "ph-list");
      list.forEach(function (a) {
        var li = el("li", "ph-item");
        var info = el("div", "ph-info");
        info.appendChild(el("span", "ph-name", String(a.name || "Album")));
        var d = nice(a.updated);
        if (d) info.appendChild(el("span", "ph-date", "Updated " + d));
        li.appendChild(info);
        li.appendChild(openLink(a.url, "Open album"));
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }
    if (data.folderUrl && DRIVE_RE.test(String(data.folderUrl))) {
      var p = el("p", "ph-all");
      p.appendChild(openLink(data.folderUrl, "Open the whole photo folder in Google Drive", "pz-link"));
      card.appendChild(p);
    }
    card.appendChild(note());
    root.appendChild(card);
  }

  function renderError(msg) {
    clear(root);
    var card = el("div", "pz-card");
    card.appendChild(el("h2", "pz-h", "Photos"));
    card.appendChild(el("p", "pz-msg pz-msg--error", msg || "The photo albums could not be loaded. Please try again."));
    var b = el("button", "pz-btn", "Try again");
    b.type = "button";
    b.addEventListener("click", function () { load(true); });
    card.appendChild(b);
    root.appendChild(card);
  }

  function load(force) {
    if (loading) return;
    if (!force && data && Date.now() - loadedAt < REFRESH_MS) return;
    loading = true;
    if (!data) render();
    Hub.call({ action: "photos" }).then(function (r) {
      data = { albums: r.albums || [], folderUrl: r.folderUrl || "" };
      loadedAt = Date.now();
      loading = false;
      render();
    }, function (e) {
      loading = false;
      if (e && (e.code === "session" || e.code === "not_listed")) return;   // the page shows the sign-in screen
      if (data) return;                                                    // keep the old list on screen
      renderError(e && e.message);
    });
  }

  function show() { render(); load(false); }
  function leave() {}
  function reset() { data = null; loading = false; loadedAt = 0; clear(root); }

  Hub.mods.photos = { show: show, leave: leave, reset: reset };
})();
