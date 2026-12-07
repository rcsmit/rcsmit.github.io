<!-- version = "20261202-102500" -->
# citymap — reusable curated city map

Shared engine for maps like `rcsmit.github.io/rome/`. One engine, one settings file for all cities, and a tiny `index.html` per city.

```
citymap/          <- publish once (e.g. rcsmit.github.io/citymap/)
  citymap.js      generic code
  citymap.css     generic styles (colours/fonts are CSS variables)
  config.js       settings of EVERY city: window.CITYMAP_CITIES = { _all: {...}, rome: {...}, berlin: {...} }
rome/index.html   <- one folder per city: title, favicon and the three script tags below
paris/index.html
```

A city's index.html only names the city:
```html
<script>window.CITYMAP_CITY = "rome";</script>
<script src="../citymap/config.js"></script>
<script src="../citymap/citymap.js"></script>
```
Without `CITYMAP_CITY` the folder name is used (`/rome/` → `rome`, case does not matter).

Settings are applied in this order, later wins: defaults in citymap.js → `_all` in config.js (shared by every city) → the city's block in config.js → an optional inline `window.CITYMAP_CONFIG` in that city's index.html → URL parameters (`?filters=1`). Objects such as `theme`, `scores` or `strings` are merged key by key; lists (`palette`, `fallbackData`) are replaced as a whole.

⚠ config.js is shared: one typo (missing comma or bracket) stops **all** city maps. Check the browser console after editing. A city that is not in config.js shows an error message naming the missing block.

## New city in 3 steps
1. Copy a city block in `citymap/config.js` (e.g. `rome: {…},`) and rename it to the new folder name, e.g. `paris`. Change `name`, `city`, `tagline`, `center`, `sheet`, `theme`, `disclaimer`, `popupWarning`, `storageKey`. Delete `fallbackData`/`fallbackMeta` (or replace with demo rows for that city).
2. Copy `rome/index.html` to `paris/index.html`; change `<title>`, the description and `CITYMAP_CITY`. Add a `favicon.ico`.
3. Publish. The script tag `../citymap/citymap.js` works when `citymap/` and the city folders are siblings on the same GitHub Pages domain (`rcsmit.github.io`). Use the absolute URL `https://rcsmit.github.io/citymap/citymap.js` when the folders live elsewhere.

## Google Sheet
Share it as **Anyone with the link → Viewer**.

> ⚠ **The sheet is public.** The sheet's address is written in the map's code (`config.js`), and anyone can see that code in their browser. So anyone who looks can open the sheet. They can read, copy, scrape or reuse **everything** in it: every tab and every column, including the columns the map doesn't show and tabs the map doesn't use (e.g. a `…_posts` tab). They can't change anything. **Never put anything private in this sheet:** no personal phone numbers or e-mail addresses, no passwords, no notes that are not meant for the public.

