/* =====================================================
   CHURCH WEBSITE — MAIN JAVASCRIPT
   =====================================================

   HOW TO CONFIGURE THIS WEBSITE
   ══════════════════════════════
   Edit the CONFIG object below with your church's
   actual information. That's all you need to update
   in this file — all other content is in index.html.

   ===================================================== */

const CONFIG = {
  // ── Church Info ──────────────────────────────────
  churchName:        "Our Lady Of Assumption",

  // ── Contact Details ──────────────────────────────
  // These update the contact section and footer automatically.
  // Phone, email and the two registration links below are only the FALLBACK:
  // once the "Settings" sheet is connected (settingsSheetUrl, further down),
  // whatever is typed there (via the Web Admin page) replaces them.
  address:           "838 Kings Hwy E, Fairfield, CT 06825",
  phone:             "(203) 274-2702",
  phoneTel:          "+12032742702",     // E.164 format for tel: links
  email:             "smcc.norwalk@gmail.com",

  // ── Parish registration (Join Us section) ────────
  // Address of the parish (family) registration form. Clear it ("") to hide
  // the "Register with the Parish" button again.
  parishRegistrationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeyXe5v_BJsyQDZ6amwpj7f4E9pCdGgM6g-wqr6n0bJBarB9Q/viewform",

  // ── Religious Education (CCD) registration (Join Us section) ──
  // Address of the CCD registration form. Clear it ("") to hide that button.
  ccdRegistrationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf0CmzCS2RXgI70863tB-Y9HohepDLqB0kAj3N6m1TzhTF5Gg/viewform",

  // ── Mass offerings & hosted prayers (Join Us section) ──
  // Address of the Google Form where parishioners request a Mass offering or sign up
  // to host a prayer (Rosary, Way of the Cross...). Leave "" to hide the button.
  massOfferingUrl: "",   // 2026-11-26: "Offer a Mass or Host a Prayer" button removed from Join Us (kept empty)

  // Published CSV of the WebAdmin "Mass Offerings" tab (Date | Name | Source) — who is
  // offering the Holy Mass on a date. Shown in the calendar day popup. Leave "" to hide.
  massOfferingsSheetUrl: "",

  // ── Contact / WhatsApp requests → Google Sheet + email ──
  // Web app address (ends in /exec) of the Apps Script inside the WebAdmin sheet
  // that saves each request to the "WhatsApp Requests" tab and emails the parish.
  // Leave blank to fall back to opening the visitor's email app instead.
  formsScriptUrl: "https://script.google.com/macros/s/AKfycbzts7DEdylQz72HWe8Zi6r2iUL7k5_TtDmnVTrwJFLGymWizmcBkqZaF2tQwbfR8JdD_A/exec",

  // ── Parishioners page (sign in with Google → offerings calendar) ──
  // googleClientId: the OAuth client id from Google Cloud (ends in .apps.googleusercontent.com). It is public by design.
  // parishionersApiUrl: web app address (ends in /exec) of the "Parishioners API" Apps Script (see
  // Claude outputs\Parishioners-API\SETUP-PARISHIONERS.txt). Leave either blank and the page says it is not switched on.
  googleClientId: "169757114836-gkor9am9oe1r4ai71er76s91afmlqge9.apps.googleusercontent.com",
  parishionersApiUrl: "https://script.google.com/macros/s/AKfycbwcXbMN0WGfG8BjOos4wBUAwJvjLOAvg-A7zAxvJV1-HxPxcgWZ71P4RC3olDFXH000/exec",

  // ── Google Maps ──────────────────────────────────
  // Pins the street address only (no business name). To change it, edit the address after q= (use + for spaces).
  googleMapsEmbedUrl: "https://www.google.com/maps?q=838+Kings+Hwy+E,+Fairfield,+CT+06825&output=embed",

  // ── Facebook ─────────────────────────────────────
  // Your Facebook Page URL (e.g. "https://www.facebook.com/StMaryParish")
  facebookPageUrl:   "https://www.facebook.com/ourladyofassumptionsyromalabar",

  // ── YouTube ──────────────────────────────────────
  // Channel link (footer, Contact, and the Videos & Photos page).
  // The videos themselves come from a playlist — see mediaApiUrl below.
  youtubeChannelUrl: "https://www.youtube.com/@OurLadyOfAssumptionSyroMalabar",

  // ── Instagram ────────────────────────────────────
  instagramUrl:      "https://www.instagram.com/syro_connecticut",

  // ── Announcements (Google Sheets) ────────────────
  // Sheet columns: Text | Active (Yes/No) | Popup (optional, Yes = also show as a one-time pop-up)
  // File → Share → Publish to web → (this tab) → CSV → Publish
  // The Announcements box only appears while at least one row has Active = Yes.
  // Links: type a full web address (https://…) or use [link text](https://…) in the Text cell.
  announcementsSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=0&single=true&output=csv",

  // ── Upcoming Events (Google Sheets) ──────────────
  // Sheet columns: Date (YYYY-MM-DD) | Title | Time | Description | Active (Yes/No)
  // File → Share → Publish to web → (this tab) → CSV → Publish
  eventsSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=1327592415&single=true&output=csv",

  // ── Feast days & days of obligation (Google Sheets, tab "SyroMalabarDates") ──
  // Sheet columns: Date | Type | Title   (an optional "Resolved Date" column is also understood — see FEAST DAYS below)
  // Fixed feasts: type the date as e.g. "December 25" — it then repeats every year by itself.
  // Movable feasts (Easter, "First Friday of Denha"…): the Date cell holds the rule text;
  // the real date for each year is worked out from that rule (see FEAST DAYS below); an optional "Resolved Date" column overrides it.
  // Type containing the word "Obligation" = highlighted as a Day of Obligation.
  // File → Share → Publish to web → (the SyroMalabarDates tab) → CSV → Publish.
  syroDatesSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=1780890674&single=true&output=csv",

  // ── Parish Posters ─────────────────────────────
  // No longer a Sheet — posters now come straight from a "Posters" folder
  // in Drive via the Media API (mediaApiUrl below, ?action=posters). Just
  // drop image/PDF files in that Drive folder; the newest ones (up to
  // MAX_POSTERS in Code.gs) show here automatically. This old published-
  // Sheet URL is kept only as a historical reference and is unused.
  postersSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=2077561181&single=true&output=csv",

  // ── Mass Times (Google Sheets, tab "Mass Times") ─
  // Sheet columns: Day | Label | Time | Note | Active (Yes/No)
  // File → Share → Publish to web → (the "Mass Times" tab) → CSV → Publish, then paste the link here.
  // Edit it from the Web Admin page. While this is blank, or the sheet cannot be
  // reached, the Mass Schedule already written in index.html is shown.
  massTimesSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=16634834&single=true&output=csv",

  // ── Site settings (Google Sheets, tab "Settings") ─
  // Sheet columns: Setting | Value  (Phone, Email, Parish Registration Link,
  // Religious Education Registration Link). Publish the "Settings" tab as CSV and paste the link here.
  // Anything missing or blank there falls back to the values above.
  settingsSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSluQ2kZE_gDTLtpDOkBMlSUBLH9hroTEw3sm3g4AMwYAcyH1FHImxiTXldXHqttzvFnL7JG6K6dlIg/pub?gid=882312338&single=true&output=csv",

  // ── Videos & Photos (YouTube playlist + Google Drive folder) ──
  // Paste the /exec URL of your Google Apps Script web app here.
  // (See the setup guide — one script serves both the videos and the photos.)
  // Leave blank to keep the video/photo sections hidden.
  mediaApiUrl: "https://script.google.com/macros/s/AKfycbzJL--PN1ecKEqLkEin0l7adW1Xj9kubVjMxJnnoqY_QURFtd_C2mUzlWf8XQ6nhMRpdQ/exec",

  // ── Parish Life page (parish-life.html) ──
  // The published CSV link of the "Parish Life" tab in the WebAdmin sheet (only Approved stories are in
  // that tab). Leave blank to show "stories will appear here soon". Photos come from the Media API
  // (?action=highlights), so mediaApiUrl above must stay set.
  parishLifeSheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQstvLh_QqffEF3nw_D9UmJtsni7umIr4rYGJQkVUYUbT_ABwTwZCKVvUmtTHU71N2GJH-oK1ZzHPBP/pub?gid=994113013&single=true&output=csv",

  // ── Quiz Practice page (quiz.html) ──
  // The /exec URL of the Quiz API (Apps Script, QuizAPI.gs, reading the private Quiz Bank sheet).
  // Leave blank to show "practice quizzes will be available soon".
  quizApiUrl: "https://script.google.com/macros/s/AKfycbxsbPlZNrwRR82717w4WSwDALtcY6qlGmqpnmAg7KMPvs4JLNrLzhy5zRumqT64xpfq/exec",
};

/* ═════════════════════════════════════════════════════
   BOOTSTRAP — runs when DOM is ready
   ═════════════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", function () {
  applyConfig();
  initSettings();
  initMassTimes();
  initNav();
  initSmoothScroll();
  initHashFallback();
  initScrollAnimations();
  initBackToTop();
  initMapEmbed();
  setFooterYear();
  initAnnouncements();
  initHomeFeasts();
  initUpcoming();
  initHomeReading();
  initEvents();
  initPosters();
  initPrayerBooks();
  initWhatsAppModal();
  initVisitCounter();
});

/* ─────────────────────────────────────────────────────
   Apply CONFIG values to DOM elements
   ───────────────────────────────────────────────────── */
function applyConfig() {
  // Join Us — registration buttons (each hidden until its link is set) and matching intro text
  var regBtn = document.getElementById("joinRegisterBtn");
  var ccdBtn = document.getElementById("joinCcdBtn");
  var joinParts = ["join our WhatsApp group for parish updates and announcements"];
  if (regBtn) {
    if (CONFIG.parishRegistrationUrl) {
      regBtn.href   = CONFIG.parishRegistrationUrl;
      regBtn.hidden = false;
      joinParts.push("register as a member of our parish");
    } else regBtn.hidden = true;
  }
  if (ccdBtn) {
    if (CONFIG.ccdRegistrationUrl) {
      ccdBtn.href   = CONFIG.ccdRegistrationUrl;
      ccdBtn.hidden = false;
      joinParts.push("sign up your child for Religious Education");
    } else ccdBtn.hidden = true;
  }
  var offerBtn = document.getElementById("joinOfferBtn");
  if (offerBtn) {
    if (CONFIG.massOfferingUrl) {
      offerBtn.href   = CONFIG.massOfferingUrl;
      offerBtn.hidden = false;
      joinParts.push("offer a Mass or host a prayer");
    } else offerBtn.hidden = true;
  }
  var joinCells = document.querySelector(".hg-join-cells");
  if (joinCells) {
    var shown = joinCells.querySelectorAll(".quick-btn:not([hidden])").length;
    joinCells.classList.toggle("hg-join-cells--grid", shown >= 4);
  }
  // Any other button that points at the Religious Education form (e.g. the hero button on that page)
  document.querySelectorAll("[data-cfg-link='ccd']").forEach(function (a) {
    if (CONFIG.ccdRegistrationUrl) { a.href = CONFIG.ccdRegistrationUrl; a.hidden = false; }
    else a.hidden = true;
  });
  var joinText = document.getElementById("joinText");
  if (joinText) {
    var list = joinParts.length === 1 ? joinParts[0]
             : joinParts.length === 2 ? joinParts[0] + " or " + joinParts[1]
             : joinParts.slice(0, -1).join(", ") + ", or " + joinParts[joinParts.length - 1];
    joinText.textContent = "Be part of our parish family. " + list.charAt(0).toUpperCase() + list.slice(1) + ".";
  }

  // Facebook links
  var fbLinks = [
    document.getElementById("topbarFacebook"),
    document.getElementById("contactFacebook"),
    document.getElementById("footerFacebook"),
  ];
  fbLinks.forEach(function (el) {
    if (el) el.href = CONFIG.facebookPageUrl;
  });

  // YouTube links
  var ytLinks = [
    document.getElementById("topbarYoutube"),
    document.getElementById("contactYoutube"),
    document.getElementById("footerYoutube"),
  ];
  ytLinks.forEach(function (el) {
    if (el) el.href = CONFIG.youtubeChannelUrl;
  });

  // Instagram links
  var igLinks = [
    document.getElementById("topbarInstagram"),
    document.getElementById("contactInstagram"),
    document.getElementById("footerInstagram"),
  ];
  igLinks.forEach(function (el) {
    if (el) el.href = CONFIG.instagramUrl;
  });

  // Phone and email — every place marked data-cfg="phone" / data-cfg="email"
  // (top bar, the Contact Us card, footers). Text lives in a child span
  // (.topbar-text or .hg-contact-text) when the link also has an icon
  // inside it, so only that span's text is replaced — the icon stays put.
  document.querySelectorAll("[data-cfg='phone']").forEach(function (a) {
    var t = a.querySelector(".topbar-text, .hg-contact-text") || a;
    t.textContent = CONFIG.phone;
    a.href = "tel:" + CONFIG.phoneTel;
  });
  document.querySelectorAll("[data-cfg='email']").forEach(function (a) {
    var t = a.querySelector(".topbar-text, .hg-contact-text") || a;
    t.textContent = CONFIG.email;
    a.href = "mailto:" + CONFIG.email;
  });
}

/* ─────────────────────────────────────────────────────
   NAVIGATION — always-visible two-level menu
   Desktop: drop-downs open on hover, or on click/tap/Enter of the little arrow.
   Small screens: the menu button opens a panel; headings expand like an accordion.
   The menu HTML itself is stamped into every page by tools/stamp_nav.py.
   ───────────────────────────────────────────────────── */
