# Our Lady Of Assumption Syro Malabar Catholic Mission — Website

Live site: **[olasyromalabarct.org](https://olasyromalabarct.org/)**

The website for Our Lady Of Assumption Syro Malabar Catholic Mission, Fairfield, CT (838 Kings Hwy E — the mission meets in rented space). A static, no-build, no-framework site: plain HTML/CSS/JavaScript, hosted on GitHub Pages, with most day-to-day content (announcements, calendar, mass times, contact info, posters, photos, videos, daily readings) driven by Google Sheets and Google Apps Script so non-technical volunteers can update it without touching code.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home page — hero, mass schedule, contact card, join-us links, upcoming events, today's reading, clergy & staff, announcements, posters, donate, photo/video teasers |
| `calendar.html` | Full month-grid parish calendar with a day-popup showing parish events and that day's Scripture readings |
| `religious-education.html` | Faith Formation → Religious Education: CCD program info, class schedule, photo gallery |
| `media.html` | Video playlist and photo albums |
| `about-church.html` | **About → Our Church** — parish story, milestones, past priests (placeholder text; `noindex` until filled in). `church-history.html` is only a redirect to it |
| `about-syro-malabar-church.html` | **About → The Syro Malabar Church** — origins, liturgy, communion with Rome |
| `faith-formation.html` | **Faith Formation** landing page (Religious Education, CML, Youth Faith Formation) |
| `cml.html`, `youth-faith-formation.html` | Faith Formation sub-pages — "coming soon" placeholders (`noindex`) |
| `parishioners.html` | **Parishioners** (sign-in with Google). After sign-in it holds the sections: the dates & requests calendar, **Songs** and **Prayer Books** (see "Parishioners page" below) |
| `songs.html`, `prayer-books.html`, `resources.html` | Only small redirect stubs to the Parishioners page (old links keep working). They are not in the menu |

## How content updates without a deploy

Several sections read live from published Google Sheets (as CSV) or a Google Apps Script web app, cached in `localStorage` and refreshed roughly every 5 minutes:

- **Announcements, Calendar Events, Mass Times, Settings (phone/email/registration links)** — a single Google Sheet, published per-tab as CSV.
- **Photos & videos** — a Google Apps Script web app backed by a YouTube playlist and category-organized Google Drive folders (see `Claude outputs/Code.gs`).
- **Posters** — served from a dedicated Google Drive folder via the same Apps Script (`?action=posters`).
- **Daily Scripture readings** (home page card + calendar day-popup) — a separate Google Sheet (built from the Syro-Malabar Liturgical Calendar / "Panchangam") queried through a standalone Apps Script, `ReadingsLookup.gs` (`?date=YYYY-MM-DD`).

Editing a sheet or re-deploying the relevant Apps Script is enough to change this content — no code changes or redeploys of the site itself are needed.

## Structure

```
index.html, calendar.html, media.html, religious-education.html, about-*.html,
faith-formation.html, cml.html, youth-faith-formation.html, parishioners.html
tools/stamp_nav.py   — writes the shared menu + footer Quick Links into every page (see below)
css/style.css        — all site styles (navy/gold/cream theme, Playfair Display + Lato)
js/main.js           — CONFIG block, sheet/CSV loaders, mass times, settings, events,
                        calendar, upcoming events, daily-reading card
js/media.js          — video playlist + photo album/slideshow/lightbox logic
js/parishioners.js   — sign-in, section tabs/landing, the calendar and request form
js/songs.js          — the Songs section (data comes from the private API, not from this site)
images/              — logo, hero photo (+ WebP variant), staff photos, QR code, icons
CNAME, .nojekyll     — GitHub Pages configuration
sitemap.xml, robots.txt
Claude outputs/      — Apps Script source (Code.gs), setup notes, backups (not served)
```

## Deployment

GitHub Pages serves this repository directly from the `main` branch at the custom domain in `CNAME`. Changes are pushed to a `dev` branch (via a local sync script) and merged into `main` through a pull request; `main` is what's live.

## Data sources & external services

- **Google Sheets** (published as CSV) for announcements, calendar events, mass times, and site settings.
- **Google Apps Script** web apps for photos/videos/posters and for daily Scripture readings.
- **Google Drive** for photo albums (one sub-folder per album) and poster images.
- **YouTube** for the video playlist.

None of these require secrets in the repo — all endpoints are public read-only URLs intended for client-side use.

## The site menu (two levels, always visible)

The top bar + menu are identical on every page and are **stamped into each page's HTML** by `tools/stamp_nav.py` (so search engines see real links). To add, rename or re-order a menu item: edit the `NAV` list at the top of `tools/stamp_nav.py`, then run `python3 tools/stamp_nav.py` from the website folder — it rewrites the menu (and the footer "Quick Links") in all pages. Behaviour/styling lives in `initNav()` (`js/main.js`) and the "MAIN MENU" section of `css/style.css`. To make a placeholder page public: remove its `<meta name="robots" content="noindex, follow">` line and add it to `sitemap.xml`.

## Notes for future edits

- Internal links use plain relative filenames (`page.html`), not root-relative paths, so the site works both on GitHub Pages and when opened directly from disk.
- Sub-pages have no visible breadcrumb line (the menu shows where you are); instead each carries a hidden `BreadcrumbList` JSON-LD block in `<head>` (Home › [Faith Formation ›] page) — copy one when adding a page.
- Any new page should carry the standard SEO `<head>` block (canonical link, Open Graph tags including `og:site_name`, meta description) used on the existing pages, and be added to `sitemap.xml` (or excluded via `robots.txt` if it's meant to stay unlisted).
- Feast days and days of obligation come from the `SyroMalabarDates` tab of the WebAdmin sheet (published as CSV; `CONFIG.syroDatesSheetUrl` in `js/main.js`). Fixed feasts (e.g. "December 25") repeat every year automatically; movable feasts (rule text such as "Third Friday of Apostles") are worked out from the Easter date. An optional `Resolved Date` column overrides the computed date for a given year. The old hand-typed `IMPORTANT_DATES` list is gone.

## Songs and Prayer Books (moved into the Parishioners page 2026-11-29)
- **There is no Resources menu any more.** Songs and Prayer Books are sections of the Parishioners page (`parishioners.html#songs`, `#books`). `songs.html`, `prayer-books.html` and `resources.html` remain only as redirect stubs.
- **Songs are private.** The ~8,300 song lyrics are NOT in this repository. They are 90 small JSON files in a private Google Drive folder (owned by the dev account) and are handed out only to signed-in parishioners by the Parishioners API (`songdata` action in `Claude outputs\Parishioners-API\Code.gs`). `js/songs.js` fetches them through the API and keeps a copy on the device for a day (IndexedDB), removed at Sign out.
- **Anonymous counters.** `js/main.js` -> `initVisitCounter()` sends one count per public page opened (page, device type, system, browser, language, time-zone region, where the visitor came from, new-device flag; no IP, cookie or id) to the Quiz API (`action=hit`, tabs "Site Hits" / "Site Summary" in the private Quiz Bank sheet); quiz starts/finishes go to "Quiz Stats". Not counted: the Parishioners page, Do Not Track / GPC, bots, and devices that opened `index.html#nostats`. See `Claude outputs\Quiz\SETUP-QUIZ.txt` (Parts 3b and 3c) and section 10 of `privacy.html`.
- Rebuild the song files: `python3 build_songs.py SOURCE.json OUTDIR` in `Claude outputs\Songs-Tool`, upload the files to the private Drive folder, run `setupSongs` in the Parishioners script. Steps: `Claude outputs\Songs-Tool\SETUP-SONGS-PRIVATE.txt`. Keep the source JSON outside this repo.
- **Prayer Books** are still read from the shared Google Drive "Prayer Books" folder through the Media API (`?action=books`, see `initPrayerBooks` in `js/main.js`); only the page moved. The folder is shared by link, so the books themselves are not private.

## Parishioners page (parishioners.html) - added 2026-11-28
Private area for registered parishioners: **Sign in with Google** -> a landing screen with one card per section (the same sections
appear as tabs): the parishioners-only calendar (family name + Confirmed or Requested) with its request form, Songs, and Prayer Books.
The section names and descriptions come from the Apps Script after sign-in (`SECTIONS` in `Code.gs`). Page addresses: `#home`,
`#calendar`, `#songs`, `#songs/letter=A`, `#songs/song=123`, `#books`. The sign-in lasts 5 hours (`SESSION_HOURS`) and is kept in
`localStorage` (key `ola_pz_session_v2`) so closing the browser does not sign anyone out; Sign out removes it.
To add a section: add a panel `id="pzPanel-<id>"` to `parishioners.html`, a module that registers in `window.OLAHub.mods`, and an entry in `SECTIONS`. The page itself holds no parish data and does not
name the kinds of request (their names come from the Apps Script after sign-in); everything comes from the Apps Script in
`Claude outputs\Parishioners-API\Code.gs` after it has checked the Google sign-in against the parishioners list in the WebAdmin
workbook. New requests are written as Pending rows in a private tab and approved in WebAdmin as before.
- Files: `parishioners.html`, `js/parishioners.js`, the `.pz-*` block at the end of `css/style.css`, the "Parishioners" link in the top bar and
  footer (generated by `tools/stamp_nav.py`).
- Switch it on: `googleClientId` and `parishionersApiUrl` in `js/main.js` (both blank = the page says it is not switched on).
- Setup steps: `Claude outputs\Parishioners-API\SETUP-PARISHIONERS.txt`. Tests: `Claude outputs\Parishioners-API\tests`.
- `noindex, nofollow`; not in `sitemap.xml`. Google's sign-in script loads only on this page, and only when nobody is signed in.
- `privacy.html` and `terms.html` (Privacy Policy / Terms of Use for the Parishioners page, required by the Google sign-in consent screen) are linked from the sign-in card and from the footer of every page (footer links are stamped by `tools/stamp_nav.py`). Review the wording if how the parish uses the data changes.
