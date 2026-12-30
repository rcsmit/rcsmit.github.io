/* ============================================================================
   citymap.js — reusable curated city map (Leaflet + MapLibre vector tiles,
   data from a public Google Sheet).

   Usage in a location's index.html:
       <script>window.CITYMAP_CONFIG = { ...location specific settings... };</script>
       <script src="../citymap/citymap.js"></script>
   The script loads its own stylesheet (citymap.css, next to this file) and all
   third-party libraries, and builds the whole page inside <body>.
   Every option is documented in README.md.

   Version history (generic engine)
   # version : 20260607-120000 - Initial version
   # version : 20260607-130000 - Auto-fit, select all, disclaimer, compact website
   # version : 20260607-131000 - fitBounds on every layer change
   # version : 20260607-140000 - LAYERS tab fetch, layer meta
   # version : 20260607-260000 - 100dvh so Android nav buttons don't clip the layout
   # version : 20260607-270000 - Deeplinks: ?layer=Gelato or ?layer=Gelato,Pizza2; URL syncs with selection
   # version : 20260607-280000 - Warning banner when a deeplinked layer isn't found
   # version : 20260607-290000 - Warning clears on manual change; "no layers selected" overlay
   # version : 20260607-300000 - Table row actions: search on Google Maps, show on map
   # version : 20260622-090000 - Precise Google Maps links (lat/lon); print version with numbered pins + legend
   # version : 20260622-100000 - Basemap dropdown, preference saved in localStorage
   # version : 20260804-120000 - Narrower mobile popups; table only lists rows inside the viewport
   # version : 20260921-113202 - OpenFreeMap vector tiles via MapLibre GL (replaces CARTO raster tiles)
   # version : 20261107-102300 - Split into generic engine (citymap.js/css) + per-location config in index.html;
   #                             robust CSV parser (quoted newlines, escaped quotes); only http(s) links accepted
   #                             from the sheet; stable layer colours; event delegation instead of inline handlers
   # version : 20261107-110000 - Optional QR code (config.qr): sidebar button with modal + SVG download, and a QR
   #                             in the printed legend; show-on-map popup fix (markercluster zoomToShowLayer)
   # version : 20261107-130000 - A Google Maps place link in the name column is decoded: name, exact coordinates
   #                             (if LAT/LON are empty) and a clean direct Maps link (tracking parameters removed)
   # version : 20261107-132200 - "My location" button under the zoom control (config.locate): blue dot with accuracy
   #                             circle, one-shot (no tracking), clear messages when denied / unavailable / timed out
   # version : 20261107-140600 - Zoom + location buttons moved to the top right (no longer under the sidebar strip on
   #                             phones); own location marker is a pulsing diamond, distinct from the round place markers
   # version : 20261107-145500 - "Show names on map" toggle (permanent labels, remembered per browser) and a Status
   #                             dropdown (default ALL) built from the sheet's Status column; ?status= deeplink
   # version : 20261123-132500 - Clicking a place name in the bottom table zooms to its marker and opens the popup;
   #                             every row gets an internal key, so this also works for rows without an Id
   # version : 20261123-133500 - "Show all" button under the location button (config.resetView): zooms back out to
   #                             the opening view (all places of the active layers)
   # version : 20261123-134500 - citymap.css is loaded after the library CSS so its rules win; map button icons centred
   # version : 20261123-200000 - Address / Website columns are left out of the table (and the address out of the
   #                             printed legend) when no place in the sheet has one; empty address line hidden in popups
   # version : 20261124-145300 - Google Maps links: popup link = search/?api=1&query=<lat>,<lon>+<name>; table 🔍 = text
   #                             search "<name> <city>" (new config key `city`, falls back to `name`)
   # version : 20261124-152100 - Bottom table shows only name, remarks and actions; address and website are in the popup
   # version : 20261124-155600 - Place counts "(n)" after layer names (sidebar + list); Region dropdown from an optional
   #                             Region column (next to Status on desktop, ?region= deeplink); "ALL CITYMAPS" banner
   #                             under the QR button (config.allMapsLink); config.listPosition "right" puts the place
   #                             list in a third column on the right (name + icons, description below, separators)
   # version : 20261124-160900 - Place list: each layer is a tinted block with a coloured, sticky header; tidier rows
   #                             (icons in a column on the right). Region dropdown moved under the layers: its options
   #                             (with counts) come from the active layers only, it hides when they have no regions,
   #                             and the selection falls back to ALL when it no longer applies
   # version : 20261125-115100 - "Show names": labels no longer overlap. After every zoom/pan each label tries right,
   #                             left, above and below its dot and takes the first free spot (avoiding other labels,
   #                             dots and cluster bubbles); labels with no free spot are hidden until you zoom in or
   #                             hover the dot. Tooltip text is now HTML-escaped
   # version : 20261125-120000 - SVG export button: every active layer becomes two SVG layers ("<layer> – points" and
   #                             "<layer> – names", Illustrator/Inkscape/Affinity layers), plus an optional reference
   #                             layer (config.referencePoints, e.g. the four moat corners) for aligning on a base map
   # version : 20261125-121000 - SVG export: two more layers per map layer: "<layer> – numbers" (number centred in each
   #                             dot, same numbering as the printed map) and "<layer> – list" (one text element,
   #                             "1. Name" per line, placed in a column to the right of the map)
   # version : 20261125-121600 - SVG export: points in three sizes (small r5, medium r7, large r9; small and large start
   #                             hidden); numbers sized to fit the medium dot with padding; names clear the large dot
   # version : 20261125-122200 - SVG export is plain SVG 1.1 (no Inkscape namespace, CSS, <title>/<desc> or hidden
   #                             layers) so stricter importers such as Gravit Designer / Corel Vector can open it
   # version : 20261125-124900 - No flash of unstyled text: a loading screen (spinner + map name) is shown at once, the
   #                             stylesheets and fonts are loaded before the page is built, then the libraries
   # version : 20261127-150000 - Place list: thin "km" column (distance from "My location" once it is found, otherwise
   #                             from the city centre / config.distanceCenter), optional Google rating and review-count
   #                             columns and an optional Id column (only when the sheet has them). Click a column header
   #                             to sort within each layer (Id, name, distance, rating, reviews); the right-hand list
   #                             shows distance / rating / reviews under the name and gets a sort dropdown
   # version : 20261127-151000 - Review-count column also recognises "rating_count" (and similar headers); an optional
   #                             "rating_date" column is shown as a hover on the rating and review-count values
   # version : 20261127-210657 - Bottom table: remarks are shown under the name (own "Remarks" column removed, name column takes
   #                             the free width); review-count column header is "#" instead of "Rev."
   # version : 20261128-115900 - scores.weight per layer ('auto' or { layer: n, default: n })
   # version : 20261128-001600 - Optional Quality (Q) and Popularity (P) columns per layer, computed in the browser from
   #                             rating + review count; switched on with config.scores = { quality:true, popularity:true }
   #                             (both off by default, so a city without that key shows neither)
   # version : 20261129-153000 - Layers and sublayers: optional "Sublayer" column in the data tab (and in the layers tab
   #                             for descriptions). The sidebar shows each layer with its sublayers folded under it
   #                             (▸ to open); a layer's checkbox switches all its sublayers, half-selected shows "–".
   #                             Sublayer colours are shades of the layer colour (config.sublayerColors: "shades" or
   #                             "palette"). Place list, popups, print legend and SVG export use "Layer › Sublayer".
   #                             Deeplinks: ?layer=Temples (all sublayers) or ?layer=Temples/Top. Points without a
   #                             sublayer in a layer that has sublayers go to "Other". Sheets without the column work
   #                             exactly as before
   # version : 20261130-123000 - Sidebar: the fold button is a chevron (▾, SVG) on the right of the layer row, just before
   #                             the checkbox, instead of a ▸ before the dot, so all dots and names line up again;
   #                             it turns upside down when the sublayers are open
   # version : 20261130-124000 - Double-click a layer (or sublayer) in the sidebar: only that one stays on ("solo");
   #                             a double-clicked layer with sublayers keeps all its sublayers. Hint in the hover tip
   # version : 20261130-140000 - Double tap works on phones: the interval is measured between the moments the finger
   #                             went down (pointerdown timestamps) instead of when the handler ran, which on a phone
   #                             came too late because the first tap re-renders the map; window 400 -> 500 ms
   # version : 20261201-113500 - Bottom table: the remarks get their own row under the name, running from the name
   #                             column to the right edge (under km / rating / reviews / Q / P / icons)
   # version : 20261202-001500 - "Map style" dropdown and "Status" dropdown are off unless switched on in the city's
   #                             index.html (showMapStyle / showStatus). New optional "Filters" panel (showFilters,
   #                             folded by default): min/max Google rating, min/max number of reviews and the Region
   #                             dropdown; deeplinks ?minrating= &maxrating= &minreviews= &maxreviews=
   # version : 20261202-002000 - Region only exists inside the Filters panel (no Filters panel = no Region dropdown);
   #                             ?filters=1 / ?filters=0 in the address overrules showFilters from index.html
   # version : 20261202-101500 - Settings of all cities can live in one file, citymap/cities.js
   #                             (window.CITYMAP_CITIES = { _all: {...}, rome: {...}, ... }). The city is picked with
   #                             window.CITYMAP_CITY or, without it, the folder name. An inline window.CITYMAP_CONFIG
   #                             still works and is applied on top
   # version : 20261202-102500 - The settings file is renamed citymap/config.js (was cities.js)
   # version : 20261208-001500 - Bug fixes: the value 0 (coordinates, rating, reviews) no longer counts as empty;
   #                             search / Status / Region no longer crash on numbers in fallbackData; every
   #                             column header (Layer, Name, Lat, Lon, …) is found regardless of case; a BOM at
   #                             the start of the CSV is removed; Description/Source in the LAYERS tab without
   #                             regard to case; coordinates outside ±90 / ±180 are ignored; layer names with
   #                             "/" work in deeplinks and config; layer names with a comma work in ?layer=;
   #                             Google Maps links with "@lat,lon,<n>m" are recognised; QR and filter badge
   #                             cannot throw any more
   # version : 20261208-004500 - Layers tab: optional columns in_use and visible_default (TRUE/FALSE, 1/0, checkbox).
   #                             in_use = FALSE hides a layer (layer row) or one sublayer (sublayer row) everywhere;
   #                             visible_default = TRUE switches it on at load, unless config.js / index.html sets
   #                             defaultLayers (that always wins). Empty sublayer cell = value of its layer row.
   #                             Impossible coordinates are reported in the console as one table after loading
   # version : 20261208-011500 - Features of the Kloe / Cafe Map copies moved into this engine (all off by default):
   #                             logo, favourite (also a checkbox column: match ""), startBounds, edgeHints,
   #                             Instagram reel in the popup (fields.instagram, instagramEmbed), remarksLines,
   #                             printButton; config.stylesheet = extra CSS of a map after citymap.css; old name
   #                             basemapSelect still works (= showMapStyle). kloe/ and cmcm/ now use this engine.
   # version : 20261212-113500 - Sidebar: when only one layer is shown and it has sublayers, the sublayers are shown
   #                             directly as normal rows (no layer row with chevron above them)
   # version : 20261212-120000 - Optional password: passwordHash (SHA-256 hex of the password) in index.html
   #                             (window.CITYMAP_CONFIG) or in config.js. The map only loads after the right password;
   #                             "Remember on this device" keeps it in localStorage (else only for this tab).
   #                             ?logout=1 forgets it. Make a hash with citymap/password.html
   # version : 20261214-231636 - "Info" button between the QR button and ALL CITYMAPS (config.info): a popup that
   #                             says René makes custom maps, with links to his website, portfolio, LinkedIn and
   #                             Instagram. On by default; info: { enabled: false } in index.html / config.js hides it
   # version : 20261214-233342 - Info popup: portfolio link now points to rcsmit.github.io
   # version : 20261215-131629 - Optional sheet.proxy: URL of a private-sheet proxy (AWS Lambda, see aws-lambda-guide.html).
   #                             When set, every tab is fetched as CSV from <proxy>?tab=<tab> instead of the public
   #                             gviz URL, and sheet.id is not necessary (keep it out of config.js)
   # version : 20261215-211353 - "Favourites only" checkbox under "Show names on map" (only when config.favourite is set and
   #                             the data has at least one favourite); ?fav=1 in the URL, also in the QR code
   # version : 20261216-000500 - Opening state: when the data has at least one favourite, the map opens with ALL layers on and
   #                             "Favourites only" ticked. ?fav=0 opens it with all places; ?layer= still picks layers.
   #                             No favourites in the data: the layer settings (defaultLayers / visible_default) apply
   # version : 20261216-015137 - Info popup: links to Terms and Privacy (rcsmit.github.io/legal)
   # version : 20261216-015437 - Info popup: Terms/Privacy links go to the visitors documents (#visitors-terms, #visitors-privacy)
   # version : 20261216-015642 - Info popup: link text "Terms of use"
   # version : 20261216-021348 - Info popup: Terms/Privacy replaced by one small "Legal" line (config.info.legal)
   # version : 20261217-112400 - ?layer=: a layer name with ", " in it ("Chinese, Korean & hotpot") is found again
   # version : 20261217-112700 - config.favouritesDefault: false opens a map with all places
   # version : 20261217-112714 - Visible hint "Double-click to isolate a layer" next to the place count above the layer list
   # version : 20261217-115442 - The map opens on the central 85% of the places (config.startShare)
   # version : 20261217-115637 - Ticking or isolating layers also frames the central 85% of the places
   # version : 20261217-134200 - The name column may be called "name" (standard now) or "naam" (older sheets)
   # version : 20261221-225037 - config.mapColors: own colours for the street map itself (basemap "city": Positron recoloured,
   #                             street names stay). It is an extra choice next to the existing map styles
   # version : 20261221-234858 - mapColors.mainRoads: separate colour for motorways and main roads
   # version : 20261222-000722 - mapColors: more keys (motorways, motorwayEdges, mainRoadEdges, paths, forest, residential, airport) and the
   #                             value "none" hides a part. citymap/mrules.html makes these settings from Maperitive rules
   # version : 20261223-234030 - Browsers without WebGL: the map uses plain OpenStreetMap image tiles instead of a grey background
   #                             with "Error loading data". The "Map style" list is then switched off
   # version : 20261225-015951 - Second SVG button "SVG + street map": the export with the street map under the places, as vector
   #                             shapes in nested groups (Street_map > Water, Roads, Buildings, Names…). Code: basemap-svg.js
   # version : 20261225-123653 - citymap.css: style for the button "SVG + street map"
   # version : 20261225-124618 - config.home: marks a home on the map with the built-in house pin or an own SVG/PNG. Always visible
   #                             (no layer, no cluster), also on the printed map and in the SVG export
   # version : 20261225-130000 - The km column measures from the home when a map has one (config.distanceCenter still overrules it)
   # version : 20261225-130921 - config.listStyle: another look for the place list: a CSS file in the folder of the map
   #                             (listStyle: "cards.css"). The standard look stays in citymap.css. The HTML is the same for
   #                             all looks, so a new look is only a new file. New: config.layerEmoji and column "emoji" (layers tab)
   # version : 20261228-154839 - Faster switching of layers and favourites on maps with many places: the map changes first, the
   #                             place list is built once (was twice) and in small steps, popups are made when they open
   # version : 20261230-015236 - Popup: the icons are in .pl-ico, the layer colour is in --lc and there is a line .popup-meta (distance,
   #                             rating), so a list style can also change the look of the popups. The standard look is the same
   # version : 20261230-015236 - mapColors.labelHalo: width of the light edge around street names, for maps with dark roads
   # version : 20261230-115530 - "Favourites only" also frames the central 85% of the places (config.startShare)
   ========================================================================= */
const version = "20261230-115530";