function initNav() {
  var nav    = document.getElementById("mainNav");
  var toggle = document.getElementById("navToggle");
  if (!nav) return;
  var items = Array.prototype.slice.call(nav.querySelectorAll(".nav-item.has-sub"));

  function setItem(item, open) {
    item.classList.toggle("open", open);
    var b = item.querySelector(".nav-sub-toggle");
    if (b) b.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeSubs(except) {
    items.forEach(function (it) { if (it !== except) setItem(it, false); });
  }
  function setPanel(open) {
    nav.classList.toggle("open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (!open) closeSubs();
  }

  if (toggle) toggle.addEventListener("click", function () { setPanel(!nav.classList.contains("open")); });

  items.forEach(function (item) {
    var btn = item.querySelector(".nav-sub-toggle");
    if (btn) btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !item.classList.contains("open");
      closeSubs(item);
      setItem(item, willOpen);
    });
    // Hovering another heading hides a drop-down that was opened by click
    item.addEventListener("mouseenter", function () { closeSubs(item); });
    // Tabbing out of a heading closes its drop-down
    item.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) setItem(item, false);
    });
  });

  // Tapping a link closes the panel (matters for same-page links such as Contact)
  nav.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (a) { setPanel(false); }
  });

  // Click/tap anywhere else closes everything
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target) && !(toggle && toggle.contains(e.target))) setPanel(false);
  });

  // Escape closes; focus goes back to the control that was open
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" && e.key !== "Esc") return;
    var openItem = items.filter(function (it) { return it.classList.contains("open"); })[0];
    var panelOpen = nav.classList.contains("open");
    if (!openItem && !panelOpen) return;
    var focusTarget = openItem ? openItem.querySelector(".nav-sub-toggle") : toggle;
    setPanel(false);
    closeSubs();
    if (focusTarget && focusTarget.offsetParent !== null) focusTarget.focus();
  });

  // Leaving the small-screen layout resets the panel
  var mq = window.matchMedia ? window.matchMedia("(min-width: 1041px)") : null;
  if (mq) {
    var onMq = function (m) { if (m.matches) setPanel(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }
}

/* ─────────────────────────────────────────────────────
   SMOOTH SCROLL for anchor links
   ───────────────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = this.getAttribute("href");
      if (targetId === "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      // If target is hidden (e.g. desktop-only element on mobile), use fallback
      if (target.offsetParent === null) {
        var fallbackId = target.getAttribute("data-mobile-fallback");
        if (fallbackId) target = document.getElementById(fallbackId) || target;
      }
      // Offset by topbar + sticky bar height so content isn't hidden beneath them
      var topbar    = document.querySelector(".topbar");
      var stickyBar = document.getElementById("stickyBar");
      var offset    = seasonBarHeight() + (topbar ? topbar.offsetHeight : 0) +
                      (stickyBar && stickyBar.classList.contains("visible") ? stickyBar.offsetHeight : 0) +
                      8;
      var offsetTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: offsetTop, behavior: "smooth" });
    });
  });
}

/* ─────────────────────────────────────────────────────
   Arriving with a #hash (e.g. index.html#donate from another page):
   on phones some targets are desktop-only and hidden, so jump to the
   mobile version of that section instead of staying at the top.
   ───────────────────────────────────────────────────── */
/* Height of the seasonal banner (js/seasonal.js) when it is showing, else 0 */
function seasonBarHeight() {
  var b = document.getElementById("olaSeasonBar");
  return b ? b.offsetHeight : 0;
}

function initHashFallback() {
  var id = window.location.hash ? window.location.hash.slice(1) : "";
  if (!id) return;
  window.addEventListener("load", function () {
    var target = document.getElementById(id);
    if (!target || target.offsetParent !== null) return; // visible: browser already handled it
    var fallbackId = target.getAttribute("data-mobile-fallback");
    var fallback = fallbackId && document.getElementById(fallbackId);
    if (!fallback) return;
    var topbar    = document.querySelector(".topbar");
    var stickyBar = document.getElementById("stickyBar");
    var offset    = seasonBarHeight() + (topbar ? topbar.offsetHeight : 0) +
                    (stickyBar && stickyBar.classList.contains("visible") ? stickyBar.offsetHeight : 0) + 8;
    window.scrollTo({ top: fallback.getBoundingClientRect().top + window.pageYOffset - offset, behavior: "auto" });
  });
}

/* ─────────────────────────────────────────────────────
   SCROLL ANIMATIONS (fade-in on scroll)
   ───────────────────────────────────────────────────── */
function initScrollAnimations() {
  var items = document.querySelectorAll(".animate-on-scroll");
  if (!items.length) return;

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: show all immediately for browsers without IntersectionObserver
    items.forEach(function (el) { el.classList.add("visible"); });
  }
}

/* ─────────────────────────────────────────────────────
   BACK TO TOP BUTTON
   ───────────────────────────────────────────────────── */
function initBackToTop() {
  var btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener("scroll", function () {
    if (window.scrollY > 400) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  }, { passive: true });
}

/* ─────────────────────────────────────────────────────
   GOOGLE MAPS EMBED
   ───────────────────────────────────────────────────── */
function initMapEmbed() {
  var wrap = document.getElementById("mapEmbed");
  if (!wrap) return;
  if (!CONFIG.googleMapsEmbedUrl) return; // keeps the placeholder visible

  wrap.innerHTML =
    '<iframe ' +
    '  src="' + CONFIG.googleMapsEmbedUrl + '" ' +
    '  width="100%" height="400" ' +
    '  style="border:0;" ' +
    '  allowfullscreen="" ' +
    '  loading="lazy" ' +
    '  referrerpolicy="no-referrer-when-downgrade" ' +
    '  title="Church location map">' +
    '</iframe>';
}

/* ─────────────────────────────────────────────────────
   FOOTER YEAR
   ───────────────────────────────────────────────────── */
function setFooterYear() {
  var el = document.getElementById("footerYear");
  if (el) el.textContent = new Date().getFullYear();
}

/* ─────────────────────────────────────────────────────
   ANNOUNCEMENTS — Google Sheets CSV + localStorage cache
   ─────────────────────────────────────────────────────
   Sheet format (row 1 = header, ignored):
     Column A: Announcement text
     Column B: Active  (type "Yes" to show, anything else hides it)
     Column C: Popup   (optional — "Yes" also opens it as a pop-up
                        the first time each visitor opens the site)

   The whole Announcements box stays hidden unless at least one
   row is Active = Yes.

   Each announcement is shown as a card. Links inside the text become
   gold buttons (open in a new tab):
     • a bare address:      https://forms.gle/abc   → "Open link →"
     • or a labelled link:  [Sign up here](https://forms.gle/abc)
     • also [Email us](mailto:name@example.org) and [Call](tel:+12035551234)

   Pop-up: only the first row with Popup = Yes is used. A visitor sees
   it once (remembered in localStorage); change the wording and it
   shows again.

   Load order:
     1. Show localStorage cache immediately (instant)
     2. Fetch fresh CSV from Google Sheets in background
     3. On success  → update display (or hide the box if nothing is active)
                      and open the pop-up if there is a new one
     4. On failure  → whatever is on screen stays as it is
   ───────────────────────────────────────────────────── */
/* The Announcements card also carries "Feast Days This Week" (initHomeFeasts,
   further down). It shows while EITHER has something to show, so both parts
   report here and this works out what the card looks like. */
var ANNOUNCE_STATE = { announcements: false, feasts: false };

function refreshAnnounceCard() {
  var box = document.getElementById("announcements");
  if (!box) return;
  var scroll   = box.querySelector(".hg-announce-scroll");
  var heading  = box.querySelector(".hg-section-title h2");
  var subtitle = document.getElementById("hgFeastsTitle");
  var hasA = ANNOUNCE_STATE.announcements, hasF = ANNOUNCE_STATE.feasts;

  box.hidden = !(hasA || hasF);
  if (scroll)  scroll.hidden = !hasA;
  // Feast days alone: the card's own heading says it. Together with announcements: a sub-heading separates them.
  if (heading) heading.textContent = hasA ? "Announcements" : "Feast Days This Week";
  if (subtitle) subtitle.hidden = !(hasA && hasF);
}

function initAnnouncements() {
  var box   = document.getElementById("announcements");
  var track = box && box.querySelector(".hg-announce-track");
  if (!box || !track) return;

  var CACHE_KEY = "ola_announcements_v2";
  var SEEN_KEY  = "ola_announcement_popup_seen";

  var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg>';

  // Text → safe HTML with clickable link buttons (only http/https/mailto/tel are linked)
  var LINK_RE = /\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:)[^\s)]+)\)|((?:https?:\/\/|www\.)[^\s<>"']+)/gi;

  function linkify(text) {
    var out = "", last = 0, m;
    LINK_RE.lastIndex = 0;
    while ((m = LINK_RE.exec(text)) !== null) {
      out += escapeHtml(text.slice(last, m.index));
      var label, url, trail = "";
      if (m[1]) {                       // [label](url)
        label = m[1];
        url   = m[2];
      } else {                          // bare address
        url = m[3];
        // keep sentence punctuation (and an unmatched closing bracket) outside the link
        while (/[.,;:!?'")\]]$/.test(url)) {
          var end = url.charAt(url.length - 1);
          if (end === ")" && url.split("(").length >= url.split(")").length) break;   // part of the address, e.g. …/page_(2)
          trail = end + trail;
          url   = url.slice(0, -1);
        }
        if (/^www\./i.test(url)) url = "https://" + url;
        label = "Open link";
      }
      out += '<a class="ann-link" href="' + escapeHtml(url) + '" title="' + escapeHtml(url) +
             '" target="_blank" rel="noopener noreferrer">' + escapeHtml(label) + '</a>' + escapeHtml(trail);
      last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
  }

  // ── Show the cards, or hide the whole box when there are none ──
  function render(items) {
    if (!items || !items.length) {
      track.innerHTML = "";
      ANNOUNCE_STATE.announcements = false;
      refreshAnnounceCard();      // the box stays up if there are feast days this week
      return;
    }
    track.innerHTML = items.map(function (it) {
      return '<div class="hg-announce-item">' +
               '<span class="hg-announce-ico">' + BELL + '</span>' +
               '<div class="hg-announce-body">' + linkify(it.text) + '</div>' +
             '</div>';
    }).join("");
    ANNOUNCE_STATE.announcements = true;
    refreshAnnounceCard();
  }

  // ── localStorage helpers ──
  function loadCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (!c) return null;
      return c.map(function (x) { return typeof x === "string" ? { text: x, popup: false } : x; });
    } catch (e) { return null; }
  }

  function saveCache(items) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(items)); } catch (e) {}
  }

  function parseCSV(csv) {
    var rows  = parseCSVRows(csv);
    var items = [];
    for (var i = 1; i < rows.length; i++) {   // skip header row
      var text   = (rows[i][0] || "").trim();
      var active = (rows[i][1] || "").trim().toLowerCase();
      var popup  = (rows[i][2] || "").trim().toLowerCase() === "yes";
      if (text && active === "yes") items.push({ text: text, popup: popup });
    }
    return items;
  }

  // ── Pop-up for urgent news (once per visitor per wording) ──
  var popupShown = false;

  function hashText(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return String(h);
  }

  function readSeen() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch (e) { return []; }
  }

  function markSeen(id) {
    var seen = readSeen();
    if (seen.indexOf(id) === -1) seen.push(id);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-20))); } catch (e) {}
  }

  function maybePopup(items) {
    var modal = document.getElementById("annModal");
    var textEl = document.getElementById("annModalText");
    if (!modal || !textEl || popupShown) return;

    var urgent = null;
    for (var i = 0; i < items.length; i++) { if (items[i].popup) { urgent = items[i]; break; } }
    if (!urgent) return;

    var id = hashText(urgent.text);
    if (readSeen().indexOf(id) !== -1) return;
    popupShown = true;

    var opener = null;

    function focusables() {
      return Array.prototype.slice.call(modal.querySelectorAll("a[href], button"))
        .filter(function (el) { return !el.hidden && el.offsetParent !== null; });
    }
    function close() {
      modal.hidden = true;
      document.body.classList.remove("ann-modal-open");
      document.removeEventListener("keydown", onKey);
      markSeen(id);
      if (opener && opener.focus) { try { opener.focus(); } catch (e) {} }
    }
    function onKey(e) {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }

    setTimeout(function () {
      opener = document.activeElement;
      textEl.innerHTML = linkify(urgent.text);
      modal.hidden = false;
      document.body.classList.add("ann-modal-open");
      modal.querySelectorAll("[data-close]").forEach(function (el) { el.addEventListener("click", close); });
      document.addEventListener("keydown", onKey);
      var ok = modal.querySelector(".ann-modal-ok");
      if (ok) ok.focus();
    }, 700);
  }

  // ── Main flow ──
  if (!CONFIG.announcementsSheetUrl) return;   // nothing configured → stays hidden

  // Step 1: show cache immediately so there's no blank flash
  var cached = loadCache();
  if (cached && cached.length) render(cached);

  // Step 2: fetch fresh data in background
  fetch(CONFIG.announcementsSheetUrl)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    })
    .then(function (csv) {
      var fresh = parseCSV(csv);
      saveCache(fresh);   // an empty list is saved too, so the box stays hidden
      render(fresh);
      maybePopup(fresh);
    })
    .catch(function () {
      // Network/Google failure — leave whatever is showing (cache or hidden)
    });
}

/* ─────────────────────────────────────────────────────
   HELPERS
   ───────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────
   PARISH POSTERS — carousel + lightbox
   Grid cell col-2, row 3 in home grid.
   Hidden automatically when no active posters.
   CSV columns: Title | Date (YYYY-MM-DD) | ImageFileId | Description | Active (Yes/No)
   ImageFileId: the ID from a Google Drive share link.
   ───────────────────────────────────────────────────── */
