/* ========================================================================== *
 * instacoll.js — shared viewer engine for Instagram collections in a Google  *
 * Sheet. Used by:                                                            *
 *   https://rcsmit.github.io/instacoll/  (worksheet "Blad1")                 *
 *   https://rcsmit.github.io/hs_reels/   (worksheet "handstand")             *
 *                                                                            *
 * A page sets window.INSTACOLL_CONFIG and then loads this file. The script   *
 * builds the complete page (styles + layout) itself, so the page only needs  *
 * an empty <body>. See instacoll/README.MD for the config options.           *
 *                                                                            *
 * version history                                                            *
 * 20261213-144851 - First shared version. Merges instacoll/index.html        *
 *   (20261213-142000) and hs_reels/index.html (20261211-114500):             *
 *   - subcategories (second pill row) for every sheet with a subcategory     *
 *     column; deeplinks ?coll=<collection>&subcat=<subcategory>; old bare    *
 *     links (?bailout, ?Vegan, ?collection=Vegan) and legacy aliases work    *
 *   - column names mapped to common fields (author/user, created_at/         *
 *     date_added, caption_first_300/caption under video, thumbnail_text/     *
 *     caption_in_video, …), so both sheets work without changes              *
 *   - search with field picker (only fields that have data), quoted phrases  *
 *   - sort: field picker (id / date / likes / comments, only fields that     *
 *     have data) + direction button ▲/▼ with tooltip; favorites (ranking /   *
 *     favorite column 1, 2, …) always first, ties by id                      *
 *   - collection pills ordered by number of posts or name; All + No          *
 *     collection pills; private collections only with ?user=<name>           *
 *   - incremental rendering (batches) for large sheets; embeds as plain      *
 *     iframes through a queue (max 3 at a time), Retry / Open on Instagram   *
 *     fallback; QR code dialog for the current deeplink                      *
 * 20261213-150200 - Subcategories in their own block: line above, tinted     *
 *   background, so they stand apart from the collection pills                *
 * 20261213-150400 - Pastel background per box (search peach, order blue,     *
 *   collections rose) and soft drop shadows on boxes and post cards          *
 * 20261213-153600 - Phone: pill rows that scroll sideways fade out at the    *
 *   edge with more pills and show round ‹ › arrow buttons                    *
 * 20261213-154000 - "Show favorites first" checkbox (default on, ?fav=0 to   *
 *   switch off); favorites with the same ranking ordered by most likes, then *
 *   id; yellow heart next to the ranking; favorite cards get a thick dark    *
 *   blue border                                                              *
 * 20261213-155000 - "Order of reels" box moved below the Collections box     *
 * 20261215-004500 - Computer: collection pills in their own scroll area      *
 *   (max 38% of the screen height), so the Subcategories block stays in      *
 *   view; the active collection pill is scrolled into view                   *
 * ========================================================================== */