- Tab `MASTER` (name configurable): columns `Id`, `Layer`, `naam`, `address`, `LON`, `LAT`, `website`, `remarks`. Rename the columns your sheet uses via `fields`.
- Column `Status` (optional, name configurable via `fields.status`): with `showStatus: true` and the column filled, a **Status** dropdown (default `ALL`) appears in the sidebar and filters places and layers. `?status=Open` preselects a value.
- Column `Region` (optional, name configurable via `fields.region`, header case does not matter): a **Region** dropdown appears inside the **Filters** panel (so only when `showFilters` is on; without the panel there is no region filter and `?region=` is ignored). Its options (with counts) are the regions of the places in the active layers; it is hidden when those places have no region, and goes back to `ALL` when the chosen region is no longer among them. Places without a region are hidden while a region is selected. `?region=North` preselects a value.
- Column `Sublayer` (optional, name configurable via `fields.sublayer`, header case does not matter): splits a layer into sublayers, e.g. `Temples` → `Top`, `Old City`, `Outside Moat`, `4 km+`. See **Layers and sublayers** below. Sheets without this column work exactly as before.
- Tab `LAYERS` (optional): columns `Layer`, `Sublayer` (optional), `Description`, `Source`. Shown as hover tooltip and above each table. A row with an empty `Sublayer` describes the layer; a row with a `Sublayer` describes that sublayer (a sublayer without its own row shows its layer's description in the place list).
  - Optional columns `in_use` and `visible_default` (TRUE/FALSE, 1/0, ja/nee or a checkbox):
    - `in_use` = FALSE: the layer (layer row) or that one sublayer (sublayer row) is left out completely: no markers, not in the sidebar, not in the list. Empty = in use.
    - `visible_default` = TRUE: switched on at load. Only used when `defaultLayers` is **not** set in `config.js` / `index.html`; a `defaultLayers` there always wins. An empty sublayer cell takes the value of its layer row.
- Places with impossible coordinates (lat outside ±90, lon outside ±180) stay in the list without a marker and are listed as a table in the browser console.
- The `naam` cell may contain a pasted Google Maps place link (`https://www.google.com/maps/place/…`). The map shows the place name, takes LAT/LON from the link when those cells are empty, and builds the "Google Maps" link from the coordinates and the name (`…/maps/search/?api=1&query=<lat>,<lon>+<name>`). Short `maps.app.goo.gl` links cannot be decoded.
- `address` and `website` are optional and are shown in the marker popup. The bottom table lists name, distance and the action icons, with the remarks on a full-width line under the name. The printed legend leaves out the address column when no row has one.
- `Id` is optional. Clicking a place name (or 📍) in the bottom table zooms to that marker and opens its popup; this works for every row with coordinates, with or without an `Id`. When any row has an `Id`, a thin `#` column appears in the table.
- Distance: the table has a thin **km** column, computed in the browser (haversine). It measures from the visitor's position once the "My location" button has found it, otherwise from the city centre (`distanceCenter`, or `center`). No sheet column needed.
- `rating` and `reviews` (optional; names configurable via `fields.rating` / `fields.reviews`; headers such as `Google rating`, `rating_count`, `Number of reviews`, `Reviews count` are recognised too; case, spaces and underscores do not matter): a thin **★** and **Rev.** column appear only when the sheet fills them. Ratings may use a comma (`4,6`); review counts may be `1234`, `1.234`, `1,234` or `1.2k`. An optional `rating_date` column (`fields.ratingDate`) is shown when hovering the rating and review values ("… — as of 2026-11-20").
- Quality and popularity (optional, computed in the browser, nothing to add to the sheet): `scores: { quality: true, popularity: true, weight: 50 }` in the city's block in `config.js` adds a **Q** and/or **P** column (and sort options). Both are off unless that key is present. They need the rating and review columns and are calculated per layer: **Q** = (n × rating + weight × layer average) / (n + weight), the rating corrected for few reviews; **P** = Q × log10(n + 1), scaled so the best place of each layer is 100. `weight` (default 50) is how many reviews it takes before a place's own rating counts for half. It can also be `'auto'` (the median number of reviews in each layer) or set per layer: `weight: { default: 50, Coffee: 20, Temples: 'auto' }` (layer names as in the sheet; layers not listed use `default`).
- Sorting: click a column header (`#`, Name, km, ★, Rev.) to sort the places within each layer; click again to reverse, a third time for sheet order. Empty values always go last. In the right-hand list (`listPosition: "right"`) a **Sort** dropdown does the same, and distance / rating / reviews are shown under each name.

## Layers and sublayers
- Fill `Sublayer` for the points of a layer you want to split. In a layer that has sublayers, points with an empty `Sublayer` are grouped as **Other** (string `sublayerOther`).
- Sidebar: one row per layer. A layer with sublayers has a ▸ button that folds its sublayers open; its checkbox switches all its sublayers, and shows `–` when only some are on. Layers that are only partly on are unfolded when the page opens (`expandSublayers: true` unfolds all of them).
- Colours: each layer gets the next palette colour, as before. Its first sublayer keeps that colour, the others get lighter/darker shades of it (`sublayerColors: "shades"`) or their own palette colours (`sublayerColors: "palette"`). `layerColors` may pin `"Temples"` or `"Temples/Top"`.
- Place list, popups, the printed legend and the SVG export name a sublayer `Temples › Top`. Q/P scores are computed per sublayer; `scores.weight` may list `"Temples/Top"` or `"Temples"` (applies to all its sublayers).
- Deeplinks and `defaultLayers`: `Temples` = the whole layer, `Temples/Top` = one sublayer, e.g. `?layer=Temples/Top,Yoga%20%26%20Sport`. The address bar writes a layer whose sublayers are all on as just its name. With a number, `defaultLayers: 4` switches on the first 4 layers with all their sublayers.

## Config keys (in config.js; all optional except `center` and `sheet.id`)
| Key | Default | Meaning |
|---|---|---|
| `name`, `accentWord`, `tagline`, `documentTitle` | `"City map"` | Sidebar title; `accentWord` is the word in the title shown italic gold |
| `city` | `name` | City name used in the table's 🔍 Google Maps search (`<place> <city>`), e.g. `"Chiang Mai"` |
| `center`, `zoom`, `maxZoom` | – / 12 / 19 | Initial map view; `center` is `[lat, lon]` |
| `sheet` | `{id, dataTab:"MASTER", layersTab:"LAYERS"}` | Google Sheet |
| `fields`, `metaFields` | see engine | Column names in the two tabs |
| `theme` | CSS defaults | `cream, warmWhite, accent, accentDark, gold, deep, muted, border, borderSoft, subtle, headerSub, disclaimerBg, disclaimerText, warnBg, warnBorder, warnText, popupWarn`. `accentDark` is derived from `accent` if omitted |
| `fonts` | Playfair Display / Lato | `{heading, body, url}` — Google Fonts family names (or a full `url`) |
| `palette`, `layerColors` | 30 fixed colours | Colours given to layers in sheet order; `layerColors` pins a colour per layer name or `"Layer/Sublayer"` |
| `sublayerColors` | `"shades"` | `"shades"`: sublayers get shades of their layer colour; `"palette"`: each sublayer its own palette colour |
| `expandSublayers` | `false` | `true` unfolds every layer's sublayers in the sidebar on load |
| `disclaimer`, `popupWarning` | empty | Sidebar footer text and the line at the bottom of every popup (omitted when empty) |
| `favourite` | `null` | `{ field: "favourite", match: "", mark: "💛", title: "Favourite" }`: a mark after the name (list, popup, map label). `match: ""` = the cell is TRUE / 1 / yes / x (checkbox column); otherwise the cell must contain `match` |
| `logo` | `''` | Image in the sidebar header instead of the title: `"logo.jpg"` or `{ src, alt, height: 150, round: true, inset: 0, href }` |
| `startBounds` | `null` | `[[south, west], [north, east]]`: the map opens on this area (also the "show all" view); a `?layer=` deeplink still fits its places |
| `edgeHints` | `false` | Arrows with a count at the map edges for places outside the view; click zooms out to them |
| `fields.instagram`, `instagramEmbed` | `instagram_url`, `'desktop'` | Reel/post link column; the popup shows the reel on `'desktop'`, `'always'` or `'never'` (phones always get the link) |
| `remarksLines` | `0` | > 0: remarks show at most this many lines in the place list (click for all) |
| `printButton` | `true` | "Print map" button |
| `stylesheet` | `''` | Extra CSS file(s) of this map, loaded after citymap.css (relative to the page). Only the differences; colours go in `theme` |
| `defaultLayers` | `4` | Layers on at load: a number (first N layers), a list of `"Layer"` / `"Layer/Sublayer"` names, or `"all"` |
| `showMapStyle` | `false` | `true` shows the **Map style** dropdown (the visitor's choice is remembered). Off: the map always uses `defaultBasemap` |
| `showStatus` | `false` | `true` shows the **Status** dropdown (needs a filled `Status` column). Off: no status filter, `?status=` is ignored |
| `showFilters` | `false` | `true` adds a folding **Filters** panel under the layers (closed on load, shows "n active" when something is set): min/max Google rating, min/max number of reviews (each row only when the sheet has that column) and the Region dropdown. An empty box means no limit; places without a rating / review count are hidden once a limit on that value is set. The panel hides itself when it has nothing to show. **Clear filters** resets it. `?filters=1` or `?filters=0` in the address overrules this setting (the QR code keeps it) |
| `edgeHints` | `true` | Small arrows with a count at the map edges (↑ ↗ → … ↖) for places of the active layers that are outside the view; clicking one zooms out just enough to show them. `false` switches them off |
| `startBounds` | `null` | `[[south, west], [north, east]]`: the map opens on this area instead of on all places (also where the reset button goes back to). A `?layer=` link still fits its own places |
| `storageKey` | `"citymap"` | Prefix for the saved basemap preference — use one per city |
| `defaultBasemap` | `"positron"` | `positron, dark, bright, liberty, fiord, positron_nolabels, dark_nolabels` |
| `clusterMaxRadius`, `clusterDisableAtZoom` | 60 / 13 | Marker clustering |
| `scores` | `{quality:false, popularity:false, weight:50}` | Computed Q / P columns per layer, see above |
| `showNames` | `false` | Initial state of the "Show names on map" toggle; the visitor's own choice is remembered in the browser. Labels never overlap: each takes the first free spot right/left/above/below its dot, labels without room are hidden until you zoom in (hovering the dot shows it). Earlier layers and earlier sheet rows win when space is short |
| `locate` | `true` | "My location" button under the zoom control. The position is only requested when it is pressed, shown as a pulsing blue diamond with accuracy circle (top-right, next to the zoom buttons), never stored or tracked. Needs https (GitHub Pages is). `false` removes the button |
| `resetView` | `true` | "Show all" button under the location button: zooms back to the opening view (all places of the active layers). `false` removes it |
| `qr` | `{enabled:false, url:""}` | `enabled:true` adds a "QR code" button (modal, SVG download) and a QR on the printed map. It encodes `url` (or the current page address) plus the active `?layer=` selection |
| `distanceCenter` | `center` | `[lat, lon]` the km column measures from while the visitor has not used "My location" |
| `listPosition` | `"bottom"` | Place list under the map, or `"right"`: a third column with each place's name, 🔍/📍 icons and description on its own line. Phones always use the bottom list |
| `allMapsLink` | `{url:"https://rcsmit.github.io/citymap/", text:"ALL CITYMAPS"}` | Banner link under the QR / print buttons. `url:""` hides it |
| `svgExport` | `true` | "⬇ SVG export" button: downloads the places of the active layers (current filters) at the current zoom. Each layer becomes these SVG layers: `<layer> points small r5` / `medium r7` / `large r9`, `numbers` (in the dots, same numbering as the printed map), `names` and `list` (one text block, `1. Name` per line, to the right of the map). Plain SVG 1.1: every layer is a top-level group named by its id, so it opens in Gravit/Corel Vector, Illustrator, Affinity, Figma and Inkscape |
| `referencePoints` | `{name:"Reference points", points:[]}` | Extra SVG layer with crosses for aligning the export on a base map, e.g. `{name:"Moat corners", points:[{name:"NE – Si Phum", lat:18.7952, lon:98.99362}, …]}`. Not shown on the map |
| `fallbackData`, `fallbackMeta` | none | Rows/descriptions used when the sheet is unreachable |
| `strings` | English | Every UI text, e.g. `placesCount: "{n} plaatsen"` or `loadingMap: "Kaart laden…"` for a Dutch map |

Loading: the page first shows a loading screen (spinner + map name), loads all stylesheets and fonts (fonts wait at most 1.5 s), and only then builds the page, so there is no flash of unstyled text. Optional: put `<style>html{background:#faf6f0}</style>` (your `cream` colour) in the `<head>` of the city's index.html so even the first moment before citymap.js arrives is not white.

Deeplinks: `?layer=Gelato,Pizza2` activates those layers on load (`?layer=Temples/Top` a single sublayer); `?status=Open` selects a status; `?region=North` selects a region; `?minrating=4.5&maxrating=5&minreviews=100&maxreviews=5000` fill the Filters panel (and open it); `?filters=1` / `?filters=0` shows or hides the Filters panel, whatever config.js says. Layer names in the sidebar and the place list show the number of places in brackets.