function initPosters() {
  var cell    = document.getElementById("hg-posters-cell");
  var track   = document.getElementById("posterCarouselTrack");
  var prevBtn = document.getElementById("posterPrev");
  var nextBtn = document.getElementById("posterNext");
  var dotsEl  = document.getElementById("posterDots");

  // Lightbox elements
  var lightbox = document.getElementById("posterLightbox");
  var lbBackdrop = document.getElementById("posterLightboxBackdrop");
  var lbClose    = document.getElementById("posterLightboxClose");
  var lbImg      = document.getElementById("posterLightboxImg");
  var lbDate     = document.getElementById("posterLightboxDate");
  var lbTitle    = document.getElementById("posterLightboxTitle");
  var lbDesc     = document.getElementById("posterLightboxDesc");

  if (!cell || !track) return;

  var CACHE_KEY   = "ola_posters_v3";
  var MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];
  var posters     = [];
  var currentIdx  = 0;
  var autoTimer   = null;

  // ── Helpers ──
  function driveImg(fileId) {
    return "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w800";
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    // Posters now come from the Drive API as a full ISO timestamp
    // (e.g. "2026-09-20T18:03:11.000Z"); the old Sheet-based format was a
    // plain "YYYY-MM-DD" date, which needs "T00:00:00" appended so it's
    // parsed in local time rather than shifting a day on UTC-negative
    // timezones. Handle both.
    var d = /T/.test(dateStr) ? new Date(dateStr) : new Date(dateStr + "T00:00:00");
    if (isNaN(d)) return dateStr;
    return MONTH_NAMES[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  }

  // Hide camera-style file names (IMG_1234.jpg) but keep meaningful ones —
  // same rule as niceName() in js/media.js, since posters now come straight
  // from Drive file names instead of a "Title" column in a Sheet.
  function niceName(name) {
    if (!name) return "";
    var n = String(name).replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").trim();
    if (/^(img|dsc|dscn|pxl|mvimg|photo|image|screenshot|whatsapp|signal)[\s._-]*[\d\s._-]*$/i.test(n)) return "";
    if (/^[\d\s._-]+$/.test(n)) return "";
    return n;
  }

  // Map the Media API's ?action=posters response ({id, name, t}) into the
  // {title, date, imageId, desc} shape the carousel/lightbox below expect
  // (unchanged from the old Sheet-based posters, minus a description column
  // — Drive files don't carry one).
  function mapApiPosters(list) {
    var mapped = (list || []).map(function (p) {
      return {
        title:   niceName(p.name),
        date:    p.t || "",
        imageId: p.id,
        desc:    ""
      };
    });
    mapped.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return mapped;
  }

  // ── Carousel navigation ──
  function goTo(idx) {
    currentIdx = (idx + posters.length) % posters.length;
    track.style.transform = "translateX(-" + (currentIdx * 100) + "%)";
    dotsEl.querySelectorAll(".poster-dot").forEach(function (d, i) {
      d.classList.toggle("active", i === currentIdx);
    });
  }

  function startAuto() {
    if (posters.length < 2) return;
    autoTimer = setInterval(function () { goTo(currentIdx + 1); }, 5000);
  }

  function stopAuto() { clearInterval(autoTimer); }

  // ── Lightbox ──
  function openLightbox(idx) {
    var p = posters[idx];
    lbImg.src       = p.imageId ? driveImg(p.imageId) : "";
    lbImg.alt       = p.title;
    lbDate.textContent  = formatDate(p.date);
    lbTitle.textContent = p.title;
    lbDesc.textContent  = p.desc || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    stopAuto();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    startAuto();
  }

  // ── Wire up lightbox controls ──
  if (lbClose)    lbClose.addEventListener("click", closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", function (e) {
    if (!lightbox.hidden && e.key === "Escape") closeLightbox();
  });

  // ── Render carousel ──
  function renderCarousel(list) {
    stopAuto();
    if (!list || !list.length) { cell.hidden = true; return; }
    posters = list.slice(0, 3);

    // Slides
    track.innerHTML = posters.map(function (p, i) {
      return '<div class="poster-slide" role="button" tabindex="0" aria-label="View ' +
        escapeHtml(p.title || "poster") + ' detail" data-idx="' + i + '">' +
        (p.imageId ? '<img src="' + driveImg(p.imageId) + '" alt="' + escapeHtml(p.title) + '" loading="lazy">' : '') +
        '</div>';
    }).join("");

    // Dots
    dotsEl.innerHTML = posters.map(function (_, i) {
      return '<button class="poster-dot' + (i === 0 ? " active" : "") +
        '" data-idx="' + i + '" aria-label="Poster ' + (i + 1) + '"></button>';
    }).join("");

    // Slide click → lightbox
    track.querySelectorAll(".poster-slide").forEach(function (slide) {
      slide.addEventListener("click", function () { openLightbox(+slide.dataset.idx); });
      slide.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") openLightbox(+slide.dataset.idx);
      });
    });

    // Dot clicks
    dotsEl.querySelectorAll(".poster-dot").forEach(function (dot) {
      dot.addEventListener("click", function () { stopAuto(); goTo(+dot.dataset.idx); startAuto(); });
    });

    goTo(0);
    cell.hidden = false;
    startAuto();
  }

  // ── Prev / Next buttons ──
  if (prevBtn) prevBtn.addEventListener("click", function () { stopAuto(); goTo(currentIdx - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener("click", function () { stopAuto(); goTo(currentIdx + 1); startAuto(); });

  // ── Cache helpers ──
  function loadCache() {
    try { var c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null; } catch (e) { return null; }
  }
  function saveCache(list) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch (e) {}
  }

  // ── Main flow ──
  // Posters now come straight from a Drive folder via the same Media API
  // that already serves videos/photos (see Code.gs, ?action=posters),
  // instead of a separate published Sheet.
  if (!CONFIG.mediaApiUrl) return;

  var cached = loadCache();
  if (cached) renderCarousel(cached);

  fetch(CONFIG.mediaApiUrl + "?action=posters")
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (!data || !data.ok) throw new Error((data && data.error) || "Bad response");
      var fresh = mapApiPosters(data.posters);
      saveCache(fresh);
      renderCarousel(fresh);
    })
    .catch(function () {});
}

/* ─────────────────────────────────────────────────────
   PRAYER BOOKS (the "Prayer Books" section of parishioners.html; prayer-books.html only redirects there)
   Reads the book list straight from the Drive "Prayer Books" folder through
   the Media API (Code.gs, ?action=books). Each sub-folder = one section;
   each file = one book (file name = title, Drive "Description" = blurb,
   first page of a PDF = cover). Nothing to edit on the website itself.
   ───────────────────────────────────────────────────── */
function initPrayerBooks(rootId) {
  // rootId: the box to fill. The Parishioners page passes its own box and calls this when the section is opened.
  var root = document.getElementById(rootId || "booksRoot");
  if (!root || !CONFIG.mediaApiUrl) return;

  var CACHE_KEY = "ola_books_v1";
  var DEFAULT_NOTE = root.innerHTML;       // the static "coming soon" card
  var allSections = [];

  // "01 - Holy Qurbana_Malayalam.pdf" → "Holy Qurbana Malayalam"
  function bookTitle(name) {
    return String(name || "")
      .replace(/\.[a-z0-9]{2,5}$/i, "")
      .replace(/^\s*\d+\s*[-._)]*\s*(?=\D)/, "")
      .replace(/_+/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  function sectionTitle(name) {
    return String(name || "").replace(/^\s*\d+\s*[-._)]*\s*(?=\D)/, "").trim() || "Prayer Books";
  }
  function slug(t) { return "bk-" + String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function openUrl(b) { return "https://drive.google.com/file/d/" + encodeURIComponent(b.id) + "/view"; }
  function isGoogleDoc(b) { return /^application\/vnd\.google-apps\./.test(b.mime || ""); }
  function openLink(b) {
    return isGoogleDoc(b) ? "https://drive.google.com/open?id=" + encodeURIComponent(b.id) : openUrl(b);
  }
  function downloadLink(b) { return "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(b.id); }
  function typeLabel(b) {
    var m = b.mime || "";
    if (m === "application/pdf") return "PDF";
    if (/^audio\//.test(m)) return "Audio";
    if (/word|document/.test(m)) return "Document";
    if (/^image\//.test(m)) return "Image";
    return "";
  }

  function cardHtml(b) {
    var title = bookTitle(b.name);
    var thumb = "https://drive.google.com/thumbnail?id=" + encodeURIComponent(b.id) + "&sz=w400";
    var type = typeLabel(b);
    return '<article class="book-card" data-title="' + escapeHtml((title + " " + (b.desc || "")).toLowerCase()) + '">' +
      '<a class="book-thumb" href="' + openLink(b) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + escapeHtml(title) + '" tabindex="-1">' +
        '<img src="' + thumb + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'no-img\');this.remove()">' +
        '<span class="book-thumb-fallback" aria-hidden="true">&#10013;</span>' +
      '</a>' +
      '<div class="book-body">' +
        '<h3 class="book-title">' + escapeHtml(title) + '</h3>' +
        (type ? '<span class="book-type">' + type + '</span>' : '') +
        (b.desc ? '<p class="book-desc">' + escapeHtml(b.desc) + '</p>' : '') +
        '<div class="book-actions">' +
          '<a class="book-btn book-btn--primary" href="' + openLink(b) + '" target="_blank" rel="noopener noreferrer">Open</a>' +
          (isGoogleDoc(b) ? '' : '<a class="book-btn" href="' + downloadLink(b) + '" target="_blank" rel="noopener noreferrer">Download</a>') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function render(sections) {
    allSections = sections || [];
    var total = allSections.reduce(function (n, s) { return n + s.books.length; }, 0);
    if (!total) { root.innerHTML = DEFAULT_NOTE; return; }

    var chips = allSections.length > 1
      ? '<nav class="books-jump" aria-label="Jump to a section">' + allSections.map(function (s) {
          var t = sectionTitle(s.title);
          return '<a href="#' + slug(t) + '" data-jump="' + slug(t) + '">' + escapeHtml(t) + '</a>';
        }).join("") + '</nav>' : "";
    var search = total > 8
      ? '<div class="books-search"><label class="visually-hidden" for="booksFilter">Search prayer books</label>' +
        '<input id="booksFilter" type="search" placeholder="Search prayer books…" autocomplete="off"></div>' : "";

    root.innerHTML = chips + search + allSections.map(function (s) {
      var t = sectionTitle(s.title);
      return '<section class="books-section" id="' + slug(t) + '" aria-label="' + escapeHtml(t) + '">' +
        '<h3 class="books-section-title">' + escapeHtml(t) + '</h3>' +
        '<div class="book-grid">' + s.books.map(cardHtml).join("") + '</div>' +
      '</section>';
    }).join("") + '<p class="books-empty" hidden>No prayer books match your search.</p>';

    // jump chips scroll to the section without changing the page address (the Parishioners page uses the address for its sections)
    root.querySelectorAll(".books-jump a").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        var t = document.getElementById(a.getAttribute("data-jump"));
        if (!t) return;
        ev.preventDefault();
        t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    var input = root.querySelector("#booksFilter");
    if (input) input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      root.querySelectorAll(".books-section").forEach(function (sec) {
        var any = false;
        sec.querySelectorAll(".book-card").forEach(function (c) {
          var hit = !q || c.getAttribute("data-title").indexOf(q) !== -1;
          c.hidden = !hit; if (hit) { any = true; shown++; }
        });
        sec.hidden = !any;
      });
      root.querySelector(".books-empty").hidden = shown !== 0;
    });
  }

  // cache-then-network, like the other Drive-driven sections
  try {
    var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (c && c.length) render(c);
  } catch (e) {}

  fetch(CONFIG.mediaApiUrl + "?action=books")
    .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
    .then(function (data) {
      if (!data || !data.ok) throw new Error((data && data.error) || "Bad response");
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data.sections || [])); } catch (e) {}
      render(data.sections || []);
    })
    .catch(function () {});
}


/* ─────────────────────────────────────────────────────
   WHATSAPP JOIN REQUEST MODAL
   Intercepts the "WhatsApp group" link, shows a form,
   and submits the request as an email to the admin.
   ───────────────────────────────────────────────────── */
function initWhatsAppModal() {
  var trigger  = document.getElementById("waJoinLink");
  var modal    = document.getElementById("waModal");
  var backdrop = document.getElementById("waModalBackdrop");
  var closeBtn = document.getElementById("waModalClose");
  var form     = document.getElementById("waJoinForm");

  if (!trigger || !modal) return;

  var nameInput   = document.getElementById("waName");
  var mobileInput = document.getElementById("waMobile");
  var infoInput   = document.getElementById("waInfo");
  var nameErr     = document.getElementById("waNameErr");
  var mobileErr   = document.getElementById("waMobileErr");
  var infoErr     = document.getElementById("waInfoErr");

  // ── Open ──
  trigger.addEventListener("click", function (e) {
    e.preventDefault();
    openModal();
  });

  // ── Close ──
  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // ── Submit ──
  var statusEl  = document.getElementById("waStatus");
  var submitBtn = document.getElementById("waSubmit");
  var thanks    = document.getElementById("waThanks");
  var thanksBtn = document.getElementById("waThanksClose");
  var honeypot  = document.getElementById("waWebsite");

  if (thanksBtn) thanksBtn.addEventListener("click", closeModal);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var name   = nameInput.value.trim();
    var mobile = mobileInput.value.trim();
    var info   = infoInput.value.trim();

    // No web app configured: open the visitor's email app instead.
    if (!CONFIG.formsScriptUrl) {
      window.location.href = mailtoLink(name, mobile, info);
      closeModal();
      form.reset();
      return;
    }

    // Spam trap filled in: pretend it worked, send nothing.
    if (honeypot && honeypot.value) { showThanks(); return; }

    setSending(true);
    postToScript({ type: "whatsapp", name: name, mobile: mobile, about: info })
      .then(function () {
        form.reset();
        showThanks();
      })
      .catch(function () {
        showStatus(
          "Sorry, we couldn't send your request just now. Please try again, or ",
          { href: mailtoLink(name, mobile, info), text: "email us instead" }
        );
      })
      .then(function () { setSending(false); });
  });

  function mailtoLink(name, mobile, info) {
    return "mailto:" + CONFIG.email +
      "?subject=" + encodeURIComponent("WhatsApp Group Join Request — " + name) +
      "&body=" + encodeURIComponent(
        "Name: " + name + "\n" +
        "Mobile: " + mobile + "\n\n" +
        "About me & my family:\n" + info
      );
  }

  function postToScript(payload) {
    // Google's web apps don't send the headers a browser needs to let a web page READ
    // the reply, so this is a fire-and-forget POST ("no-cors"): the request is delivered
    // and saved by the script (row in the sheet + email to the parish), but the page can't
    // see the reply. Network failures and timeouts still show the error message.
    // text/plain keeps it a "simple" request (Apps Script can't answer CORS preflights).
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : null;
    return fetch(CONFIG.formsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: ctl ? ctl.signal : undefined
    }).then(function () {
      if (timer) clearTimeout(timer);
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function setSending(on) {
    submitBtn.disabled = on;
    submitBtn.textContent = on ? "Sending…" : "Send Request";
    if (on) hideStatus();
  }
  function showStatus(text, link) {
    statusEl.textContent = text;
    if (link) {
      var a = document.createElement("a");
      a.href = link.href; a.textContent = link.text;
      statusEl.appendChild(a);
      statusEl.appendChild(document.createTextNode("."));
    }
    statusEl.hidden = false;
  }
  function hideStatus() { statusEl.hidden = true; statusEl.textContent = ""; }
  function showThanks() {
    form.hidden = true;
    var head = modal.querySelector(".wa-modal-header");
    if (head) head.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  }
  function resetModalView() {
    form.hidden = false;
    var head = modal.querySelector(".wa-modal-header");
    if (head) head.hidden = false;
    thanks.hidden = true;
    hideStatus();
    setSending(false);
  }

  // ── Helpers ──
  function openModal() {
    resetModalView();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () { nameInput.focus(); }, 50);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    clearErrors();
    trigger.focus();
  }

  function validate() {
    var ok = true;
    if (!nameInput.value.trim()) {
      setError(nameInput, nameErr, true); ok = false;
    } else { setError(nameInput, nameErr, false); }

    if (!mobileInput.value.trim()) {
      setError(mobileInput, mobileErr, true); ok = false;
    } else { setError(mobileInput, mobileErr, false); }

    if (!infoInput.value.trim()) {
      setError(infoInput, infoErr, true); ok = false;
    } else { setError(infoInput, infoErr, false); }

    return ok;
  }

  function setError(field, errEl, show) {
    field.classList.toggle("invalid", show);
    errEl.classList.toggle("visible", show);
  }

  function clearErrors() {
    [nameInput, mobileInput, infoInput].forEach(function (f) {
      f.classList.remove("invalid");
    });
    [nameErr, mobileErr, infoErr].forEach(function (e) {
      e.classList.remove("visible");
    });
  }
}