(function () {
"use strict";

const version = "20261215-004500";

/* -------------------------------------------------------------------------- *
 * Config: defaults, overridden by window.INSTACOLL_CONFIG                     *
 * -------------------------------------------------------------------------- */
const DEFAULTS = {
  spreadsheetId: "1VxN3uBwHLji9Eig8YA7DJs9cVBWN2QIV74no16lb8fY",
  worksheet: "Blad1",
  title: "Insta Collections",
  /* "collection": search inside the active collection (with a link to search all)
     "all": a search always looks in all collections */
  searchScope: "collection",
  defaultSort: "date_desc",            /* <field>_<asc|desc>, field = id | date | likes | comments */
  defaultChipSort: "count_desc",       /* count_desc | count_asc | name_asc | name_desc */
  favoritesFirst: true,                /* favorites (ranking 1, 2, …) above the rest; checkbox in the page */
  /* What the line above each post shows, in this order: fav, id, date, likes, comments, where */
  cardFields: ["fav", "date", "likes", "comments", "where"],
  underscoreLabel: null,               /* e.g. " & ": "entries_exits" is shown as "entries & exits" */
  legacyAliases: {},                   /* old name -> [collection, subcategory]; compared as slugs */
  privateCollections: [],              /* lower case names, only shown with ?user=<privateUser> */
  privateUser: "rene",
  sortStorageKey: null,                /* localStorage key to remember the sort (URL ?sort= wins) */
  batchSize: 20,                       /* cards added to the page per scroll step */
  maxConcurrentEmbeds: 3,
  embedGapMs: 300,
  embedTimeoutMs: 10000,
  qrLibUrl: "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"
};
const CFG = Object.assign({}, DEFAULTS, window.INSTACOLL_CONFIG || {});
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${CFG.spreadsheetId}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(CFG.worksheet)}`;

/* Sheet column names (lower case) per common field; the first filled column wins */
const FIELD_ALIASES = {
  id:          ["id", "position"],
  url:         ["url", "link"],
  reel_id:     ["reel_id", "shortcode"],
  type:        ["type"],
  collection:  ["collection", "category"],
  subcategory: ["subcategory", "subcat", "sub_category"],
  author:      ["author", "user", "username"],
  date:        ["created_at", "date", "date_added"],
  caption:     ["caption_first_300", "caption under video", "caption_under_video", "caption"],
  screen_text: ["thumbnail_text", "caption_in_video", "text_in_video"],
  tags:        ["tags"],
  notes:       ["own notes", "own_notes", "notes"],
  status:      ["status"],
  ranking:     ["ranking", "favorite", "favourite"],
  likes:       ["likes"],
  comments:    ["comments"],
  added_by:    ["added_by"]
};

/* Search field picker: [field, label]; only fields with data are offered */
const SEARCH_FIELD_DEFS = [
  ["collection", "Collection"], ["subcategory", "Subcategory"], ["author", "Author"],
  ["caption", "Caption"], ["screen_text", "Text in video"], ["tags", "Tags"],
  ["notes", "Notes"], ["date", "Date"], ["status", "Status"], ["added_by", "Added by"]
];
/* Old ?field= values from the first instacoll version */
const FIELD_URL_ALIASES = {
  caption_first_300: "caption", caption_under_video: "caption", thumbnail_text: "screen_text",
  caption_in_video: "screen_text", created_at: "date", date_added: "date", user: "author"
};

/* Sort fields: [field, label, row property, asc label, desc label] */
const SORT_FIELD_DEFS = [
  ["id",       "ID",       "_idNum",    "A–Z",          "Z–A"],
  ["date",     "Date",     "_date",     "Oldest first", "Newest first"],
  ["likes",    "Likes",    "_likes",    "Fewest first", "Most first"],
  ["comments", "Comments", "_comments", "Fewest first", "Most first"]
];
const CHIP_SORT_OPTIONS = [
  ["count_desc", "Most posts first"], ["count_asc", "Fewest posts first"],
  ["name_asc", "Name A–Z"], ["name_desc", "Name Z–A"]
];

const ALL_KEY = "__all__";      /* pill: every collection */
const NONE_KEY = "__none__";    /* pill: rows without a collection */
const NONE_URL = "unsorted";    /* deeplink name for NONE_KEY */

const SHOW_PRIVATE = (new URLSearchParams(window.location.search).get("user") || "").trim().toLowerCase()
  === String(CFG.privateUser || "").toLowerCase() && !!CFG.privateUser;
const PRIVATE_SET = new Set((CFG.privateCollections || []).map(s => String(s).trim().toLowerCase()));

/* Demo data when the sheet can't be reached */
const FALLBACK_ROWS = [
  { id: "1", url: "https://www.instagram.com/reel/C1a2B3c4D5e/", author: "rene", created_at: "2026-06-01 10:00:00", collection: "demo", subcategory: "one", caption: "Acro jam sunset session", likes: "120", comments: "8" },
  { id: "2", url: "https://www.instagram.com/p/C1a2B3c4D5f/", author: "cat", created_at: "2026-06-02 10:00:00", collection: "demo", subcategory: "two", caption: "Handstand progress week 4", likes: "45", comments: "3" },
  { id: "3", url: "https://www.instagram.com/reel/C1a2B3c4D5g/", author: "rene", created_at: "2026-06-03 10:00:00", collection: "demo", subcategory: "one", caption: "Chiang Mai community circle", likes: "300", comments: "21" }
];

/* -------------------------------------------------------------------------- *
 * State                                                                       *
 * -------------------------------------------------------------------------- */
let ALL_ROWS = [];               /* visible rows with precomputed keys */
let COLLECTIONS = [];            /* collection names present */
let COUNTS = new Map();          /* collection -> number of rows */
let NONE_COUNT = 0;
let SEARCH_FIELDS = [];          /* searchable fields that have data */
let SORT_FIELDS = [];            /* sortable fields that have data */
let LOAD_WARNING = "";

let ACTIVE_COLLECTION = ALL_KEY;
let ACTIVE_SUBCAT = null;        /* null = all subcategories */
let SEARCH_QUERY = "";
let SEARCH_FIELD = "all";
let SORT_BY = "id";
let SORT_DESC = false;
let CHIP_SORT = CFG.defaultChipSort;
let FAV_FIRST = CFG.favoritesFirst !== false;
let HAS_FAVS = false;

let CURRENT_LIST = [];
let RENDERED = 0;
let cardObserver = null;
let sentinelObserver = null;
let renderGeneration = 0;
let embedQueue = [];
let activeEmbeds = 0;
let anyEmbedMeasured = false;

/* -------------------------------------------------------------------------- *
 * Styles + page skeleton                                                      *
 * -------------------------------------------------------------------------- */
const CSS = `
:root{ --ig-black:#0a0a0a; --ig-gray:#8e8e8e; --ig-border:#dbdbdb; --ig-bg:#fafafa; --ig-card:#ffffff; --ig-accent:#dd2a7b; --ig-sub:#515bd4; }
*{box-sizing:border-box;}
html,body{margin:0;padding:0;}
body{ background:var(--ig-bg); color:var(--ig-black); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased; }
.ic-layout{ max-width:1200px; margin:0 auto; }
.ic-sidebar{ padding:16px 16px 4px; }
.ic-feed-col{ padding:8px 16px 24px; min-height:60vh; }
@media (min-width:900px){
  .ic-layout{ display:grid; grid-template-columns:360px minmax(0,1fr); gap:24px; padding:0 24px; }
  .ic-sidebar{ position:sticky; top:0; height:100vh; overflow-y:auto; padding:20px 4px 20px 0; scrollbar-width:thin; }
  .ic-feed-col{ padding:20px 0 24px; }
  .ic-chip-row{ flex-wrap:wrap; overflow-x:visible; }
  #ic-chips{ max-height:38vh; overflow-y:auto; scrollbar-width:thin; padding-right:4px; -webkit-mask-image:none !important; mask-image:none !important; }
  #ic-to-top{ display:none !important; }
  #ic-feed{ max-width:540px; }
}
.ic-brand{ display:flex; align-items:center; justify-content:space-between; gap:10px; margin:0 0 14px 2px; }
.ic-brand-name{ display:flex; align-items:center; gap:10px; font-weight:700; font-size:20px; letter-spacing:-.02em; }
.ic-brand .dot{ width:10px;height:10px;border-radius:50%; background:linear-gradient(135deg,#f58529,#dd2a7b,#8134af,#515bd4); flex:0 0 auto; }
.ic-box{ background:var(--ig-card); border:1px solid var(--ig-border); border-radius:12px; padding:12px; margin-bottom:14px; box-shadow:0 2px 8px rgba(40,30,80,.07), 0 1px 2px rgba(40,30,80,.05); }
.ic-box.search{ background:#fff4ec; border-color:#f3dccb; }
.ic-box.order{ background:#eef4fd; border-color:#d3e1f5; }
.ic-box.colls{ background:#fdf0f5; border-color:#f1d3df; }
.ic-box-title{ font-size:11px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--ig-gray); margin:0 0 8px 2px; }
.ic-box select{ padding:8px; border:1px solid var(--ig-border); border-radius:8px; background:var(--ig-card); font-size:13px; color:var(--ig-black); cursor:pointer; max-width:100%; font-family:inherit; }
.ic-line{ display:flex; gap:8px; align-items:center; flex-wrap:nowrap; }
.ic-line select.grow{ flex:1 1 auto; min-width:0; }
.ic-search-wrap{ position:relative; flex:1 1 auto; min-width:0; }
.ic-search-wrap input{ width:100%; padding:8px 30px 8px 12px; border:1px solid var(--ig-border); border-radius:8px; background:#fff; font-size:14px; color:var(--ig-black); outline:none; font-family:inherit; -webkit-appearance:none; appearance:none; }
.ic-search-wrap input:focus{ border-color:var(--ig-gray); }
.ic-search-wrap input::-webkit-search-cancel-button{ display:none; }
.ic-search-clear{ position:absolute; right:6px; top:50%; transform:translateY(-50%); border:0; background:transparent; color:var(--ig-gray); font-size:16px; line-height:1; padding:4px 6px; cursor:pointer; display:none; }
.ic-search-clear.show{ display:block; }
.ic-btn{ border:1px solid var(--ig-border); background:var(--ig-card); color:var(--ig-black); border-radius:999px; padding:7px 14px; font-size:13px; font-weight:600; cursor:pointer; font-family:inherit; white-space:nowrap; }
.ic-btn:hover{ background:#f2f2f2; }
.ic-dir-btn{ flex:0 0 auto; padding:7px 12px; font-size:12px; font-variant-numeric:tabular-nums; }
.ic-dir-btn .tri{ display:inline-block; margin-right:5px; font-size:10px; }
.ic-chip-row{ display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; scroll-behavior:smooth; }
/* sideways scrolling pill rows (phone): fade + arrow at the side with more pills */
.ic-scroller{ position:relative; margin-top:10px; }
.ic-scroller.can-right .ic-chip-row{ -webkit-mask-image:linear-gradient(to right,#000 calc(100% - 56px),transparent); mask-image:linear-gradient(to right,#000 calc(100% - 56px),transparent); }
.ic-scroller.can-left .ic-chip-row{ -webkit-mask-image:linear-gradient(to left,#000 calc(100% - 56px),transparent); mask-image:linear-gradient(to left,#000 calc(100% - 56px),transparent); }
.ic-scroller.can-left.can-right .ic-chip-row{ -webkit-mask-image:linear-gradient(to right,transparent,#000 56px,#000 calc(100% - 56px),transparent); mask-image:linear-gradient(to right,transparent,#000 56px,#000 calc(100% - 56px),transparent); }
.ic-arrow{ position:absolute; top:50%; transform:translateY(-50%); z-index:2; width:30px; height:30px; border-radius:50%; border:1px solid var(--ig-border); background:#fff; color:var(--ig-black); box-shadow:0 2px 6px rgba(40,30,80,.18); font-size:18px; line-height:1; padding:0 0 2px; cursor:pointer; display:none; align-items:center; justify-content:center; font-family:inherit; }
.ic-arrow.left{ left:-4px; }
.ic-arrow.right{ right:-4px; }
.ic-scroller.can-left .ic-arrow.left, .ic-scroller.can-right .ic-arrow.right{ display:flex; }
.ic-chip-row::-webkit-scrollbar{ display:none; }
.ic-chip-row:empty{ display:none; }
.ic-sub-block{ margin:12px -12px -12px; padding:10px 12px 12px; background:#f1f0fc; border-top:1px solid #e3d2e6; border-radius:0 0 12px 12px; }
.ic-sub-block .ic-box-title{ color:var(--ig-sub); }
.ic-sub-block .ic-scroller{ margin-top:0; }
.ic-chip{ flex:0 0 auto; padding:6px 13px; border-radius:999px; border:1px solid var(--ig-border); background:var(--ig-card); font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; color:var(--ig-black); font-family:inherit; transition:background .15s,color .15s,border-color .15s; }
.ic-chip:hover{ border-color:var(--ig-gray); }
.ic-chip.active{ background:var(--ig-black); color:#fff; border-color:var(--ig-black); }
.ic-chip.muted{ font-style:italic; }
.ic-chip .count{ opacity:.55; font-weight:500; margin-left:4px; }
.ic-chip.active .count{ opacity:.8; }
.ic-chip.sub{ padding:5px 12px; font-size:12px; font-weight:500; background:#fff; border-color:#d6d8f2; }
.ic-chip.sub.active{ background:var(--ig-sub); color:#fff; border-color:var(--ig-sub); }
#ic-status{ text-align:center; color:var(--ig-gray); font-size:14px; padding:60px 20px; }
#ic-info{ max-width:470px; margin:0 auto 14px; font-size:13px; color:var(--ig-gray); display:none; }
#ic-info a{ color:var(--ig-accent); cursor:pointer; text-decoration:underline; }
#ic-info .warn{ display:block; color:#c0392b; margin-bottom:4px; }
#ic-feed{ display:flex; flex-direction:column; gap:24px; max-width:470px; margin:0 auto; }
@media (min-width:900px){ #ic-info{ max-width:540px; } }
.ic-card{ background:var(--ig-card); border:1px solid var(--ig-border); border-radius:10px; overflow:hidden; box-shadow:0 2px 10px rgba(40,30,80,.07), 0 1px 2px rgba(40,30,80,.05); }
.ic-card-head{ display:flex; flex-wrap:wrap; gap:4px 12px; padding:7px 12px; font-size:12px; color:var(--ig-gray); background:#fbf8fd; border-bottom:1px solid #efe9f3; font-variant-numeric:tabular-nums; }
.ic-card-head .id{ font-weight:600; }
.ic-card-head .fav{ color:#1e3a8a; font-weight:700; }
.ic-card.is-fav{ border:3px solid #1e3a8a; box-shadow:0 3px 14px rgba(30,58,138,.22); }
.ic-card.is-fav .ic-card-head{ background:#eef2ff; border-bottom-color:#c7d2fe; }
.ic-fav-toggle{ display:flex; align-items:center; gap:8px; margin-top:10px; font-size:13px; color:var(--ig-black); cursor:pointer; user-select:none; }
.ic-fav-toggle input{ width:16px; height:16px; margin:0; accent-color:#1e3a8a; cursor:pointer; }
.ic-card-head .where{ margin-left:auto; font-weight:600; color:#555; }
.ic-embed-slot{ min-height:200px; background:#f2f2f2; display:flex; align-items:center; justify-content:center; color:var(--ig-gray); font-size:13px; }
.ic-embed-frame{ display:block; width:100%; height:600px; border:0; background:var(--ig-card); }
.ic-fallback{ text-align:center; padding:24px 16px; }
.ic-fallback p{ margin:0 0 10px; color:var(--ig-gray); font-size:13px; }
.ic-fallback .actions{ display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
.ic-fallback a{ display:inline-block; padding:8px 18px; border-radius:999px; background:var(--ig-black); color:#fff; font-size:13px; font-weight:600; text-decoration:none; }
#ic-sentinel{ height:1px; }
#ic-more{ text-align:center; color:var(--ig-gray); font-size:13px; padding:16px; display:none; }
.ic-empty{ text-align:center; color:var(--ig-gray); font-size:13px; padding:12px; }
#ic-to-top{ position:fixed; right:16px; bottom:16px; z-index:60; width:44px; height:44px; border-radius:50%; border:1px solid var(--ig-border); background:var(--ig-card); box-shadow:0 2px 10px rgba(0,0,0,.12); font-size:18px; color:var(--ig-black); cursor:pointer; display:none; }
#ic-to-top.show{ display:block; }
#ic-qr-dialog{ border:0; border-radius:14px; padding:22px; width:min(92vw,360px); box-shadow:0 10px 40px rgba(0,0,0,.3); text-align:center; color:var(--ig-black); }
#ic-qr-dialog::backdrop{ background:rgba(0,0,0,.5); }
#ic-qr-dialog h2{ margin:0 0 14px; font-size:17px; }
#ic-qr-canvas{ width:240px; height:240px; image-rendering:pixelated; border:1px solid var(--ig-border); border-radius:6px; }
#ic-qr-url{ margin:12px 0 14px; font-size:12px; color:var(--ig-gray); word-break:break-all; user-select:all; }
#ic-qr-warn{ color:#c0392b; font-size:12px; margin:0 0 10px; display:none; }
.ic-qr-actions{ display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
`;

function buildPage() {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.innerHTML = `
<div class="ic-layout">
  <aside class="ic-sidebar">
    <div class="ic-brand">
      <div class="ic-brand-name"><span class="dot"></span><span>${escapeHTML(CFG.title)}</span></div>
      <button type="button" class="ic-btn" id="ic-qr-btn" title="Create a QR code for this page">QR code</button>
    </div>

    <section class="ic-box search" aria-label="Search">
      <div class="ic-box-title">Search</div>
      <div class="ic-line">
        <div class="ic-search-wrap">
          <input id="ic-search" type="search" placeholder="Search…" autocomplete="off" enterkeyhint="search" aria-label="Search">
          <button id="ic-search-clear" class="ic-search-clear" type="button" aria-label="Clear search">✕</button>
        </div>
        <select id="ic-search-field" aria-label="Search in field"></select>
      </div>
    </section>


    <section class="ic-box colls" aria-label="Collections">
      <div class="ic-box-title">Collections</div>
      <select id="ic-chip-sort" style="width:100%" aria-label="Order of collections"></select>
      <div class="ic-scroller">
        <button type="button" class="ic-arrow left" aria-label="Show previous collections">&#8249;</button>
        <div class="ic-chip-row" id="ic-chips"></div>
        <button type="button" class="ic-arrow right" aria-label="Show more collections">&#8250;</button>
      </div>
      <div class="ic-sub-block" id="ic-sub-block" style="display:none">
        <div class="ic-box-title">Subcategories</div>
        <div class="ic-scroller">
          <button type="button" class="ic-arrow left" aria-label="Show previous subcategories">&#8249;</button>
          <div class="ic-chip-row" id="ic-subchips"></div>
          <button type="button" class="ic-arrow right" aria-label="Show more subcategories">&#8250;</button>
        </div>
      </div>
    </section>

    <section class="ic-box order" aria-label="Order of reels">
      <div class="ic-box-title">Order of reels</div>
      <div class="ic-line">
        <select id="ic-sort-field" class="grow" aria-label="Sort by"></select>
        <button type="button" class="ic-btn ic-dir-btn" id="ic-sort-dir"></button>
      </div>
      <label class="ic-fav-toggle" id="ic-fav-toggle" style="display:none">
        <input type="checkbox" id="ic-fav-first"> Show favorites first <span aria-hidden="true">&#128155;</span>
      </label>
    </section>
  </aside>

  <main class="ic-feed-col">
    <div id="ic-status">Loading collection…</div>
    <div id="ic-info"></div>
    <div id="ic-feed" style="display:none;"></div>
    <div id="ic-sentinel"></div>
    <div id="ic-more">Loading more…</div>
  </main>
</div>

<button id="ic-to-top" type="button" aria-label="Back to search and collections">↑</button>

<dialog id="ic-qr-dialog">
  <h2>QR code</h2>
  <canvas id="ic-qr-canvas" width="240" height="240"></canvas>
  <div id="ic-qr-url"></div>
  <p id="ic-qr-warn">This page is opened from a local file, so the QR code will not work on other devices. Open the hosted version first.</p>
  <div class="ic-qr-actions">
    <button type="button" class="ic-btn" id="ic-qr-download">Download PNG</button>
    <button type="button" class="ic-btn" id="ic-qr-copy">Copy link</button>
    <button type="button" class="ic-btn" id="ic-qr-close">Close</button>
  </div>
</dialog>`;
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
}

/* -------------------------------------------------------------------------- *
 * Helpers                                                                     *
 * -------------------------------------------------------------------------- */
function escapeHTML(s) {
  return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* Lower case + no accents, so "cafe" finds "café" */
function normalize(s) {
  return String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/* Names compared as slugs: case, spaces, & and _ don't matter */
function slug(s) {
  return normalize(s).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function displayName(s) {
  if (!s) return "";
  return CFG.underscoreLabel ? String(s).replace(/\s*_\s*/g, CFG.underscoreLabel) : String(s);
}

function collectionLabel(key) {
  if (key === ALL_KEY) return "All";
  if (key === NONE_KEY) return "No collection";
  return displayName(key);
}

/* Canonical url: no tracking params, account name removed, always a trailing slash */
function sanitizeInstagramUrl(url) {
  const match = (url || "").match(/instagram\.com\/(?:[A-Za-z0-9._]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
  if (!match) {
    const bare = (url || "").split("?")[0];
    return bare && !bare.endsWith("/") ? bare + "/" : bare;
  }
  const kind = match[1].toLowerCase() === "reels" ? "reel" : match[1].toLowerCase();
  return `https://www.instagram.com/${kind}/${match[2]}/`;
}

/* "2022-05-19 7:37:15" or "2026-12-13T07:40:00+00:00" -> sortable number, NaN if unknown */
function parseDateKey(s) {
  const m = (s || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (!m) {
    const t = Date.parse(s);
    return isNaN(t) ? NaN : t;
  }
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
}

function parseCount(s) {
  const clean = String(s || "").replace(/[^\d]/g, "");
  return clean === "" ? NaN : parseInt(clean, 10);
}

function parseNumber(s) {
  const v = parseFloat(String(s || "").replace(",", "."));
  return Number.isFinite(v) ? v : NaN;
}

const NUM_FMT = new Intl.NumberFormat("en-US");
function fmtCount(n) { return isNaN(n) ? "–" : NUM_FMT.format(n); }

function fmtDate(row) {
  if (isNaN(row._date)) return row.date || "";
  return new Date(row._date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/* -------------------------------------------------------------------------- *
 * Loading                                                                     *
 * Fast CSV parser (indexOf/slice instead of char-by-char concat).             *
 * Headers are case-insensitive; empty and duplicate header cells are ignored. *
 * -------------------------------------------------------------------------- */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    let field;
    if (text.charCodeAt(i) === 34) {
      let j = i + 1;
      const parts = [];
      while (true) {
        const q = text.indexOf('"', j);
        if (q === -1) { parts.push(text.slice(j)); i = n; break; }
        parts.push(text.slice(j, q));
        if (text.charCodeAt(q + 1) === 34) { parts.push('"'); j = q + 2; continue; }
        i = q + 1;
        break;
      }
      field = parts.join("");
      while (i < n && text[i] !== "," && text[i] !== "\n" && text[i] !== "\r") i++;
    } else {
      let j = i;
      while (j < n && text[j] !== "," && text[j] !== "\n" && text[j] !== "\r") j++;
      field = text.slice(i, j);
      i = j;
    }
    row.push(field);
    if (i >= n) { rows.push(row); break; }
    const c = text[i];
    if (c === ",") { i++; if (i >= n) { row.push(""); rows.push(row); } continue; }
    if (c === "\r" && text[i + 1] === "\n") i += 2; else i++;
    rows.push(row);
    row = [];
  }
  if (!rows.length) return [];

  const header = rows.shift().map(h => h.trim().toLowerCase());
  return rows
    .filter(r => r.some(v => v.trim() !== ""))
    .map(r => {
      const obj = {};
      header.forEach((h, idx) => { if (h && !(h in obj)) obj[h] = (r[idx] || "").trim(); });
      return obj;
    });
}

/* Sheet columns -> common fields */
function canonicalRow(obj) {
  const row = {};
  for (const [key, names] of Object.entries(FIELD_ALIASES)) {
    row[key] = "";
    for (const name of names) {
      if (obj[name]) { row[key] = obj[name]; break; }
    }
  }
  if (!row.url && row.reel_id) {
    const kind = /^(post|p)$/i.test(row.type || "") ? "p" : "reel";
    row.url = `https://www.instagram.com/${kind}/${row.reel_id}/`;
  }
  return row;
}

async function loadRows() {
  try {
    const res = await fetch(SHEET_CSV_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = parseCSV(await res.text()).map(canonicalRow).filter(r => r.url);
    if (!rows.length) throw new Error("Sheet returned no rows");
    return rows;
  } catch (e) {
    console.warn("Could not load sheet, using demo data:", e);
    LOAD_WARNING = "⚠ Could not reach the sheet — showing demo data.";
    return FALLBACK_ROWS.map(canonicalRow);
  }
}

/* Precompute keys once, so sorting and searching large sheets stays fast */
function prepareRow(r, idx) {
  r._idx = idx;
  r._idNum = parseNumber(r.id);
  r._date = parseDateKey(r.date);
  r._likes = parseCount(r.likes);
  r._comments = parseCount(r.comments);
  r._url = sanitizeInstagramUrl(r.url);
  r._coll = r.collection || "";
  r._sub = r.subcategory || "";
  const fav = parseNumber(r.ranking);
  r._fav = Number.isFinite(fav) && fav > 0 ? fav : null;
  r._hay = {};
  for (const [f] of SEARCH_FIELD_DEFS) r._hay[f] = normalize(r[f]);
  r._hayAll = SEARCH_FIELD_DEFS.map(([f]) => r._hay[f]).join("\n");
  return r;
}

/* -------------------------------------------------------------------------- *
 * URL state                                                                   *
 *   ?coll=<collection>&subcat=<subcategory>  (canonical, names as slugs)      *
 *   ?collection=<name>, ?subcategory=<name>  (also work)                      *
 *   ?<name>        bare: collection, else subcategory, else legacy alias      *
 *   ?unsorted      rows without a collection                                  *
 *   &q= &field= &sort=<field>_<asc|desc> &csort= &user=                       *
 * -------------------------------------------------------------------------- */
function getLinkFromURL() {
  const params = new URLSearchParams(window.location.search);
  const coll = params.get("coll") || params.get("collection");
  const subcat = params.get("subcat") || params.get("subcategory");
  if (coll || subcat) return { coll: coll || "", subcat: subcat || "", bare: "" };

  const raw = window.location.search.replace(/^\?/, "");
  if (!raw) return null;
  const first = raw.split("&")[0];
  if (!first || first.includes("=")) return null;
  let bare = first;
  try { bare = decodeURIComponent(first.replace(/\+/g, " ")); } catch (e) { /* keep raw */ }
  return { coll: "", subcat: "", bare };
}

function resolveLink(link) {
  const none = { coll: ALL_KEY, subcat: null };
  if (!link) return none;
  const findColl = (s) => s ? (COLLECTIONS.find(c => slug(c) === slug(s)) || null) : null;
  const findSub = (s, inColl) => s
    ? (ALL_ROWS.find(r => r._sub && slug(r._sub) === slug(s) && (!inColl || r._coll === inColl)) || null)
    : null;
  const isNone = (s) => slug(s) === NONE_URL && NONE_COUNT > 0;

  if (link.bare) {
    if (isNone(link.bare)) return { coll: NONE_KEY, subcat: null };
    const c = findColl(link.bare);
    if (c) return { coll: c, subcat: null };
    const r = findSub(link.bare, null);
    if (r) return { coll: r._coll || NONE_KEY, subcat: r._sub };
    const alias = (CFG.legacyAliases || {})[slug(link.bare)];
    if (alias) return resolveLink({ coll: alias[0] || "", subcat: alias[1] || "", bare: "" });
    return none;
  }

  if (isNone(link.coll)) return { coll: NONE_KEY, subcat: null };
  let coll = findColl(link.coll);
  let subcat = null;
  if (link.subcat) {
    const r = findSub(link.subcat, coll);
    if (r) { coll = r._coll || NONE_KEY; subcat = r._sub; }
  }
  return { coll: coll || ALL_KEY, subcat };
}

function sortParam() { return `${SORT_BY}_${SORT_DESC ? "desc" : "asc"}`; }

function stateQuery(includeView) {
  const parts = [];
  if (ACTIVE_COLLECTION === NONE_KEY) parts.push("coll=" + NONE_URL);
  else if (ACTIVE_COLLECTION !== ALL_KEY) parts.push("coll=" + encodeURIComponent(slug(ACTIVE_COLLECTION)));
  if (ACTIVE_SUBCAT && ACTIVE_COLLECTION !== ALL_KEY) parts.push("subcat=" + encodeURIComponent(slug(ACTIVE_SUBCAT)));
  if (includeView) {
    if (SEARCH_QUERY) parts.push("q=" + encodeURIComponent(SEARCH_QUERY));
    if (SEARCH_QUERY && SEARCH_FIELD !== "all") parts.push("field=" + encodeURIComponent(SEARCH_FIELD));
    if (sortParam() !== CFG.defaultSort) parts.push("sort=" + encodeURIComponent(sortParam()));
    if (CHIP_SORT !== CFG.defaultChipSort) parts.push("csort=" + encodeURIComponent(CHIP_SORT));
    if (HAS_FAVS && FAV_FIRST !== (CFG.favoritesFirst !== false)) parts.push("fav=" + (FAV_FIRST ? "1" : "0"));
  }
  if (SHOW_PRIVATE) parts.push("user=" + encodeURIComponent(CFG.privateUser));
  return parts.length ? "?" + parts.join("&") : "";
}

function writeStateToURL() {
  const url = new URL(window.location.href);
  url.search = stateQuery(true);
  window.history.replaceState(null, "", url);
}

/* -------------------------------------------------------------------------- *
 * Filter / search / sort                                                      *
 * -------------------------------------------------------------------------- */
function searchingAll() {
  return CFG.searchScope === "all" && !!SEARCH_QUERY;
}

function matchesCollection(r) {
  if (searchingAll() || ACTIVE_COLLECTION === ALL_KEY) return true;
  if (ACTIVE_COLLECTION === NONE_KEY) { if (r._coll !== "") return false; }
  else if (r._coll !== ACTIVE_COLLECTION) return false;
  return !ACTIVE_SUBCAT || r._sub === ACTIVE_SUBCAT;
}

/* All terms must match (AND); "quoted phrases" stay together */
function parseTerms(q) {
  const terms = [];
  const re = /"([^"]+)"|(\S+)/g;
  let m;
  while ((m = re.exec(q)) !== null) {
    const t = normalize((m[1] || m[2]).trim());
    if (t) terms.push(t);
  }
  return terms;
}

function compareIds(a, b) {
  const na = a._idNum, nb = b._idNum;
  if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
  const c = String(a.id || "").localeCompare(String(b.id || ""), undefined, { numeric: true });
  return c || a._idx - b._idx;
}

/* Favorites first (1, 2, … ; same ranking: most likes, then id) when FAV_FIRST is on,
   then the chosen sort; empty values always last */
function compareRows(a, b) {
  if (FAV_FIRST && (a._fav !== null || b._fav !== null)) {
    if (a._fav === null) return 1;
    if (b._fav === null) return -1;
    if (a._fav !== b._fav) return a._fav - b._fav;
    const la = isNaN(a._likes) ? -1 : a._likes, lb = isNaN(b._likes) ? -1 : b._likes;
    if (la !== lb) return lb - la;
    return compareIds(a, b);
  }
  if (SORT_BY === "id") return SORT_DESC ? compareIds(b, a) : compareIds(a, b);
  const def = SORT_FIELD_DEFS.find(d => d[0] === SORT_BY);
  const prop = def ? def[2] : "_idNum";
  const va = a[prop], vb = b[prop];
  const na = isNaN(va), nb = isNaN(vb);
  if (na && nb) return compareIds(a, b);
  if (na) return 1;
  if (nb) return -1;
  if (va !== vb) return SORT_DESC ? vb - va : va - vb;
  return compareIds(a, b);
}

function buildList() {
  const terms = parseTerms(SEARCH_QUERY);
  const out = [];
  for (const r of ALL_ROWS) {
    if (!matchesCollection(r)) continue;
    if (terms.length) {
      const hay = SEARCH_FIELD === "all" ? r._hayAll : (r._hay[SEARCH_FIELD] || "");
      let ok = true;
      for (const t of terms) { if (!hay.includes(t)) { ok = false; break; } }
      if (!ok) continue;
    }
    out.push(r);
  }
  out.sort(compareRows);
  /* dedupe after sorting so the best-ranked copy of a post is kept */
  const seen = new Set();
  return out.filter(r => (seen.has(r._url) ? false : (seen.add(r._url), true)));
}

/* -------------------------------------------------------------------------- *
 * Pills                                                                       *
 * -------------------------------------------------------------------------- */
function sortNames(names, countOf) {
  const byName = (a, b) => displayName(a).localeCompare(displayName(b), undefined, { sensitivity: "base" });
  return [...names].sort((a, b) => {
    const ca = countOf(a), cb = countOf(b);
    switch (CHIP_SORT) {
      case "count_asc": return (ca - cb) || byName(a, b);
      case "name_asc":  return byName(a, b);
      case "name_desc": return byName(b, a);
      default:          return (cb - ca) || byName(a, b);
    }
  });
}

function makeChip(label, count, active, extraClass, onClick) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "ic-chip" + (extraClass ? " " + extraClass : "") + (active ? " active" : "");
  chip.innerHTML = `${escapeHTML(label)}<span class="count">${NUM_FMT.format(count)}</span>`;
  chip.addEventListener("click", onClick);
  return chip;
}

function centerActive(row) {
  const active = row.querySelector(".ic-chip.active");
  if (active && row.scrollWidth > row.clientWidth) {
    row.style.scrollBehavior = "auto";
    row.scrollLeft = active.offsetLeft - row.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    row.style.scrollBehavior = "";
  }
  /* computer: the collection pills wrap inside a scroll area with a fixed height */
  if (active && row.scrollHeight > row.clientHeight + 2) {
    row.style.scrollBehavior = "auto";
    row.scrollTop = active.offsetTop - row.offsetTop - (row.clientHeight - active.offsetHeight) / 2;
    row.style.scrollBehavior = "";
  }
  updateScrollHints(row);
}

/* Fade + arrow on the side(s) where more pills are hidden */
function updateScrollHints(row) {
  const scroller = row.parentElement;
  if (!scroller || !scroller.classList.contains("ic-scroller")) return;
  const max = row.scrollWidth - row.clientWidth;
  scroller.classList.toggle("can-left", max > 2 && row.scrollLeft > 2);
  scroller.classList.toggle("can-right", max > 2 && row.scrollLeft < max - 2);
}

function setupScrollHints() {
  document.querySelectorAll(".ic-scroller").forEach(scroller => {
    const row = scroller.querySelector(".ic-chip-row");
    row.addEventListener("scroll", () => updateScrollHints(row), { passive: true });
    scroller.querySelector(".ic-arrow.left").addEventListener("click", () => row.scrollBy({ left: -row.clientWidth * 0.7 }));
    scroller.querySelector(".ic-arrow.right").addEventListener("click", () => row.scrollBy({ left: row.clientWidth * 0.7 }));
  });
  window.addEventListener("resize", () => document.querySelectorAll(".ic-chip-row").forEach(updateScrollHints));
}

function renderChips() {
  const row = document.getElementById("ic-chips");
  const highlight = !searchingAll();
  const keys = [ALL_KEY, ...sortNames(COLLECTIONS, c => COUNTS.get(c) || 0)];
  if (NONE_COUNT) keys.push(NONE_KEY);

  const frag = document.createDocumentFragment();
  keys.forEach(key => {
    const count = key === ALL_KEY ? ALL_ROWS.length : key === NONE_KEY ? NONE_COUNT : (COUNTS.get(key) || 0);
    frag.appendChild(makeChip(collectionLabel(key), count, highlight && key === ACTIVE_COLLECTION,
      key === NONE_KEY ? "muted" : "", () => setCollection(key, null)));
  });
  row.innerHTML = "";
  row.appendChild(frag);
  centerActive(row);
  renderSubChips();
}

/* Second row: subcategories of the active collection (hidden when there are none) */
function renderSubChips() {
  const row = document.getElementById("ic-subchips");
  const title = document.getElementById("ic-sub-block");
  row.innerHTML = "";
  title.style.display = "none";
  if (searchingAll() || ACTIVE_COLLECTION === ALL_KEY) return;

  const inColl = ALL_ROWS.filter(r => ACTIVE_COLLECTION === NONE_KEY ? r._coll === "" : r._coll === ACTIVE_COLLECTION);
  const counts = new Map();
  inColl.forEach(r => { if (r._sub) counts.set(r._sub, (counts.get(r._sub) || 0) + 1); });
  if (!counts.size) return;

  title.style.display = "block";
  const frag = document.createDocumentFragment();
  frag.appendChild(makeChip("All", inColl.length, !ACTIVE_SUBCAT, "sub", () => setCollection(ACTIVE_COLLECTION, null)));
  sortNames([...counts.keys()], s => counts.get(s)).forEach(s => {
    frag.appendChild(makeChip(displayName(s), counts.get(s), s === ACTIVE_SUBCAT, "sub", () => setCollection(ACTIVE_COLLECTION, s)));
  });
  row.appendChild(frag);
  centerActive(row);
}

function setCollection(key, subcat) {
  ACTIVE_COLLECTION = key;
  ACTIVE_SUBCAT = key === ALL_KEY ? null : subcat;
  /* "all" search scope: clicking a pill leaves the search (as before in hs_reels) */
  if (CFG.searchScope === "all" && SEARCH_QUERY) setSearchValue("");
  writeStateToURL();
  renderChips();
  renderFeed();
}

/* -------------------------------------------------------------------------- *
 * Feed                                                                        *
 * -------------------------------------------------------------------------- */
function whereLabel() {
  if (ACTIVE_COLLECTION === ALL_KEY || searchingAll()) return "";
  let s = collectionLabel(ACTIVE_COLLECTION);
  if (ACTIVE_SUBCAT) s += " / " + displayName(ACTIVE_SUBCAT);
  return s;
}

function renderInfo() {
  const info = document.getElementById("ic-info");
  const total = CURRENT_LIST.length;
  let html = LOAD_WARNING ? `<span class="warn">${escapeHTML(LOAD_WARNING)}</span>` : "";
  html += `${NUM_FMT.format(total)} ${total === 1 ? "post" : "posts"}`;
  const where = whereLabel();
  if (where) html += ` in <b>${escapeHTML(where)}</b>`;
  if (SEARCH_QUERY) {
    html += ` matching “${escapeHTML(SEARCH_QUERY)}”`;
    if (searchingAll()) html += " in all collections";
    else if (ACTIVE_COLLECTION !== ALL_KEY) html += ` · <a id="ic-search-all">search all collections</a>`;
  }
  info.innerHTML = html;
  info.style.display = "block";
  const link = document.getElementById("ic-search-all");
  if (link) link.addEventListener("click", () => setCollection(ALL_KEY, null));
}

function renderFeed() {
  const feed = document.getElementById("ic-feed");
  if (cardObserver) cardObserver.disconnect();
  renderGeneration++;
  embedQueue = [];
  activeEmbeds = 0;
  feed.innerHTML = "";
  RENDERED = 0;

  CURRENT_LIST = buildList();
  renderInfo();

  if (!CURRENT_LIST.length) {
    feed.innerHTML = `<div class="ic-empty">${SEARCH_QUERY ? "No posts match this search." : "No links in this collection yet."}</div>`;
    document.getElementById("ic-more").style.display = "none";
    return;
  }

  cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        enqueueEmbed(entry.target.querySelector(".ic-embed-slot"), entry.target.dataset.url);
        cardObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "300px 0px" });

  /* back to the start of the list (only when scrolled past it) */
  const info = document.getElementById("ic-info");
  const listTop = info.getBoundingClientRect().top + window.scrollY - 12;
  if (window.scrollY > listTop) window.scrollTo({ top: Math.max(0, listTop) });
  appendBatch();
}

function cardHead(row) {
  const showWhere = ACTIVE_COLLECTION === ALL_KEY || searchingAll();
  const bits = [];
  for (const f of CFG.cardFields) {
    if (f === "fav" && row._fav !== null) bits.push(`<span class="fav" title="Favorite ${row._fav}">&#128155; ${escapeHTML(String(row._fav))}</span>`);
    else if (f === "id" && row.id) bits.push(`<span class="id">${escapeHTML(row.id)}</span>`);
    else if (f === "date" && row.date) bits.push(`<span title="${escapeHTML(row.date)}">${escapeHTML(fmtDate(row))}</span>`);
    else if (f === "likes" && !isNaN(row._likes)) bits.push(`<span>♥ ${fmtCount(row._likes)}</span>`);
    else if (f === "comments" && !isNaN(row._comments)) bits.push(`<span>💬 ${fmtCount(row._comments)}</span>`);
    else if (f === "where") {
      /* All / search in all: collection / subcategory. In a collection without a subcategory pill: the subcategory. */
      const where = showWhere
        ? [row._coll ? displayName(row._coll) : "No collection", displayName(row._sub)].filter(Boolean).join(" / ")
        : (!ACTIVE_SUBCAT && row._sub ? displayName(row._sub) : "");
      if (where) bits.push(`<span class="where">${escapeHTML(where)}</span>`);
    }
  }
  return bits.length ? `<div class="ic-card-head">${bits.join("")}</div>` : "";
}

function appendBatch() {
  const feed = document.getElementById("ic-feed");
  const end = Math.min(RENDERED + CFG.batchSize, CURRENT_LIST.length);
  const frag = document.createDocumentFragment();
  for (let i = RENDERED; i < end; i++) {
    const row = CURRENT_LIST[i];
    const card = document.createElement("div");
    card.className = "ic-card" + (row._fav !== null ? " is-fav" : "");
    card.dataset.url = row._url;
    card.innerHTML = `${cardHead(row)}<div class="ic-embed-slot">Loading embed…</div>`;
    frag.appendChild(card);
    cardObserver.observe(card);
  }
  feed.appendChild(frag);
  RENDERED = end;
  document.getElementById("ic-more").style.display = RENDERED < CURRENT_LIST.length ? "block" : "none";
}

function setupInfiniteScroll() {
  sentinelObserver = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting) && RENDERED < CURRENT_LIST.length) appendBatch();
  }, { rootMargin: "1200px 0px" });
  sentinelObserver.observe(document.getElementById("ic-sentinel"));
}

/* -------------------------------------------------------------------------- *
 * Embeds: plain iframes on https://www.instagram.com/<reel|p>/<id>/embed,     *
 * loaded through a queue so Instagram doesn't throttle us.                    *
 * -------------------------------------------------------------------------- */
function enqueueEmbed(slot, url) {
  if (!slot) return;
  embedQueue.push({ slot, url, gen: renderGeneration });
  pumpQueue();
}

function pumpQueue() {
  while (activeEmbeds < CFG.maxConcurrentEmbeds && embedQueue.length) {
    const job = embedQueue.shift();
    if (job.gen !== renderGeneration || !job.slot.isConnected) continue;
    activeEmbeds++;
    startEmbed(job);
  }
}

function startEmbed(job) {
  const { slot } = job;
  const cleanUrl = sanitizeInstagramUrl(job.url);
  let finished = false;
  let timer = null;

  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    if (job.gen === renderGeneration) {
      activeEmbeds = Math.max(0, activeEmbeds - 1);
      setTimeout(pumpQueue, CFG.embedGapMs);
    }
  };
  slot.dataset.rendered = "";
  slot._finishEmbed = finish;

  const frame = document.createElement("iframe");
  frame.src = `${cleanUrl}embed`;
  frame.className = "ic-embed-frame";
  frame.setAttribute("scrolling", "no");
  frame.setAttribute("allowtransparency", "true");
  frame.setAttribute("allowfullscreen", "true");
  frame.setAttribute("title", "Instagram post");
  /* load also fires for Instagram's login redirect: it only frees the queue,
     "rendered" is decided by the MEASURE message */
  frame.addEventListener("load", () => setTimeout(finish, CFG.embedGapMs));
  slot.innerHTML = "";
  slot.appendChild(frame);

  timer = setTimeout(() => { checkEmbed(slot, cleanUrl); finish(); }, CFG.embedTimeoutMs);
}

/* A rendered embed posts MEASURE messages (with its height) to this window.
   Private / removed posts redirect to a login page that can't be framed. */
window.addEventListener("message", (ev) => {
  if (ev.origin !== "https://www.instagram.com") return;
  let data = ev.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch (e) { return; } }
  if (!data || data.type !== "MEASURE") return;
  anyEmbedMeasured = true;
  document.querySelectorAll(".ic-embed-slot iframe").forEach(frame => {
    if (frame.contentWindow !== ev.source) return;
    const h = data.details && Number(data.details.height);
    if (h > 0) frame.style.height = Math.ceil(h) + "px";
    const slot = frame.closest(".ic-embed-slot");
    if (slot) {
      slot.dataset.rendered = "1";
      if (slot._finishEmbed) slot._finishEmbed();
    }
  });
});

function checkEmbed(slot, cleanUrl) {
  if (!slot || !slot.isConnected || slot.dataset.rendered === "1") return;
  /* No embed has ever reported back: we can't tell a failure from a protocol change, leave it */
  if (slot.querySelector("iframe") && !anyEmbedMeasured) return;
  slot.innerHTML = `
    <div class="ic-fallback">
      <p>This post didn't load.</p>
      <div class="actions">
        <button type="button" class="ic-btn ic-retry">Retry</button>
        <a href="${escapeHTML(cleanUrl)}" target="_blank" rel="noopener noreferrer">Open on Instagram ↗</a>
      </div>
    </div>`;
  slot.querySelector(".ic-retry").addEventListener("click", () => {
    slot.innerHTML = "Loading embed…";
    enqueueEmbed(slot, cleanUrl);
  });
}

/* -------------------------------------------------------------------------- *
 * Controls                                                                    *
 * -------------------------------------------------------------------------- */
function setSearchValue(value) {
  SEARCH_QUERY = value;
  const input = document.getElementById("ic-search");
  if (input.value !== value) input.value = value;
  document.getElementById("ic-search-clear").classList.toggle("show", !!value);
}

function renderSortControls() {
  const sel = document.getElementById("ic-sort-field");
  sel.value = SORT_BY;
  const def = SORT_FIELD_DEFS.find(d => d[0] === SORT_BY) || SORT_FIELD_DEFS[0];
  const now = SORT_DESC ? def[4] : def[3];
  const next = SORT_DESC ? def[3] : def[4];
  const btn = document.getElementById("ic-sort-dir");
  btn.innerHTML = `<span class="tri">${SORT_DESC ? "&#9660;" : "&#9650;"}</span>${escapeHTML(now)}`;
  btn.title = `Now sorted by ${def[1]}: ${now}. Click for ${next}.` + (HAS_FAVS && FAV_FIRST ? " Favorites stay on top." : "");
  btn.setAttribute("aria-label", btn.title);
}

function saveSort() {
  if (!CFG.sortStorageKey) return;
  try { localStorage.setItem(CFG.sortStorageKey, sortParam()); } catch (e) { /* storage unavailable */ }
}

function setupControls() {
  const input = document.getElementById("ic-search");
  const clearBtn = document.getElementById("ic-search-clear");
  const fieldSel = document.getElementById("ic-search-field");
  const sortSel = document.getElementById("ic-sort-field");
  const dirBtn = document.getElementById("ic-sort-dir");
  const chipSortSel = document.getElementById("ic-chip-sort");

  fieldSel.innerHTML = `<option value="all">All fields</option>` +
    SEARCH_FIELDS.map(f => `<option value="${f}">${escapeHTML(SEARCH_FIELD_DEFS.find(d => d[0] === f)[1])}</option>`).join("");
  sortSel.innerHTML = SORT_FIELDS.map(f => `<option value="${f}">${escapeHTML(SORT_FIELD_DEFS.find(d => d[0] === f)[1])}</option>`).join("");
  chipSortSel.innerHTML = CHIP_SORT_OPTIONS.map(([v, l]) => `<option value="${v}">${escapeHTML(l)}</option>`).join("");

  setSearchValue(SEARCH_QUERY);
  fieldSel.value = SEARCH_FIELD;
  chipSortSel.value = CHIP_SORT;
  renderSortControls();

  /* "Show favorites first": only offered when the sheet has favorites */
  const favBox = document.getElementById("ic-fav-first");
  document.getElementById("ic-fav-toggle").style.display = HAS_FAVS ? "flex" : "none";
  favBox.checked = FAV_FIRST;
  favBox.addEventListener("change", () => {
    FAV_FIRST = favBox.checked;
    renderSortControls();
    writeStateToURL();
    renderFeed();
  });

  let timer = null;
  const applySearch = () => {
    const q = input.value.trim();
    clearBtn.classList.toggle("show", !!input.value);
    if (q === SEARCH_QUERY) return;
    SEARCH_QUERY = q;
    writeStateToURL();
    renderChips();
    renderFeed();
  };
  input.addEventListener("input", () => {
    clearBtn.classList.toggle("show", !!input.value);
    clearTimeout(timer);
    timer = setTimeout(applySearch, 250);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { clearTimeout(timer); applySearch(); input.blur(); }
    if (e.key === "Escape") { input.value = ""; clearTimeout(timer); applySearch(); }
  });
  clearBtn.addEventListener("click", () => { input.value = ""; clearTimeout(timer); applySearch(); input.focus(); });
  fieldSel.addEventListener("change", () => {
    SEARCH_FIELD = fieldSel.value;
    writeStateToURL();
    if (SEARCH_QUERY) renderFeed();
  });
  sortSel.addEventListener("change", () => {
    SORT_BY = sortSel.value;
    /* id: A–Z first; date / likes / comments: newest / most first */
    SORT_DESC = SORT_BY !== "id";
    renderSortControls();
    saveSort();
    writeStateToURL();
    renderFeed();
  });
  dirBtn.addEventListener("click", () => {
    SORT_DESC = !SORT_DESC;
    renderSortControls();
    saveSort();
    writeStateToURL();
    renderFeed();
  });
  chipSortSel.addEventListener("change", () => {
    CHIP_SORT = chipSortSel.value;
    writeStateToURL();
    renderChips();
    const chips = document.getElementById("ic-chips");
    chips.style.scrollBehavior = "auto";
    chips.scrollLeft = 0;
    chips.style.scrollBehavior = "";
    updateScrollHints(chips);
  });

  const toTop = document.getElementById("ic-to-top");
  window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 600), { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* -------------------------------------------------------------------------- *
 * QR code for the current deeplink (library loaded on first use)              *
 * -------------------------------------------------------------------------- */
let qrLibPromise = null;
function loadQrLib() {
  if (window.qrcode) return Promise.resolve();
  if (!qrLibPromise) {
    qrLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = CFG.qrLibUrl;
      s.onload = () => resolve();
      s.onerror = () => { qrLibPromise = null; reject(new Error("QR library could not be loaded")); };
      document.head.appendChild(s);
    });
  }
  return qrLibPromise;
}

function currentShareUrl() {
  const url = new URL(window.location.href);
  url.hash = "";
  url.search = stateQuery(false);
  return url.toString();
}

function drawQR(text) {
  const canvas = document.getElementById("ic-qr-canvas");
  const ctx = canvas.getContext("2d");
  const qr = window.qrcode(0, "M");
  qr.addData(text, "Byte");
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 4;
  const cell = Math.floor(960 / (n + quiet * 2));
  const total = cell * (n + quiet * 2);
  canvas.width = canvas.height = total;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, total, total);
  ctx.fillStyle = "#000000";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
}

function setupQR() {
  const dialog = document.getElementById("ic-qr-dialog");
  const urlBox = document.getElementById("ic-qr-url");
  let shownUrl = "";

  document.getElementById("ic-qr-btn").addEventListener("click", async () => {
    shownUrl = currentShareUrl();
    urlBox.textContent = shownUrl;
    document.getElementById("ic-qr-warn").style.display = window.location.protocol === "file:" ? "block" : "none";
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    try {
      await loadQrLib();
      drawQR(shownUrl);
    } catch (e) {
      console.warn("QR generation failed:", e);
      urlBox.textContent = "Could not create the QR code (is the QR library blocked?) " + shownUrl;
    }
  });
  document.getElementById("ic-qr-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  document.getElementById("ic-qr-download").addEventListener("click", () => {
    const a = document.createElement("a");
    const name = [ACTIVE_COLLECTION === ALL_KEY ? "all" : ACTIVE_COLLECTION === NONE_KEY ? NONE_URL : ACTIVE_COLLECTION, ACTIVE_SUBCAT]
      .filter(Boolean).map(slug).join("-");
    a.download = `qr-${slug(CFG.title)}-${name}.png`;
    a.href = document.getElementById("ic-qr-canvas").toDataURL("image/png");
    a.click();
  });
  document.getElementById("ic-qr-copy").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(shownUrl); btn.textContent = "Copied ✓"; }
    catch (err) { btn.textContent = "Copy failed"; }
    setTimeout(() => { btn.textContent = "Copy link"; }, 1500);
  });
}

/* -------------------------------------------------------------------------- *
 * Init                                                                        *
 * -------------------------------------------------------------------------- */
function parseSortValue(s) {
  const m = String(s || "").match(/^([a-z]+)_(asc|desc)$/);
  if (!m || !SORT_FIELDS.includes(m[1])) return null;
  return { by: m[1], desc: m[2] === "desc" };
}

async function init() {
  buildPage();
  const raw = await loadRows();
  ALL_ROWS = raw
    .filter(r => (r.status || "active").toLowerCase() !== "hidden")
    .filter(r => SHOW_PRIVATE || !PRIVATE_SET.has(String(r.collection || "").trim().toLowerCase()))
    .map(prepareRow);

  COUNTS = new Map();
  NONE_COUNT = 0;
  for (const r of ALL_ROWS) {
    if (r._coll) COUNTS.set(r._coll, (COUNTS.get(r._coll) || 0) + 1);
    else NONE_COUNT++;
  }
  COLLECTIONS = [...COUNTS.keys()];
  SEARCH_FIELDS = SEARCH_FIELD_DEFS.map(d => d[0]).filter(f => ALL_ROWS.some(r => r[f]));
  HAS_FAVS = ALL_ROWS.some(r => r._fav !== null);
  SORT_FIELDS = SORT_FIELD_DEFS.filter(d => ALL_ROWS.some(r => !isNaN(r[d[2]]))).map(d => d[0]);
  if (!SORT_FIELDS.length) SORT_FIELDS = ["id"];

  const params = new URLSearchParams(window.location.search);
  SEARCH_QUERY = (params.get("q") || "").trim();
  let f = params.get("field");
  f = FIELD_URL_ALIASES[f] || f;
  SEARCH_FIELD = SEARCH_FIELDS.includes(f) ? f : "all";

  let stored = null;
  if (CFG.sortStorageKey) { try { stored = localStorage.getItem(CFG.sortStorageKey); } catch (e) { /* storage unavailable */ } }
  const sort = parseSortValue(params.get("sort")) || parseSortValue(stored) || parseSortValue(CFG.defaultSort)
    || { by: SORT_FIELDS[0], desc: SORT_FIELDS[0] !== "id" };
  SORT_BY = sort.by;
  SORT_DESC = sort.desc;

  const fp = params.get("fav");
  if (fp === "0" || fp === "1") FAV_FIRST = fp === "1";

  const cs = params.get("csort");
  CHIP_SORT = CHIP_SORT_OPTIONS.some(o => o[0] === cs) ? cs : CFG.defaultChipSort;

  const link = getLinkFromURL();
  const resolved = resolveLink(link);
  ACTIVE_COLLECTION = resolved.coll;
  ACTIVE_SUBCAT = resolved.coll === ALL_KEY ? null : resolved.subcat;
  /* rewrite old-style links (?bailout, ?Vegan) to the canonical form */
  writeStateToURL();

  document.getElementById("ic-status").style.display = "none";
  document.getElementById("ic-feed").style.display = "flex";
  setupControls();
  setupQR();
  setupScrollHints();
  setupInfiniteScroll();
  renderChips();
  renderFeed();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