(function () {
  'use strict';

  // Where this script lives, so citymap.css can be found next to it.
  const SCRIPT_SRC = document.currentScript ? document.currentScript.src : '';
  const BASE_URL = SCRIPT_SRC ? new URL('.', SCRIPT_SRC).href : '';

  // ── DEFAULT CONFIG (every key can be overridden in window.CITYMAP_CONFIG) ───
  const DEFAULT_PALETTE = [
    "#E05A3A","#3ABF57","#3357AB","#D4845A","#2BB89A","#7B5EA7","#E8A838","#2E86C1","#C0392B","#27AE60",
    "#8E44AD","#D35400","#1A8CA0","#B7950B","#C0553A","#4A235A","#6E2F1A","#145A32","#1A5276","#784212",
    "#1B2631","#6C3483","#0E6655","#7D6608","#512E5F","#4D4512","#0B5345","#1F618D","#B03A8C","#5D6D7E"
  ];

  const DEFAULTS = {
    documentTitle: '',          // <title>; falls back to `name`
    name: 'City map',           // sidebar title
    accentWord: '',             // word inside `name` shown in italic gold, e.g. "in"
    tagline: '',                // small line under the title
    city: '',                   // city name added to the Google Maps text search; empty = `name`
    center: null,               // [lat, lon] — required
    zoom: 12,
    maxZoom: 19,
    sheet: { id: '', proxy: '', dataTab: 'MASTER', layersTab: 'LAYERS' },   // proxy: private-sheet proxy URL (then id is not used)
    fields: { id: 'Id', category: 'Layer', sublayer: 'Sublayer', name: 'name', address: 'address', lon: 'LON', lat: 'LAT', website: 'website', remarks: 'remarks', status: 'Status', region: 'Region', rating: 'rating', reviews: 'reviews', ratingDate: 'rating_date', instagram: 'instagram_url' },
    instagramEmbed: 'desktop',  // reel from the instagram column in the popup: 'desktop' (phones: only the link), 'always' or 'never'
    remarksLines: 0,            // > 0: remarks show at most this many lines in the place list (click to show all); 0 = everything
    logo: '',                   // image in the sidebar header instead of the title: "logo.jpg" or
                                // { src: "logo.jpg", alt: "…", height: 150, round: true, inset: 0, href: "" }
                                // inset = % cut from every edge before the round crop (hides a light edge outside a ring)
    favourite: null,            // { field: 'favourite', match: '', mark: '💛', title: 'Favourite' }: a mark after the name of
    favouritesDefault: true,    // without ?fav= in the URL: true opens with "Favourites only" ticked, false shows all places
                                // favourite places. match '' = the cell is TRUE / 1 / yes / x (a checkbox column);
                                // match 'favourite' = the cell contains that text (any case). null = off
    startShare: 0.85,           // opening view and layer changes frame the most central 85% of the places (1 = all of them)
    startBounds: null,          // [[south, west], [north, east]]: the map opens on this area (also the "show all" view);
                                // null = open on all places of the active layers. A ?layer= deeplink still fits its places.
    edgeHints: false,           // true = small arrows with a count at the map edges for places just out of view
    listStyle: '',              // look of the place list: '' = the standard look (citymap.css), or a CSS file in the folder of
                                // the map: "cards.css" (path from the page). ?liststyle=cards tests a file from that folder
    layerEmoji: {},             // optional { "Layer name": "🍜", "Layer/Sublayer": "🍜" }: emoji for looks that show one ('cards');
                                // wins over the "emoji" column of the layers tab
    stylesheet: '',             // extra CSS file(s) of this map, loaded after citymap.css (relative to the page):
                                // "kloe.css" or ["a.css", "b.css"]. Only the differences: colours go in `theme`.
    // Optional computed columns, per layer. Off unless a city's index.html switches them on.
    //   quality    = Bayesian rating: (n*rating + weight*layerAverage) / (n + weight)       (n = number of reviews)
    //   weight     = a number (50), 'auto' (median review count of each layer), or per layer:
    //                { default: 50, Coffee: 20, Temples: 'auto' }   (layers not listed use `default`, 50 if absent)
    //   popularity = quality * log10(n + 1), scaled so the best place of each layer is 100
    scores: { quality: false, popularity: false, weight: 50 },
    metaFields: { layer: 'Layer', sublayer: 'Sublayer', description: 'Description', source: 'Source', inUse: 'in_use', visibleDefault: 'visible_default', emoji: 'emoji' },
    theme: {},                  // CSS colour overrides, see README.md
    fonts: { heading: 'Playfair Display', body: 'Lato', url: '' },
    palette: DEFAULT_PALETTE,   // colours handed out to layers in sheet order
    layerColors: {},            // optional { "Layer name": "#hex", "Layer/Sublayer": "#hex" } overrides
    sublayerColors: 'shades',   // 'shades' = sublayers get lighter/darker shades of their layer colour; 'palette' = own palette colours
    expandSublayers: false,     // true = sublayers are unfolded in the sidebar when the page opens
    disclaimer: '',             // text in the sidebar footer
    popupWarning: '',           // line at the bottom of every popup
    storageKey: 'citymap',      // localStorage prefix (basemap preference)
    defaultBasemap: 'positron',
    defaultLayers: 4,           // number (first N layers), array of layer names, or "all"
    clusterMaxRadius: 60,
    clusterDisableAtZoom: 13,
    fallbackData: null,         // rows used when the sheet can't be reached
    fallbackMeta: {},           // layer descriptions used with fallbackData
    showNames: false,           // initial state of the "show names" toggle (the visitor's choice is remembered)
    locate: true,               // "my location" button; the position is only requested when the button is pressed
    resetView: true,            // "show all" button under the location button: back to the opening view
    qr: { enabled: false, url: '' },   // url = fixed base address; empty = the address of the current page
    info: {                     // "Info" button + popup: René makes custom maps. enabled: false hides it
      enabled: true,
      button: 'ⓘ Info',
      title: 'Want a map like this?',
      text: [
        'Hi, I am René Smit. I make custom maps like this one.',
        'For your city, your favourite places, your guesthouse, café, retreat or event. You keep the places in a simple Google Sheet; the map shows them with layers, filters, a QR code and a print version.',
        'Want your own map? Get in touch!'
      ],
      links: [
        { label: 'Website', text: 'rene-smit.com', url: 'https://rene-smit.com' },
        { label: 'Portfolio', text: 'rcsmit.github.io', url: 'https://rcsmit.github.io/' },
        { label: 'LinkedIn', text: 'linkedin.com/in/rcsmit', url: 'https://www.linkedin.com/in/rcsmit' },
        { label: 'Instagram', text: 'instagram.com/rcsmit', url: 'https://www.instagram.com/rcsmit' }
      ],
      legal: { text: 'Legal', url: 'https://rcsmit.github.io/legal/#visitors' },   // one small line under the links; url '' hides it
      close: 'Close'
    },
    allMapsLink: { url: 'https://rcsmit.github.io/citymap/', text: 'ALL CITYMAPS' },   // banner in the sidebar; url '' hides it
    svgExport: true,            // "SVG export" button (points and names per layer, for Illustrator/Inkscape)
    svgStreetMap: true,         // second button: the same export with the street map as vector shapes under the places
    referencePoints: { name: 'Reference points', points: [] },   // extra SVG layer, e.g. moat corners: [{ name, lat, lon }]
    listPosition: 'bottom',     // place list under the map ('bottom') or as a third column on the right ('right'); phones always use 'bottom'
    home: null,                 // marks a home (house, guesthouse, hotel) on the map, separate from the layers:
                                // { lat, lon, name: 'Home', text: '', icon: '', size: 44, color: '', anchor: 'bottom', link: true }
                                // icon '' = built-in house pin (in `color`, default the accent colour); or an image next to the
                                // page: "home.svg" / "home.png". anchor = the part of the icon on the spot: 'bottom' or 'center'
    distanceCenter: null,       // [lat, lon] the km column measures from while "My location" is not used;
                                // null = the home (config.home) if there is one, otherwise `center`
    mapColors: null,            // own colours for the street map = extra basemap "city" (first in the "Map style" list):
                                // { label, land, water, roads, mainRoads, parks, buildings, rail, borders, labels, waterLabels,
                                //   motorways, motorwayEdges, mainRoadEdges, paths, forest, residential, airport }; "none" hides a part
                                // a colour you leave out keeps its Positron colour. Show it with defaultBasemap: "city"
    showMapStyle: false,        // true = "Map style" dropdown in the sidebar; false = always `defaultBasemap`
    printButton: true,          // "Print map" button in the sidebar (Ctrl+P still prints the numbered map)
    showStatus: false,          // true = "Status" dropdown (from the sheet's Status column)
    showFilters: false,         // true = folding "Filters" panel: min/max rating, min/max reviews and the Region dropdown
    passwordHash: '',           // SHA-256 (hex) of a password; '' = no password. Make one with citymap/password.html
    strings: {
      searchLabel: 'Search',
      searchPlaceholder: 'Filter by name, address, remarks…',
      mapStyle: 'Map style',
      layers: 'Layers',
      sublayerOther: 'Other',
      showSublayers: 'Show sublayers',
      hideSublayers: 'Hide sublayers',
      soloHint: 'Double-click: show only this layer',
      isolateHint: 'Double-click to isolate a layer',
      placesCount: '{n} places',
      placesCountOne: '1 place',
      favouritesCount: '{n} favourites',
      favouritesCountOne: '1 favourite',
      selectAll: 'Select all',
      deselectAll: 'Deselect all',
      printButton: '🖨 Print map',
      openOnInstagram: 'Open on Instagram',
      instagramFrameTitle: 'Instagram post',
      showAllText: 'Click to show all / less',
      printTitle: 'Print the map with a numbered legend',
      svgButton: '⬇ SVG export',
      svgTitle: 'Download the places of the active layers as an SVG file with separate layers for points and names',
      svgMapButton: '⬇ SVG + street map',
      svgMapTitle: 'The same SVG file, with the street map under it as vector shapes in separate groups',
      svgMapLoading: 'Street map: {done} / {total} tiles…',
      svgMapDrawing: 'Making the SVG file…',
      svgMapScreenOnly: 'Large area: the file has only the part on your screen. Zoom out for all places.',
      svgMapError: 'The street map could not be loaded. Please try again.',
      svgPoints: 'points',
      svgSmall: 'small',
      svgMedium: 'medium',
      svgLarge: 'large',
      svgNames: 'names',
      svgNumbers: 'numbers',
      svgList: 'list',
      loading: 'Loading data…',
      loadingMap: 'Loading map…',
      demoData: '⚠ Using demo data — sheet unreachable',
      loadError: 'Error loading data. Check console.',
      passwordTitle: '',        // '' = the page title
      passwordText: 'This map is protected. Enter the password.',
      passwordPlaceholder: 'Password',
      passwordRemember: 'Remember on this device',
      passwordButton: 'Open',
      passwordWrong: 'Incorrect password.',
      passwordNoCrypto: 'This browser cannot check the password. Open the page over https.',
      noLayers: 'No layers selected — choose one or more from the sidebar.',
      layerNotFound: 'Layer not found:',
      layersNotFound: 'Layers not found:',
      colName: 'Name',
      colRemarks: 'Remarks',
      colId: '#',
      colIdTitle: 'Id',
      colDistance: 'km',
      distFromMe: 'Distance from your location (km)',
      distFromCenter: 'Distance from the city centre (km)',
      distFromHome: 'Distance from {name} (km)',
      colRating: '★',
      colRatingTitle: 'Google rating',
      colReviews: '#',
      colReviewsTitle: 'Number of Google reviews',
      colQuality: 'Q',
      colQualityTitle: 'Quality: rating corrected for the number of reviews, relative to the layer average',
      colPopularity: 'P',
      colPopularityTitle: 'Popularity within the layer (0–100): quality × log of the number of reviews',
      reviewsUnit: 'reviews',
      ratingDateLabel: 'as of',
      sortHint: 'click to sort',
      sortBy: 'Sort',
      sortSheet: 'Sheet order',
      sortId: 'Id',
      sortName: 'Name A–Z',
      sortDistance: 'Distance (nearest first)',
      sortRating: 'Rating (highest first)',
      sortReviews: 'Reviews (most first)',
      sortQuality: 'Quality (best first)',
      sortPopularity: 'Popularity (highest first)',
      activeLayers: 'Active layers:',
      source: 'Source:',
      googleMaps: 'Google Maps',
      searchOnGoogleMaps: 'Search on Google Maps',
      showOnMap: 'Show on map',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      disclaimerLabel: 'Disclaimer:',
      showNames: 'Show names on map',
      favouritesOnly: 'Favourites only',
      statusLabel: 'Status',
      statusAll: 'ALL',
      regionLabel: 'Region',
      regionAll: 'ALL',
      filtersLabel: 'Filters',
      filtersActive: '{n} active',
      filterRating: 'Google rating (★ 0–5)',
      filterReviews: 'Number of reviews',
      filterMin: 'min',
      filterMax: 'max',
      filterTo: 'to',
      filterReset: 'Clear filters',
      locateTitle: 'Show my location',
      resetViewTitle: 'Show all places',
      locating: 'Finding your location…',
      homeName: 'Home',
      youAreHere: 'You are here',
      accuracy: 'Accuracy: about {n} m',
      locateDenied: 'Location access was denied. Allow it in your browser settings to use this button.',
      locateUnavailable: 'Your location could not be determined.',
      locateTimeout: 'Finding your location took too long. Try again.',
      locateInsecure: 'Location only works on a secure (https) page.',
      qrButton: '▦ QR code',
      qrTitle: 'Scan to open this map',
      qrClose: 'Close',
      qrDownload: 'Download SVG',
      qrPrintCaption: 'Scan to open this map with the same layers',
      configError: 'Configuration error:'
    }
  };

  // ── CONFIG MERGE ────────────────────────────────────────────────────────────
  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function deepMerge(base, extra) {
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    if (!isPlainObject(extra)) return out;
    Object.keys(extra).forEach(k => {
      out[k] = (isPlainObject(base[k]) && isPlainObject(extra[k])) ? deepMerge(base[k], extra[k]) : extra[k];
    });
    return out;
  }
  // Settings: DEFAULTS -> config.js `_all` -> config.js block of this city -> inline CITYMAP_CONFIG -> URL.
  // The city is window.CITYMAP_CITY, or the folder name of the page (/chiangmai/ -> "chiangmai").
  function folderName() {
    const parts = window.location.pathname.split('/').filter(Boolean);
    if (parts.length && /\.[a-z0-9]+$/i.test(parts[parts.length - 1])) parts.pop();   // .../chiangmai/index.html
    try { return decodeURIComponent(parts[parts.length - 1] || ''); } catch (e) { return parts[parts.length - 1] || ''; }
  }
  const CITIES = isPlainObject(window.CITYMAP_CITIES) ? window.CITYMAP_CITIES : {};
  const CITY_KEY = String(window.CITYMAP_CITY || folderName()).trim();
  const CITY_FOUND = Object.keys(CITIES).find(k => k !== '_all' && k.toLowerCase() === CITY_KEY.toLowerCase());
  // true when config.js or index.html sets defaultLayers itself: then the sheet's visible_default is ignored.
  const DEFAULT_LAYERS_SET = [CITIES._all, CITY_FOUND && CITIES[CITY_FOUND], window.CITYMAP_CONFIG]
    .some(o => isPlainObject(o) && o.defaultLayers != null);
  const cfg = [CITIES._all, CITY_FOUND && CITIES[CITY_FOUND], window.CITYMAP_CONFIG]
    .reduce((acc, extra) => deepMerge(acc, extra || {}), DEFAULTS);
  // ?filters=1 (true/on/yes) or ?filters=0 (false/off/no) overrules showFilters from index.html.
  const FILTERS_URL = (() => {
    const v = String(new URLSearchParams(window.location.search).get('filters') || '').trim().toLowerCase();
    if (['1', 'true', 'on', 'yes'].includes(v)) return '1';
    if (['0', 'false', 'off', 'no'].includes(v)) return '0';
    return '';
  })();
  if (FILTERS_URL) cfg.showFilters = FILTERS_URL === '1';
  // Old name from the stand-alone copies (kloe / cmcm): basemapSelect = showMapStyle.
  if (typeof cfg.basemapSelect === 'boolean' && ![CITIES._all, CITY_FOUND && CITIES[CITY_FOUND], window.CITYMAP_CONFIG]
    .some(o => isPlainObject(o) && o.showMapStyle != null)) cfg.showMapStyle = cfg.basemapSelect;
  const S = cfg.strings;
  const F = cfg.fields;

  // ── SMALL HELPERS ───────────────────────────────────────────────────────────
  function escH(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function toFloat(v) {
    if (v == null) return NaN;
    const s = String(v).trim();
    return s ? parseFloat(s.replace(',', '.')) : NaN;
  }
  // Text of a cell; numbers (also 0) from fallbackData become text, empty cells ''.
  function cellText(v) { return v == null ? '' : String(v); }
  // Valid latitude / longitude pair, or null.
  function validLatLon(lat, lon) {
    return !isNaN(lat) && !isNaN(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lat, lon] : null;
  }
  function isMobile() { return window.innerWidth <= 640; }
  function popupMaxWidth() { return isMobile() ? Math.round(window.innerWidth * 0.75) : 340; }

  // Only http(s) links from the sheet are ever rendered as links. "www.x.com" gets https://.
  function safeUrl(raw) {
    let u = String(raw || '').trim();
    if (!u) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u.replace(/^\/\//, '');
    try {
      const parsed = new URL(u);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : '';
    } catch (e) { return ''; }
  }

  // Instagram reel / post link -> embed address. Accepts
  //   https://www.instagram.com/reel/<code>/…, /reels/<code>, /p/<code>, /tv/<code>, /<user>/reel/<code>
  // Anything else (profile pages, short links) gets no embed.
  const INSTAGRAM_RE = /^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i;
  function instagramOf(row) {
    if (!F.instagram) return null;
    const m = INSTAGRAM_RE.exec(cellText(row[F.instagram]).trim());
    if (!m) return null;
    const kind = /^reel/i.test(m[1]) ? 'reel' : m[1].toLowerCase();
    const url = `https://www.instagram.com/${kind}/${m[2]}/`;
    return { url, embed: url + 'embed/' };
  }

  // Remarks text, optionally clamped to `lines` lines (a click toggles the full text; see init()).
  function remarkHtml(text, cls, lines) {
    if (!text) return '';
    const n = Number(lines) || 0;
    if (n <= 0) return `<div class="${cls}">${escH(text)}</div>`;
    return `<div class="${cls} cm-clamp" style="--clamp:${n}" title="${escH(S.showAllText)}">${escH(text)}</div>`;
  }
  function toggleClamp(e) {
    const t = e.target;
    const el = t && t.closest && t.closest('.cm-clamp');
    if (el && !t.closest('a, button')) el.classList.toggle('open');
  }

  // config.favourite: is this place a favourite, and the mark that goes after its name.
  function isFavourite(row) {
    const f = cfg.favourite;
    if (!f || !f.field) return false;
    const v = cellText(row[f.field]).trim();
    if (!v) return false;
    if (f.match) return v.toLowerCase().includes(String(f.match).toLowerCase());
    return parseBool(v) === true;
  }
  function favMark() { return (cfg.favourite && cfg.favourite.mark) || '💛'; }
  function favMarkHtml(row) {
    if (!isFavourite(row)) return '';
    const t = cfg.favourite.title || '';
    return ` <span class="fav-mark" role="img" aria-label="${escH(t)}" title="${escH(t)}">${escH(favMark())}</span>`;
  }
  function favMarkText(row) { return isFavourite(row) ? ' ' + favMark() : ''; }

  function startBoundsValid() {
    const b = cfg.startBounds;
    return Array.isArray(b) && b.length === 2 && b.every(c => Array.isArray(c) && c.length === 2 && c.every(v => typeof v === 'number' && !isNaN(v)));
  }
  function hasLayerDeeplink() {
    const q = new URLSearchParams(window.location.search);
    return !!(q.get('layer') || q.get('layers'));
  }

  // A name cell may hold a pasted Google Maps place link, e.g.
  //   https://www.google.com/maps/place/Greentable+Vegan+Restaurant+Rathaus/@53.56,9.81,12357m/data=...!3d53.5494125!4d9.9928267...
  // /place/<NAME>/   -> the place name
  // !3d<lat>!4d<lon> -> the exact coordinates of the place
  // @lat,lon,<n>m|z  -> only the map view of whoever copied the link; used as a fallback when it is a close zoom (>= 14z)
  // Short links (maps.app.goo.gl) cannot be decoded in the browser and are left as they are.
  // The Google Maps links on the map are always rebuilt from name + coordinates (see mapsUrlFor).
  const GMAPS_PLACE_RE = /^https?:\/\/(?:www\.)?google\.[a-z.]+\/maps\/place\/([^/?#]+)/i;
  function parseGoogleMapsPlace(raw) {
    const url = String(raw || '').trim();
    const m = GMAPS_PLACE_RE.exec(url);
    if (!m) return null;
    let name = m[1].replace(/\+/g, ' ');
    try { name = decodeURIComponent(name); } catch (e) {}
    let lat = '', lon = '';
    const exact = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(url);
    if (exact) { lat = exact[1]; lon = exact[2]; }
    else {
      // "<n>z" = zoom level (close from 14z), "<n>m" = metres of visible map (close up to 3000m).
      const view = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+(?:\.\d+)?)([zm])/.exec(url);
      const close = view && (view[4] === 'z' ? parseFloat(view[3]) >= 14 : parseFloat(view[3]) <= 3000);
      if (close) { lat = view[1]; lon = view[2]; }
    }
    return { name, lat, lon };
  }
  const badCoords = [];   // places with impossible coordinates, reported in the console after loading
  function reportBadCoords() {
    if (!badCoords.length) return;
    console.warn(`citymap: ${badCoords.length} place(s) with impossible coordinates (lat outside ±90 or lon outside ±180). ` +
      'They are in the list but get no marker. Fix LAT / LON in the sheet:');
    console.table(badCoords);
  }
  function normalizeRow(row) {
    const g = parseGoogleMapsPlace(row[F.name]);
    if (g) {
      row[F.name] = g.name;
      if (isNaN(toFloat(row[F.lat])) || isNaN(toFloat(row[F.lon]))) {
        if (g.lat && g.lon) { row[F.lat] = g.lat; row[F.lon] = g.lon; }
      }
    }
    // Impossible coordinates (lat outside ±90, lon outside ±180) would drag the map away: the place
    // stays in the list but gets no marker.
    const lat = toFloat(row[F.lat]), lon = toFloat(row[F.lon]);
    if (!isNaN(lat) && !isNaN(lon) && !validLatLon(lat, lon)) {
      badCoords.push({ name: cellText(row[F.name]), layer: cellText(row[F.category]), sublayer: F.sublayer ? cellText(row[F.sublayer]) : '', lat, lon });
      row[F.lat] = ''; row[F.lon] = '';
    }
    return row;
  }

  function darken(hex, factor) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const ch = v => Math.max(0, Math.min(255, Math.round(v * (1 - factor))));
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => ch(v).toString(16).padStart(2, '0')).join('');
  }

  // config.logo: "logo.jpg" or { src, alt, height, round, inset, href }.
  function logoConf() {
    const l = cfg.logo;
    if (!l) return null;
    const o = typeof l === 'string' ? { src: l } : Object.assign({}, l);
    if (!o.src) return null;
    return {
      src: String(o.src),
      alt: String(o.alt || cfg.documentTitle || cfg.name || ''),
      height: Number(o.height) > 0 ? Number(o.height) : 150,
      round: o.round !== false,
      inset: Math.max(0, Math.min(20, Number(o.inset) || 0)),
      href: o.href ? safeUrl(o.href) : ''
    };
  }
  function headerHtml() {
    const logo = logoConf();
    if (!logo) {
      return `<div id="sidebar-header">
          <h1>${titleHtml()}</h1>
          ${cfg.tagline ? `<p>${escH(cfg.tagline)}</p>` : ''}
        </div>`;
    }
    // The image is scaled up inside a frame of the same size, so `inset` % of every edge falls outside the frame.
    const scale = 100 / (100 - 2 * logo.inset);
    const img = `<span id="sidebar-logo"${logo.round ? ' class="round"' : ''} style="height:${logo.height}px;width:${logo.height}px">` +
      `<img src="${escH(logo.src)}" alt="${escH(logo.alt)}"${logo.inset ? ` style="transform:scale(${scale.toFixed(4)})"` : ''}></span>`;
    return `<div id="sidebar-header" class="has-logo">
          <h1 class="sr-only">${escH(cfg.documentTitle || cfg.name)}</h1>
          ${logo.href ? `<a href="${escH(logo.href)}">${img}</a>` : img}
          ${cfg.tagline ? `<p>${escH(cfg.tagline)}</p>` : ''}
        </div>`;
  }
  function titleHtml() {
    const name = String(cfg.name), word = String(cfg.accentWord || '');
    if (word) {
      const m = new RegExp('(^|\\s)' + escRe(word) + '(?=\\s|$)').exec(name);
      if (m) {
        const start = m.index + m[1].length;
        return escH(name.slice(0, start)) + '<em>' + escH(word) + '</em>' + escH(name.slice(start + word.length));
      }
    }
    return escH(name);
  }

  // ── THEME + FONTS ───────────────────────────────────────────────────────────
  function applyTheme() {
    const root = document.documentElement.style;
    const theme = Object.assign({}, cfg.theme);
    if (theme.accent && !theme.accentDark) theme.accentDark = darken(theme.accent, 0.15);
    Object.keys(theme).forEach(k => {
      root.setProperty('--' + k.replace(/([A-Z])/g, '-$1').toLowerCase(), theme[k]);
    });
    if (cfg.fonts.heading) root.setProperty('--font-heading', `'${cfg.fonts.heading}', serif`);
    if (cfg.fonts.body)    root.setProperty('--font-body', `'${cfg.fonts.body}', sans-serif`);
  }

  function fontsUrl() {
    if (cfg.fonts.url) return cfg.fonts.url;
    const fam = n => encodeURIComponent(n).replace(/%20/g, '+');
    const parts = [];
    if (cfg.fonts.heading) parts.push(`family=${fam(cfg.fonts.heading)}:ital,wght@0,400;0,700;1,400`);
    if (cfg.fonts.body)    parts.push(`family=${fam(cfg.fonts.body)}:wght@300;400;700`);
    return parts.length ? `https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap` : '';
  }

  // ── LIST STYLE ──────────────────────────────────────────────────────────────
  // The standard look is part of citymap.css. A map with another look has one CSS file in its own folder, for example
  // listStyle: "cards.css" (path from the page), and <body> gets the class "ls-cards". The engine knows no names: it
  // always writes the same HTML, and a look only shows, hides and draws the parts it needs (README, "List styles").
  const LIST_STYLE = (() => {
    const q = String(new URLSearchParams(window.location.search).get('liststyle') || '').trim();
    // From the URL only a file name in the folder of this page, never a path or another site.
    let file = /^[a-z0-9][a-z0-9_-]*(\.css)?$/i.test(q) ? q : String(cfg.listStyle || '').trim();
    if (!file || /^default(\.css)?$/i.test(file)) return null;
    if (!/\.css$/i.test(file)) file += '.css';
    const name = file.split('/').pop().replace(/\.css$/i, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
    return { file, cls: 'ls-' + name, href: new URL(file, window.location.href).href };
  })();
  function loadListStyle() {
    if (!LIST_STYLE) return Promise.resolve();
    document.body.classList.add(LIST_STYLE.cls);
    return loadCss(LIST_STYLE.href + '?v=' + version, () => {
      document.body.classList.remove(LIST_STYLE.cls);
      console.warn(`citymap: list style "${LIST_STYLE.file}" not found (${LIST_STYLE.href}). The map uses the standard look.`);
    });
  }

  // ── DEPENDENCY LOADING ──────────────────────────────────────────────────────
  const LIB_CSS = [
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.css',
    'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css',
    'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css'
  ];
  // Order matters: each script needs the previous ones.
  const LIB_JS = [
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.js',
    'https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js',
    'https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js'
  ];

  const LIB_QR = 'https://unpkg.com/qrcode-generator@1.4.4/qrcode.js';

  function loadCss(href, onFail) {
    return new Promise(resolve => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      l.onload = () => resolve();
      l.onerror = () => { if (typeof onFail === 'function') onFail(); resolve(); };   // a missing font/CSS must not block the map
      document.head.appendChild(l);
    });
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }
  // Step 1 (before the page is built): all stylesheets, then the web fonts, so nothing is ever shown unstyled.
  // Fonts get at most FONT_WAIT ms; after that the page shows with the fallback font and swaps when they arrive.
  const FONT_WAIT = 1500;
  async function loadStyles() {
    // citymap.css is appended last so it overrides Leaflet/MapLibre styles (equal specificity: last one wins).
    // Then the list style (config.listStyle), then the map's own stylesheet(s) (config.stylesheet), so those win.
    const own = (Array.isArray(cfg.stylesheet) ? cfg.stylesheet : [cfg.stylesheet]).filter(Boolean)
      .map(u => new URL(String(u), window.location.href).href);
    const css = [...LIB_CSS.map(loadCss), loadCss(BASE_URL + 'citymap.css?v=' + version), loadListStyle(), ...own.map(loadCss)];
    const fonts = fontsUrl();
    if (fonts) css.push(loadCss(fonts));
    await Promise.all(css);
    if (document.fonts && document.fonts.load) {
      const wanted = [cfg.fonts.heading, cfg.fonts.body].filter(Boolean)
        .flatMap(f => [`400 16px '${f}'`, `700 16px '${f}'`].map(spec => document.fonts.load(spec).catch(() => {})));
      await Promise.race([Promise.all(wanted), new Promise(r => setTimeout(r, FONT_WAIT))]);
    }
  }

  // Step 2 (page already visible): the map libraries, in order.
  async function loadDependencies() {
    for (const src of LIB_JS) await loadScript(src);
    // The QR library is optional: if it cannot be loaded the map still works, just without QR codes.
    if (cfg.qr.enabled) {
      try { await loadScript(LIB_QR); } catch (e) { console.warn(e); cfg.qr.enabled = false; hideQrUi(); }
    }
  }

  function infoOn() { return !!(cfg.info && cfg.info.enabled); }
  function infoModalHtml() {
    const I = cfg.info;
    const paras = (Array.isArray(I.text) ? I.text : [I.text]).filter(Boolean).map(t => `<p>${escH(t)}</p>`).join('');
    const links = (I.links || []).map(l => {
      const u = safeUrl(l.url);
      return u ? `<li><span class="info-lbl">${escH(l.label || '')}</span><a href="${escH(u)}" target="_blank" rel="noopener">${escH(l.text || u)}</a></li>` : '';
    }).join('');
    const lu = I.legal && safeUrl(I.legal.url);
    return `<div id="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-title">
        <div id="info-card">
          <div id="info-title">${escH(I.title || '')}</div>
          <div id="info-text">${paras}</div>
          ${links ? `<ul id="info-links">${links}</ul>` : ''}
          ${lu ? `<div id="info-legal"><a href="${escH(lu)}" target="_blank" rel="noopener">${escH(I.legal.text || 'Legal')}</a></div>` : ''}
          <div id="info-actions"><button id="info-close" class="sel-btn" type="button">${escH(I.close || 'Close')}</button></div>
        </div>
      </div>`;
  }
  function allMapsUrl() { return cfg.allMapsLink && cfg.allMapsLink.url ? safeUrl(cfg.allMapsLink.url) : ''; }

  // Place list on the right (third column) only when configured and the screen is wide enough.
  function listRight() { return cfg.listPosition === 'right' && !isMobile(); }

  // ── PAGE SHELL ──────────────────────────────────────────────────────────────
  function buildShell() {
    document.title = cfg.documentTitle || cfg.name;
    document.body.innerHTML = `
      <div id="float-tip"></div>
      <div id="sidebar-overlay"></div>
      <aside id="sidebar">
        <button id="sidebar-toggle" type="button" title="${escH(S.collapseSidebar)}">&#x25C4;</button>
        ${headerHtml()}
        <div id="sidebar-body">
          <div id="deeplink-warning"></div>
          <div class="section-label">${escH(S.searchLabel)}</div>
          <input id="search-input" type="text" placeholder="${escH(S.searchPlaceholder)}" />

          ${cfg.showStatus && F.status ? `<div id="status-wrap" style="display:none">
            <div class="section-label">${escH(S.statusLabel)}</div>
            <select id="status-select" class="side-select"></select>
          </div>` : ''}

          ${cfg.showMapStyle ? `<div class="section-label">${escH(S.mapStyle)}</div>
          <select id="basemap-select"></select>` : ''}
          <label id="names-row"${cfg.showMapStyle ? '' : ' class="no-style"'}><input type="checkbox" id="names-toggle" /> <span>${escH(S.showNames)}</span></label>
          ${cfg.favourite ? `<label id="fav-row" class="check-row" style="display:none"><input type="checkbox" id="fav-toggle" /> <span>${escH(S.favouritesOnly)} ${escH(favMark())}</span></label>` : ''}

          <div class="section-label with-badge">${escH(S.layers)} <span id="count-badge"></span> <span class="solo-hint">${escH(S.isolateHint)}</span></div>
          <div id="sel-controls">
            <button class="sel-btn" id="btn-select-all" type="button">${escH(S.selectAll)}</button>
            <button class="sel-btn" id="btn-deselect-all" type="button">${escH(S.deselectAll)}</button>
          </div>
          <ul id="layer-list"></ul>
          ${cfg.showFilters ? filterPanelHtml() : ''}
          <div id="loading-msg">${escH(S.loading)}</div>
          ${cfg.printButton ? `<button id="print-btn" type="button" title="${escH(S.printTitle)}">${escH(S.printButton)}</button>` : ''}
          ${cfg.svgExport ? `<button id="svg-btn" class="side-btn" type="button" title="${escH(S.svgTitle)}">${escH(S.svgButton)}</button>` : ''}
          ${cfg.svgExport && cfg.svgStreetMap ? `<button id="svg-map-btn" class="side-btn" type="button" title="${escH(S.svgMapTitle)}">${escH(S.svgMapButton)}</button>` : ''}
          ${cfg.qr.enabled ? `<button id="qr-btn" class="side-btn" type="button">${escH(S.qrButton)}</button>` : ''}
          ${infoOn() ? `<button id="info-btn" class="side-btn" type="button" aria-haspopup="dialog">${escH(cfg.info.button || 'ⓘ Info')}</button>` : ''}
          ${allMapsUrl() ? `<a id="all-maps-link" href="${escH(allMapsUrl())}">${escH(cfg.allMapsLink.text || 'ALL CITYMAPS')}</a>` : ''}
        </div>
        ${cfg.disclaimer ? `<div id="disclaimer"><strong>⚠ ${escH(S.disclaimerLabel)}</strong> ${escH(cfg.disclaimer)}</div>` : ''}
      </aside>
      <div id="main">
        <div id="map-area">
          <div id="map"></div>
          <div id="no-layers-msg">${escH(S.noLayers)}</div>
          <div id="map-toast" role="status" aria-live="polite"></div>
        </div>
        <div id="drag-handle"></div>
        <div id="table-panel"><div id="table-wrap"></div></div>
        <div id="print-legend"><div id="print-legend-content"></div></div>
      </div>
      ${cfg.qr.enabled ? `<div id="qr-modal" role="dialog" aria-modal="true" aria-label="${escH(S.qrTitle)}">
        <div id="qr-card">
          <div id="qr-title">${escH(S.qrTitle)}</div>
          <div id="qr-img"></div>
          <div id="qr-url"></div>
          <div id="qr-actions">
            <a id="qr-download" class="sel-btn" download="${escH((cfg.storageKey || 'citymap') + '-qr.svg')}">${escH(S.qrDownload)}</a>
            <button id="qr-close" class="sel-btn" type="button">${escH(S.qrClose)}</button>
          </div>
        </div>
      </div>` : ''}
      ${infoOn() ? infoModalHtml() : ''}`;
    const sel = document.getElementById('basemap-select');
    if (sel) Object.keys(BASEMAPS).forEach(key => {
      const o = document.createElement('option');
      o.value = key; o.textContent = BASEMAPS[key].label;
      sel.appendChild(o);
    });
  }

  // Region dropdown (options follow the active layers); only inside the Filters panel.
  function regionHtml() {
    return F.region ? `<div id="region-wrap" style="display:none">
            <div class="section-label">${escH(S.regionLabel)}</div>
            <select id="region-select" class="side-select"></select>
          </div>` : '';
  }
  // Folding "Filters" panel (closed on load): rating and review ranges + Region. Rows without data stay hidden.
  function filterPanelHtml() {
    const range = (id, label, step, max) => `<div id="${id}-row" class="filter-row" style="display:none">
              <div class="section-label">${escH(label)}</div>
              <div class="range-inputs">
                <input type="number" id="${id}-min" inputmode="decimal" min="0"${max ? ` max="${max}"` : ''} step="${step}" placeholder="${escH(S.filterMin)}" aria-label="${escH(label + ' ' + S.filterMin)}" />
                <span>${escH(S.filterTo)}</span>
                <input type="number" id="${id}-max" inputmode="decimal" min="0"${max ? ` max="${max}"` : ''} step="${step}" placeholder="${escH(S.filterMax)}" aria-label="${escH(label + ' ' + S.filterMax)}" />
              </div>
            </div>`;
    return `<details id="filter-panel" style="display:none">
            <summary><span>${escH(S.filtersLabel)}</span> <span id="filter-badge"></span><svg class="filter-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
            <div id="filter-body">
              ${range('f-rating', S.filterRating, '0.1', '5')}
              ${range('f-reviews', S.filterReviews, '1', '')}
              ${regionHtml()}
              <button id="filter-reset" class="sel-btn" type="button">${escH(S.filterReset)}</button>
            </div>
          </details>`;
  }

  // Loading screen, shown immediately: only inline styles, so it needs no stylesheet. buildShell() replaces it.
  function showLoader() {
    const css = document.createElement('style');
    css.textContent =
      'html,body{margin:0;height:100%;background:var(--cream,#faf6f0)}' +
      '#cm-loader{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
      'font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--muted,#6b5c4a);font-size:14px;z-index:99999}' +
      '#cm-loader .cm-spin{width:34px;height:34px;border-radius:50%;border:3px solid var(--border,#e2d9cc);' +
      'border-top-color:var(--accent,#c0533a);animation:cm-spin .8s linear infinite}' +
      '#cm-loader .cm-title{font-size:18px;font-weight:700;color:var(--deep,#1a1208)}' +
      '@keyframes cm-spin{to{transform:rotate(360deg)}}' +
      '@media (prefers-reduced-motion:reduce){#cm-loader .cm-spin{animation:none;border-color:var(--accent,#c0533a)}}';
    document.head.appendChild(css);
    document.body.innerHTML =
      `<div id="cm-loader" role="status" aria-live="polite"><div class="cm-spin"></div>` +
      `<div class="cm-title">${escH(cfg.documentTitle || cfg.name)}</div><div>${escH(S.loadingMap)}</div></div>`;
  }

  function showFatal(message) {
    document.body.innerHTML = `<div style="margin:auto;max-width:34rem;padding:24px;font-family:sans-serif;line-height:1.5">
      <strong>${escH(S.configError)}</strong> ${escH(message)}</div>`;
  }

  // ── BASEMAPS (OpenFreeMap vector tiles, free, no API key) ───────────────────
  // https://openfreemap.org/quick_start/ — styles are served from tiles.openfreemap.org/styles/<name>.
  // "No labels" variants don't exist upstream, so the style JSON is fetched and all symbol layers
  // (labels, POI icons, shields) are stripped client-side.
  const OFM_STYLE_BASE = 'https://tiles.openfreemap.org/styles/';
  const BASEMAPS = {
    ...(cfg.mapColors ? { city: { label: cfg.mapColors.label || 'City colours', style: 'positron', colors: cfg.mapColors } } : {}),
    positron:          { label: 'Light',             style: 'positron' },
    dark:              { label: 'Dark',              style: 'dark' },
    bright:            { label: 'Bright',            style: 'bright' },
    liberty:           { label: 'Liberty',           style: 'liberty' },
    fiord:             { label: 'Fiord',             style: 'fiord' },
    positron_nolabels: { label: 'Light (no labels)', style: 'positron', noLabels: true },
    dark_nolabels:     { label: 'Dark (no labels)',  style: 'dark',     noLabels: true }
  };
  // Preferences saved by the old CARTO-based version are migrated.
  const LEGACY_BASEMAP_KEYS = {
    light_all: 'positron', dark_all: 'dark', voyager: 'bright',
    light_nolabels: 'positron_nolabels', dark_nolabels: 'dark_nolabels'
  };

  // ── STATE ───────────────────────────────────────────────────────────────────
  let map = null;
  let allData = [], filteredData = [], layerMeta = {};
  let baseData = [];               // allData after search + status (before the region filter); drives the layer list
  const activeLayers = new Set();
  const layerColors = {};
  let clusterGroups = {};
  const markersById = {};          // row._key -> { marker, cluster, lat, lon }
  let basemapLayer = null;         // L.maplibreGL layer
  let showNames = false;           // permanent name labels on the markers
  let favOnly = false;             // "Favourites only" checkbox (?fav=1)
  let favAvailable = false;        // the data has at least one favourite: favourites only is the opening state
  let labelMarkers = [];           // markers with a permanent label, in priority order (layer order, then sheet order)
  let basemapKey = 'positron';     // style on the screen now (also used by the SVG export)
  let basemapSeq = 0;              // guards against out-of-order async style loads
  const sidebarCtl = {};           // filled by initSidebar()
  let myPos = null;                // { lat, lon } from the "My location" button; the km column measures from here
  let tableCols = { id: false, rating: false, reviews: false, quality: false, popularity: false };   // optional place-list columns, set once the sheet is loaded
  const sortState = { key: '', dir: 1 };                           // place-list sort; key '' = sheet order
  const tip = () => document.getElementById('float-tip');

  // ── LAYERS AND SUBLAYERS ────────────────────────────────────────────────────
  // Every row gets an internal "leaf" key: the layer name, or "Layer › Sublayer" when it has a sublayer.
  // Markers, colours, the place list, scores and the active selection all work per leaf; the sidebar groups
  // the leaves under their layer. Without a Sublayer column every leaf is simply its layer (old behaviour).
  const SEP = ' › ';
  let layerTree = [];              // [{ name, hasSubs, leaves: [leafKey…] }] in sheet order
  const leafInfo = {};             // leafKey -> { layer, sub }
  const expanded = new Set();      // layers whose sublayers are unfolded in the sidebar

  function prepareRows(rows) {
    rows.forEach(r => {
      r._layer = String(r[F.category] || '').trim();
      r._sub = F.sublayer ? String(r[F.sublayer] || '').trim() : '';
    });
    // A layer that has sublayers: its points without one go to "Other", so every point has a sublayer there.
    const withSubs = new Set(rows.filter(r => r._layer && r._sub).map(r => r._layer));
    rows.forEach(r => {
      if (withSubs.has(r._layer) && !r._sub) r._sub = S.sublayerOther;
      r._lk = r._layer ? (r._sub ? r._layer + SEP + r._sub : r._layer) : '';
    });
  }

  function buildLayerTree(rows) {
    const nodes = new Map();
    Object.keys(leafInfo).forEach(k => delete leafInfo[k]);
    rows.forEach(r => {
      if (!r._lk) return;
      if (!nodes.has(r._layer)) nodes.set(r._layer, { name: r._layer, hasSubs: false, leaves: [] });
      const node = nodes.get(r._layer);
      if (r._sub) node.hasSubs = true;
      if (!leafInfo[r._lk]) { leafInfo[r._lk] = { layer: r._layer, sub: r._sub }; node.leaves.push(r._lk); }
    });
    // "Other" goes last within its layer.
    nodes.forEach(node => {
      const other = node.name + SEP + S.sublayerOther;
      const i = node.leaves.indexOf(other);
      if (i >= 0 && i < node.leaves.length - 1) { node.leaves.splice(i, 1); node.leaves.push(other); }
    });
    return [...nodes.values()];
  }

  function allLeafKeys() { return layerTree.flatMap(n => n.leaves); }
  function nodeOf(name) { return layerTree.find(n => n.name === name); }
  // "Temples › Top" for a sublayer, "Temples" for a layer without sublayers.
  function leafTitle(key) {
    const i = leafInfo[key];
    return i && i.sub ? i.layer + SEP + i.sub : key;
  }
  // Names typed in config or URLs: "Temples/Top", "Temples › Top" and "temples / top" are the same leaf.
  function normKey(s) {
    return String(s).split(/\s*(?:\/|›)\s*/).map(x => x.trim().toLowerCase()).filter(Boolean).join(SEP);
  }
  // Looks a leaf up in a { name: value } object: first "Layer/Sublayer", then the layer name.
  function lookupLeaf(obj, key) {
    if (!obj || typeof obj !== 'object') return undefined;
    const want = normKey(key), parent = leafInfo[key] ? normKey(leafInfo[key].layer) : null;
    let hit;
    Object.keys(obj).forEach(k => { if (hit === undefined && normKey(k) === want) hit = obj[k]; });
    if (hit === undefined && parent !== null) Object.keys(obj).forEach(k => { if (hit === undefined && normKey(k) === parent) hit = obj[k]; });
    return hit;
  }
  // Layer names (all sublayers) and "Layer/Sublayer" names -> leaf keys.
  function resolveLayerNames(names) {
    const found = [], notFound = [];
    names.forEach(d => {
      const want = normKey(d);
      const leaf = allLeafKeys().find(k => normKey(k) === want);
      const node = layerTree.find(n => normKey(n.name) === want);   // also a layer name with "/" in it
      if (node && (node.hasSubs || !leaf)) found.push(...node.leaves);
      else if (leaf) found.push(leaf);
      else notFound.push(d);
    });
    return { found, notFound };
  }
  // The active selection for ?layer=: a layer whose sublayers are all on is written as just the layer name.
  function activeLayerParam() {
    const out = [];
    layerTree.forEach(node => {
      const on = node.leaves.filter(k => activeLayers.has(k));
      if (!on.length) return;
      if (on.length === node.leaves.length) out.push(node.name);
      else on.forEach(k => out.push(leafInfo[k].layer + '/' + leafInfo[k].sub));
    });
    return out.join(',');
  }
  // Layers that are only partly on are unfolded, so the visitor sees which sublayers are selected.
  function expandPartial() {
    layerTree.forEach(node => {
      if (!node.hasSubs) return;
      const on = node.leaves.filter(k => activeLayers.has(k)).length;
      if (on && on < node.leaves.length) expanded.add(node.name);
    });
  }

  // ── CSV ─────────────────────────────────────────────────────────────────────
  // RFC 4180 parser: quoted fields may contain commas, line breaks and "" escapes.
  function parseCSVRows(text) {
    const rows = []; let row = [], cur = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
        else cur += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(cell => cell.trim() !== ''));
  }
  function csvToObjects(text) {
    const rows = parseCSVRows(text);
    if (!rows.length) return [];
    const headers = rows[0].map((h, i) => (i ? h : h.replace(/^\uFEFF/, '')).trim());   // Sheets may start with a BOM
    return rows.slice(1).map(r => {
      const o = {};
      headers.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
      return o;
    });
  }
  function sheetCsvUrl(tab) {
    // Private sheet behind a proxy (for example an AWS Lambda function URL): the proxy returns the tab as CSV.
    if (cfg.sheet.proxy) {
      const base = String(cfg.sheet.proxy);
      return base + (base.includes('?') ? '&' : '?') + 'tab=' + encodeURIComponent(tab);
    }
    return `https://docs.google.com/spreadsheets/d/${cfg.sheet.id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
  }

  async function fetchSheet() {
    try {
      const res = await fetch(sheetCsvUrl(cfg.sheet.dataTab));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = csvToObjects(await res.text());
      resolveCoreFields(raw);
      const data = raw.filter(r => cellText(r[F.name]).trim()).map(normalizeRow);
      reportBadCoords();
      if (!data.length) throw new Error('Empty sheet response');
      return data;
    } catch (e) {
      console.warn('Sheet fetch failed:', e);
      if (cfg.fallbackData && cfg.fallbackData.length) {
        document.getElementById('loading-msg').textContent = S.demoData;
        const fb = cfg.fallbackData.map(r => Object.assign({}, r));
        resolveCoreFields(fb);
        const out = fb.filter(r => cellText(r[F.name]).trim()).map(normalizeRow);
        reportBadCoords();
        return out;
      }
      throw e;
    }
  }

  // Checkbox / text in the layers tab: TRUE, 1, yes, ja, x, ✓ = true; FALSE, 0, no, nee = false; empty = null.
  function parseBool(v) {
    const t = cellText(v).trim().toLowerCase();
    if (!t) return null;
    if (['true', '1', 'yes', 'y', 'ja', 'j', 'x', '✓', '✔', 'waar', 'on'].includes(t)) return true;
    if (['false', '0', 'no', 'n', 'nee', 'onwaar', 'off', '-'].includes(t)) return false;
    return null;
  }
  async function fetchLayerMeta() {
    try {
      const res = await fetch(sheetCsvUrl(cfg.sheet.layersTab));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const mf = cfg.metaFields, meta = {};
      // Header lookup without regard to case ("sublayer" or "Sublayer").
      const col = (row, h) => { const k = h && Object.keys(row).find(x => x.toLowerCase() === String(h).toLowerCase()); return k ? String(row[k] || '').trim() : ''; };
      csvToObjects(await res.text()).forEach(row => {
        const layer = col(row, mf.layer);
        if (!layer) return;
        const sub = col(row, mf.sublayer);
        const name = sub ? layer + SEP + sub : layer;
        meta[name] = {
          description: col(row, mf.description),
          source: col(row, mf.source) || col(row, 'Sourcce'),   // 'Sourcce' = typo seen in an existing sheet
          inUse: parseBool(col(row, mf.inUse)),                  // null = empty cell / no column
          visibleDefault: parseBool(col(row, mf.visibleDefault)),
          emoji: col(row, mf.emoji)
        };
      });
      return meta;
    } catch (e) {
      console.warn('LAYERS tab failed:', e);
      return cfg.fallbackMeta || {};
    }
  }

  // ── SIDEBAR ─────────────────────────────────────────────────────────────────
  function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle  = document.getElementById('sidebar-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    const main    = document.getElementById('main');

    function collapse() {
      sidebar.classList.add('collapsed');
      document.body.classList.remove('sidebar-open');
      toggle.innerHTML = '&#x25BA;';
      toggle.title = S.expandSidebar;
      overlay.classList.add('hidden');
    }
    function expand() {
      sidebar.classList.remove('collapsed');
      document.body.classList.add('sidebar-open');
      toggle.innerHTML = '&#x25C4;';
      toggle.title = S.collapseSidebar;
      if (isMobile()) overlay.classList.remove('hidden');
    }
    toggle.addEventListener('click', e => {
      e.stopPropagation();
      sidebar.classList.contains('collapsed') ? expand() : collapse();
    });
    overlay.addEventListener('click', collapse);
    main.addEventListener('click', () => {
      if (isMobile() && !sidebar.classList.contains('collapsed')) collapse();
    });
    sidebarCtl.collapse = collapse;
    sidebarCtl.isOpen = () => !sidebar.classList.contains('collapsed');

    // Mobile starts collapsed, desktop expanded.
    isMobile() ? collapse() : expand();
  }

  // ── BASEMAP SWITCHER ────────────────────────────────────────────────────────
  async function resolveBasemapStyle(key) {
    const conf = BASEMAPS[key];
    const url = OFM_STYLE_BASE + conf.style;
    if (!conf.noLabels && !conf.colors) return url;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Style fetch failed: HTTP ' + res.status);
    const style = await res.json();
    if (conf.noLabels) style.layers = (style.layers || []).filter(l => l.type !== 'symbol');
    if (conf.colors) recolourStyle(style, conf.colors);
    return style;
  }

  // Gives the layers of a Positron style the colours of config.mapColors. Names keep their own layers; the smallest
  // ones (road numbers, minor place names) wait for a closer zoom, so the map stays calm when zoomed out.
  function recolourStyle(style, c) {
    const LATER = { 'waterway_line_label': 12.5, 'highway-name-major': 13, 'highway-shield-non-us': 14, 'label_other': 11.5 };
    (style.layers || []).forEach(l => {
      const src = l['source-layer'] || '';
      const paint = l.paint = l.paint || {};
      const set = (prop, colour) => {
        if (colour === 'none') { l.layout = { ...l.layout, visibility: 'none' }; return; }   // "none" = do not draw this part
        if (colour) paint[prop] = colour;
      };
      if (l.type === 'background') set('background-color', c.land);
      else if (l.type === 'fill') {
        if (src === 'water') set('fill-color', c.water);
        else if (l.id === 'landcover_wood') set('fill-color', c.forest || c.parks);
        else if (src === 'park') set('fill-color', c.parks);
        else if (src === 'building') { set('fill-color', c.buildings); set('fill-outline-color', c.buildings); }
        else if (src === 'landuse') {
          set('fill-color', c.residential || c.land);
          if (c.residential) { paint['fill-opacity'] = 1; delete l.maxzoom; }
        }
        else if (src === 'transportation') set('fill-color', c.land);
        else if (src === 'aeroway') set('fill-color', c.airport || c.parks);
      } else if (l.type === 'line') {
        if (src === 'waterway') set('line-color', c.water);
        else if (src === 'boundary') set('line-color', c.borders);
        else if (l.id.startsWith('railway')) set('line-color', l.id.endsWith('dashline') && c.rail !== 'none' ? c.land : (c.rail || c.roads));
        else if (l.id === 'road_pier') set('line-color', c.land);
        else if (l.id === 'highway_path') set('line-color', c.paths || c.roads);
        else if (/^(highway|tunnel)_motorway/.test(l.id)) {
          const road = c.motorways || c.mainRoads || c.roads;
          set('line-color', l.id.endsWith('casing') ? (road === 'none' ? road : c.motorwayEdges || road) : road);
        } else if (l.id.startsWith('highway_major')) {
          const road = c.mainRoads || c.roads;
          set('line-color', l.id.endsWith('casing') ? (road === 'none' ? road : c.mainRoadEdges || road) : road);
        }
        else if (src === 'aeroway') set('line-color', c.airport || c.roads);
        else if (src === 'transportation') set('line-color', c.roads);
      } else if (l.type === 'symbol') {
        const onWater = src === 'waterway' || src === 'water_name';
        if (paint['text-color'] || l.layout && l.layout['text-field']) {
          if (!l.id.includes('shield')) {
            set('text-color', onWater ? (c.waterLabels || c.labels) : c.labels);
            set('text-halo-color', onWater ? c.water : c.land);
            if (Number(c.labelHalo) > 0) { paint['text-halo-width'] = Number(c.labelHalo); paint['text-halo-blur'] = 0; }
          }
        }
        if (LATER[l.id]) l.minzoom = Math.max(l.minzoom || 0, LATER[l.id]);
      }
    });
  }

  // Remembered "Map style" choice. A map with its own colours has a separate key, so a choice from before does not hide them.
  const BASEMAP_STORE = cfg.storageKey + (cfg.mapColors ? '-mapstyle' : '-basemap');

  // The street map (MapLibre) needs WebGL. Some browsers do not have it (old devices, hardware acceleration switched
  // off, remote browsers). A MapLibre layer that failed to start also breaks every later zoom or pan, so test it first.
  function webglAvailable() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return false;
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();   // give the test context back
      return true;
    } catch (e) { return false; }
  }

  // Street map without WebGL: ordinary OpenStreetMap image tiles in one fixed style.
  let rasterLayer = null;
  function useRasterBasemap(reason) {
    if (rasterLayer) return;
    console.warn('citymap: no WebGL street map, using OpenStreetMap image tiles.', reason || '');
    rasterLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxNativeZoom: 19, maxZoom: cfg.maxZoom || 22, crossOrigin: true,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    const select = document.getElementById('basemap-select');
    if (select) { select.disabled = true; select.title = 'Map styles need WebGL, which is not available in this browser'; }
  }

  // Takes a MapLibre layer that failed to start off the map, including its zoom/pan handlers.
  function discardLayer(layer) {
    try { map.off(layer.getEvents(), layer); } catch (e) { /* ignore */ }
    try { map.removeLayer(layer); } catch (e) { delete map._layers[L.stamp(layer)]; }
  }

  async function setBasemap(key) {
    if (rasterLayer) return;
    if (!BASEMAPS[key]) key = cfg.defaultBasemap in BASEMAPS ? cfg.defaultBasemap : 'positron';
    basemapKey = key;
    if (!basemapLayer && !webglAvailable()) { useRasterBasemap(); return; }
    const seq = ++basemapSeq;
    let style;
    try {
      style = await resolveBasemapStyle(key);
    } catch (e) {
      console.warn('Basemap style could not be prepared, falling back to labelled style:', e);
      style = OFM_STYLE_BASE + BASEMAPS[key].style;
    }
    if (seq !== basemapSeq) return;   // a newer selection superseded this one

    const glMap = basemapLayer && basemapLayer.getMaplibreMap();
    if (glMap) {
      glMap.setStyle(style);          // reuse the WebGL context instead of recreating the layer
    } else {
      const layer = L.maplibreGL({ style, preserveDrawingBuffer: true });   // buffer kept so the canvas is printable
      try {
        layer.addTo(map);
        if (!layer.getMaplibreMap()) throw new Error('MapLibre did not start');
        basemapLayer = layer;
      } catch (e) {
        discardLayer(layer);
        useRasterBasemap(e);
        return;
      }
    }
    if (cfg.showMapStyle) { try { localStorage.setItem(BASEMAP_STORE, key); } catch (e) {} }
  }

  function initBasemap() {
    const select = document.getElementById('basemap-select');
    if (!select) { setBasemap(cfg.defaultBasemap); return; }   // no dropdown: always the city's default basemap
    let saved = cfg.defaultBasemap;
    try { saved = localStorage.getItem(BASEMAP_STORE) || saved; } catch (e) {}
    if (LEGACY_BASEMAP_KEYS[saved]) saved = LEGACY_BASEMAP_KEYS[saved];
    if (!BASEMAPS[saved]) saved = 'positron';
    select.value = saved;
    setBasemap(saved);
    select.addEventListener('change', () => setBasemap(select.value));
  }

  // ── MAP ─────────────────────────────────────────────────────────────────────
  function initMap() {
    // Controls sit at the top right: on phones the collapsed sidebar strip covers the left edge of the map.
    map = L.map('map', { center: cfg.center, zoom: cfg.zoom, maxZoom: cfg.maxZoom, zoomControl: false });
    L.control.zoom({ position: 'topright' }).addTo(map);
    // Keep the bottom table in sync with what is actually visible.
    map.on('moveend', scheduleTable);
    map.on('zoomend moveend resize', scheduleDeclutter);
    // Recompute popup width at the moment each popup opens (viewport may have been resized/rotated).
    map.on('popupopen', e => {
      const p = e.popup;
      if (!p || !p.options) return;
      p.options.maxWidth = popupMaxWidth();
      // Popups of places with a reel are rebuilt on every open: the reel only goes in when it fits this screen.
      if (p.options.cmRow) {
        const h = instagramEmbedHeight();
        p.options.minWidth = h ? Math.min(INSTAGRAM_MIN_W, popupMaxWidth()) : 50;
        p.setContent(popupHtml(p.options.cmRow, h));   // setContent() also re-lays out the popup
      } else {
        p.update();
      }
    });
    initEdgeHints();
    initBasemap();
    initHome();
    initLocate();
    initResetView();
  }

  function fitMapToVisible(data, animate) {
    const pts = data.filter(r => activeLayers.has(r._lk))
      .map(r => [toFloat(r[F.lat]), toFloat(r[F.lon])]).filter(([a, o]) => !isNaN(a) && !isNaN(o));
    if (!pts.length) return;
    if (pts.length === 1) { map.setView(pts[0], 15, { animate: animate !== false }); return; }
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16, animate: animate !== false });
  }

  // Opening view and layer changes: frame the most central cfg.startShare of the places, so that a few far-away places
  // do not zoom the whole map out. "Show all", search and filters still use fitMapToVisible() (100%).
  function fitMapToStart(data) {
    const share = Number(cfg.startShare);
    const pts = data.filter(r => activeLayers.has(r._lk))
      .map(r => [toFloat(r[F.lat]), toFloat(r[F.lon])]).filter(([a, o]) => !isNaN(a) && !isNaN(o));
    if (!(share > 0 && share < 1) || pts.length < 3) { fitMapToVisible(data, false); return; }
    const median = i => pts.map(p => p[i]).sort((a, b) => a - b)[Math.floor(pts.length / 2)];
    const lat0 = median(0), lon0 = median(1), k = Math.cos(lat0 * Math.PI / 180);
    const dist = p => Math.hypot(p[0] - lat0, (p[1] - lon0) * k);
    const core = pts.slice().sort((a, b) => dist(a) - dist(b)).slice(0, Math.ceil(pts.length * share));
    // Quarter zoom steps for this one fit: whole steps would often show far more than the share.
    const snap = map.options.zoomSnap;
    map.options.zoomSnap = 0.25;
    const home = homePoint();
    if (home) core.push([home.lat, home.lon]);   // the home is always in the opening view
    map.fitBounds(L.latLngBounds(core), { padding: [20, 20], maxZoom: 16, animate: false });
    map.options.zoomSnap = snap;
  }

  const GMAPS_SEARCH = 'https://www.google.com/maps/search/?api=1&query=';
  function cityName() { return String(cfg.city || cfg.name || '').trim(); }

  // Popup link: exact coordinates plus the place name, e.g.
  //   https://www.google.com/maps/search/?api=1&query=18.7932115,98.9821212+goodsouls%20kitchen
  // Without coordinates it falls back to the text search below.
  function mapsUrlFor(row) {
    const lat = toFloat(row[F.lat]), lon = toFloat(row[F.lon]);
    if (isNaN(lat) || isNaN(lon)) return mapsSearchUrlFor(row);
    const name = String(row[F.name] || '').trim();
    return GMAPS_SEARCH + lat + ',' + lon + (name ? '+' + encodeURIComponent(name) : '');
  }

  // Table 🔍: text search for the place name together with the city name.
  function mapsSearchUrlFor(row) {
    const q = [row[F.name], cityName()].map(v => String(v || '').trim()).filter(Boolean).join(' ');
    return GMAPS_SEARCH + encodeURIComponent(q);
  }

  // ── FLOATING TOOLTIP (layer descriptions on hover) ──────────────────────────
  function showTip(e, layer) {
    if (window.matchMedia('(hover: none)').matches) return;   // never on touch devices
    const m = layerMeta[layer] || {};
    const el = tip();
    el.innerHTML =
      `<div class="tip-name">${escH(leafTitle(layer))}</div>` +
      (m.description ? `<div class="tip-desc">${escH(m.description)}</div>` : '') +
      (m.source      ? `<div class="tip-src">${escH(S.source)} ${escH(m.source)}</div>` : '') +
      (S.soloHint    ? `<div class="tip-src">${escH(S.soloHint)}</div>` : '');
    el.style.display = 'block';
    moveTip(e);
  }
  function moveTip(e) {
    const el = tip(), x = e.clientX + 16, y = e.clientY + 12;
    el.style.left = (x + 250 > window.innerWidth  ? e.clientX - 260 : x) + 'px';
    el.style.top  = (y + 120 > window.innerHeight ? e.clientY - 130 : y) + 'px';
  }
  function hideTip() { tip().style.display = 'none'; }

  // ── LAYER SELECTION ─────────────────────────────────────────────────────────
  function selectAll() {
    clearDeeplinkWarning();
    baseData.forEach(r => { if (r._lk) activeLayers.add(r._lk); });
    render('layers');
  }
  function deselectAll() { clearDeeplinkWarning(); activeLayers.clear(); render('layers'); }

  // Leaf keys present in `data`, in layer-tree order (layer by layer, sublayers grouped).
  function layerNamesOf(data) {
    const present = new Set(data.map(r => r._lk).filter(Boolean));
    return allLeafKeys().filter(k => present.has(k));
  }

  // ── MARKERS ─────────────────────────────────────────────────────────────────
  // Instagram embeds need about 326px of width; popups with a reel get at least that (or the phone popup width).
  const INSTAGRAM_MIN_W = 326;
  const INSTAGRAM_MAX_H = 560;     // reel frame height on a big screen
  const INSTAGRAM_MIN_H = 300;     // below this the reel is not worth showing: link only
  const POPUP_REST_H = 300;        // room for name, remark, links and the popup tip around the reel
  // Height for the reel in a popup, or 0 when it should not be embedded (phone, small map, or switched off).
  // A popup taller than the map makes Leaflet pan the marker out of view, which used to close the popup.
  function instagramEmbedHeight() {
    const mode = cfg.instagramEmbed;
    if (mode === 'never' || mode === false) return 0;
    if (mode !== 'always' && isMobile()) return 0;
    const mapH = map ? map.getSize().y : window.innerHeight;
    const h = Math.min(INSTAGRAM_MAX_H, mapH - POPUP_REST_H);
    return h >= INSTAGRAM_MIN_H ? Math.round(h) : 0;
  }
  // embedH: reel frame height in px; 0 = no reel, only the "Open on Instagram" link.
  function popupHtml(row, embedH) {
    const site = safeUrl(row[F.website]);
    const ig = instagramOf(row);
    // With a reel the remark is clamped to 3 lines (click for all), so the video stays in view.
    const remarkLines = ig && embedH ? 3 : 0;
    return `<div class="popup-body" style="--lc:${escH(layerColors[row._lk] || '')}">
        <div class="popup-name">${escH(row[F.name])}${favMarkHtml(row)}</div>
        ${poiMetaHtml(row).replace('class="poi-meta"', 'class="popup-meta"')}
        ${row[F.address] ? `<div class="popup-addr">${escH(row[F.address])}</div>` : ''}
        ${ig && embedH ? `<div class="popup-insta"><iframe style="height:${embedH}px" src="${escH(ig.embed)}" title="${escH(S.instagramFrameTitle + ': ' + row[F.name])}"
            allowtransparency="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''}
        ${remarkHtml(row[F.remarks], 'popup-remark', remarkLines)}
        ${ig ? `<a class="popup-link" href="${escH(ig.url)}" target="_blank" rel="noopener noreferrer"><span class="pl-ico">▶ </span>${escH(S.openOnInstagram)}</a>` : ''}
        ${site ? `<a class="popup-link" href="${escH(site)}" target="_blank" rel="noopener noreferrer"><span class="pl-ico">🌐 </span>${escH(row[F.website])}</a>` : ''}
        <a class="popup-link" href="${escH(mapsUrlFor(row))}" target="_blank" rel="noopener noreferrer"><span class="pl-ico">📍 </span>${escH(S.googleMaps)}</a>
        ${cfg.popupWarning ? `<div class="popup-warn"><span class="pl-ico">ℹ </span>${escH(cfg.popupWarning)}</div>` : ''}
        <div class="popup-cat">${[leafTitle(row._lk), F.region && row[F.region], F.status && row[F.status]].filter(Boolean).map(escH).join(' · ')}</div>
      </div>`;
  }

  function clearMarkers() {
    Object.values(clusterGroups).forEach(g => map.removeLayer(g));
    clusterGroups = {};
    Object.keys(markersById).forEach(k => delete markersById[k]);
    labelMarkers = [];
  }

  function buildLayers(data) {
    clearMarkers();
    layerNamesOf(data).forEach(layer => {
      if (!activeLayers.has(layer)) return;
      const color = layerColors[layer];
      const cluster = L.markerClusterGroup({
        maxClusterRadius: cfg.clusterMaxRadius,
        disableClusteringAtZoom: cfg.clusterDisableAtZoom,
        removeOutsideVisibleBounds: false,   // a marker panned out of view by its own popup must stay, or the popup closes
        iconCreateFunction: c => L.divIcon({
          html: `<div class="cm-cluster" style="background:${color}">${c.getChildCount()}</div>`,
          className: '', iconSize: [32, 32]
        })
      });

      data.filter(r => r._lk === layer).forEach(row => {
        const lat = toFloat(row[F.lat]), lon = toFloat(row[F.lon]);
        if (isNaN(lat) || isNaN(lon)) return;
        // Places with a reel keep their row on the popup; the content is built when it opens (see popupopen).
        const popup = L.popup(Object.assign({ maxWidth: popupMaxWidth() },
          instagramOf(row) ? { cmRow: row, className: 'cm-popup-insta' } : {}))
          .setContent(() => popupHtml(row, 0));   // a function: the HTML is made when the popup opens
        const marker = L.circleMarker([lat, lon], { radius: 7, color: '#fff', weight: 2, fillColor: color, fillOpacity: 0.9 })
          .bindPopup(popup).bindTooltip(escH(row[F.name] + favMarkText(row)), showNames
            ? { permanent: true, direction: 'right', offset: [LABEL_GAP, 0], className: 'cm-label' }
            : { direction: 'top', offset: [0, -6] })
          .addTo(cluster);
        markersById[row._key] = { marker, cluster, lat, lon };
        if (showNames) {
          labelMarkers.push(marker);
          // A label hidden for lack of space still shows while the dot is hovered.
          marker.on('mouseover', () => { const el = marker.getTooltip() && marker.getTooltip().getElement(); if (el) el.classList.add('cm-label-hover'); });
          marker.on('mouseout',  () => { const el = marker.getTooltip() && marker.getTooltip().getElement(); if (el) el.classList.remove('cm-label-hover'); });
        }
      });

      cluster.on('animationend', scheduleDeclutter);   // markers (un)cluster after a zoom
      cluster.addTo(map);
      clusterGroups[layer] = cluster;
    });
    scheduleDeclutter();
  }

  // ── NAME LABELS WITHOUT OVERLAP ─────────────────────────────────────────────
  // Greedy placement: in priority order every label tries four spots around its dot and takes the first
  // one that touches no placed label, no dot and no cluster bubble (spots inside the map view first).
  // A label without a free spot is hidden; zooming in gives it room, hovering its dot shows it anyway.
  const LABEL_GAP = 10;            // px between the dot centre and the label (radius 7 + white border 2 + 1)
  const LABEL_PAD = 2;             // extra px kept free around every label
  let declutterQueued = false;

  function scheduleDeclutter() {
    if (declutterQueued) return;
    declutterQueued = true;
    requestAnimationFrame(() => { declutterQueued = false; declutterLabels(); });
  }

  function declutterLabels() {
    if (!map || !showNames || !labelMarkers.length) return;
    const size = map.getSize();

    // 1. Every label on the map (also just off-screen: its text can still reach into view); make it measurable.
    const items = [];
    labelMarkers.forEach(marker => {
      if (!map.hasLayer(marker)) return;           // inside a cluster: no label on the map
      const tt = marker.getTooltip(), el = tt && tt.getElement();
      if (!el) return;
      const p = map.latLngToContainerPoint(marker.getLatLng());
      el.classList.remove('cm-label-hidden');
      items.push({ tt, el, p });
    });
    items.forEach(it => { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; });   // one layout pass

    // 2. Obstacles: every visible dot and every cluster bubble.
    const obstacles = items.map(({ p }) => ({ x1: p.x - 9, y1: p.y - 9, x2: p.x + 9, y2: p.y + 9 }));
    const mapRect = map.getContainer().getBoundingClientRect();
    map.getContainer().querySelectorAll('.cm-cluster').forEach(c => {
      const r = c.getBoundingClientRect();
      obstacles.push({ x1: r.left - mapRect.left, y1: r.top - mapRect.top, x2: r.right - mapRect.left, y2: r.bottom - mapRect.top });
    });

    const hits = (b, list) => list.some(o => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1);
    const inView = b => b.x1 >= 0 && b.y1 >= 0 && b.x2 <= size.x && b.y2 <= size.y;
    const placed = [];

    // 3. Place in priority order.
    items.forEach(it => {
      const { p, w, h } = it;
      const spots = [
        { dir: 'right',  offset: [LABEL_GAP, 0],  x1: p.x + LABEL_GAP,         y1: p.y - h / 2 },
        { dir: 'left',   offset: [-LABEL_GAP, 0], x1: p.x - LABEL_GAP - w,     y1: p.y - h / 2 },
        { dir: 'top',    offset: [0, -LABEL_GAP], x1: p.x - w / 2,             y1: p.y - LABEL_GAP - h },
        { dir: 'bottom', offset: [0, LABEL_GAP],  x1: p.x - w / 2,             y1: p.y + LABEL_GAP }
      ].map(s => Object.assign(s, { x2: s.x1 + w, y2: s.y1 + h }));
      spots.sort((a, b) => inView(b) - inView(a));  // stable: keeps right/left/top/bottom order within each group

      const spot = spots.find(s => {
        const padded = { x1: s.x1 - LABEL_PAD, y1: s.y1 - LABEL_PAD, x2: s.x2 + LABEL_PAD, y2: s.y2 + LABEL_PAD };
        return !hits(padded, placed) && !hits(s, obstacles);
      });
      if (!spot) { it.el.classList.add('cm-label-hidden'); return; }
      placed.push(spot);
      if (it.tt.options.direction !== spot.dir) {
        it.tt.options.direction = spot.dir;
        it.tt.options.offset = L.point(spot.offset);
        it.tt.update();
      }
    });
  }

  // Called from the table (place name or 📍 icon): zoom to the place and open its popup.
  // markercluster's zoomToShowLayer() waits for a marker icon element, which circle markers don't
  // have, so its callback may never fire. Instead zoom first (past the clustering zoom) and open
  // the popup directly on the map once the move has finished.
  function showOnMap(id) {
    const entry = markersById[id];
    if (!entry) return;
    const { marker, lat, lon } = entry;
    if (isMobile() && sidebarCtl.isOpen()) sidebarCtl.collapse();   // make the map visible on phones

    const zoom = Math.min(cfg.maxZoom, Math.max(17, cfg.clusterDisableAtZoom));
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      const popup = marker.getPopup();
      if (popup) popup.setLatLng([lat, lon]).openOn(map);
    };
    if (map.getZoom() === zoom && map.getCenter().distanceTo([lat, lon]) < 1) return open();
    map.once('moveend', () => setTimeout(open, 50));
    setTimeout(open, 1500);   // safety net if no moveend fires
    map.setView([lat, lon], zoom, { animate: true });
  }

  // ── SIDEBAR LIST ────────────────────────────────────────────────────────────
  // Layer names come from baseData (so a region can never hide a layer you might want to switch on);
  // the counts and the badge follow every filter, region included.
  // A layer with sublayers is one row with a chevron (right, before the checkbox) to fold its sublayers open;
  // its checkbox switches them all ("–" when only some are on). A layer without sublayers is a single row, as before.
  const SOLO_MS = 500;                    // max time between the two taps/clicks of a double-click
  let lastRowClick = { id: '', t: 0 };    // last clicked sidebar row, for the double-click "solo"
  let lastPointerDown = -1;               // timeStamp of the latest pointerdown in #layer-list (set in init)
  const CHEVRON_ICON ='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function buildSidebar(data) {
    const ul = document.getElementById('layer-list');
    ul.innerHTML = '';
    const present = new Set(layerNamesOf(baseData));
    const counts = {};
    data.forEach(r => { if (r._lk) counts[r._lk] = (counts[r._lk] || 0) + 1; });

    const toggleLeaves = (keys, on) => {
      clearDeeplinkWarning();
      keys.forEach(k => on ? activeLayers.add(k) : activeLayers.delete(k));
      render('layers');
    };
    // Single click toggles. A second click on the same row within SOLO_MS makes it the only active layer.
    // Timed by hand instead of a 'dblclick' listener: the first click rebuilds the list, so both clicks of a
    // double-click land on different elements and the browser would not fire 'dblclick' (iOS never fires it).
    // The time is the moment the finger/mouse went down (event timestamps), not the moment the handler runs:
    // on a phone the first tap re-renders the map for a few hundred ms, and the second tap is only handled
    // after that, so measuring with Date.now() made a quick double tap look like two slow single taps.
    const rowClick = (e, id, keys, on) => {
      const t = lastPointerDown >= 0 && lastPointerDown <= e.timeStamp && e.timeStamp - lastPointerDown < 2000
        ? lastPointerDown : e.timeStamp;
      if (lastRowClick.id === id && t - lastRowClick.t < SOLO_MS) {
        lastRowClick = { id: '', t: 0 };
        clearDeeplinkWarning();
        activeLayers.clear();
        keys.forEach(k => activeLayers.add(k));
        render('layers');
        return;
      }
      lastRowClick = { id, t };
      toggleLeaves(keys, on);
    };
    const addTipEvents = (li, key) => {
      li.addEventListener('mouseenter', e => showTip(e, key));
      li.addEventListener('mousemove', moveTip);
      li.addEventListener('mouseleave', hideTip);
    };

    // Only one layer in the sidebar and it has sublayers: show its sublayers directly as normal rows,
    // without the layer row and its chevron.
    const shownNodes = layerTree.filter(node => node.leaves.some(k => present.has(k)));
    const flatSubs = shownNodes.length === 1 && shownNodes[0].hasSubs;

    layerTree.forEach(node => {
      const leaves = node.leaves.filter(k => present.has(k));
      if (!leaves.length) return;

      if (flatSubs) {
        leaves.forEach(key => {
          const on = activeLayers.has(key);
          const li = document.createElement('li');
          if (on) li.classList.add('active');
          li.innerHTML = `
            <span class="layer-dot" style="background:${layerColors[key]}"></span>
            <span class="layer-name">${escH(leafInfo[key].sub)}</span>
            <span class="layer-count">(${counts[key] || 0})</span>
            <span class="layer-check">${on ? '✓' : ''}</span>`;
          li.addEventListener('click', e => rowClick(e, 'leaf:' + key, [key], !on));
          addTipEvents(li, key);
          ul.appendChild(li);
        });
        return;
      }

      if (!node.hasSubs) {
        const key = leaves[0], on = activeLayers.has(key);
        const li = document.createElement('li');
        if (on) li.classList.add('active');
        li.innerHTML = `
          <span class="layer-dot" style="background:${layerColors[key]}"></span>
          <span class="layer-name">${escH(node.name)}</span>
          <span class="layer-count">(${counts[key] || 0})</span>
          <span class="layer-check">${on ? '✓' : ''}</span>`;
        li.addEventListener('click', e => rowClick(e, 'leaf:' + key, [key], !on));
        addTipEvents(li, key);
        ul.appendChild(li);
        return;
      }

      const onCount = leaves.filter(k => activeLayers.has(k)).length;
      const all = onCount === leaves.length, some = onCount > 0 && !all;
      const open = expanded.has(node.name);
      const li = document.createElement('li');
      li.className = 'layer-parent' + (all ? ' active' : '') + (some ? ' partial' : '');
      li.innerHTML = `
        <span class="layer-dot" style="background:${layerColors[node.name] || layerColors[leaves[0]]}"></span>
        <span class="layer-name">${escH(node.name)}</span>
        <span class="layer-count">(${leaves.reduce((a, k) => a + (counts[k] || 0), 0)})</span>
        <button type="button" class="layer-caret${open ? ' open' : ''}" aria-expanded="${open}"
          title="${escH(open ? S.hideSublayers : S.showSublayers)}" aria-label="${escH((open ? S.hideSublayers : S.showSublayers) + ': ' + node.name)}">${CHEVRON_ICON}</button>
        <span class="layer-check">${all ? '✓' : some ? '–' : ''}</span>`;
      li.querySelector('.layer-caret').addEventListener('click', e => {
        e.stopPropagation();
        open ? expanded.delete(node.name) : expanded.add(node.name);
        hideTip();
        buildSidebar(filteredData);
      });
      li.addEventListener('click', e => rowClick(e, 'layer:' + node.name, leaves, !all));
      addTipEvents(li, node.name);
      ul.appendChild(li);
      if (!open) return;

      leaves.forEach(key => {
        const on = activeLayers.has(key);
        const sub = document.createElement('li');
        sub.className = 'layer-child' + (on ? ' active' : '');
        sub.innerHTML = `
          <span class="layer-dot" style="background:${layerColors[key]}"></span>
          <span class="layer-name">${escH(leafInfo[key].sub)}</span>
          <span class="layer-count">(${counts[key] || 0})</span>
          <span class="layer-check">${on ? '✓' : ''}</span>`;
        sub.addEventListener('click', e => rowClick(e, 'leaf:' + key, [key], !on));
        addTipEvents(sub, key);
        ul.appendChild(sub);
      });
    });
    const n = data.filter(r => activeLayers.has(r._lk)).length;
    document.getElementById('count-badge').textContent = S.placesCount.replace('{n}', n);
  }

  // ── TABLE ───────────────────────────────────────────────────────────────────
  // Used by the printed legend: the address column is left out when no place in the sheet has one.
  function optionalColumns() {
    return {
      address: allData.some(r => (r[F.address] || '').trim() !== ''),
      website: allData.some(r => safeUrl(r[F.website]) !== '')
    };
  }

  // ── DISTANCE, RATING, REVIEWS, SORTING ──────────────────────────────────────
  // Distances are measured from the visitor's position once "My location" has found it, otherwise from the
  // config.distanceCenter, the home (config.home) or the city centre (config.center): the first one that is set.
  function distanceOrigin() {
    if (myPos) return myPos;
    const home = distanceHome();
    const c = hasDistanceCenter() ? cfg.distanceCenter : home ? [home.lat, home.lon] : cfg.center;
    return { lat: Number(c[0]), lon: Number(c[1]) };
  }
  // Great-circle distance (haversine, earth radius 6371 km) — the same formula as the sheet version.
  function haversineKm(lat1, lon1, lat2, lon2) {
    const rad = d => d * Math.PI / 180;
    const h = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function distanceKm(r) {
    const lat = toFloat(r[F.lat]), lon = toFloat(r[F.lon]), o = distanceOrigin();
    if (isNaN(lat) || isNaN(lon) || isNaN(o.lat) || isNaN(o.lon)) return NaN;
    return haversineKm(o.lat, o.lon, lat, lon);
  }
  function fmtKm(d) { return isNaN(d) ? '' : d < 10 ? d.toFixed(1) : String(Math.round(d)); }

  // Rating: "4.6", "4,6", "4.6 ★" or "★ 4.6"; only 0–5 counts.
  function ratingOf(r) {
    if (!F.rating) return NaN;
    const v = toFloat(cellText(r[F.rating]).trim().replace(/^[^\d]+/, ''));
    return v >= 0 && v <= 5 ? v : NaN;
  }
  function fmtRating(v) { return isNaN(v) ? '' : v.toFixed(1); }
  // Hover text for the rating / review values: "Google rating 4.6 — as of 2026-11-20".
  function ratingDateOf(r) { return F.ratingDate ? String(r[F.ratingDate] || '').trim() : ''; }
  function withDate(text, r) {
    const d = ratingDateOf(r);
    return d ? `${text} — ${S.ratingDateLabel} ${d}` : text;
  }

  // Review count: "1234", "1.234", "1,234", "(1234)" or "1.2k".
  function reviewsOf(r) {
    if (!F.reviews) return NaN;
    const s = cellText(r[F.reviews]).trim();
    if (!s) return NaN;
    const k = /^\(?\s*(\d+(?:[.,]\d+)?)\s*k\s*\)?$/i.exec(s);
    if (k) return Math.round(parseFloat(k[1].replace(',', '.')) * 1000);
    const digits = s.replace(/\D/g, '');
    return digits ? parseInt(digits, 10) : NaN;
  }
  function fmtReviews(n) {
    if (isNaN(n)) return '';
    if (n < 1000) return String(n);
    if (n < 10000) return String(Math.round(n / 100) / 10) + 'k';
    return Math.round(n / 1000) + 'k';
  }

  // Which optional columns the sheet fills (checked once, on all rows).
  function detectTableCols() {
    tableCols = {
      id: !!F.id && allData.some(r => String(r[F.id] || '').trim() !== ''),
      rating: allData.some(r => !isNaN(ratingOf(r))),
      reviews: allData.some(r => !isNaN(reviewsOf(r))),
      quality: false,
      popularity: false
    };
    computeScores();
  }

  // Quality and popularity per layer (only when switched on in config.scores).
  //   q = (n*rating + m*C) / (n + m)      C = average rating of the layer, m = config.scores.weight
  //   p = q * log10(n + 1), divided by the highest p of the layer * 100
  const scoreMap = {};   // row._key -> { q, p }
  function computeScores() {
    Object.keys(scoreMap).forEach(k => delete scoreMap[k]);
    const sc = cfg.scores || {};
    if (!sc.quality && !sc.popularity) return;
    // Weight m per layer: number, 'auto' (median number of reviews in the layer) or { layerName: …, default: … }.
    const median = a => { if (!a.length) return 50; const b = a.slice().sort((x, y) => x - y), h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
    const weightFor = items => {
      let w = sc.weight;
      if (w && typeof w === 'object') { const hit = lookupLeaf(w, items.layer); w = hit !== undefined ? hit : w.default; }
      if (w === 'auto') return median(items.list.map(x => x.n));
      return Number(w) >= 0 ? Number(w) : 50;
    };
    const byLayer = {};
    allData.forEach(r => {
      const v = ratingOf(r), n = reviewsOf(r);
      if (isNaN(v) || isNaN(n)) return;
      if (r._lk) (byLayer[r._lk] = byLayer[r._lk] || []).push({ r, v, n });
    });
    Object.keys(byLayer).forEach(layer => {
      const items = byLayer[layer];
      const m = weightFor({ layer, list: items });
      const C = items.reduce((a, x) => a + x.v, 0) / items.length;
      items.forEach(x => { x.q = (x.n + m) > 0 ? (x.n * x.v + m * C) / (x.n + m) : x.v; x.raw = x.q * Math.log10(x.n + 1); });
      const max = Math.max(...items.map(x => x.raw));
      items.forEach(x => { scoreMap[x.r._key] = { q: x.q, p: max > 0 ? x.raw / max * 100 : NaN }; });
    });
    const any = Object.keys(scoreMap).length > 0;
    tableCols.quality = !!sc.quality && any;
    tableCols.popularity = !!sc.popularity && any;
  }
  function qualityOf(r) { const x = scoreMap[r._key]; return x ? x.q : NaN; }
  function popularityOf(r) { const x = scoreMap[r._key]; return x ? x.p : NaN; }
  function fmtQuality(v) { return isNaN(v) ? '' : v.toFixed(1); }
  function fmtPopularity(v) { return isNaN(v) ? '' : String(Math.round(v)); }

  const SORT_FIRST_DIR = { id: 1, name: 1, dist: 1, rating: -1, reviews: -1, quality: -1, popularity: -1 };   // 1 = ascending
  function sortValue(r, key) {
    if (key === 'id') return String(r[F.id] || '').trim();
    if (key === 'name') return String(r[F.name] || '').trim();
    if (key === 'dist') return distanceKm(r);
    if (key === 'rating') return ratingOf(r);
    if (key === 'reviews') return reviewsOf(r);
    if (key === 'quality') return qualityOf(r);
    if (key === 'popularity') return popularityOf(r);
    return '';
  }
  // Sorts the rows of one layer. Empty values always go last; ties keep the sheet order.
  function sortRows(rows) {
    const { key, dir } = sortState;
    if (!key) return rows;
    const text = key === 'id' || key === 'name';
    const empty = v => text ? v === '' : isNaN(v);
    return rows.map((r, i) => ({ r, i, v: sortValue(r, key) }))
      .sort((a, b) => {
        const ea = empty(a.v), eb = empty(b.v);
        if (ea !== eb) return ea ? 1 : -1;
        if (ea) return a.i - b.i;
        const c = text ? a.v.localeCompare(b.v, undefined, { numeric: true, sensitivity: 'base' }) : a.v - b.v;
        return c ? c * dir : a.i - b.i;
      })
      .map(x => x.r);
  }
  // A header click cycles: first direction -> reversed -> sheet order.
  function toggleSort(key) {
    const first = SORT_FIRST_DIR[key] || 1;
    if (sortState.key !== key) { sortState.key = key; sortState.dir = first; }
    else if (sortState.dir === first) sortState.dir = -first;
    else { sortState.key = ''; sortState.dir = 1; }
    buildTable(visibleTableData());
  }

  // The bottom table lists (Id), name (remarks on a new line under it), km, (rating), (reviews) and the action
  // icons; address and website are shown in the popup. Number columns are as narrow as their content allows.
  function tableColgroup() {
    return '<colgroup>' +
      (tableCols.id ? '<col style="width:40px">' : '') +
      '<col>' +
      '<col style="width:40px">' +
      (tableCols.rating ? '<col style="width:32px">' : '') +
      (tableCols.reviews ? '<col style="width:40px">' : '') +
      (tableCols.quality ? '<col style="width:32px">' : '') +
      (tableCols.popularity ? '<col style="width:32px">' : '') +
      '<col style="width:56px"></colgroup>';
  }
  // Number of columns in the bottom table (Id?, name, km, rating?, reviews?, Q?, P?, icons).
  function tableColCount() {
    return 3 + ['id', 'rating', 'reviews', 'quality', 'popularity'].filter(k => tableCols[k]).length;
  }
  function sortTh(key, label, title, numeric) {
    const on = sortState.key === key;
    const ind = on ? (sortState.dir > 0 ? '▲' : '▼') : '';
    return `<th${numeric ? ' class="th-num"' : ''} aria-sort="${on ? (sortState.dir > 0 ? 'ascending' : 'descending') : 'none'}">` +
      `<button type="button" class="sort-btn" data-sort="${key}" title="${escH(title + ' — ' + S.sortHint)}">` +
      `${escH(label)}<span class="sort-ind">${ind}</span></button></th>`;
  }
  function tableHead() {
    return '<tr>' +
      (tableCols.id ? sortTh('id', S.colId, S.colIdTitle, true) : '') +
      sortTh('name', S.colName, S.colName, false) +
      sortTh('dist', S.colDistance, distanceTitle(), true) +
      (tableCols.rating ? sortTh('rating', S.colRating, S.colRatingTitle, true) : '') +
      (tableCols.reviews ? sortTh('reviews', S.colReviews, S.colReviewsTitle, true) : '') +
      (tableCols.quality ? sortTh('quality', S.colQuality, S.colQualityTitle, true) : '') +
      (tableCols.popularity ? sortTh('popularity', S.colPopularity, S.colPopularityTitle, true) : '') +
      '<th></th></tr>';
  }
  // Right-hand list: a sort dropdown above the layer blocks.
  function sortBarHtml() {
    const opts = [['', S.sortSheet]];
    if (tableCols.id) opts.push(['id', S.sortId]);
    opts.push(['name', S.sortName], ['dist', S.sortDistance]);
    if (tableCols.rating) opts.push(['rating', S.sortRating]);
    if (tableCols.reviews) opts.push(['reviews', S.sortReviews]);
    if (tableCols.quality) opts.push(['quality', S.sortQuality]);
    if (tableCols.popularity) opts.push(['popularity', S.sortPopularity]);
    return `<label class="sort-bar">${escH(S.sortBy)} <select id="sort-select">` +
      opts.map(([v, l]) => `<option value="${v}"${sortState.key === v ? ' selected' : ''}>${escH(l)}</option>`).join('') +
      '</select></label>';
  }
  // Right-hand list: "1.2 km · ★ 4.6 · (1.2k)" under the name.
  function poiMetaHtml(r) {
    const parts = [];
    const d = fmtKm(distanceKm(r));
    if (d) parts.push(`<span title="${escH(distanceTitle())}">${d} km</span>`);
    const v = ratingOf(r);
    if (tableCols.rating && !isNaN(v)) parts.push(`<span title="${escH(withDate(S.colRatingTitle + ' ' + fmtRating(v), r))}">★ ${fmtRating(v)}</span>`);
    const n = reviewsOf(r);
    if (tableCols.reviews && !isNaN(n)) parts.push(`<span title="${escH(withDate(n + ' ' + S.reviewsUnit, r))}">(${fmtReviews(n)})</span>`);
    const q = qualityOf(r);
    if (tableCols.quality && !isNaN(q)) parts.push(`<span title="${escH(S.colQualityTitle)}">${S.colQuality} ${fmtQuality(q)}</span>`);
    const pp = popularityOf(r);
    if (tableCols.popularity && !isNaN(pp)) parts.push(`<span title="${escH(S.colPopularityTitle)}">${S.colPopularity} ${fmtPopularity(pp)}</span>`);
    return parts.length ? `<div class="poi-meta">${parts.join(' · ')}</div>` : '';
  }

  // Icons shared by the table and the list: Google Maps text search and "show on map".
  function rowIcons(r, hasCoords) {
    return `<a class="row-icon" href="${escH(mapsSearchUrlFor(r))}" target="_blank" rel="noopener noreferrer" title="${escH(S.searchOnGoogleMaps)}">🔍</a>` +
      (hasCoords ? `<button type="button" class="row-icon" data-show-id="${escH(r._key)}" title="${escH(S.showOnMap)}">📍</button>` : '');
  }
  function nameHtml(r, hasCoords) {
    return hasCoords
      ? `<button type="button" class="name-link" data-show-id="${escH(r._key)}" title="${escH(S.showOnMap)}">${escH(r[F.name])}</button>${favMarkHtml(r)}`
      : escH(r[F.name]) + favMarkHtml(r);
  }

  // Right-hand list: name with the icons next to it (aligned on the right), the description on the next line.
  function buildPoiList(rows) {
    const ul = document.createElement('ul');
    ul.className = 'poi-list';
    rows.forEach(r => {
      const hasCoords = !isNaN(toFloat(r[F.lat])) && !isNaN(toFloat(r[F.lon]));
      const li = document.createElement('li');
      li.className = isFavourite(r) ? 'poi is-fav' : 'poi';
      li.innerHTML =
        `<div class="poi-name">${nameHtml(r, hasCoords)}</div><div class="poi-icons">${rowIcons(r, hasCoords)}</div>` +
        poiMetaHtml(r) +
        remarkHtml(r[F.remarks], 'poi-desc', cfg.remarksLines);
      ul.appendChild(li);
    });
    return ul;
  }

  // Emoji of a layer or sublayer: config.layerEmoji, then the layers tab; a sublayer without one takes that of its layer.
  function emojiOf(key) {
    const { layer, sub } = leafInfo[key] || { layer: key, sub: '' };
    const map = cfg.layerEmoji || {};
    const pinned = name => { const k = Object.keys(map).find(x => normKey(x) === normKey(name)); return k ? map[k] : ''; };
    const meta = s => (metaRow(layer, s) || {}).emoji || '';
    return String((sub && (pinned(layer + '/' + sub) || meta(sub))) || pinned(layer) || meta('') || '');
  }
  // "12 places, 3 favourites": line under the layer name for looks that show it.
  function summaryOf(rows) {
    const favs = rows.filter(isFavourite).length;
    return (rows.length === 1 ? S.placesCountOne : S.placesCount.replace('{n}', rows.length)) +
      (favs ? ', ' + (favs === 1 ? S.favouritesCountOne : S.favouritesCount.replace('{n}', favs)) : '');
  }

  // Solid mix of a layer colour with the panel background (opaque, so sticky headers hide what scrolls under them).
  function tint(color, amount) {
    const parse = c => {
      let m = /^#?([0-9a-f]{3})$/i.exec(String(c).trim());
      if (m) return m[1].split('').map(x => parseInt(x + x, 16));
      m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
      return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null;
    };
    const fg = parse(color);
    const bg = parse(getComputedStyle(document.documentElement).getPropertyValue('--warm-white')) || [255, 253, 249];
    if (!fg) return '';
    return '#' + fg.map((v, i) => Math.round(bg[i] + (v - bg[i]) * amount).toString(16).padStart(2, '0')).join('');
  }

  // The list follows the map: it is built after the map is on the screen, once for a series of changes.
  let tableTimer = null;
  let tableRun = 0;                // number of the latest build; an older build that is still busy stops
  const TABLE_SLICE_MS = 12;       // longest working time before the browser gets a turn (taps, scrolling, drawing)
  function scheduleTable() {
    clearTimeout(tableTimer);
    tableRun++;                    // a build that is still busy shows old data: stop it
    tableTimer = setTimeout(() => buildTable(visibleTableData()), 60);
  }

  function buildTable(data) {
    clearTimeout(tableTimer);
    const run = ++tableRun;
    computeScores();   // Q and P are recalculated in the browser on every (re)build of the lists, never stored
    const wrap = document.getElementById('table-wrap');
    const right = listRight();
    wrap.innerHTML = '';
    const byLayer = {};
    data.forEach(r => { if (activeLayers.has(r._lk)) (byLayer[r._lk] = byLayer[r._lk] || []).push(r); });
    const queue = allLeafKeys().filter(k => byLayer[k]);
    if (right && queue.length) wrap.insertAdjacentHTML('afterbegin', sortBarHtml());

    const addLayer = layer => {
      const rows = sortRows(byLayer[layer]);
      const color = layerColors[layer] || '#333';
      // A sublayer without its own description shows the description of its layer.
      const meta = layerMeta[layer] || (leafInfo[layer] && layerMeta[leafInfo[layer].layer]) || {};

      // One tinted block per layer, with a coloured header that sticks while its block is in view.
      const group = document.createElement('section');
      group.className = 'layer-group';
      // Hooks for the list styles: fixed names, do not rename (the list style files of the maps depend on them).
      group.dataset.layer = leafTitle(layer);
      group.dataset.tone = Math.max(0, allLeafKeys().indexOf(layer)) % 5;   // 0-4, stays the same when other layers are off
      group.style.setProperty('--lc', color);
      const bgTint = tint(color, 0.07), headTint = tint(color, 0.18);
      if (bgTint) group.style.setProperty('--lc-bg', bgTint);
      if (headTint) group.style.setProperty('--lc-head', headTint);
      wrap.appendChild(group);

      const title = document.createElement('div');
      title.className = 'table-section-title';
      const emoji = emojiOf(layer);
      title.innerHTML =
        `<div class="ts-name"><span class="ts-dot"></span>${escH(leafTitle(layer))} <span class="ts-count">(${rows.length})</span>` +
        `<span class="ts-summary">${escH(summaryOf(rows))}</span></div>` +
        (emoji ? `<span class="ts-emoji" aria-hidden="true">${escH(emoji)}</span>` : '') +
        (meta.description ? `<div class="ts-meta">${escH(meta.description)}</div>` : '') +
        (meta.source      ? `<div class="ts-source">${escH(S.source)} ${escH(meta.source)}</div>` : '');
      group.appendChild(title);

      if (right) { group.appendChild(buildPoiList(rows)); return; }

      const tbl = document.createElement('table');
      tbl.innerHTML = `${tableColgroup()}<thead>${tableHead()}</thead>`;
      const tbody = document.createElement('tbody');
      rows.forEach(r => {
        const lat = toFloat(r[F.lat]), lon = toFloat(r[F.lon]);
        const hasCoords = !isNaN(lat) && !isNaN(lon);
        const tr = document.createElement('tr');
        const rating = ratingOf(r), reviews = reviewsOf(r), quality = qualityOf(r), popularity = popularityOf(r);
        const remark = String(r[F.remarks] || '').trim();
        if (remark) tr.className = 'has-remark';
        tr.innerHTML =
          (tableCols.id ? `<td class="td-num td-id" title="${escH(r[F.id])}">${escH(r[F.id])}</td>` : '') +
          `<td>${nameHtml(r, hasCoords)}</td>` +
          `<td class="td-num">${fmtKm(distanceKm(r))}</td>` +
          (tableCols.rating ? `<td class="td-num"${isNaN(rating) ? '' : ` title="${escH(withDate(S.colRatingTitle + ' ' + fmtRating(rating), r))}"`}>${fmtRating(rating)}</td>` : '') +
          (tableCols.reviews ? `<td class="td-num"${isNaN(reviews) ? '' : ` title="${escH(withDate(reviews + ' ' + S.reviewsUnit, r))}"`}>${fmtReviews(reviews)}</td>` : '') +
          (tableCols.quality ? `<td class="td-num"${isNaN(quality) ? '' : ` title="${escH(S.colQualityTitle)}"`}>${fmtQuality(quality)}</td>` : '') +
          (tableCols.popularity ? `<td class="td-num"${isNaN(popularity) ? '' : ` title="${escH(S.colPopularityTitle)}"`}>${fmtPopularity(popularity)}</td>` : '') +
          `<td class="td-actions">${rowIcons(r, hasCoords)}</td>`;
        tbody.appendChild(tr);
        // Remarks on their own row: from the name column to the right edge, under the number columns and icons.
        if (remark) {
          const rr = document.createElement('tr');
          rr.className = 'remark-row';
          rr.innerHTML = (tableCols.id ? '<td></td>' : '') +
            `<td colspan="${tableColCount() - (tableCols.id ? 1 : 0)}">${remarkHtml(remark, 'td-remark', cfg.remarksLines)}</td>`;
          tbody.appendChild(rr);
        }
      });
      tbl.appendChild(tbody);
      group.appendChild(tbl);
    };

    // Layer by layer, with a pause for the browser as soon as a step takes longer than TABLE_SLICE_MS.
    const step = () => {
      if (run !== tableRun) return;
      const t = performance.now();
      while (queue.length && performance.now() - t < TABLE_SLICE_MS) addLayer(queue.shift());
      if (queue.length) setTimeout(step, 0);
    };
    step();
  }

  // Only rows inside the current map viewport are listed in the place list.
  function visibleTableData() {
    let bounds;
    try { bounds = map.getBounds(); } catch (e) { return filteredData; }
    return filteredData.filter(r => {
      const lat = toFloat(r[F.lat]), lon = toFloat(r[F.lon]);
      return !isNaN(lat) && !isNaN(lon) && bounds.contains([lat, lon]);
    });
  }

  // ── HOME (config.home) ──────────────────────────────────────────────────────
  // One fixed marker outside the layers and clusters. Built-in house pin: 44 x 52 units, the tip is the exact spot.
  const HOME_PIN = 'M22 51C17 43 3 34 3 21A19 19 0 0 1 41 21C41 34 27 43 22 51Z';
  const HOME_HOUSE = 'M22 9L9.5 20.2H13V31H19.3V23.5H24.7V31H31V20.2H34.5Z';
  function homePoint() {
    if (!isPlainObject(cfg.home)) return null;
    const lat = toFloat(cfg.home.lat), lon = toFloat(cfg.home.lon);
    if (isNaN(lat) || isNaN(lon)) return null;
    const size = Number(cfg.home.size) > 0 ? Number(cfg.home.size) : 44;
    return { lat, lon, size, name: String(cfg.home.name || S.homeName), color: String(cfg.home.color || (cfg.theme && cfg.theme.accent) || '#c0533a') };
  }
  function hasDistanceCenter() { return Array.isArray(cfg.distanceCenter) && cfg.distanceCenter.length === 2; }
  function distanceHome() { return hasDistanceCenter() ? null : homePoint(); }   // the home, when the km column measures from it
  function distanceTitle() {
    const home = distanceHome();
    return myPos ? S.distFromMe : home ? S.distFromHome.replace('{name}', () => home.name) : S.distFromCenter;
  }
  function homePinShapes(color) {
    return `<path d="${HOME_PIN}" fill="${escH(color)}" stroke="#ffffff" stroke-width="2.5"/><path d="${HOME_HOUSE}" fill="#ffffff"/>`;
  }
  function initHome() {
    const h = homePoint();
    if (!h) {
      if (cfg.home) console.warn('citymap: config.home needs a valid lat and lon.');
      return;
    }
    const builtIn = () => {
      const w = Math.round(h.size * 44 / 52);
      return L.divIcon({
        className: 'home-marker', iconSize: [w, h.size], iconAnchor: [w / 2, h.size], popupAnchor: [0, -h.size + 4], tooltipAnchor: [w / 2, -h.size / 2],
        html: `<svg viewBox="0 0 44 52" width="${w}" height="${h.size}" aria-hidden="true">${homePinShapes(h.color)}</svg>`
      });
    };
    const src = String(cfg.home.icon || '').trim();
    const centred = cfg.home.anchor === 'center';
    const own = () => L.divIcon({
      className: 'home-marker', iconSize: [h.size, h.size], iconAnchor: [h.size / 2, centred ? h.size / 2 : h.size],
      popupAnchor: [0, centred ? -h.size / 2 : -h.size], tooltipAnchor: [h.size / 2, centred ? 0 : -h.size / 2],
      html: `<img src="${escH(new URL(src, window.location.href).href)}" alt="" style="object-position:${centred ? 'center' : 'bottom'}">`
    });
    const text = String(cfg.home.text || '').trim();
    const link = cfg.home.link === false ? '' :
      `<a class="popup-link" href="${escH(GMAPS_SEARCH + h.lat + ',' + h.lon)}" target="_blank" rel="noopener"><span class="pl-ico">📍 </span>${escH(S.googleMaps)}</a>`;
    const marker = L.marker([h.lat, h.lon], { icon: src ? own() : builtIn(), zIndexOffset: 900, alt: h.name })
      .bindPopup(`<div class="popup-body"><div class="popup-name">${escH(h.name)}</div>${text ? `<div class="popup-remark">${escH(text)}</div>` : ''}${link}</div>`, { maxWidth: popupMaxWidth() })
      .bindTooltip(escH(h.name), { direction: 'right' })
      .addTo(map);
    const img = src && marker.getElement().querySelector('img');
    if (img) img.addEventListener('error', () => {
      console.warn('citymap: home icon not found, using the built-in one:', src);
      marker.setIcon(builtIn());
    });
  }

  // ── MY LOCATION ─────────────────────────────────────────────────────────────
  const LOCATE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
  let locateLayers = [], toastTimer = null;

  function toast(message) {
    const el = document.getElementById('map-toast');
    el.textContent = message;
    el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 5000);
  }

  function locateMe(button) {
    if (!window.isSecureContext) return toast(S.locateInsecure);
    button.classList.add('busy');
    toast(S.locating);
    navigator.geolocation.getCurrentPosition(pos => {
      button.classList.remove('busy');
      document.getElementById('map-toast').style.display = 'none';
      const ll = [pos.coords.latitude, pos.coords.longitude], acc = Math.max(pos.coords.accuracy || 0, 1);
      locateLayers.forEach(l => map.removeLayer(l));
      const circle = L.circle(ll, { radius: acc, color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: 0.12, interactive: false });
      // A diamond with a pulsing ring: clearly different from the round place markers.
      const dot = L.marker(ll, {
        icon: L.divIcon({ className: '', html: '<div class="me-marker"></div>', iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -12] }),
        zIndexOffset: 1000, keyboard: false, title: S.youAreHere
      }).bindPopup(`<div class="popup-body"><div class="popup-name">${escH(S.youAreHere)}</div><div class="popup-addr">${escH(S.accuracy.replace('{n}', Math.round(acc)))}</div></div>`);
      locateLayers = [circle, dot];
      locateLayers.forEach(l => l.addTo(map));
      button.classList.add('active');
      myPos = { lat: ll[0], lon: ll[1] };   // the km column now measures from here
      map.fitBounds(circle.getBounds(), { maxZoom: 16, padding: [40, 40] });
      buildTable(visibleTableData());
    }, err => {
      button.classList.remove('busy');
      toast(err.code === 1 ? S.locateDenied : err.code === 3 ? S.locateTimeout : S.locateUnavailable);
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  }

  function initLocate() {
    if (!cfg.locate || !('geolocation' in navigator)) return;
    const LocateControl = L.Control.extend({
      options: { position: 'topright' },
      onAdd() {
        const bar = L.DomUtil.create('div', 'leaflet-bar locate-control');
        const a = L.DomUtil.create('a', '', bar);
        a.href = '#'; a.setAttribute('role', 'button');
        a.title = S.locateTitle; a.setAttribute('aria-label', S.locateTitle);
        a.innerHTML = LOCATE_ICON;
        L.DomEvent.disableClickPropagation(bar);
        L.DomEvent.on(a, 'click', e => { L.DomEvent.preventDefault(e); locateMe(a); });
        return bar;
      }
    });
    map.addControl(new LocateControl());
  }

  // ── EDGE HINTS (config.edgeHints) ───────────────────────────────────────────
  // Places of the active layers that are outside the view are counted per direction
  // (N, NE, E, SE, S, SW, W, NW). A small arrow with the count sits at that edge;
  // clicking it zooms out just enough to bring those places into view.
  const EDGE_DIRS = {
    n:  { arrow: '↑', label: 'north' },      ne: { arrow: '↗', label: 'north-east' },
    e:  { arrow: '→', label: 'east' },       se: { arrow: '↘', label: 'south-east' },
    s:  { arrow: '↓', label: 'south' },      sw: { arrow: '↙', label: 'south-west' },
    w:  { arrow: '←', label: 'west' },       nw: { arrow: '↖', label: 'north-west' }
  };
  let edgeHintBox = null;
  function initEdgeHints() {
    if (!cfg.edgeHints) return;
    edgeHintBox = document.createElement('div');
    edgeHintBox.id = 'edge-hints';
    map.getContainer().appendChild(edgeHintBox);
    L.DomEvent.disableClickPropagation(edgeHintBox);
    map.on('moveend zoomend resize', updateEdgeHints);
  }
  function updateEdgeHints() {
    if (!edgeHintBox) return;
    const b = map.getBounds();
    const n = b.getNorth(), s = b.getSouth(), e = b.getEast(), w = b.getWest();
    const groups = {};
    filteredData.forEach(r => {
      if (!activeLayers.has(r._lk)) return;
      const lat = toFloat(r[F.lat]), lon = toFloat(r[F.lon]);
      if (isNaN(lat) || isNaN(lon)) return;
      const v = lat > n ? 'n' : lat < s ? 's' : '';
      const h = lon > e ? 'e' : lon < w ? 'w' : '';
      const d = v + h;
      if (!d) return;
      (groups[d] = groups[d] || []).push([lat, lon]);
    });
    edgeHintBox.innerHTML = '';
    Object.keys(EDGE_DIRS).forEach(d => {
      const pts = groups[d];
      if (!pts) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'edge-hint edge-' + d;
      btn.innerHTML = `<span class="edge-arrow" aria-hidden="true">${EDGE_DIRS[d].arrow}</span><span class="edge-count">${pts.length}</span>`;
      const label = `${pts.length} more ${pts.length === 1 ? 'place' : 'places'} to the ${EDGE_DIRS[d].label}`;
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', () => {
        const nb = L.latLngBounds(map.getBounds().getSouthWest(), map.getBounds().getNorthEast());
        pts.forEach(p => nb.extend(p));
        map.fitBounds(nb, { padding: [30, 30], maxZoom: 16 });
      });
      edgeHintBox.appendChild(btn);
    });
  }

  // ── SHOW ALL (back to the opening view) ─────────────────────────────────────
  // Same view as when the page opens: all places of the active layers in view, or the configured center/zoom.
  const RESET_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';

  function resetView() {
    map.closePopup();
    const hasPoints = filteredData.some(r => activeLayers.has(r._lk) &&
      !isNaN(toFloat(r[F.lat])) && !isNaN(toFloat(r[F.lon])));
    if (startBoundsValid() && !hasLayerDeeplink()) map.fitBounds(cfg.startBounds, { padding: [0, 0] });
    else if (hasPoints) fitMapToVisible(filteredData);
    else map.setView(cfg.center, cfg.zoom);
  }

  function initResetView() {
    if (!cfg.resetView) return;
    const ResetControl = L.Control.extend({
      options: { position: 'topright' },
      onAdd() {
        const bar = L.DomUtil.create('div', 'leaflet-bar locate-control reset-control');
        const a = L.DomUtil.create('a', '', bar);
        a.href = '#'; a.setAttribute('role', 'button');
        a.title = S.resetViewTitle; a.setAttribute('aria-label', S.resetViewTitle);
        a.innerHTML = RESET_ICON;
        L.DomEvent.disableClickPropagation(bar);
        L.DomEvent.on(a, 'click', e => { L.DomEvent.preventDefault(e); resetView(); });
        return bar;
      }
    });
    map.addControl(new ResetControl());
  }

  // ── QR CODE ─────────────────────────────────────────────────────────────────
  function hideQrUi() { ['qr-btn', 'qr-modal'].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); }); }

  // Address of this map including the active layers, so a scan reproduces what is on screen.
  function qrTargetUrl() {
    const base = cfg.qr.url || (window.location.origin + window.location.pathname);
    const u = new URL(base, window.location.href);
    u.search = '';
    if (FILTERS_URL) u.searchParams.set('filters', FILTERS_URL);   // the QR opens the map with the same panel setting
    if (activeLayers.size) u.searchParams.set('layer', activeLayerParam());
    if (currentStatus()) u.searchParams.set('status', currentStatus());
    if (currentRegion()) u.searchParams.set('region', currentRegion());
    if (favAvailable) u.searchParams.set('fav', favOnly ? '1' : '0');
    Object.keys(RANGE_PARAMS).forEach(id => { const v = rangeValue(id); if (!isNaN(v)) u.searchParams.set(RANGE_PARAMS[id], String(v)); });
    return u.href;
  }
  

  function qrSvg(url) {
    const make = text => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); };
    try { return { svg: make(url), url }; }
    catch (e) {   // too many layers for one QR code: fall back to the plain map address
      const plain = qrTargetUrl().split('?')[0];
      return { svg: make(plain), url: plain };
    }
  }

  function openQr() {
    let svg = '', url = qrTargetUrl();
    try { ({ svg, url } = qrSvg(url)); }
    catch (e) { console.warn('QR code failed:', e); }   // the address is still shown as text
    document.getElementById('qr-img').innerHTML = svg;
    document.getElementById('qr-url').textContent = url;
    const dl = document.getElementById('qr-download');
    dl.style.display = svg ? '' : 'none';
    dl.href = svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"')) : '#';
    document.getElementById('qr-modal').classList.add('open');
    document.getElementById('qr-close').focus();
  }
  function closeQr() { document.getElementById('qr-modal').classList.remove('open'); }

  function initQr() {
    if (!cfg.qr.enabled) return;
    document.getElementById('qr-btn').addEventListener('click', openQr);
    document.getElementById('qr-close').addEventListener('click', closeQr);
    document.getElementById('qr-modal').addEventListener('click', e => { if (e.target.id === 'qr-modal') closeQr(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeQr(); });
  }

  // ── INFO POPUP ──────────────────────────────────────────────────────────────
  function openInfo() {
    document.getElementById('info-modal').classList.add('open');
    document.getElementById('info-close').focus();
  }
  function closeInfo() {
    const m = document.getElementById('info-modal');
    if (!m || !m.classList.contains('open')) return;
    m.classList.remove('open');
    document.getElementById('info-btn').focus();
  }
  function initInfo() {
    if (!infoOn()) return;
    document.getElementById('info-btn').addEventListener('click', openInfo);
    document.getElementById('info-close').addEventListener('click', closeInfo);
    document.getElementById('info-modal').addEventListener('click', e => { if (e.target.id === 'info-modal') closeInfo(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeInfo(); });
  }

  // ── SVG EXPORT ──────────────────────────────────────────────────────────────
  // All places of the active layers (with the current filters), projected in Web Mercator at the current
  // zoom level, so 1 SVG unit = 1 screen pixel and the file lines up with a screenshot / tiles of that zoom.
  // Layer structure (bottom to top): every "<layer> – points", "– numbers", "– names", "– list", then the reference layer.
  // Numbers follow the printed map: 1, 2, 3… in layer order, then sheet order.
  // Every layer is a top-level <g> whose id is the layer name (Illustrator, Affinity, Gravit and Figma show it).
  // With `withMap` the street map goes under it as one more top-level group, "Street_map" (see basemap-svg.js).
  const SVG_MAX_TILES = 64;     // more than this: only the part on the screen
  async function exportSvgWithMap() {
    const btn = document.getElementById('svg-map-btn');
    btn.disabled = true;
    try {
      if (!window.CitymapBasemapSvg) await loadScript(BASE_URL + 'basemap-svg.js?v=' + version);
      await exportSvg(true);
    } catch (e) {
      console.error('citymap: SVG export with street map failed.', e);
      toast(S.svgMapError);
    }
    btn.disabled = false;
  }
  async function exportSvg(withMap) {
    const zoom = map.getZoom();
    const PAD = 40, FONT_SIZE = 11, LIST_GAP = 60, LIST_LINE = 1.4;
    // Three dot sizes, each its own layer (all visible: hide the two you don't need in the design program).
    const SIZES = [
      { key: S.svgSmall,  r: 5 },
      { key: S.svgMedium, r: 7 },
      { key: S.svgLarge,  r: 9 }
    ];
    const R = 9;                       // largest dot: names and the obstacle boxes keep clear of it
    const R_NUM = 7;                   // numbers are sized to fit the medium dot
    const GAP = R + 3;
    const fontFamily = (cfg.fonts && cfg.fonts.body) || 'sans-serif';

    const layers = layerNamesOf(filteredData).filter(l => activeLayers.has(l));
    let places = [];
    let number = 1;
    layers.forEach(layer => filteredData.filter(r => r._lk === layer).forEach(row => {
      const lat = toFloat(row[F.lat]), lon = toFloat(row[F.lon]);
      if (!isNaN(lat) && !isNaN(lon)) places.push({ layer, number: number++, name: String(row[F.name] || ''), pt: map.project([lat, lon], zoom) });
    }));
    const ref = cfg.referencePoints || {};
    let refPoints = (ref.points || []).map(p => ({ name: String(p.name || ''), lat: toFloat(p.lat), lon: toFloat(p.lon) }))
      .filter(p => !isNaN(p.lat) && !isNaN(p.lon))
      .map(p => Object.assign(p, { pt: map.project([p.lat, p.lon], zoom) }));
    let home = homePoint();
    if (home) home.pt = map.project([home.lat, home.lon], zoom);
    // With the street map: when all places together need too many tiles (one far-away place is enough), the file gets
    // only what is on the screen, places and street map alike. The numbers stay those of the full list.
    let screenOnly = null;
    if (withMap && places.length) {
      const pts = places.concat(refPoints, home || []);
      const xs = pts.map(p => p.pt.x), ys = pts.map(p => p.pt.y);
      const full = { x1: Math.min(...xs) - PAD, y1: Math.min(...ys) - PAD, x2: Math.max(...xs) + PAD, y2: Math.max(...ys) + PAD };
      if (CitymapBasemapSvg.tileCount(full, zoom) > SVG_MAX_TILES) {
        const b = map.getPixelBounds();
        screenOnly = { x1: b.min.x, y1: b.min.y, x2: b.max.x, y2: b.max.y };
        const onScreen = p => p.pt.x >= b.min.x && p.pt.x <= b.max.x && p.pt.y >= b.min.y && p.pt.y <= b.max.y;
        places = places.filter(onScreen);
        refPoints = refPoints.filter(onScreen);
        if (home && !onScreen(home)) home = null;
      }
    }
    if (!places.length && !refPoints.length) { toast(S.noLayers); return; }

    // Text widths, measured with the map's own font, for placing the names.
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${FONT_SIZE}px '${fontFamily}', sans-serif`;

    // Largest bold size (max 7px) at which a number keeps 2px free on each side inside the medium dot
    // (inner width = diameter minus the 1.5px white border on both sides).
    function numberFontSize(num) {
      const room = 2 * R_NUM - 2 * 1.5 - 2 * 2;
      // Measured in the map font and in Arial: a design program without that font falls back to a wider one.
      const w10 = Math.max(...[`'${fontFamily}', sans-serif`, 'Arial, Helvetica, sans-serif'].map(f => {
        ctx.font = `700 10px ${f}`;
        return ctx.measureText(String(num)).width;
      }));
      ctx.font = `${FONT_SIZE}px '${fontFamily}', sans-serif`;
      return Math.max(4, Math.min(7, Math.floor((room / w10) * 10 * 4) / 4));
    }

    const all = places.concat(refPoints, home || []).map(p => p.pt);
    let minX = Math.min(...all.map(p => p.x)), minY = Math.min(...all.map(p => p.y));
    let maxX = Math.max(...all.map(p => p.x)), maxY = Math.max(...all.map(p => p.y));

    // Names: same idea as on screen (right, left, above, below; first free spot), but nothing is hidden:
    // a name without a free spot goes to the right of its dot.
    const dots = places.map(({ pt }) => ({ x1: pt.x - R - 1, y1: pt.y - R - 1, x2: pt.x + R + 1, y2: pt.y + R + 1 }));
    const placed = [];
    const hits = (b, list) => list.some(o => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1);
    places.forEach(p => {
      const w = ctx.measureText(p.name).width, h = FONT_SIZE * 1.2, { x, y } = p.pt;
      const spots = [
        { anchor: 'start',  tx: x + GAP,     ty: y + FONT_SIZE * 0.35,  x1: x + GAP,         y1: y - h / 2 },
        { anchor: 'end',    tx: x - GAP,     ty: y + FONT_SIZE * 0.35,  x1: x - GAP - w,     y1: y - h / 2 },
        { anchor: 'middle', tx: x,           ty: y - GAP - h * 0.25,    x1: x - w / 2,       y1: y - GAP - h },
        { anchor: 'middle', tx: x,           ty: y + GAP + FONT_SIZE,   x1: x - w / 2,       y1: y + GAP }
      ].map(s => Object.assign(s, { x2: s.x1 + w, y2: s.y1 + h }));
      const fits = s => !screenOnly || (s.x1 >= screenOnly.x1 && s.x2 <= screenOnly.x2 && s.y1 >= screenOnly.y1 && s.y2 <= screenOnly.y2);
      p.label = spots.find(s => fits(s) && !hits(s, placed) && !hits(s, dots)) || spots.find(fits) || spots[0];
      placed.push(p.label);
      minX = Math.min(minX, p.label.x1); maxX = Math.max(maxX, p.label.x2);
      minY = Math.min(minY, p.label.y1); maxY = Math.max(maxY, p.label.y2);
    });

    // Street map: the same area as the places.
    let area = null, style = null;
    if (withMap) {
      area = screenOnly || { x1: minX - PAD, y1: minY - PAD, x2: maxX + PAD, y2: maxY + PAD };
      if (screenOnly) { minX = area.x1 + PAD; minY = area.y1 + PAD; maxX = area.x2 - PAD; maxY = area.y2 - PAD; }
      style = await resolveBasemapStyle(basemapKey);
      if (typeof style === 'string') {
        const res = await fetch(style);
        if (!res.ok) throw new Error('Style fetch failed: HTTP ' + res.status);
        style = await res.json();
      }
    }

    // Lists: one block per layer, stacked in a column to the right of the map area.
    const listX = maxX + LIST_GAP, lineH = FONT_SIZE * LIST_LINE;
    let listY = minY, listW = 0;
    const lists = layers.map(layer => {
      const lines = places.filter(p => p.layer === layer).map(p => `${p.number}. ${p.name}`);
      const block = { layer, lines, x: listX, y: listY + FONT_SIZE };
      lines.forEach(l => { listW = Math.max(listW, ctx.measureText(l).width); });
      listY += lines.length * lineH + LIST_GAP / 2;
      return block;
    }).filter(b => b.lines.length);
    if (lists.length) { maxX = listX + listW; maxY = Math.max(maxY, listY - LIST_GAP / 2); }

    const ox = minX - PAD, oy = minY - PAD;
    const W = Math.ceil(maxX - minX + 2 * PAD), H = Math.ceil(maxY - minY + 2 * PAD);
    const n = v => (Math.round(v * 100) / 100).toString();
    const n4 = v => (Math.round(v * 10000) / 10000).toString();
    const esc = v => escH(v);   // XML-safe text and attribute values

    const usedIds = new Set();
    const layerId = label => {
      let id = String(label).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '') || 'layer';
      if (/^[^A-Za-z_]/.test(id)) id = 'L_' + id;
      let unique = id, i = 2;
      while (usedIds.has(unique)) unique = id + '_' + i++;
      usedIds.add(unique);
      return unique;
    };
    // Plain SVG 1.1 for the widest compatibility (Gravit/Corel Vector, Illustrator, Affinity, Inkscape, Figma):
    // only <g>, <circle>, <path>, <text>/<tspan>; every style as a presentation attribute; no CSS, no foreign
    // namespaces, no <title>/<desc>, no hidden layers. The layer name is the group id.
    const group = (label, body) => `  <g id="${esc(layerId(label))}">\n${body}  </g>\n`;
    const mapLayer = withMap ? await CitymapBasemapSvg.build({
      style, zoom, area, ox, oy, layerId, esc,
      onProgress: (done, total) => toast(done < total ? S.svgMapLoading.replace('{done}', done).replace('{total}', total) : S.svgMapDrawing)
    }) : '';
    const FONT = esc(`${fontFamily}, Arial, Helvetica, sans-serif`.replace(/["']/g, ''));
    const TEXT = `font-family="${FONT}" font-weight="bold" fill="#1a1208"`;

    let pointLayers = '', numberLayers = '', nameLayers = '', listLayers = '';
    layers.forEach(layer => {
      const color = layerColors[layer] || '#333333';
      const items = places.filter(p => p.layer === layer);
      if (!items.length) return;
      SIZES.slice().reverse().forEach(sz => {   // large at the bottom, small on top
        pointLayers += group(`${leafTitle(layer)} ${S.svgPoints} ${sz.key} r${sz.r}`, items.map(p =>
          `    <circle cx="${n(p.pt.x - ox)}" cy="${n(p.pt.y - oy)}" r="${sz.r}" fill="${esc(color)}" stroke="#ffffff" stroke-width="1.5"/>\n`).join(''));
      });
      numberLayers += group(`${leafTitle(layer)} ${S.svgNumbers}`, items.map(p => {
        const size = numberFontSize(p.number);
        return `    <text x="${n(p.pt.x - ox)}" y="${n(p.pt.y - oy + size * 0.36)}" font-family="${FONT}" font-weight="bold" font-size="${n(size)}" fill="#ffffff" text-anchor="middle">${p.number}</text>\n`;
      }).join(''));
      nameLayers += group(`${leafTitle(layer)} ${S.svgNames}`, items.map(p =>
        `    <text x="${n(p.label.tx - ox)}" y="${n(p.label.ty - oy)}" ${TEXT} font-size="${FONT_SIZE}" text-anchor="${p.label.anchor}">${esc(p.name)}</text>\n`).join(''));
    });
    // One text element per list, one "number. name" per line (tspans), so it edits as a single block.
    lists.forEach(b => {
      const x = n(b.x - ox);
      const tspans = b.lines.map((l, i) => `<tspan x="${x}"${i ? ` dy="${n(lineH)}"` : ''}>${esc(l)}</tspan>`).join('');
      listLayers += group(`${leafTitle(b.layer)} ${S.svgList}`,
        `    <text x="${x}" y="${n(b.y - oy)}" font-family="${FONT}" font-size="${FONT_SIZE}" fill="#1a1208">${tspans}</text>\n`);
    });
    const refLayer = refPoints.length ? group(ref.name || 'Reference points', refPoints.map(p => {
      const x = p.pt.x - ox, y = p.pt.y - oy, a = 6;
      return `    <path d="M${n(x - a)} ${n(y)}H${n(x + a)}M${n(x)} ${n(y - a)}V${n(y + a)}" stroke="#000000" stroke-width="1" fill="none"/>\n`;
    }).join('')) : '';

    // The home: always the built-in pin as vector shapes (an own SVG/PNG stays on the web map only).
    const homeLayer = home ? group(home.name, `    <g transform="translate(${n(home.pt.x - ox - home.size * 22 / 52)} ${n(home.pt.y - oy - home.size)}) scale(${n4(home.size / 52)})">${homePinShapes(home.color)}</g>\n`) : '';

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${esc(cfg.documentTitle || cfg.name).replace(/-{2,}/g, '-')}. Web Mercator, zoom ${zoom}, 1 unit = 1 screen pixel; top-left = world pixel ${n(ox)}, ${n(oy)} at this zoom. -->
<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${mapLayer}${pointLayers}${numberLayers}${nameLayers}${listLayers}${refLayer}${homeLayer}</svg>
`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (cfg.storageKey || 'citymap') + (withMap ? '-streetmap.svg' : '-map.svg');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    if (withMap) {
      if (screenOnly) toast(S.svgMapScreenOnly);
      else document.getElementById('map-toast').style.display = 'none';
    }
  }

  // ── PRINT ───────────────────────────────────────────────────────────────────
  let printNumberLayer = null;   // layer group holding the temporary numbered markers
  let printSavedClusters = [];   // cluster groups removed from the map while printing
  let printSavedView = null;     // { center, zoom } restored afterwards
  let printPrepared = false;

  // Numbers every visible row with valid coordinates, in legend order (layer by layer).
  function assignPrintNumbers(data) {
    const list = [];
    let n = 1;
    layerNamesOf(data).filter(l => activeLayers.has(l)).forEach(layer => {
      data.filter(r => r._lk === layer).forEach(row => {
        const lat = toFloat(row[F.lat]), lon = toFloat(row[F.lon]);
        if (isNaN(lat) || isNaN(lon)) return;
        list.push({ number: n++, layer, row, lat, lon });
      });
    });
    return list;
  }

  function buildPrintLegend(list) {
    const layerNames = [...new Set(list.map(e => e.layer))];
    let html = '';
    if (cfg.qr.enabled) {
      try { html += `<div class="pl-qr">${qrSvg(qrTargetUrl()).svg}<div>${escH(S.qrPrintCaption)}</div></div>`; } catch (e) { console.warn(e); }
    }
    html += `<div class="pl-active-layers"><strong>${escH(S.activeLayers)}</strong> ${layerNames.map(l => escH(leafTitle(l))).join(', ') || '—'}</div>`;
    const showAddress = optionalColumns().address;
    layerNames.forEach(layer => {
      const color = layerColors[layer] || '#333';
      html += `<div class="pl-section"><div class="pl-section-title" style="color:${color}">${escH(leafTitle(layer))}</div><table class="pl-table"><tbody>`;
      list.filter(e => e.layer === layer).forEach(({ number, row }) => {
        html += `<tr>
          <td style="width:24px"><span class="pl-num" style="background:${color}">${number}</span></td>
          <td style="width:${showAddress ? 22 : 35}%">${escH(row[F.name])}</td>
          ${showAddress ? `<td style="width:30%">${escH(row[F.address])}</td>` : ''}
          <td>${escH(row[F.remarks])}</td>
        </tr>`;
      });
      html += `</tbody></table></div>`;
    });
    document.getElementById('print-legend-content').innerHTML = html;
  }

  function preparePrint() {
    if (printPrepared) return;   // printMap() may already have prepared the page
    printPrepared = true;
    const list = assignPrintNumbers(filteredData);

    // Swap clustered markers for plain numbered pins so every point is legible on paper.
    printSavedClusters = Object.values(clusterGroups).filter(g => map.hasLayer(g));
    printSavedClusters.forEach(g => map.removeLayer(g));

    printNumberLayer = L.layerGroup();
    list.forEach(({ number, layer, lat, lon }) => {
      L.marker([lat, lon], {
        icon: L.divIcon({
          className: '',
          html: `<div class="print-num-icon-inner" style="background:${layerColors[layer] || '#333'}">${number}</div>`,
          iconSize: [22, 22], iconAnchor: [11, 11]
        })
      }).addTo(printNumberLayer);
    });
    printNumberLayer.addTo(map);

    printSavedView = { center: map.getCenter(), zoom: map.getZoom() };
    if (list.length) map.fitBounds(L.latLngBounds(list.map(e => [e.lat, e.lon])), { padding: [30, 30], maxZoom: 16, animate: false });
    map.invalidateSize();
    buildPrintLegend(list);
  }

  function cleanupPrint() {
    printPrepared = false;
    if (printNumberLayer) { map.removeLayer(printNumberLayer); printNumberLayer = null; }
    printSavedClusters.forEach(g => g.addTo(map));
    printSavedClusters = [];
    if (printSavedView) { map.setView(printSavedView.center, printSavedView.zoom, { animate: false }); printSavedView = null; }
    map.invalidateSize();
  }

  // Vector tiles need a moment to redraw at the print extent: prepare, wait, then print.
  // (Ctrl+P still works through the beforeprint handler, without the delay.)
  function printMap() { preparePrint(); setTimeout(() => window.print(), 1200); }

  // ── SEARCH, DEEPLINKS, RENDER ───────────────────────────────────────────────
  // Filtering happens in three steps:
  //   1. search + status                 -> baseData  (decides which layers are listed)
  //   2. rating / review ranges          -> rangeData (Filters panel; decides the Region options)
  //   3. region (on the active layers)   -> filteredData (markers, list, counts, print)
  let rangeData = [];
  function applySearch() {
    const q = document.getElementById('search-input').value.toLowerCase();
    const keys = [F.category, F.sublayer, F.name, F.address, F.website, F.remarks, F.status, F.region].filter(Boolean);
    const st = currentStatus();
    let rows = st ? allData.filter(r => cellText(r[F.status]) === st) : allData;
    if (favOnly) rows = rows.filter(isFavourite);
    baseData = q ? rows.filter(r => keys.some(k => cellText(r[k]).toLowerCase().includes(q))) : [...rows];
    rangeData = applyRanges(baseData);
    updateRegionOptions();
    const rg = currentRegion();
    filteredData = rg ? rangeData.filter(r => cellText(r[F.region]) === rg) : [...rangeData];
    updateFilterBadge();
  }

  // ── FILTERS PANEL (rating / reviews ranges) ─────────────────────────────────
  // An empty box = no limit. A place without a rating (or review count) is hidden as soon as a limit on that
  // value is set. min > max is read as the range between the two (the boxes are not corrected while typing).
  const RANGE_PARAMS = { 'f-rating-min': 'minrating', 'f-rating-max': 'maxrating', 'f-reviews-min': 'minreviews', 'f-reviews-max': 'maxreviews' };
  function rangeValue(id) {
    const el = document.getElementById(id);
    if (!el || el.closest('.filter-row').style.display === 'none') return NaN;
    return toFloat(String(el.value).trim());
  }
  function rangeOf(prefix) {
    let lo = rangeValue(prefix + '-min'), hi = rangeValue(prefix + '-max');
    if (!isNaN(lo) && !isNaN(hi) && lo > hi) [lo, hi] = [hi, lo];
    return { lo, hi, on: !isNaN(lo) || !isNaN(hi) };
  }
  function inRange(v, rg) {
    if (!rg.on) return true;
    if (isNaN(v)) return false;
    return (isNaN(rg.lo) || v >= rg.lo) && (isNaN(rg.hi) || v <= rg.hi);
  }
  function applyRanges(rows) {
    if (!cfg.showFilters) return [...rows];
    const rt = rangeOf('f-rating'), rv = rangeOf('f-reviews');
    if (!rt.on && !rv.on) return [...rows];
    return rows.filter(r => inRange(ratingOf(r), rt) && inRange(reviewsOf(r), rv));
  }
  function activeFilterCount() {
    if (!cfg.showFilters) return 0;
    return Object.keys(RANGE_PARAMS).filter(id => !isNaN(rangeValue(id))).length + (currentRegion() ? 1 : 0);
  }
  function updateFilterBadge() {
    const badge = document.getElementById('filter-badge');
    if (!badge) return;
    const n = activeFilterCount();
    badge.textContent = n ? S.filtersActive.replace('{n}', n) : '';
    badge.style.display = n ? '' : 'none';
    const reset = document.getElementById('filter-reset');
    if (reset) reset.style.display = n ? '' : 'none';
  }
  // The panel is only shown when it has something in it: a rating row, a review row or a visible Region dropdown.
  function updateFilterPanelVisibility() {
    const panel = document.getElementById('filter-panel');
    if (!panel) return;
    const shown = id => { const el = document.getElementById(id); return el && el.style.display !== 'none'; };
    panel.style.display = (shown('f-rating-row') || shown('f-reviews-row') || shown('region-wrap')) ? '' : 'none';
  }
  // Called once the sheet is loaded and the rating / review columns are known.
  function initRangeFilters() {
    const panel = document.getElementById('filter-panel');
    if (!panel) return;
    document.getElementById('f-rating-row').style.display = tableCols.rating ? '' : 'none';
    document.getElementById('f-reviews-row').style.display = tableCols.reviews ? '' : 'none';
    const params = new URLSearchParams(window.location.search);
    let fromUrl = !!params.get('region');
    let timer = null;
    Object.keys(RANGE_PARAMS).forEach(id => {
      const el = document.getElementById(id);
      const v = toFloat(String(params.get(RANGE_PARAMS[id]) || '').trim());
      if (!isNaN(v) && el.closest('.filter-row').style.display !== 'none') { el.value = String(v); fromUrl = true; }
      // Typing: wait until the visitor pauses; leaving the box or pressing Enter applies at once.
      el.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => render(true), 450); });
      el.addEventListener('change', () => { clearTimeout(timer); render(true); });
    });
    document.getElementById('filter-reset').addEventListener('click', () => {
      clearTimeout(timer);
      Object.keys(RANGE_PARAMS).forEach(id => { document.getElementById(id).value = ''; });
      const sel = document.getElementById('region-select');
      if (sel) sel.value = '';
      render(true);
    });
    if (fromUrl) panel.open = true;   // a deeplinked filter is visible straight away
    updateFilterPanelVisibility();
  }

  // Region options are the regions of the places in the active layers (after search + status), with counts.
  // The dropdown is hidden when those places have no region; a selection that no longer exists falls back to ALL.
  let pendingRegion = null;   // ?region= from the URL, applied once the options exist
  function updateRegionOptions() {
    const sel = document.getElementById('region-select');
    if (!sel || !F.region) return;
    const rows = rangeData.filter(r => activeLayers.has(r._lk));
    const counts = new Map();
    rows.forEach(r => { const v = cellText(r[F.region]).trim(); if (v) counts.set(v, (counts.get(v) || 0) + 1); });
    const values = [...counts.keys()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

    let current = sel.value;
    if (pendingRegion !== null) {
      current = values.find(v => v.toLowerCase() === pendingRegion.trim().toLowerCase()) || '';
      pendingRegion = null;
    }
    if (!counts.has(current)) current = '';

    sel.innerHTML = '';
    [['', `${S.regionAll} (${rows.length})`], ...values.map(v => [v, `${v} (${counts.get(v)})`])].forEach(([value, label]) => {
      const o = document.createElement('option');
      o.value = value; o.textContent = label;
      sel.appendChild(o);
    });
    sel.value = current;
    document.getElementById('region-wrap').style.display = values.length ? 'block' : 'none';
    updateFilterPanelVisibility();
  }

  // Selected value of the Status / Region dropdowns ('' = ALL).
  function selectValue(id) { const sel = document.getElementById(id); return sel ? sel.value : ''; }
  function currentStatus() { return selectValue('status-select'); }
  function currentRegion() { return selectValue('region-select'); }

  // The sheet's column header may differ in case ("region" vs "Region"): use the header as it is in the sheet.
  function resolveFieldName(key, rows) {
    rows = rows || allData;
    if (!F[key] || !rows.length) return;
    const want = String(F[key]).trim().toLowerCase();
    const actual = Object.keys(rows[0]).find(h => h.trim().toLowerCase() === want);
    if (actual) F[key] = actual;
  }
  // The favourite column may differ in case ("Favourite" vs "favourite").
  function resolveFavouriteField() {
    const f = cfg.favourite;
    if (!f || !f.field || !allData.length) return;
    const want = String(f.field).trim().toLowerCase();
    const actual = Object.keys(allData[0]).find(h => h.trim().toLowerCase() === want);
    if (actual) f.field = actual;
  }
  // All columns the map relies on, straight after loading (before rows are filtered on the name column).
  function resolveCoreFields(rows) {
    ['category', 'sublayer', 'name', 'lat', 'lon', 'address', 'website', 'remarks', 'id', 'status', 'region']
      .forEach(k => resolveFieldName(k, rows));
    // The name column may be "name" (English) or "naam" (older sheets).
    const headers = rows.length ? Object.keys(rows[0]) : [];
    if (headers.length && !headers.includes(F.name)) {
      const actual = headers.find(h => ['name', 'naam'].includes(h.trim().toLowerCase()));
      if (actual) F.name = actual;
    }
  }
  // Same, but also accepts common alternative headers ("Google rating", "Number of reviews", …).
  const FIELD_ALIASES = {
    rating: ['rating', 'google rating', 'googlerating', 'stars'],
    reviews: ['reviews', 'rating count', 'ratings count', 'ratingcount', 'number of ratings', 'number reviews',
              'number of reviews', 'nr reviews', 'num reviews', 'review count', 'reviews count', 'google reviews',
              'user ratings total'],
    ratingDate: ['rating date', 'ratingdate', 'ratings date', 'review date', 'rating updated']
  };
  function resolveFieldAny(key) {
    if (!F[key] || !allData.length) return;
    const norm = s => String(s).toLowerCase().replace(/[\s_\-]+/g, ' ').trim();
    const headers = Object.keys(allData[0]);
    for (const want of [F[key], ...(FIELD_ALIASES[key] || [])].map(norm)) {
      const actual = headers.find(h => norm(h) === want);
      if (actual) { F[key] = actual; return; }
    }
  }

  // Fills the Status dropdown from the distinct values in the sheet column (hidden when the column is empty or absent).
  function initFilterSelect(field, selectId, wrapId, allLabel, param) {
    const sel = document.getElementById(selectId);
    if (!sel || !field) return false;
    const values = [...new Set(allData.map(r => cellText(r[field]).trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    if (!values.length) return false;
    sel.innerHTML = '';
    [['', allLabel], ...values.map(v => [v, v])].forEach(([value, label]) => {
      const o = document.createElement('option');
      o.value = value; o.textContent = label;
      sel.appendChild(o);
    });
    const wanted = new URLSearchParams(window.location.search).get(param);
    const match = wanted && values.find(v => v.toLowerCase() === wanted.trim().toLowerCase());
    if (match) sel.value = match;
    document.getElementById(wrapId).style.display = 'block';
    sel.addEventListener('change', () => render(true));
    return true;
  }

  // Status (fixed options, top of the sidebar) and Region (options follow the active layers, under the layers).
  function initFilters() {
    resolveFieldName('status');
    resolveFieldName('region');
    if (cfg.showStatus) initFilterSelect(F.status, 'status-select', 'status-wrap', S.statusAll, 'status');
    const regionSel = document.getElementById('region-select');
    if (regionSel) {
      pendingRegion = new URLSearchParams(window.location.search).get('region');
      regionSel.addEventListener('change', () => render(true));
    }
  }

  // "Show names on map" toggle; the choice is remembered in this browser.
  function initNamesToggle() {
    const box = document.getElementById('names-toggle');
    let saved = null;
    try { saved = localStorage.getItem(cfg.storageKey + '-names'); } catch (e) {}
    showNames = saved === null ? !!cfg.showNames : saved === '1';
    box.checked = showNames;
    box.addEventListener('change', () => {
      showNames = box.checked;
      try { localStorage.setItem(cfg.storageKey + '-names', showNames ? '1' : '0'); } catch (e) {}
      buildLayers(filteredData);   // markers are rebuilt with / without permanent labels
    });
  }

  // "Favourites only": shown when the data has at least one favourite. ?fav=1 (true/on/yes) ticks it on load.
  function initFavToggle() {
    const row = document.getElementById('fav-row');
    const box = document.getElementById('fav-toggle');
    if (!row || !box) return;
    if (!allData.some(isFavourite)) { row.remove(); favOnly = false; favAvailable = false; return; }
    row.style.display = '';
    const v = String(new URLSearchParams(window.location.search).get('fav') || '').trim().toLowerCase();
    favAvailable = true;
    // No ?fav in the URL: config.favouritesDefault decides (favourites only unless false). ?fav=0 (false/off/no) shows all places.
    favOnly = v === '' ? cfg.favouritesDefault !== false : ['1', 'true', 'on', 'yes'].includes(v);
    box.checked = favOnly;
    box.addEventListener('change', () => { favOnly = box.checked; render('layers'); });
  }

  function clearDeeplinkWarning() {
    const warn = document.getElementById('deeplink-warning');
    warn.style.display = 'none';
    warn.innerHTML = '';
  }

  function render(fitBounds) {
    applySearch();
    buildSidebar(filteredData);
    // Move the empty map first, then add the markers: they are placed and clustered only once, for the new view.
    clearMarkers();
    // 'layers' (layer ticked, isolated, select all, "Favourites only"): central share. Search and filters: every result.
    if (fitBounds === 'layers') fitMapToStart(filteredData);
    else if (fitBounds) fitMapToVisible(filteredData, false);
    buildLayers(filteredData);
    scheduleTable();
    updateEdgeHints();
    syncURL();
    document.getElementById('no-layers-msg').style.display = activeLayers.size === 0 ? 'flex' : 'none';
  }

  // The address bar always reflects a shareable ?layer= deeplink.
  function syncURL() {
    const params = new URLSearchParams(window.location.search);
    activeLayers.size ? params.set('layer', activeLayerParam()) : params.delete('layer');
    params.delete('layers');
    currentStatus() ? params.set('status', currentStatus()) : params.delete('status');
    currentRegion() ? params.set('region', currentRegion()) : params.delete('region');
    favAvailable ? params.set('fav', favOnly ? '1' : '0') : params.delete('fav');
    Object.keys(RANGE_PARAMS).forEach(id => {
      const v = rangeValue(id);
      isNaN(v) ? params.delete(RANGE_PARAMS[id]) : params.set(RANGE_PARAMS[id], String(v));
    });
    history.replaceState(null, '', window.location.pathname + (params.toString() ? '?' + params.toString() : ''));
  }

  // ?layer=Gelato or ?layer=Gelato,Pizza2 (also ?layers=); a layer with sublayers: ?layer=Temples or ?layer=Temples/Top
  function getLayersFromURL() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('layer') || params.get('layers');
    return raw ? raw.split(',') : null;   // untrimmed: mergeCommaNames needs the space after a comma
  }

  // A layer name may itself contain a comma ("Bars, pubs"): neighbouring pieces of ?layer= are joined again
  // when the joined name is a known layer (longest match first).
  function mergeCommaNames(pieces) {
    if (!pieces) return null;
    const out = [];
    for (let i = 0; i < pieces.length;) {
      let j = pieces.length;
      for (; j > i + 1; j--) if (resolveLayerNames([pieces.slice(i, j).join(',').trim()]).found.length) break;
      const name = pieces.slice(i, j).join(',').trim();
      if (name) out.push(name);
      i = j;
    }
    return out;
  }

  // "all", a list of layer and/or "Layer/Sublayer" names, or a number: the first N layers (with all their sublayers).
  // Row of the layers tab for a layer ("Temples") or sublayer ("Temples", "Top"); names without regard to case.
  function metaRow(layer, sub) {
    const want = normKey(sub ? layer + SEP + sub : layer);
    const k = Object.keys(layerMeta || {}).find(x => normKey(x) === want);
    return k ? layerMeta[k] : null;
  }
  // A sublayer row decides for itself; an empty cell (or no row) takes the value of its layer row.
  function metaFlag(layer, sub, key) {
    const own = sub ? metaRow(layer, sub) : null;
    if (own && own[key] != null) return own[key];
    const top = metaRow(layer, '');
    return top && top[key] != null ? top[key] : null;
  }
  // in_use = FALSE on a layer row hides the whole layer, on a sublayer row only that sublayer. Empty = in use.
  function isInUse(r) {
    if (!r._layer) return true;
    const top = metaRow(r._layer, '');
    if (top && top.inUse === false) return false;
    const own = r._sub ? metaRow(r._layer, r._sub) : null;
    return !(own && own.inUse === false);
  }
  // The layers tab has a filled-in visible_default column somewhere.
  function sheetHasVisibleDefault() {
    return Object.keys(layerMeta || {}).some(k => layerMeta[k] && layerMeta[k].visibleDefault != null);
  }
  // Layers on at load: defaultLayers from config.js / index.html wins; otherwise visible_default from the
  // layers tab; otherwise the built-in default.
  function defaultActiveLayers(allLayers) {
    if (!DEFAULT_LAYERS_SET && sheetHasVisibleDefault())
      return allLeafKeys().filter(k => metaFlag(leafInfo[k].layer, leafInfo[k].sub, 'visibleDefault') === true);
    const d = cfg.defaultLayers;
    if (d === 'all') return allLayers;
    if (Array.isArray(d)) return resolveLayerNames(d).found;
    return layerTree.slice(0, Math.max(0, Number(d) || 0)).flatMap(n => n.leaves);
  }

  // Lighter (t > 0, towards white) or darker (t < 0) version of a colour.
  function shade(hex, t) {
    if (!t) return hex;
    if (t < 0) return darken(hex, -t);
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      .map(v => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const SUB_SHADES = [0, 0.4, -0.35, 0.62, -0.55, 0.25, -0.2];

  // One palette colour per layer, in sheet order (unchanged for sheets without sublayers).
  // Sublayers: the first keeps the layer colour, the others get shades of it ('shades') or the next
  // palette colours ('palette'). layerColors may pin "Layer" or "Layer/Sublayer".
  function assignLayerColors() {
    const palette = cfg.palette.length ? cfg.palette : DEFAULT_PALETTE;
    const overrides = cfg.layerColors || {};
    const pinned = name => { const k = Object.keys(overrides).find(x => normKey(x) === normKey(name)); return k ? overrides[k] : undefined; };
    let i = 0;
    layerTree.forEach(node => {
      const base = pinned(node.name) || palette[i++ % palette.length];
      layerColors[node.name] = base;
      node.leaves.forEach((key, j) => {
        if (!node.hasSubs) { layerColors[key] = base; return; }
        const own = pinned(leafInfo[key].layer + '/' + leafInfo[key].sub);
        if (own) layerColors[key] = own;
        else if (j === 0) layerColors[key] = base;
        else if (cfg.sublayerColors === 'palette') layerColors[key] = palette[i++ % palette.length];
        else layerColors[key] = shade(base, SUB_SHADES[j % SUB_SHADES.length]);
      });
    });
  }

  // ── PLACE LIST POSITION (bottom / right) ────────────────────────────────────
  let listRightActive = null;
  function applyListPosition() {
    const right = listRight();
    if (right === listRightActive) return;
    listRightActive = right;
    document.body.classList.toggle('list-right', right);
    const panel = document.getElementById('table-panel');
    panel.style.height = ''; panel.style.width = '';   // sizes dragged in the other layout don't apply
    if (map) {
      map.invalidateSize();
      if (allData.length) buildTable(visibleTableData());
    }
  }

  // ── DRAG TO RESIZE THE PLACE LIST ───────────────────────────────────────────
  // Bottom layout: drag up/down changes the height. Right layout: drag left/right changes the width.
  function initDragHandle() {
    const handle = document.getElementById('drag-handle');
    const panel  = document.getElementById('table-panel');
    const main   = document.getElementById('main');
    let dragging = false, startPos = 0, startSize = 0;

    function start(x, y) {
      dragging = true;
      startPos = listRight() ? x : y;
      startSize = listRight() ? panel.offsetWidth : panel.offsetHeight;
    }
    function move(x, y) {
      if (!dragging) return;
      if (listRight()) {
        const maxW = main.offsetWidth - 200;          // leave at least 200px for the map
        panel.style.width = Math.min(maxW, Math.max(200, startSize + (startPos - x))) + 'px';
      } else {
        const maxH = main.offsetHeight - 80;          // leave at least 80px for the map
        panel.style.height = Math.min(maxH, Math.max(40, startSize + (startPos - y))) + 'px';
      }
      map.invalidateSize();
    }
    function stop() { dragging = false; document.body.style.cursor = ''; document.body.style.userSelect = ''; }

    handle.addEventListener('mousedown', e => {
      start(e.clientX, e.clientY);
      document.body.style.cursor = listRight() ? 'ew-resize' : 'ns-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });
    handle.addEventListener('touchstart', e => { start(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }, { passive: false });
    document.addEventListener('mousemove', e => move(e.clientX, e.clientY));
    document.addEventListener('touchmove', e => { if (dragging) move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    document.addEventListener('mouseup', stop);
    document.addEventListener('touchend', stop);
  }

  // ── START ───────────────────────────────────────────────────────────────────
  async function init() {
    initSidebar();
    applyListPosition();
    initMap();
    window.addEventListener('resize', applyListPosition);
    initDragHandle();

    // #layer-list itself is never replaced (only its rows), so this listener survives every re-render.
    document.getElementById('layer-list').addEventListener('pointerdown', e => { lastPointerDown = e.timeStamp; }, { passive: true });
    document.getElementById('btn-select-all').addEventListener('click', selectAll);
    document.getElementById('btn-deselect-all').addEventListener('click', deselectAll);
    if (cfg.printButton) document.getElementById('print-btn').addEventListener('click', printMap);
    // Clamped remarks (place list and popups): a click shows the whole text, a second click folds it again.
    // (Leaflet 1.9 popups let clicks bubble to the document, so this one listener covers them too.)
    document.addEventListener('click', toggleClamp);
    if (cfg.svgExport) document.getElementById('svg-btn').addEventListener('click', () => exportSvg());
    if (cfg.svgExport && cfg.svgStreetMap) document.getElementById('svg-map-btn').addEventListener('click', exportSvgWithMap);
    initQr();
    initInfo();
    initNamesToggle();
    document.getElementById('table-wrap').addEventListener('click', e => {
      const btn = e.target.closest('[data-show-id]');
      if (btn) return showOnMap(btn.dataset.showId);
      const sortBtn = e.target.closest('[data-sort]');
      if (sortBtn) toggleSort(sortBtn.dataset.sort);
    });
    document.getElementById('table-wrap').addEventListener('change', e => {
      if (e.target.id !== 'sort-select') return;
      sortState.key = e.target.value;
      sortState.dir = SORT_FIRST_DIR[sortState.key] || 1;
      buildTable(visibleTableData());
    });
    document.addEventListener('touchstart', hideTip, { passive: true });   // touch devices fire no mouseleave
    window.addEventListener('beforeprint', preparePrint);
    window.addEventListener('afterprint', cleanupPrint);

    try {
      [allData, layerMeta] = await Promise.all([fetchSheet(), fetchLayerMeta()]);
      allData.forEach((r, i) => { r._key = 'r' + i; });   // internal key for table -> marker (works without an Id column)
      resolveFieldName('sublayer');
      prepareRows(allData);
      const hidden = allData.length;
      allData = allData.filter(isInUse);   // in_use = FALSE in the layers tab: not on the map, not in the sidebar
      if (hidden !== allData.length) console.info(`citymap: ${hidden - allData.length} place(s) hidden (in_use = FALSE in the layers tab)`);
      layerTree = buildLayerTree(allData);
      filteredData = [...allData];
      const allLayers = layerNamesOf(allData);
      assignLayerColors();
      initFilters();
      resolveFieldName('id');
      resolveFieldName('instagram');
      resolveFavouriteField();
      initFavToggle();
      resolveFieldAny('rating');
      resolveFieldAny('reviews');
      resolveFieldAny('ratingDate');
      detectTableCols();
      initRangeFilters();

      const wanted = mergeCommaNames(getLayersFromURL());
      if (wanted) {
        const { found, notFound } = resolveLayerNames(wanted);
        found.forEach(k => activeLayers.add(k));
        if (notFound.length) {
          const warn = document.getElementById('deeplink-warning');
          warn.innerHTML = `<strong>⚠ ${escH(notFound.length > 1 ? S.layersNotFound : S.layerNotFound)}</strong> ${notFound.map(escH).join(', ')}`;
          warn.style.display = 'block';
        }
      }
      // Favourites only is the opening state: all layers on. No favourites (or ?fav=0): the layer settings.
      if (!activeLayers.size) (favOnly ? allLeafKeys() : defaultActiveLayers(allLayers)).forEach(l => activeLayers.add(l));
      if (cfg.expandSublayers) layerTree.forEach(n => { if (n.hasSubs) expanded.add(n.name); });
      expandPartial();

      if (document.getElementById('loading-msg').textContent === S.loading) document.getElementById('loading-msg').textContent = '';
      const openOnStart = startBoundsValid() && !hasLayerDeeplink();
      render(false);
      if (openOnStart) map.fitBounds(cfg.startBounds, { padding: [0, 0], animate: false });
      else fitMapToStart(filteredData);
      document.getElementById('search-input').addEventListener('input', () => render(true));
    } catch (e) {
      document.getElementById('loading-msg').textContent = S.loadError;
      console.error(e);
    }
  }

  // ── PASSWORD GATE ───────────────────────────────────────────────────────────
  // Only a lock on the page: the sheet and config.js stay public. Enough to keep casual visitors out.
  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  function passwordGate() {
    const want = String(cfg.passwordHash || '').trim().toLowerCase();
    const storeKey = 'citymap-pw:' + CITY_KEY;
    const stores = [];
    try { stores.push(window.localStorage); } catch (e) { /* blocked storage */ }
    try { stores.push(window.sessionStorage); } catch (e) { /* blocked storage */ }
    const getStored = () => stores.some(st => { try { return st.getItem(storeKey) === want; } catch (e) { return false; } });
    const setStored = (st, v) => { try { v ? st.setItem(storeKey, v) : st.removeItem(storeKey); } catch (e) { /* ignore */ } };
    if (new URLSearchParams(window.location.search).has('logout')) stores.forEach(st => setStored(st, ''));
    if (!want || getStored()) return Promise.resolve(true);

    const title = S.passwordTitle || document.title || 'Map';
    const wrap = document.createElement('div');
    wrap.id = 'citymap-gate';
    wrap.innerHTML = `
      <style>
        #citymap-gate{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;
          padding:20px;background:var(--cream,#faf6f0);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--deep,#1a1208)}
        #citymap-gate form{background:var(--warm-white,#fffdf9);border:1px solid var(--border,#e2d9cc);border-radius:16px;
          padding:26px 24px;width:100%;max-width:340px;box-shadow:0 4px 20px rgba(0,0,0,.06)}
        #citymap-gate h1{font-size:1.15rem;margin:0 0 4px}
        #citymap-gate p{margin:0 0 16px;color:var(--muted,#6b5c4a);font-size:.9rem}
        #citymap-gate input[type=password]{box-sizing:border-box;width:100%;font:inherit;padding:10px 12px;
          border:1px solid var(--border,#e2d9cc);border-radius:10px;margin-bottom:10px}
        #citymap-gate input[type=password]:focus{outline:2px solid var(--accent,#c0533a);border-color:transparent}
        #citymap-gate label{display:flex;gap:6px;align-items:center;font-size:.85rem;color:var(--muted,#6b5c4a);margin-bottom:14px}
        #citymap-gate button{width:100%;font:inherit;font-weight:600;padding:10px;border:0;border-radius:10px;
          background:var(--accent,#c0533a);color:#fff;cursor:pointer}
        #citymap-gate button:disabled{opacity:.6;cursor:wait}
        #citymap-gate .err{color:#b3341e;font-size:.85rem;min-height:1.2em;margin-top:10px}
      </style>
      <form autocomplete="off">
        <h1>${escH(title)}</h1>
        <p>${escH(S.passwordText)}</p>
        <input type="password" placeholder="${escH(S.passwordPlaceholder)}" aria-label="${escH(S.passwordPlaceholder)}" required>
        <label><input type="checkbox" checked> ${escH(S.passwordRemember)}</label>
        <button type="submit">${escH(S.passwordButton)}</button>
        <div class="err" role="alert"></div>
      </form>`;
    document.body.appendChild(wrap);
    const form = wrap.querySelector('form'), input = wrap.querySelector('input[type=password]'),
      remember = wrap.querySelector('input[type=checkbox]'), btn = wrap.querySelector('button'), err = wrap.querySelector('.err');
    const cryptoOk = !!(window.crypto && crypto.subtle && window.TextEncoder);
    if (!cryptoOk) { err.textContent = S.passwordNoCrypto; btn.disabled = true; input.disabled = true; }
    input.focus();

    return new Promise(resolve => {
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (!cryptoOk) return;
        btn.disabled = true;
        err.textContent = '';
        let got = '';
        try { got = await sha256Hex(input.value); } catch (ex) { console.error(ex); }
        if (got && got === want) {
          stores.forEach(st => setStored(st, ''));
          const st = remember.checked ? stores[0] : stores[1] || stores[0];
          if (st) setStored(st, want);
          wrap.remove();
          resolve(true);
          return;
        }
        btn.disabled = false;
        err.textContent = S.passwordWrong;
        input.select();
      });
    });
  }

  async function boot() {
    if (!CITY_FOUND && !isPlainObject(window.CITYMAP_CONFIG)) {
      return showFatal(Object.keys(CITIES).length
        ? `city "${CITY_KEY}" not found in citymap/config.js (set window.CITYMAP_CITY or add a block with that name).`
        : 'no settings found: load citymap/config.js before citymap.js, or set window.CITYMAP_CONFIG.');
    }
    if (!Array.isArray(cfg.center) || cfg.center.length !== 2 || cfg.center.some(v => typeof v !== 'number' || isNaN(v))) {
      return showFatal('"center" must be [latitude, longitude].');
    }
    if (!cfg.sheet.id && !cfg.sheet.proxy && !(cfg.fallbackData && cfg.fallbackData.length)) {
      return showFatal('"sheet.id" (Google Sheet id) or "sheet.proxy" is missing.');
    }
    applyTheme();
    await passwordGate();
    showLoader();
    await loadStyles();     // never throws: a missing stylesheet or font must not block the map
    buildShell();
    try {
      await loadDependencies();
    } catch (e) {
      document.getElementById('loading-msg').textContent = S.loadError;
      console.error(e);
      return;
    }
    init();
  }

  boot();
})();