/* ─────────────────────────────────────────────────────
   SHARED CSV PARSER (whole file)
   Handles quoted fields with commas, "" escaped quotes and
   line breaks inside a cell. Returns an array of rows.
   ───────────────────────────────────────────────────── */
function parseCSVRows(text) {
  var rows = [], row = [], cur = "", inQuote = false;
  text = String(text).replace(/^﻿/, "");
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQuote = false;
      } else cur += ch;
    } else if (ch === '"') {
      inQuote = true;
    } else if (ch === ",") {
      row.push(cur); cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); rows.push(row); row = []; cur = "";
    } else cur += ch;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

/* ─────────────────────────────────────────────────────
   SHARED CSV LINE PARSER
   Handles quoted fields that contain commas.
   ───────────────────────────────────────────────────── */
function parseCSVLine(line) {
  var cols = [], cur = "", inQuote = false;
  for (var i = 0; i < line.length; i++) {
    var ch = line[i];
    if (ch === '"')                  { inQuote = !inQuote; }
    else if (ch === ',' && !inQuote) { cols.push(cur); cur = ""; }
    else                             { cur += ch; }
  }
  cols.push(cur);
  return cols;
}

/* ─────────────────────────────────────────────────────
   CALENDAR EVENTS — shared fetch/cache, used by the home
   page's Upcoming Events list (initUpcoming, below) and the
   full month-grid calendar on calendar.html (initEvents).
   ─────────────────────────────────────────────────────
   Sheet format (row 1 = header, ignored):
     Column A: Date        (YYYY-MM-DD)
     Column B: Title
     Column C: Time        (e.g. "4:00 PM")
     Column D: Description
     Column E: Active      (Yes / No)
   ───────────────────────────────────────────────────── */
var EVENTS_CACHE_KEY = "ola_events_cal_v2";

function loadEventsCache() { try { var c = localStorage.getItem(EVENTS_CACHE_KEY); return c ? JSON.parse(c) : null; } catch (e) { return null; } }
function saveEventsCache(d) { try { localStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(d)); } catch (e) {} }

function parseEventsCSV(csv) {
  // parseCSVRows() understands line breaks inside a quoted cell, so a multi-line
  // Description no longer breaks the row (the old line-by-line split dropped such events).
  var rows = parseCSVRows(csv);
  var list = [];
  // "Show on Home" column (WebAdmin > Events): an event is listed in the home page's Upcoming Events
  // ONLY when this says Yes. Blank or No = calendar page only. The calendar page ignores the column.
  // Found by heading, not position.
  var homeIdx = -1;
  (rows[0] || []).forEach(function (h, k) { if (homeIdx < 0 && String(h).toLowerCase().replace(/[^a-z0-9]/g, "") === "showonhome") homeIdx = k; });
  for (var i = 1; i < rows.length; i++) {
    var cols   = rows[i];
    var date   = (cols[0] || "").trim();
    var title  = (cols[1] || "").trim();
    var time   = (cols[2] || "").trim();
    var desc   = (cols[3] || "").replace(/\r\n?/g, "\n").trim();
    var active = (cols[4] || "").trim().toLowerCase();
    var home   = homeIdx >= 0 && /^(yes|y|true|1)$/i.test((cols[homeIdx] || "").trim());
    if (date && title && active === "yes") list.push({ date: date, title: title, time: time, desc: desc, home: home });
  }
  return list;
}

// onData(list) is called once with the cached copy (if any) and again once
// fresh data arrives — same cache-then-network pattern used elsewhere on
// this site (announcements, posters, mass times).
function loadEventsList(onData) {
  if (!CONFIG.eventsSheetUrl) return;
  var cached = loadEventsCache();
  if (cached) onData(cached);
  fetch(CONFIG.eventsSheetUrl)
    .then(function (res) { return res.text(); })
    .then(function (csv) { var fresh = parseEventsCSV(csv); saveEventsCache(fresh); onData(fresh); })
    .catch(function () {});
}

/* ─────────────────────────────────────────────────────
   MASS OFFERINGS — who is offering the Holy Mass on a date.
   Source: the "Mass Offerings" tab of the WebAdmin sheet, published as CSV
   (CONFIG.massOfferingsSheetUrl). The admin app keeps that tab up to date when a
   request is approved or taken back; it holds only the date and the name to show
   (never the intention). Columns: Date | Name | Source.
   Shown in the calendar day popup under the Holy Mass event of that date —
   deliberately NOT in the home page's Upcoming Events list.
   ───────────────────────────────────────────────────── */
var OFFERINGS_CACHE_KEY = "ola_mass_offerings_v1";

function parseOfferingsCSV(csv) {
  var map = {};
  parseSheetObjects(csv).forEach(function (r) {
    var date = String(r.date || "").trim(), name = String(r.name || "").trim();
    var active = String(r.active == null ? "yes" : r.active).trim().toLowerCase();
    if (!date || !name || active === "no") return;
    (map[date] = map[date] || []).push(name);
  });
  return map;
}

// onData(map) gets the cached copy first (if any), then the fresh copy.
function loadMassOfferings(onData) {
  if (!CONFIG.massOfferingsSheetUrl) {
    // Feature switched off: also wipe any copy a visitor's browser saved earlier, so no names linger.
    try { localStorage.removeItem(OFFERINGS_CACHE_KEY); } catch (e) {}
    return;
  }
  try { var c = localStorage.getItem(OFFERINGS_CACHE_KEY); if (c) onData(JSON.parse(c)); } catch (e) {}
  fetch(CONFIG.massOfferingsSheetUrl)
    .then(function (res) { return res.text(); })
    .then(function (csv) {
      var fresh = parseOfferingsCSV(csv);
      try { localStorage.setItem(OFFERINGS_CACHE_KEY, JSON.stringify(fresh)); } catch (e) {}
      onData(fresh);
    })
    .catch(function () {});
}

/* ─────────────────────────────────────────────────────
   LITURGY DATA — the shared public repo ola-smcm-dev/liturgy-data
   (https://github.com/ola-smcm-dev/liturgy-data, served by GitHub Pages).

   Since 2026-11 the day-by-day readings, seasons, feast days and days
   of obligation come from there instead of the Google Sheet / Apps
   Script. A robot in that repo reads each new Panchangam when the
   Liturgy Commission publishes it, checks it, and publishes it; the
   TV/projector Qurbana app reads the same files.
     index.json            years available, coverage, season names
     days/<year>.json      one record per date
     data/feast-rules.json fixed + movable feast days (rule engine below)
   Network first (8 s), this browser's last good copy if the network
   fails. While LITURGY_LEGACY_FALLBACK is true, a date the repo does
   not have is still tried against the old Google Sheet pipeline
   (remove the flag once the new data has proven itself).
   All text from the repo is shown with textContent / escapeHtml.
   ───────────────────────────────────────────────────── */
var LITURGY_BASE = "https://ola-smcm-dev.github.io/liturgy-data/";
var LITURGY_CACHE_PREFIX = "ola_lit_v1_";
var LITURGY_TIMEOUT_MS = 8000;
var LITURGY_LEGACY_FALLBACK = true;
var liturgyMem_ = {};
var liturgyRefreshing_ = {};

function liturgyReadCache_(path) {
  try { return JSON.parse(localStorage.getItem(LITURGY_CACHE_PREFIX + path) || "null"); } catch (e) { return null; }
}

// cb(json | null). Concurrent requests for one path share a single fetch; a failure is not remembered (next call retries).
// swr = true: answer at once from this browser's copy when there is one, and refresh it in the background.
function liturgyGet_(path, cb, swr) {
  var m = liturgyMem_[path];
  if (m && m.done) { cb(m.data); return; }
  if (swr) {
    var cached = liturgyReadCache_(path);
    if (cached) {
      cb(cached);
      if (!liturgyRefreshing_[path]) {
        liturgyRefreshing_[path] = true;
        fetchReadingsJson_(LITURGY_BASE + path, LITURGY_TIMEOUT_MS)
          .then(function (data) { try { localStorage.setItem(LITURGY_CACHE_PREFIX + path, JSON.stringify(data)); } catch (e) {} })
          .catch(function () {});
      }
      return;
    }
  }
  if (m) { m.waiting.push(cb); return; }
  m = liturgyMem_[path] = { waiting: [cb], done: false, data: null };
  function finish(data) {
    var w = m.waiting; m.waiting = []; m.done = !!data; m.data = data;
    if (!data) delete liturgyMem_[path];
    w.forEach(function (f) { f(data); });
  }
  fetchReadingsJson_(LITURGY_BASE + path, LITURGY_TIMEOUT_MS)
    .then(function (data) {
      try { localStorage.setItem(LITURGY_CACHE_PREFIX + path, JSON.stringify(data)); } catch (e) {}
      finish(data);
    })
    .catch(function () { finish(liturgyReadCache_(path)); });
}

// cb(daysMap | null, index | null) for a calendar year
function liturgyYear_(year, cb) {
  liturgyGet_("index.json", function (index) {
    var info = index && index.years && index.years[String(year)];
    if (!info || !/^days\/\d{4}\.json$/.test(info.file || "")) { cb(null, index || null); return; }
    liturgyGet_(info.file, function (yr) { cb(yr && yr.days ? yr.days : null, index); });
  });
}

// cb(daysMap | null) - the Malayalam layer (days-ml/<year>.json) for a calendar year; loaded only when a visitor asks for Malayalam
function liturgyYearMl_(year, cb) {
  liturgyGet_("index.json", function (index) {
    var info = index && index.malayalam && index.malayalam.years && index.malayalam.years[String(year)];
    if (!info || !/^days-ml\/\d{4}\.json$/.test(info.file || "")) { cb(null, index || null); return; }
    liturgyGet_(info.file, function (yr) { cb(yr && yr.days ? yr.days : null, index); });
  });
}

// Words on the card in Malayalam (the card's own wording - not data from the repo). DRAFT: to be proofread by a Malayalam reader.
var LITURGY_ML_UI_ = {
  reading: "\u0d35\u0d3e\u0d2f\u0d28",                                  // വായന
  slots: { Law: "\u0d28\u0d3f\u0d2f\u0d2e\u0d02", Prophets: "\u0d2a\u0d4d\u0d30\u0d35\u0d3e\u0d1a\u0d15\u0d7c",   // നിയമം, പ്രവാചകർ
           Epistle: "\u0d32\u0d47\u0d16\u0d28\u0d02", Gospel: "\u0d38\u0d41\u0d35\u0d3f\u0d36\u0d47\u0d37\u0d02" },       // ലേഖനം, സുവിശേഷം
  obligation: "\u0d15\u0d1f\u0d2e\u0d41\u0d33\u0d4d\u0d33 \u0d26\u0d3f\u0d35\u0d38\u0d02"                 // കടമുള്ള ദിവസം (the repo's index.json has the same wording)
};

// A group has 4 readings on Sundays/major feasts (Law, Prophets, Epistle, Gospel), 2 on weekdays (Epistle, Gospel),
// 3 on Passion Friday (Law, Epistle, Gospel); any other count is shown as plain "Reading N".
var LITURGY_SLOTS_ = { 2: ["Epistle", "Gospel"], 3: ["Law", "Epistle", "Gospel"], 4: ["Law", "Prophets", "Epistle", "Gospel"] };
var LITURGY_TRIVIA_SPLIT_ = /(?=death anniversary of|patron[’']?s day of|episcopal ordination of)/i;
var LITURGY_TRIVIA_START_ = /^\s*(?:death anniversary of|patron[’']?s day of|episcopal ordination of)/i;

// Background trivia the parish does not want on the page (anniversaries, patron's days, ordinations) is dropped; the rest is kept.
function liturgyCleanNotes_(notes) {
  var blob = (notes || []).join(" ").replace(/\s+/g, " ").trim();
  if (!blob) return "";
  return blob.split(LITURGY_TRIVIA_SPLIT_)
    .filter(function (seg) { return seg && !LITURGY_TRIVIA_START_.test(seg); })
    .join(" ").replace(/\s+/g, " ").trim();
}

// Repo day record -> the shape the reading card renders: {season, entries:[{celebration, important, readings:[{slot,ref,title}], notes}]}
function liturgyToCardData_(rec, index) {
  if (!rec || !rec.celebrations || !rec.celebrations.length) return null;
  var sk = index && index.seasons && index.seasons[rec.season];
  var entries = rec.celebrations.map(function (c) {
    var rd = c.readings || [], slots = LITURGY_SLOTS_[rd.length] || [];
    return {
      celebration: c.label || "Celebration",
      important: /day of obligation|important/i.test((c.notes || []).join(" ")),
      readings: rd.map(function (r, i) { return { slot: slots[i] || "", ref: r.ref || "", title: r.title || "" }; }),
      notes: liturgyCleanNotes_(c.notes)
    };
  });
  if (rec.check) {
    // the robot could not read this day's page layout with full confidence
    entries[0].notes = (entries[0].notes ? entries[0].notes + " " : "") + "Please also check the Liturgy Commission’s website for this day.";
  }
  return { season: sk ? sk.en : "", entries: entries };
}

/* ─────────────────────────────────────────────────────
   SYRO MALABAR DAILY READINGS — shared card controller.

   Sources data from the Panchangam-derived Google Sheet via its
   own standalone Apps Script (ReadingsLookup.gs) — NOT SyroCalendar
   — so it works for any date in the sheet's range, not just today.
   Used both by the home page's "Today's Reading" card (initHomeReading,
   always loads today's date, no further interaction) and by
   calendar.html's day-popup (initEvents, loads whatever date the
   visitor clicks) — same markup, same rendering logic, one
   implementation shared between the two call sites.
   ───────────────────────────────────────────────────── */
var READINGS_URL = "https://script.google.com/macros/s/AKfycbzFOCM_Ze5FPT0qlbzywP7lYL5Lsec3-RB6JaHN3jH4vF6P3-nUc1fnMooAx63VfjgF/exec";
var READING_SLOT_LABELS = { Law: "Law", Prophets: "Prophets", Epistle: "Epistle", Gospel: "Gospel" };
var READINGS_FETCH_TIMEOUT_MS = 10000; // Apps Script can be slow on a cold start — don't hang forever

/**
 * fetch() with a hard timeout (Apps Script cold-starts and un-cached lookups
 * can take a while) so a slow response shows the "couldn't load" fallback
 * instead of leaving the "Loading readings…" status stuck indefinitely.
 */
function fetchReadingsJson_(url, timeoutMs) {
  return new Promise(function (resolve, reject) {
    var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
      reject(new Error("readings fetch timed out"));
    }, timeoutMs);

    fetch(url, controller ? { signal: controller.signal } : undefined)
      .then(function (res) {
        clearTimeout(timer);
        if (timedOut) return; // already rejected
        if (!res.ok) throw new Error("bad status " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!timedOut) resolve(data);
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (!timedOut) reject(err);
      });
  });
}

function createReadingCard(els) {
  if (!els.card) return { load: function () {} };

  var cache      = {};
  var reqSeq     = 0;   // guards against a slow earlier fetch overwriting a later render
  var entries    = [];
  var activeTab  = 0;
  var activeLang = "en";
  var seasonEn   = "";
  var currentDate = null;
  var mlRec      = null;    // Malayalam record of currentDate (days-ml)
  var mlObligation = LITURGY_ML_UI_.obligation;
  var mlState    = "idle";  // idle | loading | ready | none   (for currentDate)

  function showStatus(msg) {
    els.card.hidden = true;
    if (els.fallback) els.fallback.hidden = true;
    els.status.hidden = false;
    els.status.textContent = msg;
  }

  function showFallback() {
    els.card.hidden = true;
    els.status.hidden = true;
    if (els.fallback) els.fallback.hidden = false;
  }

  function mlCelebration(entryIdx) {
    var c = mlRec && mlRec.celebrations && mlRec.celebrations[entryIdx];
    return c || null;
  }

  // Labels on the celebration tabs follow the chosen language (English where there is no Malayalam yet)
  function setTabLabels() {
    if (!els.tabs) return;
    els.tabs.querySelectorAll(".rd-tab-btn").forEach(function (b, i) {
      var c = activeLang === "ml" && mlState === "ready" ? mlCelebration(i) : null;
      var en = entries[i] ? (entries[i].celebration || "Celebration") : "";
      b.textContent = (c && c.label) ? c.label : en;
      if (c && c.label) b.setAttribute("lang", "ml"); else b.removeAttribute("lang");
    });
  }

  // A day with ONE celebration has no tabs, so its name (e.g. "Second Sunday of Dedication of the Church") is shown as a heading line
  var titleEl = null;
  function setTitle(mlReady) {
    if (!els.tabs || !els.tabs.parentNode) return;
    if (!titleEl) {
      titleEl = document.createElement("p");
      titleEl.className = "rd-celeb-title";
      titleEl.style.cssText = "margin:.1rem 0 .7rem;font-weight:700;font-size:1.02rem;line-height:1.35;color:var(--navy)";
      els.tabs.parentNode.insertBefore(titleEl, els.tabs);
    }
    if (entries.length !== 1) { titleEl.hidden = true; return; }
    var c = mlReady ? mlCelebration(0) : null;
    var text = (c && c.label) ? c.label : (entries[0].celebration || "");
    titleEl.textContent = text;
    if (c && c.label) titleEl.setAttribute("lang", "ml"); else titleEl.removeAttribute("lang");
    titleEl.hidden = !text;
  }

  function ensureMl() {
    if (mlState !== "idle" || !currentDate) return;
    mlState = "loading";
    var date = currentDate;
    liturgyYearMl_(+date.slice(0, 4), function (days, index) {
      if (date !== currentDate) return;                 // the visitor moved to another date meanwhile
      var rec = days && days[date];
      if (index && index.malayalam && index.malayalam.obligation) mlObligation = index.malayalam.obligation;
      if (rec && rec.celebrations && rec.celebrations.length === entries.length) { mlRec = rec; mlState = "ready"; }
      else { mlRec = null; mlState = "none"; }
      if (activeLang === "ml") renderBody();
    });
  }

  function renderBody() {
    var entry = entries[activeTab];
    if (!entry) return;
    var ml = activeLang === "ml";

    if (ml && mlState === "idle") ensureMl();
    var mlReady = ml && mlState === "ready";

    els.season.hidden = false;
    els.season.textContent = mlReady && mlRec.season ? mlRec.season : (seasonEn ? "Season of " + seasonEn : "");
    if (mlReady && mlRec.season) els.season.setAttribute("lang", "ml"); else els.season.removeAttribute("lang");
    els.badge.hidden = !entry.important;
    els.badge.textContent = mlReady ? mlObligation : "Day of Obligation";
    if (mlReady) els.badge.setAttribute("lang", "ml"); else els.badge.removeAttribute("lang");
    els.tabs.hidden = entries.length <= 1;
    setTabLabels();
    setTitle(mlReady);
    updateTabsFade();

    if (ml && !mlReady) {
      // still loading, or this date has no Malayalam data: say so instead of showing English under a Malayalam button
      els.body.innerHTML = '<p class="rd-ml-soon">' + (mlState === "none"
        ? 'Malayalam readings are not available for this date right now.' : 'Loading Malayalam readings\u2026') + '</p>';
      els.notes.hidden = true;
      return;
    }

    var mc = mlReady ? mlCelebration(activeTab) : null;
    var readings = entry.readings || [];
    els.body.innerHTML = readings.map(function (r, i) {
      var slotName = READING_SLOT_LABELS[r.slot] || r.slot;
      var mr = mc && mc.readings && mc.readings[i];
      if (mlReady && mr && mr.full) {
        // Malayalam: full book names like the English card; the bracketed longer version as the Commission prints it. No titles (not in the Malayalam data).
        var mlSlot = LITURGY_ML_UI_.slots[r.slot] || "";
        var mlLabel = LITURGY_ML_UI_.reading + " " + (i + 1) + (mlSlot ? " (" + mlSlot + ")" : "");
        return '<div class="rd-row">' +
          '<span class="rd-row-label" lang="ml">' + escapeHtml(mlLabel) + '</span>' +
          '<span class="rd-row-text" lang="ml"><strong>' + escapeHtml(mr.full + (mr.longer ? " (" + mr.longer + ")" : "")) + '</strong></span></div>';
      }
      var label = "Reading " + (i + 1) + (slotName ? " (" + slotName + ")" : "");
      return '<div class="rd-row">' +
        '<span class="rd-row-label">' + escapeHtml(label) + '</span>' +
        '<span class="rd-row-text"><strong>' + escapeHtml(expandBookNames(r.ref || "")) + '</strong>' +
        (!mlReady && r.title ? '<span>' + escapeHtml(r.title) + '</span>' : '') +
        '</span></div>';
    }).join("");

    if (entry.notes && !mlReady) {
      els.notes.hidden = false;
      els.notes.textContent = "Note: " + entry.notes;
    } else {
      els.notes.hidden = true;
    }
  }

  function render(data, mySeq) {
    if (mySeq !== reqSeq) return; // a newer load happened while this was in flight

    if (!data || !data.entries || !data.entries.length) {
      showFallback();
      return;
    }

    entries    = data.entries;
    activeTab  = 0;
    seasonEn   = data.season || "";
    if (els.langToggle) {
      els.langToggle.querySelectorAll(".rd-lang-btn").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.lang === activeLang);
      });
    }

    els.status.hidden = true;
    if (els.fallback) els.fallback.hidden = true;
    els.card.hidden = false;

    els.season.textContent = seasonEn ? "Season of " + seasonEn : "";

    els.tabs.innerHTML = "";
    if (entries.length > 1) {
      els.tabs.hidden = false;
      els.tabs.classList.toggle("rd-tabs--two", entries.length === 2);   // two celebrations share the row, names wrap if needed
      entries.forEach(function (entry, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rd-tab-btn" + (i === 0 ? " is-active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
        btn.textContent = entry.celebration || "Celebration";
        btn.addEventListener("click", function () {
          activeTab = i;
          els.tabs.querySelectorAll(".rd-tab-btn").forEach(function (b, bi) {
            b.classList.toggle("is-active", bi === i);
            b.setAttribute("aria-selected", bi === i ? "true" : "false");
          });
          renderBody();
        });
        els.tabs.appendChild(btn);
      });
      updateTabsFade();
    } else {
      els.tabs.hidden = true;
    }

    renderBody();
  }

  // Soft fade on the right edge of the celebration row while more tabs are off-screen to the swipe side
  function updateTabsFade() {
    var t = els.tabs;
    if (!t || t.hidden) return;
    var more = t.scrollWidth > t.clientWidth + 2;
    t.classList.toggle("has-more", more);
    t.classList.toggle("at-end", more && t.scrollLeft + t.clientWidth >= t.scrollWidth - 2);
  }
  if (els.tabs) {
    els.tabs.addEventListener("scroll", updateTabsFade);
    window.addEventListener("resize", updateTabsFade);
  }

  function load(dateStr) {
    var mySeq = ++reqSeq;
    currentDate = dateStr; mlRec = null; mlState = "idle";
    showStatus("Loading readings…");

    if (cache[dateStr]) {
      render(cache[dateStr], mySeq);
      return;
    }

    // Repo data first; the old Google Sheet pipeline only for a date the repo does not have (or if the repo cannot be reached).
    liturgyYear_(+dateStr.slice(0, 4), function (days, index) {
      if (mySeq !== reqSeq) return;
      var data = days && days[dateStr] ? liturgyToCardData_(days[dateStr], index) : null;
      if (data) {
        cache[dateStr] = data;
        render(data, mySeq);
      } else if (LITURGY_LEGACY_FALLBACK) {
        loadLegacy(dateStr, mySeq);
      } else {
        showFallback();
      }
    });
  }

  function loadLegacy(dateStr, mySeq) {
    var url = READINGS_URL + "?date=" + encodeURIComponent(dateStr);

    fetchReadingsJson_(url, READINGS_FETCH_TIMEOUT_MS)
      .catch(function () {
        // One retry after a short pause — a timeout is most often a slow/
        // cold-starting Apps Script response, and a second attempt usually
        // lands fine (especially once it's cached server-side).
        return new Promise(function (resolve) { setTimeout(resolve, 800); })
          .then(function () { return fetchReadingsJson_(url, READINGS_FETCH_TIMEOUT_MS); });
      })
      .then(function (data) {
        if (mySeq !== reqSeq) return;
        cache[dateStr] = data;
        render(data, mySeq);
      })
      .catch(function () {
        if (mySeq !== reqSeq) return;
        showFallback();
      });
  }

  if (els.langToggle) {
    els.langToggle.querySelectorAll(".rd-lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeLang = btn.dataset.lang;
        els.langToggle.querySelectorAll(".rd-lang-btn").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderBody();
      });
    });
  }

  return { load: load };
}

/* ─────────────────────────────────────────────────────
   HOME PAGE — Daily Readings, with a date picker
   (index.html only — this is now the ONLY place the reading card
   lives on the site; calendar.html's day-popup had its own copy
   of #rdCard/#rdSeason/etc. until 2026-09-30, when it was removed
   so the feature isn't duplicated across two pages. The #calGrid
   guard below is kept as a defensive no-op in case this script
   ever runs on a page that still has stale reading-card markup.)
   ───────────────────────────────────────────────────── */
function initHomeReading() {
  if (document.getElementById("calGrid")) return; // calendar.html no longer has #rdCard at all

  var card = document.getElementById("rdCard");
  if (!card) return;

  var picker   = document.getElementById("rdDatePicker");
  var todayBtn = document.getElementById("rdTodayBtn");

  var readingCard = createReadingCard({
    card:       card,
    season:     document.getElementById("rdSeason"),
    badge:      document.getElementById("rdBadge"),
    langToggle: document.getElementById("rdLangToggle"),
    tabs:       document.getElementById("rdTabs"),
    body:       document.getElementById("rdBody"),
    notes:      document.getElementById("rdNotes"),
    status:     document.getElementById("rdStatus"),
    fallback:   document.getElementById("rdFallback")
  });

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function todayStr() {
    var t = new Date();
    return t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
  }

  var initial = todayStr();
  if (picker) picker.value = initial;
  readingCard.load(initial);

  if (picker) {
    picker.addEventListener("change", function () {
      if (picker.value) readingCard.load(picker.value);
    });
  }
  if (todayBtn) {
    todayBtn.addEventListener("click", function () {
      var t = todayStr();
      if (picker) picker.value = t;
      readingCard.load(t);
    });
  }
}

/* ─────────────────────────────────────────────────────
   HOME PAGE — Upcoming Events (next 5 events, any category)
   ───────────────────────────────────────────────────── */
function initUpcoming() {
  var list  = document.getElementById("upList");
  var empty = document.getElementById("upEmpty");
  if (!list) return;

  // The next 10 events are loaded; 5 show at a time, and a small arrow
  // button below the list flips between events 1–5 and 6–10.
  var PAGE_SIZE = 5, MAX_EVENTS = 10;
  var pager     = document.getElementById("upPager");
  var pagerBtn  = document.getElementById("upPagerBtn");
  var pagerText = document.getElementById("upPagerText");
  var pagerArrow = document.getElementById("upPagerArrow");
  var upcoming  = [];
  var page      = 0;

  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function renderPage() {
    var pages = Math.ceil(upcoming.length / PAGE_SIZE);
    if (page > pages - 1) page = Math.max(0, pages - 1);   // fresh data may have fewer events than before

    if (!upcoming.length) {
      list.innerHTML = "";
      empty.hidden = false;
      if (pager) pager.hidden = true;
      return;
    }
    empty.hidden = true;
    list.innerHTML = upcoming.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE).map(function (ev) {
      var d = new Date(ev.date + "T00:00:00");
      return '<li class="up-item">' +
        '<div class="up-date"><span class="mon">' + MON[d.getMonth()] + '</span><span class="day">' + pad(d.getDate()) + '</span></div>' +
        '<div><div class="up-title">' + escapeHtml(ev.title) + '</div>' +
        (ev.time ? '<div class="up-sub">' + escapeHtml(ev.time) + '</div>' : '') +
        '</div></li>';
    }).join("");

    if (pager) {
      pager.hidden = pages < 2;     // 5 events or fewer: nothing to page through
      var onLast = page >= pages - 1;
      if (pagerText)  pagerText.textContent = onLast ? "Back to the first 5" : "Next 5 events";
      if (pagerArrow) pagerArrow.innerHTML  = onLast ? "&#9650;" : "&#9660;";   // ▲ / ▼
      if (pagerBtn)   pagerBtn.setAttribute("aria-label", onLast ? "Show the first 5 events" : "Show the next 5 events");
    }
  }

  if (pagerBtn) {
    pagerBtn.addEventListener("click", function () {
      var pages = Math.ceil(upcoming.length / PAGE_SIZE);
      page = (page + 1) % Math.max(pages, 1);
      renderPage();
    });
  }

  function render(all) {
    var today    = new Date();
    var todayStr = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
    upcoming = all
      .filter(function (ev) { return ev.date >= todayStr && ev.home === true; })   // only events marked Show on Home = Yes (the weekly Qurbana / CCD stay calendar-only)
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
      .slice(0, MAX_EVENTS);
    renderPage();
  }

  loadEventsList(render);
}

/* ─────────────────────────────────────────────────────
   CALENDAR PAGE — full month grid + day-detail popup
   (calendar.html only; a plain `if (!grid) return` keeps
   this a no-op on every other page)
   ───────────────────────────────────────────────────── */
function initEvents() {
  var grid       = document.getElementById("calGrid");
  var monthLabel = document.getElementById("calMonthLabel");
  var prevBtn    = document.getElementById("calPrev");
  var nextBtn    = document.getElementById("calNext");
  var detail     = document.getElementById("calDetail");
  var detailDate = document.getElementById("calDetailDate");
  var detailEvts = document.getElementById("calDetailEvents");
  var closeBtn   = document.getElementById("calDetailClose");

  if (!grid) return;

  // Daily Scripture readings used to have their own card here too (added
  // 2026-09-29) — moved to be home-page-only, with a date picker, on
  // 2026-09-30 (see initHomeReading()) rather than duplicating the reading
  // card as a second, separate instance on this page. This page just shows
  // parish events; for a given day's readings, visit the home page.

  // Feast days / days of obligation come from the "SyroMalabarDates" sheet
  // (see the FEAST DAYS section below). They mark the month grid and are
  // listed under it. This replaced the hand-typed IMPORTANT_DATES list.
  var feasts = createFeastStore();
  var feastEls = {
    box:   document.getElementById("calFeasts"),
    title: document.getElementById("calFeastsTitle"),
    list:  document.getElementById("calFeastsList"),
    none:  document.getElementById("calFeastsNone")
  };

  var today     = new Date();
  var viewYear  = today.getFullYear();
  var viewMonth = today.getMonth();
  var eventsMap = {};
  var offerMap  = {};   // date -> [names] offering the Holy Mass (from the Mass Offerings tab)

  var DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  // The published Panchangam (liturgy-data repo) for each year that is viewed: it overrides the rule engine for the dates it covers
  var feastYearAsked = {};
  function ensureFeastYear(y) {
    if (feastYearAsked[y]) return;
    feastYearAsked[y] = true;
    liturgyYear_(y, function (days) { if (days) { feasts.setDays(days); renderCalendar(); } });
  }

  // ── Render calendar grid ──
  function renderCalendar() {
    ensureFeastYear(viewYear);
    var firstDay    = new Date(viewYear, viewMonth, 1).getDay();
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    monthLabel.textContent = MONTHS[viewMonth] + " " + viewYear;

    var html = "";
    DAYS.forEach(function (d) {
      html += '<div class="cal-day-header">' + d + '</div>';
    });
    for (var i = 0; i < firstDay; i++) {
      html += '<div class="cal-day cal-day--empty"></div>';
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var dateStr = viewYear + "-" + pad(viewMonth + 1) + "-" + pad(day);
      var isToday = viewYear === today.getFullYear() && viewMonth === today.getMonth() && day === today.getDate();
      var evts    = eventsMap[dateStr] || [];
      var dayFeasts   = feasts.on(dateStr);
      var isFeast     = dayFeasts.length > 0;
      var isImportant = dayFeasts.some(function (f) { return f.obligation; });
      var cls     = "cal-day" + (isToday ? " cal-day--today" : "") + (evts.length ? " cal-day--has-events" : "") + (isFeast ? " cal-day--feast" : "") + (isImportant ? " cal-day--important" : "");
      var ariaLbl = MONTHS[viewMonth] + " " + day + (evts.length ? ", " + evts.length + " event" + (evts.length > 1 ? "s" : "") : "") + (isFeast ? ", feast day: " + dayFeasts.map(function (f) { return f.title; }).join("; ") : "") + (isImportant ? ", day of obligation" : "");

      html += '<div class="' + cls + '" data-date="' + dateStr + '" role="button" tabindex="0" aria-label="' + ariaLbl + '">';
      html += '<span class="cal-day-num">' + day + '</span>';
      evts.slice(0, 2).forEach(function (ev) {
        html += '<span class="cal-event-pill">' + escapeHtml(ev.title) + '</span>';
      });
      if (evts.length > 2) html += '<span class="cal-event-more">+' + (evts.length - 2) + '</span>';
      html += '</div>';
    }

    grid.innerHTML = html;
    renderFeastList();
    grid.querySelectorAll(".cal-day[data-date]").forEach(function (cell) {
      cell.addEventListener("click", function () { openDay(cell.dataset.date); });
      cell.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDay(cell.dataset.date); }
      });
    });
  }

  // ── Feast days of the month shown, listed under the grid ──
  function renderFeastList() {
    if (!feastEls.box) return;
    if (!feasts.count()) { feastEls.box.hidden = true; return; }   // sheet not loaded (or empty): show nothing
    var items = [], daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (var day = 1; day <= daysInMonth; day++) {
      feasts.on(viewYear + "-" + pad(viewMonth + 1) + "-" + pad(day)).forEach(function (f) { items.push(f); });
    }
    if (feastEls.title) feastEls.title.textContent = "Feast Days in " + MONTHS[viewMonth];
    feastEls.list.innerHTML = items.map(feastItemHtml_).join("");
    if (feastEls.none) feastEls.none.hidden = items.length > 0;
    feastEls.box.hidden = false;
  }

  // ── Open day detail panel ──
  function openDay(dateStr) {
    var d     = new Date(dateStr + "T00:00:00");
    detailDate.textContent = MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();

    // Feast days (from the SyroMalabarDates sheet)
    var feastHtml = feasts.on(dateStr).map(function (f) {
      return '<div class="cal-detail-feast' + (f.obligation ? ' cal-detail-feast--obligation' : '') + '">' +
        '<span class="cal-detail-feast-label">' + (f.obligation ? 'Day of Obligation' : 'Feast Day') + '</span> ' +
        escapeHtml(f.title) + '</div>';
    }).join("");

    // Parish events. The names offering the Holy Mass go under the Holy Mass / Qurbana
    // event of that date (or on a line of their own if that date has no such event).
    var evts   = eventsMap[dateStr] || [];
    var offers = offerMap[dateStr] || [];
    var massAt = -1;
    if (offers.length) {
      for (var k = 0; k < evts.length; k++) {
        if (/qurbana|holy mass/i.test(evts[k].title)) { massAt = k; break; }
      }
    }
    function offeredHtml() {
      return '<div class="cal-detail-offered"><span class="cal-detail-offered-label">Mass offered by</span>' +
        offers.map(function (n) { return '<span class="cal-detail-offered-name">' + escapeHtml(n) + '</span>'; }).join("") +
        '</div>';
    }
    var evHtml = evts.map(function (ev, idx) {
      return '<div class="cal-detail-event">' +
        (ev.time ? '<span class="cal-detail-event-time">' + escapeHtml(ev.time) + '</span>' : '') +
        '<span class="cal-detail-event-title">' + escapeHtml(ev.title) + '</span>' +
        (ev.desc ? '<p class="cal-detail-event-desc">' + escapeHtml(ev.desc) + '</p>' : '') +
        (idx === massAt ? offeredHtml() : '') +
        '</div>';
    }).join("");
    if (offers.length && massAt < 0) {
      evHtml += '<div class="cal-detail-event"><span class="cal-detail-event-title">Holy Mass</span>' + offeredHtml() + '</div>';
    }
    detailEvts.innerHTML = feastHtml + (evHtml || '<p class="cal-detail-none">No parish events scheduled.</p>');

    detail.hidden = false;
    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ── Controls ──
  if (closeBtn) closeBtn.addEventListener("click", function () { detail.hidden = true; });

  if (prevBtn) prevBtn.addEventListener("click", function () {
    if (--viewMonth < 0) { viewMonth = 11; viewYear--; }
    detail.hidden = true; renderCalendar();
  });
  if (nextBtn) nextBtn.addEventListener("click", function () {
    if (++viewMonth > 11) { viewMonth = 0; viewYear++; }
    detail.hidden = true; renderCalendar();
  });

  function buildMap(list) {
    eventsMap = {};
    list.forEach(function (ev) {
      if (!eventsMap[ev.date]) eventsMap[ev.date] = [];
      eventsMap[ev.date].push(ev);
    });
    renderCalendar();
  }

  // Initial render (no events yet), then fill in events and feast days as they load
  renderCalendar();
  loadEventsList(buildMap);
  loadMassOfferings(function (m) { offerMap = m; });
  loadFeastRows(function (rows) { feasts.setRows(rows); renderCalendar(); });
}

/* ─────────────────────────────────────────────────────
   SHEET → OBJECTS
   Turns a published CSV into a list of objects keyed by the
   header text (lower-case, letters and digits only), so the
   order of the columns in the sheet does not matter.
   ───────────────────────────────────────────────────── */
function sheetKey(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]/g, "");
}
function parseSheetObjects(text) {
  var rows = parseCSVRows(text);
  if (!rows.length) return [];
  var head = rows[0].map(sheetKey), out = [];
  for (var i = 1; i < rows.length; i++) {
    var obj = {}, any = false;
    for (var c = 0; c < head.length; c++) {
      var v = rows[i][c] == null ? "" : String(rows[i][c]);
      if (head[c]) obj[head[c]] = v;
      if (v.trim() !== "") any = true;
    }
    if (any) out.push(obj);
  }
  return out;
}

/* ─────────────────────────────────────────────────────
   SITE SETTINGS — phone, email and registration links
   from the "Settings" tab of the WebAdmin sheet
   ─────────────────────────────────────────────────────
   Whatever is in CONFIG stays as the fallback. A value in the
   sheet replaces it everywhere on the page. A registration link
   that is present but blank hides its button.
   ───────────────────────────────────────────────────── */
function initSettings() {
  if (!CONFIG.settingsSheetUrl) return;
  var CACHE_KEY = "olaSettings1";
  var KEYS = {
    phone: "phone",
    email: "email",
    parishregistrationlink: "parishRegistrationUrl",
    religiouseducationregistrationlink: "ccdRegistrationUrl"
  };

  function telFor(p) {
    var d = String(p).replace(/\D/g, "");
    if (d.length === 10) return "+1" + d;
    if (d.length === 11 && d.charAt(0) === "1") return "+" + d;
    return (String(p).trim().charAt(0) === "+" ? "+" : "") + d;
  }

  function parse(csv) {
    var out = {};
    parseSheetObjects(csv).forEach(function (r) {
      var k = KEYS[sheetKey(r.setting)];
      if (k) out[k] = String(r.value || "").trim();
    });
    return out;
  }

  function apply(o) {
    var changed = false;
    if (o.phone !== undefined && o.phone.replace(/\D/g, "").length >= 7) {
      CONFIG.phone = o.phone; CONFIG.phoneTel = telFor(o.phone); changed = true;
    }
    if (o.email !== undefined && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) {
      CONFIG.email = o.email; changed = true;
    }
    ["parishRegistrationUrl", "ccdRegistrationUrl"].forEach(function (k) {
      if (o[k] === undefined) return;
      if (o[k] === "") { CONFIG[k] = ""; changed = true; }
      else if (/^https?:\/\//i.test(o[k])) { CONFIG[k] = o[k]; changed = true; }
    });
    if (changed) applyConfig();
  }

  try {
    var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (c && typeof c === "object") apply(c);
  } catch (e) {}

  fetch(CONFIG.settingsSheetUrl)
    .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.text(); })
    .then(function (csv) {
      var fresh = parse(csv);
      if (!Object.keys(fresh).length) return;      // wrong or empty tab → keep what we have
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(fresh)); } catch (e) {}
      apply(fresh);
    })
    .catch(function () { /* Google unreachable — the built-in values stay */ });
}

/* ─────────────────────────────────────────────────────
   MASS TIMES — from the "Mass Times" tab of the WebAdmin sheet
   ─────────────────────────────────────────────────────
   Sheet columns: Day | Label | Time | Note | Active (Yes/No)
   Shown in the Mass Schedule box on the home page, ordered by day
   (Saturday before Sunday) and then by time. The Religious Education
   page takes its day and time from the row whose Label contains
   "Religious Education". If the sheet cannot be reached, or has no rows
   at all, the schedule already written in the page is left alone.
   ───────────────────────────────────────────────────── */
function initMassTimes() {
  if (!CONFIG.massTimesSheetUrl) return;
  var box    = document.getElementById("massScheduleBox");
  var reDay  = document.querySelector("[data-cfg='reDay']");
  var reTime = document.querySelector("[data-cfg='reTime']");
  if (!box && !reDay && !reTime) return;          // this page shows no schedule
  var CACHE_KEY = "olaMassTimes1";

  var DAY_RANK = { everyday: 0, daily: 0, weekdays: 1, weekday: 1, monday: 2, tuesday: 3, wednesday: 4, thursday: 5, friday: 6, saturday: 7, sunday: 8 };
  var DAY_NAME = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };

  function timeMinutes(t) {
    var m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(t || "");
    if (!m) return 9999;
    var h = (+m[1]) % 12;
    if (/pm/i.test(m[3])) h += 12;
    return h * 60 + (+m[2] || 0);
  }
  function classDay(dk) {
    if (DAY_NAME[dk]) return "Every " + DAY_NAME[dk];
    if (dk === "everyday" || dk === "daily") return "Every day";
    if (dk === "weekdays" || dk === "weekday") return "Weekdays";
    return "";
  }

  function parse(csv) {
    var rows = parseSheetObjects(csv), total = 0, items = [];
    rows.forEach(function (r, i) {
      var label = String(r.label || "").trim(), time = String(r.time || "").trim();
      if (!label || !time) return;
      total++;
      if (String(r.active || "").trim().toLowerCase() !== "yes") return;
      items.push({ day: sheetKey(r.day), label: label, time: time, note: String(r.note || "").trim(), i: i });
    });
    items.sort(function (a, b) {
      var ra = a.day in DAY_RANK ? DAY_RANK[a.day] : 99, rb = b.day in DAY_RANK ? DAY_RANK[b.day] : 99;
      return ra - rb || timeMinutes(a.time) - timeMinutes(b.time) || a.i - b.i;
    });
    return { total: total, items: items };
  }

  function render(data) {
    if (!data || !data.total) return;              // empty sheet → keep the built-in schedule
    if (box) {
      box.textContent = "";
      if (!data.items.length) {
        var none = document.createElement("div");
        none.className = "hg-row";
        var msg = document.createElement("span");
        msg.className = "hg-row-label";
        msg.textContent = "Please contact the parish for the current Mass schedule.";
        none.appendChild(msg);
        box.appendChild(none);
      }
      data.items.forEach(function (x) {
        var row = document.createElement("div");
        row.className = "hg-row";

        // Label + optional italic sub-line (e.g. "Holy Mass" / "in Malayalam") —
        // matches the hand-written fallback markup already in index.html.
        var lab = document.createElement("span");
        lab.className = "hg-row-label";
        lab.appendChild(document.createTextNode(x.label));
        if (x.note) {
          // A "|" (or a typed <br>) in the Note starts a new line, e.g.
          // "in Malayalam | English Mass every 3rd Sunday". Each line is plain text
          // (textContent), so nothing typed in the sheet is ever run as HTML.
          var noteLines = x.note
            .split(/\s*(?:\||<br\s*\/?>)\s*/i)
            .map(function (t) { return t.replace(/^\(\s*|\s*\)$/g, "").trim(); })
            .filter(Boolean);
          noteLines.forEach(function (line) {
            lab.appendChild(document.createElement("br"));
            var em = document.createElement("em");
            em.textContent = line;
            lab.appendChild(em);
          });
        }

        // Frequency badge ("EVERY SUNDAY" etc., uppercased via CSS) stacked
        // above the time — the Day column drives this badge instead of
        // prefixing the label, again matching the fallback markup.
        var wrap = document.createElement("span");
        wrap.className = "hg-row-time-wrap";
        var freqText = classDay(x.day);
        if (freqText) {
          var freq = document.createElement("span");
          freq.className = "hg-row-freq";
          freq.textContent = freqText;
          wrap.appendChild(freq);
        }
        var tm = document.createElement("span");
        tm.className = "hg-row-time";
        tm.textContent = x.time;
        wrap.appendChild(tm);

        row.appendChild(lab);
        row.appendChild(wrap);
        box.appendChild(row);
      });
    }
    var re = null;
    data.items.some(function (x) { if (/religious\s*education|ccd/i.test(x.label)) { re = x; return true; } return false; });
    if (re) {
      if (reDay && classDay(re.day)) reDay.textContent = classDay(re.day);
      if (reTime) reTime.textContent = re.time;
    }
  }

  try {
    var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (c && c.items) render(c);
  } catch (e) {}

  fetch(CONFIG.massTimesSheetUrl)
    .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.text(); })
    .then(function (csv) {
      var fresh = parse(csv);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(fresh)); } catch (e) {}
      render(fresh);
    })
    .catch(function () { /* Google unreachable — the built-in schedule stays */ });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ─────────────────────────────────────────────────────
   FEAST DAYS — from the "SyroMalabarDates" tab of the WebAdmin sheet
   (published as CSV; CONFIG.syroDatesSheetUrl)

   Sheet columns:  Date | Type | Title | (optional) Resolved Date

   • Fixed feasts have a calendar date ("December 25"). The year is
     ignored, so they come back every year with no edits.
   • Movable feasts have a RULE in the Date cell instead — "Sixth
     Thursday after Easter", "Third Friday of Apostles", "Changes Every
     Year" (with the feast's name in Title: Palm Sunday, Pesaha
     Thursday, Passion Friday, Easter). feastResolveRule_() turns the
     rule into a real date for any year, using the Easter date and the
     Syro-Malabar season layout (checked against the 2026 Panchangam).
   • Safety net: a "Resolved Date" cell (e.g. 2027-05-27) overrides the
     computed date for that year, if a rule ever lands on the wrong day.
   • A Type containing "Obligation" is shown highlighted with "(Obligation)".
   ───────────────────────────────────────────────────── */
var FEASTS_CACHE_KEY = "ola_feasts_v1";
var FEAST_MONTHS_ = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
var FEAST_MON_NAMES_ = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var FEAST_FULL_MONTHS_ = ["January","February","March","April","May","June","July","August","September","October","November","December"];
var FEAST_ORD_ = { first:1, second:2, third:3, fourth:4, fifth:5, sixth:6, seventh:7 };
var FEAST_DOW_ = { sunday:0, monday:1, tuesday:2, wednesday:3, thursday:4, friday:5, saturday:6 };

function feastNorm_(s) { return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]/g, ""); }
function feastPad_(n) { return n < 10 ? "0" + n : "" + n; }
function feastFmt_(dt) { return dt.getFullYear() + "-" + feastPad_(dt.getMonth() + 1) + "-" + feastPad_(dt.getDate()); }
function feastAdd_(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }

// Western Easter Sunday (Anonymous Gregorian algorithm)
function feastEaster_(y) {
  var a = y % 19, b = Math.floor(y / 100), c = y % 100;
  var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  var m = Math.floor((a + 11 * h + 22 * l) / 451);
  var month = Math.floor((h + l - 7 * m + 114) / 31);
  var day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
// First date on or after (month, day) that falls on the given weekday
function feastOnOrAfter_(y, month, day, dow) {
  var dt = new Date(y, month, day);
  while (dt.getDay() !== dow) dt = feastAdd_(dt, 1);
  return dt;
}

// "December 25", "Dec 25", "25 December", "12/25", "12/25/2026", "2026-12-25" → {m, d} (year ignored)
function parseFeastMonthDay_(text) {
  var t = String(text || "").trim(), m, mon, day;
  if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) { mon = +m[2] - 1; day = +m[3]; }
  else if ((m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?$/))) { mon = +m[1] - 1; day = +m[2]; }
  else if ((m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s*,?\s*\d{4})?$/))) {
    mon = FEAST_MONTHS_[m[1].slice(0, 3).toLowerCase()]; day = +m[2];
  }
  else if ((m = t.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?(?:\s*,?\s*\d{4})?$/))) {
    mon = FEAST_MONTHS_[m[2].slice(0, 3).toLowerCase()]; day = +m[1];
  }
  else return null;
  if (mon === undefined || mon < 0 || mon > 11 || day < 1 || day > 31) return null;
  return { m: mon, d: day };
}

// "Resolved Date" cell → list of exact Date objects (full dates only; several may be separated by ; or ,)
function parseFeastExactDates_(text) {
  var out = [];
  String(text || "").split(/[;|\n]+/).forEach(function (part) {
    var t = part.trim(), m, dt = null;
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) dt = new Date(+m[1], +m[2] - 1, +m[3]);
    else if ((m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) dt = new Date(+m[3], +m[1] - 1, +m[2]);
    else if ((m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})$/)) && FEAST_MONTHS_[m[1].slice(0, 3).toLowerCase()] !== undefined) {
      dt = new Date(+m[3], FEAST_MONTHS_[m[1].slice(0, 3).toLowerCase()], +m[2]);
    }
    if (dt && !isNaN(dt.getTime())) out.push(dt);
  });
  return out;
}

// Turn a movable-feast rule into a real date for `year` (or null when the rule isn't recognised)
function feastResolveRule_(rule, title, year) {
  var r = String(rule || "").replace(/\s+/g, " ").trim();
  r = r.split(/\s+or\s+/i)[0].replace(/[:;,.\s]+$/, "");        // "Second Friday of Denha or June 29" → first rule
  var low = r.toLowerCase(), m;
  var easter = feastEaster_(year);
  var ORD = "(first|second|third|fourth|fifth|sixth|seventh)";
  var DOW = "(sunday|monday|tuesday|wednesday|thursday|friday|saturday)";

  if (low === "changes every year") {
    var t = feastNorm_(title);
    if (t === "easter" || t === "eastersunday" || t === "resurrection") return easter;
    if (t === "palmsunday") return feastAdd_(easter, -7);
    if (t === "pesahathursday" || t === "maundythursday") return feastAdd_(easter, -3);
    if (t === "passionfriday" || t === "goodfriday") return feastAdd_(easter, -2);
    return null;
  }
  if (low === "fifty days after easter") return feastAdd_(easter, 49);                 // Pentecost
  if ((m = low.match(new RegExp("^" + ORD + " " + DOW + " after easter$")))) {          // Sixth Thursday after Easter
    return feastAdd_(easter, 7 * (FEAST_ORD_[m[1]] - 1) + (FEAST_DOW_[m[2]] || 7));
  }
  if ((m = low.match(new RegExp("^" + DOW + " after pentecost$")))) {                   // Monday after Pentecost
    return feastAdd_(easter, 49 + (FEAST_DOW_[m[1]] || 7));
  }
  if ((m = low.match(/^last friday of (the )?(denha|nativity)$/))) {
    if (m[2] === "denha") return feastAdd_(easter, -49 - 2);                            // Friday before the Great Fast begins
    var d = new Date(year, 0, 5);                                                        // last Friday before Epiphany (Jan 6)
    while (d.getDay() !== 5) d = feastAdd_(d, -1);
    return d;
  }
  if ((m = low.match(new RegExp("^" + ORD + " " + DOW + " of (?:the )?(denha|resurrection|apostles|kaitha|nativity|dedication of the church)$")))) {
    var n = FEAST_ORD_[m[1]], dow = FEAST_DOW_[m[2]], season = m[3], start;
    if (season === "denha") {
      if (dow !== 5) return null;
      return feastAdd_(feastOnOrAfter_(year, 0, 6, 5), 7 * (n - 1));
    }
    if (season === "resurrection") start = easter;
    else if (season === "apostles") start = feastAdd_(easter, 49);
    else if (season === "kaitha") start = feastAdd_(easter, 98);
    else if (season === "nativity") start = feastOnOrAfter_(year, 11, 26, 0);
    else start = feastAdd_(feastOnOrAfter_(year, 10, 27, 0), -28);                      // Dedication of the Church: 4 weeks before Annunciation
    return feastAdd_(start, 7 * (n - 1) + dow);
  }
  return null;
}

function parseFeastsCSV(text) {
  var out = [];
  parseSheetObjects(text).forEach(function (r) {
    var title = String(r.title || "").replace(/\s+/g, " ").trim();
    var date  = String(r.date || "").replace(/\s+/g, " ").trim();
    if (!title || !date) return;
    out.push({
      date: date,
      type: String(r.type || "").replace(/\s+/g, " ").trim(),
      title: title,
      resolved: String(r.resolveddate || r.resolved || "").trim()
    });
  });
  return out;
}

// All feast entries that fall in `year`, merged per date → [{date:"YYYY-MM-DD", title, obligation}]
function buildFeastYear_(rows, year) {
  var byDate = {}, order = [];
  rows.forEach(function (row) {
    var dates = [], exact = parseFeastExactDates_(row.resolved).filter(function (d) { return d.getFullYear() === year; });
    if (exact.length) {
      dates = exact;
    } else {
      var md = parseFeastMonthDay_(row.date);
      if (md) {
        var dt = new Date(year, md.m, md.d);
        if (dt.getMonth() === md.m) dates = [dt];                                       // skips Feb 29 in non-leap years
      } else {
        var rd = feastResolveRule_(row.date, row.title, year);
        if (rd) dates = [rd];
      }
    }
    var obligation = /obligation/i.test(row.type);
    dates.forEach(function (dt) {
      var key = feastFmt_(dt);
      if (!byDate[key]) { byDate[key] = []; order.push(key); }
      byDate[key].push({ title: row.title, type: row.type, obligation: obligation, norm: feastNorm_(row.title) });
    });
  });

  var out = [];
  order.sort().forEach(function (key) {
    var list = byDate[key], kept = [], seen = {};
    var ob = null;
    list.forEach(function (e) { if (!ob && e.obligation) ob = e; });
    if (ob) {
      // A day of obligation is the same celebration as the major-feast rows of that day
      // (Christmas, Dneha/Epiphany, Ascension, Assumption…), so those collapse into it.
      // Saints' days that merely share the date are kept alongside.
      kept.push(ob); seen[ob.norm] = true;
      list.forEach(function (e) {
        if (e.obligation || seen[e.norm]) return;
        if (/our lord|marian|important/i.test(e.type)) return;
        seen[e.norm] = true; kept.push(e);
      });
    } else {
      list.forEach(function (e) { if (!seen[e.norm]) { seen[e.norm] = true; kept.push(e); } });
    }
    kept.forEach(function (e) { out.push({ date: key, title: e.title, obligation: !!e.obligation }); });
  });
  return out;
}

// Holds the sheet rows and answers "what feasts fall on this date?" (builds each year once)
function createFeastStore() {
  var rows = [], years = {}, days = {};
  function year(y) {
    if (!years[y]) {
      var map = {};
      buildFeastYear_(rows, y).forEach(function (e) { (map[e.date] = map[e.date] || []).push(e); });
      years[y] = map;
    }
    return years[y];
  }
  // The published Panchangam is the authority for a date it covers (it moves a day of obligation when the feast falls on a
  // Sunday, e.g. St Peter & Paul in 2025); the rule engine answers for every other date, any year.
  function fromRecord(rec, dateStr) {
    var out = (rec.feasts || []).map(function (f) { return { date: dateStr, title: f.title, obligation: !!f.obligation }; });
    if (rec.obligation && !out.some(function (e) { return e.obligation; })) {
      var label = "";
      (rec.celebrations || []).forEach(function (c) {
        if (!label && /obligation/i.test((c.notes || []).join(" "))) label = c.label;
      });
      out.unshift({ date: dateStr, title: label || "Day of Obligation", obligation: true });
    }
    return out;
  }
  return {
    setRows: function (r) { rows = r || []; years = {}; },
    setDays: function (m) { for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) days[k] = m[k]; },
    count: function () { return rows.length; },
    on: function (dateStr) {
      return days[dateStr] ? fromRecord(days[dateStr], dateStr) : (year(+dateStr.slice(0, 4))[dateStr] || []);
    }
  };
}

// data/feast-rules.json in the liturgy-data repo -> the row shape the rule engine reads
function feastRowsFromRepo_(json) {
  var out = [];
  ((json && json.rules) || []).forEach(function (r) {
    var date = r.date ? "2000-" + r.date : String(r.rule || "");      // fixed feasts are "MM-DD" (the year is ignored)
    var title = String(r.title || "").replace(/\s+/g, " ").trim();
    if (date && title) out.push({ date: date, type: String(r.type || ""), title: title, resolved: "" });
  });
  return out;
}

// The repo's feast list (this browser's copy first, refreshed in the background); the old sheet only if the repo is unreachable
function loadFeastRows(onData) {
  liturgyGet_("data/feast-rules.json", function (json) {
    var rows = feastRowsFromRepo_(json);
    if (rows.length) onData(rows);
    else if (LITURGY_LEGACY_FALLBACK) loadFeastRowsFromSheet_(onData);
  }, true);
}

// Cached copy first (instant), then the live sheet; an empty/failed response never wipes what is cached
function loadFeastRowsFromSheet_(onData) {
  if (!CONFIG.syroDatesSheetUrl) return;
  try {
    var cached = JSON.parse(localStorage.getItem(FEASTS_CACHE_KEY) || "null");
    if (cached && cached.length) onData(cached);
  } catch (e) {}
  fetch(CONFIG.syroDatesSheetUrl)
    .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.text(); })
    .then(function (csv) {
      var rows = parseFeastsCSV(csv);
      if (!rows.length) return;
      try { localStorage.setItem(FEASTS_CACHE_KEY, JSON.stringify(rows)); } catch (e) {}
      onData(rows);
    })
    .catch(function () {});
}

// One list line: "Oct 4: St. Francis Assisi"  /  "Aug 15: Assumption of … (Obligation)"
function feastItemHtml_(e) {
  var p = e.date.split("-");
  var label = FEAST_MON_NAMES_[+p[1] - 1] + " " + (+p[2]);
  return '<li class="hg-feast' + (e.obligation ? ' hg-feast--obligation' : '') + '">' +
    '<span class="hg-feast-date">' + label + ':</span> ' +
    '<span class="hg-feast-name">' + escapeHtml(e.title) + '</span>' +
    (e.obligation ? ' <span class="hg-feast-tag">(Obligation)</span>' : '') +
    '</li>';
}

/* HOME PAGE — "Feast Days This Week" (Sunday → Saturday) inside the Announcements card */
function initHomeFeasts() {
  var wrap = document.getElementById("hgFeasts");
  var list = document.getElementById("hgFeastsList");
  if (!wrap || !list) return;
  var store = createFeastStore();

  function render() {
    var now = new Date();
    var sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    var items = [];
    for (var i = 0; i < 7; i++) {
      store.on(feastFmt_(feastAdd_(sunday, i))).forEach(function (e) { items.push(e); });
    }
    list.innerHTML = items.map(feastItemHtml_).join("");
    wrap.hidden = !items.length;
    ANNOUNCE_STATE.feasts = items.length > 0;
    refreshAnnounceCard();
  }

  loadFeastRows(function (rows) { store.setRows(rows); render(); });

  // the published Panchangam for this week's dates (the week can straddle New Year)
  var nowD = new Date(), sun = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() - nowD.getDay());
  var yrs = {}; yrs[sun.getFullYear()] = 1; yrs[feastAdd_(sun, 6).getFullYear()] = 1;
  Object.keys(yrs).forEach(function (y) {
    liturgyYear_(+y, function (days) { if (days) { store.setDays(days); render(); } });
  });
}

/* ─────────────────────────────────────────────────────
   BIBLE BOOK NAMES — the readings sheet uses short forms ("Rom 5:20",
   "1 Jn 3:1"); the site shows full names so children and newcomers can
   follow along. The four Gospels deliberately stay short (Mt, Mk, Lk, Jn).
   Display-only: sheet data is untouched. Unknown abbreviations are left
   exactly as they came.
   ───────────────────────────────────────────────────── */
var BIBLE_BOOKS = (function () {
  var map = {};
  function add(full, keys) { keys.split(" ").forEach(function (k) { map[k] = full; }); }
  // Old Testament
  add("Genesis", "gen gn");
  add("Exodus", "ex exo exod");
  add("Leviticus", "lev lv");
  add("Numbers", "num nm nb");
  add("Deuteronomy", "deu deut dt");
  add("Joshua", "jos josh");
  add("Judges", "jgs judg jdg");
  add("Ruth", "ru ruth");
  add("1 Samuel", "1sam 1sm 1sa");        add("2 Samuel", "2sam 2sm 2sa");
  add("1 Kings", "1kgs 1kings 1ki 1kg");  add("2 Kings", "2kgs 2kings 2ki 2kg");
  add("1 Chronicles", "1chr 1ch 1chron"); add("2 Chronicles", "2chr 2ch 2chron");
  add("Ezra", "ezr ezra");
  add("Nehemiah", "neh");
  add("Tobit", "tob tb");
  add("Judith", "jdt");
  add("Esther", "esth est");
  add("1 Maccabees", "1macc 1mac 1mc");   add("2 Maccabees", "2macc 2mac 2mc");
  add("Job", "job");
  add("Psalms", "ps psa pss psalm psalms");
  add("Proverbs", "prov pr prv");
  add("Ecclesiastes", "eccl eccles qoh");
  add("Song of Songs", "song sg sos");
  add("Wisdom", "wis ws");
  add("Sirach", "sir");
  add("Isaiah", "is isa");
  add("Jeremiah", "jer");
  add("Lamentations", "lam");
  add("Baruch", "bar");
  add("Ezekiel", "ez eze ezek");
  add("Daniel", "dan dn");
  add("Hosea", "hos");
  add("Joel", "joel jl");
  add("Amos", "am amos");
  add("Obadiah", "obad ob");
  add("Jonah", "jon jonah");
  add("Micah", "mic mich");
  add("Nahum", "nah");
  add("Habakkuk", "hab");
  add("Zephaniah", "zeph zep");
  add("Haggai", "hag");
  add("Zechariah", "zech zec");
  add("Malachi", "mal");
  // Gospels — kept short on purpose
  add("Mt", "mt mat matt");
  add("Mk", "mk mar mrk");
  add("Lk", "lk luk");
  add("Jn", "jn joh");
  // Acts and the letters
  add("Acts of the Apostles", "act acts");
  add("Romans", "rom rm");
  add("1 Corinthians", "1cor 1co");        add("2 Corinthians", "2cor 2co");
  add("Galatians", "gal");
  add("Ephesians", "eph");
  add("Philippians", "phil php");
  add("Colossians", "col");
  add("1 Thessalonians", "1thess 1thes 1th"); add("2 Thessalonians", "2thess 2thes 2th");
  add("1 Timothy", "1tim 1ti");            add("2 Timothy", "2tim 2ti");
  add("Titus", "tit titus");
  add("Philemon", "phlm philem phm");
  add("Hebrews", "heb hb");
  add("James", "jas jac jam");
  add("1 Peter", "1pet 1pt 1pe");          add("2 Peter", "2pet 2pt 2pe");
  add("1 John", "1jn 1joh 1jo");           add("2 John", "2jn 2joh 2jo");  add("3 John", "3jn 3joh 3jo");
  add("Jude", "jude jud");
  add("Revelation", "rev rv");
  return map;
})();

function expandBookNames(ref) {
  return String(ref == null ? "" : ref).replace(
    /(^|[\s(+;,&\/])((?:[1-3]\s?)?[A-Za-z]{1,7})\.?\s*(?=\d)/g,
    function (all, pre, token) {
      var full = BIBLE_BOOKS[token.toLowerCase().replace(/[\s.]/g, "")];
      return full ? pre + full + " " : all;
    }
  );
}

/* ─────────────────────────────────────────────────────
   Anonymous visit counter
   Sends ONE small request per page opened (to the same Apps Script as the quiz counters) so the parish can see
   roughly how many people use the website and on what kind of device. It sends only fixed categories:
   page, phone/tablet/computer, system, browser, language, time zone name, where the visitor came from, and
   whether this browser is new here. No cookie, no id, no IP address, no user-agent text and no time of day is
   stored, and nothing is sent on the Parishioners page. Skipped when the browser says Do Not Track / Global
   Privacy Control, for automated browsers, and on this device after opening any page with #nostats
   (e.g. index.html#nostats; #countme switches counting back on).
   ───────────────────────────────────────────────────── */
function initVisitCounter() {
  try {
    var OFF_KEY = "ola_quiz_nostats_v1";      // shared with the quiz page: one switch for all counting on this device
    var SEEN_KEY = "ola_site_seen_v1";        // "this browser has opened the site before" (a flag, not an id)
    var LAST_KEY = "ola_site_last_v1";        // page + time of the last count in this tab, so a reload is not counted twice
    var api = (typeof CONFIG !== "undefined" && CONFIG.quizApiUrl) ? String(CONFIG.quizApiUrl) : "";
    function rd(st, k) { try { return window[st].getItem(k); } catch (e) { return null; } }
    function wr(st, k, v) { try { window[st].setItem(k, v); } catch (e) {} }

    if (location.hash === "#nostats") wr("localStorage", OFF_KEY, "1");
    else if (location.hash === "#countme") { try { localStorage.removeItem(OFF_KEY); } catch (e) {} }

    var host = location.hostname;
    if (!api || !/^https?:$/.test(location.protocol)) return;
    if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || /\.localhost$/.test(host)) return;
    if (rd("localStorage", OFF_KEY)) return;
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.msDoNotTrack === "1" || navigator.globalPrivacyControl === true) return;
    var ua = String(navigator.userAgent || "");
    if (navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|preview|prerender/i.test(ua)) return;

    // which page (a fixed name; the server accepts only its own list)
    var file = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").toLowerCase();
    var page = (!file || file === "index") ? "home" : file === "about-syro-malabar-church" ? "about-syro-malabar" : file;
    if (page === "parishioners") return;          // the members' page is never counted

    var touch = (navigator.maxTouchPoints || 0) > 1;
    var ipadOS = /Macintosh/.test(ua) && touch;
    var device = (/iPad|Tablet|PlayBook|Silk/i.test(ua) || ipadOS || (/Android/.test(ua) && !/Mobile/.test(ua))) ? "t"
               : (/Mobi|iPhone|iPod|Android/i.test(ua) ? "p" : "d");
    var os = (/iPhone|iPad|iPod/.test(ua) || ipadOS) ? "ios" : /Android/.test(ua) ? "android" : /Windows/.test(ua) ? "windows"
           : /Macintosh|Mac OS X/.test(ua) ? "mac" : /Linux|X11|CrOS/.test(ua) ? "linux" : "other";
    var br = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|Snapchat|MicroMessenger|Line\/|; wv\)/.test(ua) ? "inapp"
           : /Edg(e|A|iOS)?\//.test(ua) ? "edge" : /SamsungBrowser/.test(ua) ? "samsung" : /Firefox|FxiOS/.test(ua) ? "firefox"
           : /Chrome|CriOS/.test(ua) ? "chrome" : /Safari/.test(ua) ? "safari" : "other";
    var lang = String(navigator.language || "").slice(0, 2).toLowerCase();

    var ref = "direct";
    if (document.referrer) {
      var rh = "";
      try { rh = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
      if (rh) {
        ref = rh === host ? "internal"
            : /(^|\.)(whatsapp\.com|wa\.me)$/.test(rh) ? "whatsapp"
            : /(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(rh) ? "facebook"
            : /(^|\.)instagram\.com$/.test(rh) ? "instagram"
            : /(^|\.)(youtube\.com|youtu\.be)$/.test(rh) ? "youtube"
            : /(^|\.)google\.[a-z.]+$/.test(rh) ? "google"
            : /(^|\.)bing\.com$/.test(rh) ? "bing"
            : /(^|\.)yahoo\.com$/.test(rh) ? "yahoo"
            : /(^|\.)duckduckgo\.com$/.test(rh) ? "duckduckgo" : "other";
      }
    }
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}

    // the same page opened again in this tab within 30 minutes (a reload) is not counted again
    var last = String(rd("sessionStorage", LAST_KEY) || "").split("|");
    if (last[0] === page && Date.now() - Number(last[1] || 0) < 30 * 60 * 1000) return;

    function send() {
      try {
        var url = api + "?action=hit&pg=" + encodeURIComponent(page) + "&d=" + device + "&os=" + os + "&b=" + br +
                  "&l=" + encodeURIComponent(lang) + "&r=" + ref + "&tz=" + encodeURIComponent(tz);
        if (!rd("localStorage", SEEN_KEY)) {
          wr("localStorage", SEEN_KEY, "1");
          if (rd("localStorage", SEEN_KEY)) url += "&f=1";      // only when the flag could be saved (private windows are not "new" every time)
        }
        wr("sessionStorage", LAST_KEY, page + "|" + Date.now());
        if (window.fetch) {
          var p = fetch(url, { mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true, cache: "no-store" });
          if (p && p.catch) p.catch(function () {});
        } else { (new Image()).src = url; }
      } catch (e) {}
    }
    if (document.readyState === "complete") setTimeout(send, 1200);
    else window.addEventListener("load", function () { setTimeout(send, 1200); });
  } catch (e) { /* counting must never get in the way of the page */ }
}
