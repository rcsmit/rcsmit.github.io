/* version = "20270101-165245"
   config.js — settings of every city map in one file.
   Each city's index.html only says which city it is:
       <script>window.CITYMAP_CITY = "chiangmai";</script>
       <script src="../citymap/config.js"></script>
       <script src="../citymap/citymap.js"></script>
   (without CITYMAP_CITY the folder name is used: /chiangmai/ -> "chiangmai").

   Order in which settings are applied (later wins):
       defaults in citymap.js  ->  _all (below)  ->  the city's own block  ->  optional window.CITYMAP_CONFIG
       in that city's index.html  ->  URL parameters such as ?filters=1
   Every key is documented in README.md.
   ⚠ One typo in this file (a missing comma or bracket) stops ALL city maps. Check the browser console after editing.

   version history
   # version : 20261202-101500 - Initial version: the configs of rome, berlin, hamburg, danang and chiangmai moved here
                                 from their index.html files
   # version : 20261202-102500 - File renamed from cities.js to config.js
   # version : 20261208-011500 - _all: favourite mark (💛) for places with a ticked "favourite" column in the data tab
   # version : 20261211-160800 - New city block "kohphangan" (tabs M_KPG / L_KPG)
   # version : 20261212-112800 - New block "kp_d": Daniella Noor's Conscious Guide map (tabs M_KP_DANI / L_KP_DANI)
   # version : 20261215-232230 - chiangmai: edgeHints on (arrows with a count at the map edges for places out of view)
   # version : 20261217-110309 - Each city block has a commented "info" example: own text for the Info popup
   # version : 20261217-110655 - New city block "md": the places of mattdiggity.com/food (tabs M_MD / L_MD)
   # version : 20261217-112500 - "md": Figtree body font and white list background, as on mattdiggity.com
   # version : 20261217-112700 - "md": opens with all places (favouritesDefault: false)
   # version : 20261219-113900 - kp_d and md moved to citymap/archive/; their data tabs now live in sheet CityMap_archive
  # version : 20261221-225037 - chiangmai: own street map colours (mapColors) and the "Map style" list switched on
  # version : 20261221-234858 - rome, berlin, hamburg, danang, pai, kohphangan, cm_lodging: own street map colours and the "Map style" list
  # version : 20261225-122810 - New city block "mallorca" (own sheet CityMap_Mallorca, tabs M_MALLORCA / L_MALLORCA)
  # version : 20261225-124618 - mallorca: commented "home" example (marks a home on the map)
  # version : 20261225-125543 - mallorca: home switched on (Ca na Palova de baix)
  # version : 20261225-130435 - _all: edgeHints on for every city map (was only chiangmai)
  # version : 20261225-130921 - listStyle: another look for the place list, a CSS file in the folder of the map; md uses "cards.css"
  # version : 20261230-013637 - New city block "gth": map for the guests of hotel Green Tiger House (tabs M_GTH / L_GTH in the FAQ sheet)
  # version : 20261230-015236 - gth: streets in the green of greentigerhouse.com, own look for list and popups (gth/guide.css)
  # version : 20261230-020022 - gth: small streets much lighter, only the main roads are green
  # version : 20261230-115503 - gth: layer "Local Food (not vegan)", favourites in more layers
  # version : 20261230-124118 - gth: full addresses for the icon and the list style, so index.html also works on another website
   # version : 20270101-164556 - New city block "holyphant" (tabs M_HOLY / L_HOLY), password protected
   # version : 20270101-165126 - holyphant: minimal place list (holyphant/list.css)
   # version : 20270101-165245 - holyphant: descriptions back in the place list
*/
window.CITYMAP_CITIES = {
  // ══ settings shared by every city (a city's own block overrules them) ══════
  _all: {
    // e.g. showFilters: true, allMapsLink: { url: "https://rcsmit.github.io/citymap/", text: "ALL CITYMAPS" }
    favourite: {                                // 💛 after the name of places with a ticked "favourite" column
      field: "favourite",                       // column in the data tab (TRUE / 1 / yes / x = favourite)
      match: "",                                // "" = checkbox column; or text the cell must contain
      mark: "💛",
      title: "Favourite"
    },
    edgeHints: true,                            // arrows with a count at the map edges for places outside the view (false in a city block = off)
  },

  // ══ rome ═══════════════════════════════════════════════════════════════════
  rome: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "Renato in Rome",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of the Eternal City",
    city:"Rome",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [41.9028, 12.4964],                 // [lat, lon]
    zoom: 12,

    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_ROME",
      layersTab: "L_ROME"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    theme: {
      cream:          "#faf6f0",   // page + input background
      warmWhite:      "#fffdf9",   // sidebar + table background
      accent:         "#c0533a",   // buttons, links, checkmarks (terracotta)
      accentDark:     "#a8432c",   // accent on hover
      gold:           "#c9963e",   // italic word in the title, tooltip heading
      deep:           "#1a1208",   // header background, main text
      muted:          "#6b5c4a",   // secondary text
      border:         "#e2d9cc",
      disclaimerBg:   "#fdf5ec",
      disclaimerText: "#8a6a4a",
      warnBg:         "#fdf0e8",   // "layer not found" banner
      warnBorder:     "#e8b89a",
      warnText:       "#94502c",
      popupWarn:      "#b06030"
    },
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Gelato": "#E05A3A" },    // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "All information dates from 2019 or earlier. The remarks are generated with AI. Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Info from 2019 or earlier — please verify",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "renato",                       // keeps existing 'renato-basemap' preference
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Terracotta, travertine and a grey-blue Tiber
    mapColors: {
      label: "Rome colours",
      land: "#fbf1e7", water: "#a3c0cc", roads: "#efd3bf", mainRoads: "#e3b093",
      parks: "#f5e3d0", buildings: "#f3dfcf", rail: "#d3ad97", borders: "#cf9f86",
      labels: "#6b3a28", waterLabels: "#38606f"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                           // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/rome/" },

    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1",  Layer:"Gelato",    naam:"Giolitti",                  address:"Via degli Uffici del Vicario 40",  LON:"12.477356", LAT:"41.901011", website:"http://www.giolitti.it/",            remarks:"Classic Roman gelateria since 1900" },
      { Id:"2",  Layer:"Gelato",    naam:"Fatamorgana",               address:"Via Laurina 10",                   LON:"12.477762", LAT:"41.908757", website:"",                                    remarks:"Unusual creative flavours" },
      { Id:"3",  Layer:"Gelato",    naam:"Otaleg",                    address:"Viale dei Colli Portuensi 594",    LON:"12.443049", LAT:"41.861870", website:"http://www.otaleg.com/",              remarks:"Best in Rome per Dissapore 2015" },
      { Id:"4",  Layer:"Pizza2",    naam:"Antico Forno Roscioli",     address:"Via dei Chiavari 34",              LON:"12.474292", LAT:"41.894567", website:"http://www.anticofornoroscioli.it/",  remarks:"Famous Roman bakery-pizzeria" },
      { Id:"5",  Layer:"Pizza2",    naam:"Pizzarium Bonci",           address:"Via della Meloria 43",             LON:"12.446624", LAT:"41.906787", website:"http://www.bonci.it/",                remarks:"Pizza al taglio legend" },
      { Id:"6",  Layer:"Pizza2",    naam:"Dar Poeta",                 address:"Vicolo del Bologna 45",            LON:"12.468463", LAT:"41.891411", website:"http://www.darpoeta.com/",            remarks:"Trastevere favourite" },
      { Id:"7",  Layer:"Aperitivo", naam:"Freni e Frizioni",          address:"Via del Politeama 4",              LON:"12.470686", LAT:"41.891297", website:"http://www.freniefrizioni.com/",      remarks:"Legendary Trastevere aperitivo spot" },
      { Id:"8",  Layer:"Aperitivo", naam:"Doppiozeroo",               address:"Via Ostiense 68",                  LON:"12.479637", LAT:"41.870754", website:"http://doppiozeroo.com/",             remarks:"Stylish aperitivo near Ostiense" },
      { Id:"9",  Layer:"Yoga",      naam:"ZEM Yoga Studio",           address:"Corso Vittorio Emanuele II 184",   LON:"12.470681", LAT:"41.897217", website:"http://www.zemyogastudio.com/",       remarks:"Hot vinyasa €18 drop-in / €145 month" },
      { Id:"10", Layer:"Yoga",      naam:"Yoga Aventino",             address:"Via delle Terme Deciane 10",       LON:"12.485132", LAT:"41.883367", website:"http://www.yogaaventino.com",         remarks:"" },
      { Id:"11", Layer:"Enoteche",  naam:"Cavour 313",                address:"Via Cavour 313",                   LON:"12.489153", LAT:"41.893735", website:"http://cavour313.it/",                remarks:"Great wine bar near the Colosseum" },
      { Id:"12", Layer:"Enoteche",  naam:"Roscioli",                  address:"Via dei Giubbonari 21",            LON:"12.474242", LAT:"41.894237", website:"http://www.roscioli.com/",            remarks:"Deli and wine bar combined" },
      { Id:"13", Layer:"Vega",      naam:"Il Margutta",               address:"Via Margutta 118",                 LON:"12.478375", LAT:"41.909483", website:"http://www.ilmargutta.bio/",          remarks:"Oldest vegetarian restaurant in Rome" },
      { Id:"14", Layer:"Vega",      naam:"Flower Burger",             address:"Via dei Gracchi 87",               LON:"12.462157", LAT:"41.907841", website:"http://www.flowerburger.it/",         remarks:"Vegan fast food" },
      { Id:"15", Layer:"Parking",   naam:"Parcheggio Villa Borghese", address:"Viale del Galoppatoio 33",         LON:"12.484273", LAT:"41.909646", website:"http://www.sabait.it/",               remarks:"€18/day, €2.20/hour" }
    ],
    fallbackMeta: {
      "Gelato":    { description: "Artisan ice cream shops, ranked and reviewed.", source: "Dissapore 2015" },
      "Pizza2":    { description: "Pizza al taglio and Roman-style pizzerias.",    source: "Local knowledge" },
      "Aperitivo": { description: "Best spots for an evening aperitivo.",          source: "Local knowledge" },
      "Yoga":      { description: "Yoga studios in Rome.",                         source: "Various" },
      "Enoteche":  { description: "Wine bars and enotecas.",                       source: "Local knowledge" },
      "Vega":      { description: "Vegan and vegetarian restaurants.",             source: "Local knowledge" },
      "Parking":   { description: "Parking garages in central Rome.",              source: "060608.it" }
    }
  },

  // ══ berlin ═════════════════════════════════════════════════════════════════
  berlin: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René in Berlin",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of Berlin",
    city:"Berlin",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [52.518898, 13.401797],             // [lat, lon]
    zoom: 12,

    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_BERLIN",
      layersTab: "L_BERLIN"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Berlin: concrete-black header, light "Plattenbau" greys, Ampelmann/Berlin-bear red as accent, BVG-yellow highlight
    theme: {
      cream:          "#f3f2ee",   // page + input background (light concrete)
      warmWhite:      "#fbfbf9",   // sidebar + table background
      accent:         "#c8102e",   // buttons, links, checkmarks (Berlin red)
      accentDark:     "#9d0c24",   // accent on hover
      gold:           "#f2c200",   // italic word in the title, tooltip heading (BVG yellow)
      deep:           "#14171c",   // header background, main text (concrete black)
      muted:          "#5b6168",   // secondary text
      border:         "#d8d8d2",
      borderSoft:     "#e9e9e4",
      subtle:         "#9a9fa5",   // placeholders, small print
      headerSub:      "#9aa1a9",   // tagline in the header
      disclaimerBg:   "#f4f1e8",
      disclaimerText: "#5f5a4a",
      warnBg:         "#fdf3d6",   // "layer not found" banner
      warnBorder:     "#ecd28a",
      warnText:       "#7a5a00",
      popupWarn:      "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background: signal red, Spree blue,
    // Tiergarten green, DDR orange, Kreuzberg purple, brick, concrete slate ...
    palette: [
      "#C8102E","#1F6FB2","#2E8B57","#D96F00","#7A3E9D","#00868B","#B8860B","#D6457B","#4A5568","#8B4513",
      "#0B3C7A","#6AA121","#A61E4D","#0E7CA8","#6B7F1F","#C2562B","#5B4FB0","#B0307A","#1F6B4F","#8A8A00",
      "#5E7FA8","#7D2733","#7C8A99","#E0524D","#5F6F52","#8E6C8A","#996515","#00A07A","#4F7942","#2B2B2B"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Gelato": "#E05A3A" },    // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "berlin",                       // own basemap preference (separate from the Rome map)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Concrete grey, main roads in BVG yellow
    mapColors: {
      label: "Berlin colours",
      land: "#f0efec", water: "#a9b9c6", roads: "#d9d8d3", mainRoads: "#f3d65c",
      parks: "#e5e3dc", buildings: "#e2e0da", rail: "#b9b8b3", borders: "#c8102e",
      labels: "#33373e", waterLabels: "#3a5162"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                           // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/berlin/" },

    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Sights",  naam:"Brandenburger Tor",  address:"Pariser Platz, 10117 Berlin",        LON:"13.377704", LAT:"52.516275", website:"", remarks:"Neoclassical gate, symbol of Berlin" },
      { Id:"2", Layer:"Sights",  naam:"East Side Gallery",  address:"Mühlenstraße, 10243 Berlin",         LON:"13.439700", LAT:"52.505000", website:"", remarks:"Longest remaining stretch of the Wall, covered in murals" },
      { Id:"3", Layer:"Sights",  naam:"Berliner Dom",       address:"Am Lustgarten, 10178 Berlin",        LON:"13.401000", LAT:"52.519100", website:"", remarks:"Cathedral on Museum Island" },
      { Id:"4", Layer:"Markets", naam:"Markthalle Neun",    address:"Eisenbahnstraße 42, 10997 Berlin",   LON:"13.431000", LAT:"52.502000", website:"", remarks:"Historic market hall in Kreuzberg" },
      { Id:"5", Layer:"Parks",   naam:"Tempelhofer Feld",   address:"Tempelhofer Damm, 12101 Berlin",     LON:"13.404000", LAT:"52.473300", website:"", remarks:"Former airport turned giant public park" },
      { Id:"6", Layer:"Parks",   naam:"Mauerpark",          address:"Bernauer Straße 63, 13355 Berlin",   LON:"13.402000", LAT:"52.543500", website:"", remarks:"Sunday flea market and karaoke" }
    ],
    fallbackMeta: {
      "Sights":  { description: "Landmarks and historic places.", source: "Demo data" },
      "Markets": { description: "Markets and market halls.",      source: "Demo data" },
      "Parks":   { description: "Parks and open spaces.",         source: "Demo data" }
    }
  },

  // ══ hamburg ════════════════════════════════════════════════════════════════
  hamburg: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René in Hamburg",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of Hamburg",
    city:"Hamburg",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [53.5503, 9.9937],                  // [lat, lon]
    zoom: 12,

    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_HH",
      layersTab: "L_HH"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Hamburg: harbour-navy header, sea-mist greys, harbour-blue accent, brass-gold highlight
    theme: {
      cream: "#eef2f5",
      warmWhite: "#fafcfd",
      accent: "#0a6c9b",
      accentDark: "#08587e",
      gold: "#e3b04b",
      deep: "#0c1f33",
      muted: "#56626e",
      border: "#d3dbe2",
      borderSoft: "#e6ebef",
      subtle: "#97a3ae",
      headerSub: "#93a4b5",
      disclaimerBg: "#eef1f4",
      disclaimerText: "#52606d",
      warnBg: "#fbf1d9",
      warnBorder: "#e6cf8f",
      warnText: "#74560a",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background: Elbe blue, Speicherstadt brick, brass, harbour teal, park green ...
    palette: [
      "#0B5A8C","#A8322D","#B8860B","#00868B","#2E6F4E","#C2562B","#7D2733","#5E7FA8","#C8102E","#2E8B57",
      "#D96F00","#7A3E9D","#D6457B","#4A5568","#8B4513","#0B3C7A","#6AA121","#A61E4D","#6B7F1F","#B0307A",
      "#8A8A00","#7C8A99","#E0524D","#5F6F52","#8E6C8A","#996515","#2B2B2B","#9C6644","#B5838D","#4361EE"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Gelato": "#E05A3A" },    // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "hamburg",                      // own basemap preference (separate per city)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Harbour blue and the red brick of the Speicherstadt
    mapColors: {
      label: "Hamburg colours",
      land: "#f1f4f6", water: "#86b2ce", roads: "#d0dbe4", mainRoads: "#b2c6d5",
      parks: "#e4eaee", buildings: "#ecd5cb", rail: "#b5a49c", borders: "#8ea6b8",
      labels: "#27435a", waterLabels: "#12405e"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                           // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/hamburg/" },

    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Sights", naam:"Elbphilharmonie", address:"Platz der Deutschen Einheit 4, 20457 Hamburg", LON:"9.984100", LAT:"53.541300", website:"", remarks:"Concert hall on the harbour, with a public plaza" },
      { Id:"2", Layer:"Sights", naam:"Speicherstadt", address:"Am Sandtorkai, 20457 Hamburg", LON:"9.988500", LAT:"53.543600", website:"", remarks:"Historic brick warehouse district (UNESCO)" },
      { Id:"3", Layer:"Sights", naam:"Miniatur Wunderland", address:"Kehrwieder 2, 20457 Hamburg", LON:"9.988900", LAT:"53.543800", website:"", remarks:"World's largest model railway" },
      { Id:"4", Layer:"Markets", naam:"Fischmarkt", address:"Große Elbstraße 9, 22767 Hamburg", LON:"9.950500", LAT:"53.544800", website:"", remarks:"Sunday morning fish market" },
      { Id:"5", Layer:"Parks", naam:"Planten un Blomen", address:"Marseiller Str., 20355 Hamburg", LON:"9.980700", LAT:"53.561900", website:"", remarks:"Central park with gardens" },
      { Id:"6", Layer:"Parks", naam:"Jungfernstieg", address:"Jungfernstieg, 20354 Hamburg", LON:"9.991700", LAT:"53.553200", website:"", remarks:"Promenade on the Binnenalster" }
    ],
    fallbackMeta: {
      "Sights": { description: "Sights (demo data).", source: "Demo data" },
      "Markets": { description: "Markets (demo data).", source: "Demo data" },
      "Parks": { description: "Parks (demo data).", source: "Demo data" }
    }
  },

  // ══ danang ═════════════════════════════════════════════════════════════════
  danang: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René in Da Nang",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of Da Nang",
    city:"Da Nang",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [16.0600, 108.2280],                // [lat, lon] – Han River, between the centre and My Khe beach
    zoom: 13,
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_DN",
      layersTab: "L_DN"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Da Nang: night-sea navy header, beach-sand cream, ocean-blue accent (Han River / My Khe), Dragon Bridge gold highlight
    theme: {
      cream: "#f5f0e6",
      warmWhite: "#fbf8f2",
      accent: "#0f6e94",
      accentDark: "#0a5675",
      gold: "#e8b23a",
      deep: "#0b2540",
      muted: "#5a5f6b",
      border: "#ddd5c4",
      borderSoft: "#ece6da",
      subtle: "#9a978c",
      headerSub: "#a9bccd",
      disclaimerBg: "#f2ece0",
      disclaimerText: "#5e5a4a",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background: ocean blue, dragon fire, bridge gold, lotus pink, lantern red ...
    palette: [
      "#0F6E94","#C2410C","#A87A0A","#C2185B","#5B3FA8","#0B3C7A","#8B4513","#1F6FB2","#C8102E","#C86400",
      "#4A5568","#0E7CA8","#7A3E9D","#B0307A","#7D2733","#996515","#2B2B2B","#9C6644","#4361EE","#E0524D",
      "#5E7FA8","#8E6C8A","#A0522D","#3D405B","#6B4E9B","#A06A76","#7C8A99","#A23B72","#3A5A80","#CC5500"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Beaches": "#0F6E94" },   // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "danang",                       // own basemap preference (separate per city)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Beach sand, sun yellow and sea blue
    mapColors: {
      label: "Da Nang colours",
      land: "#fcf5e3", water: "#8fcbe0", roads: "#f0e0b6", mainRoads: "#edc566",
      parks: "#f6ebcd", buildings: "#f4e8cb", rail: "#d6bf86", borders: "#cdb273",
      labels: "#5b4722", waterLabels: "#0f5f80"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                       // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/danang/" },


    // ── Reference points for svg export ---
    referencePoints: {
      name: "Landmarks",
      points: [
        { name: "NW – Thuận Phước Bridge",  lat: 16.092,    lon: 108.222 },
        { name: "NE – Linh Ứng Pagoda (Sơn Trà)", lat: 16.099, lon: 108.277 },
        { name: "SE – Marble Mountains (Thủy Sơn)", lat: 16.003358, lon: 108.264020 },
        { name: "SW – Dragon Bridge",       lat: 16.061111, lon: 108.226667 },
      ]
    },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Sights", naam:"Dragon Bridge", address:"Nguyễn Văn Linh, Hải Châu, Đà Nẵng", LON:"108.226667", LAT:"16.061111", website:"", remarks:"Breathes fire and water on weekend nights at 21:00" },
      { Id:"2", Layer:"Sights", naam:"Han River Bridge", address:"Bạch Đằng, Hải Châu, Đà Nẵng", LON:"108.226722", LAT:"16.072278", website:"", remarks:"Swing bridge, opens late on weekend nights" },
      { Id:"3", Layer:"Sights", naam:"Da Nang Cathedral", address:"156 Trần Phú, Hải Châu, Đà Nẵng", LON:"108.223300", LAT:"16.066800", website:"", remarks:"The pink church" },
      { Id:"4", Layer:"Markets", naam:"Han Market", address:"119 Trần Phú, Hải Châu, Đà Nẵng", LON:"108.224300", LAT:"16.068200", website:"", remarks:"Central market near the river" },
      { Id:"5", Layer:"Beaches", naam:"My Khe Beach", address:"Võ Nguyên Giáp, Sơn Trà, Đà Nẵng", LON:"108.247500", LAT:"16.061000", website:"", remarks:"Long city beach, best early morning" },
      { Id:"6", Layer:"Temples", naam:"Linh Ung Pagoda (Son Tra)", address:"Bãi Bụt, Thọ Quang, Sơn Trà, Đà Nẵng", LON:"108.277000", LAT:"16.099000", website:"", remarks:"Lady Buddha statue facing the sea" },
      { Id:"7", Layer:"Temples", naam:"Marble Mountains", address:"81 Huyền Trân Công Chúa, Ngũ Hành Sơn, Đà Nẵng", LON:"108.264020", LAT:"16.003358", website:"", remarks:"Caves and pagodas inside marble hills" }
    ],
    fallbackMeta: {
      "Sights": { description: "Sights (demo data).", source: "Demo data" },
      "Markets": { description: "Markets (demo data).", source: "Demo data" },
      "Beaches": { description: "Beaches (demo data).", source: "Demo data" },
      "Temples": { description: "Temples (demo data).", source: "Demo data" }
    }
  },

  // ══ pai ════════════════════════════════════════════════════════════════════
  pai: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René in Pai",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of Pai",
    city:"Pai",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [19.3560, 98.4450],                 // [lat, lon] – Pai town, between Walking Street and Mae Hi
    zoom: 14,
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_PAI",
      layersTab: "L_PAI"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Pai: dusk-plum mountain header, misty cream, canyon-terracotta accent (Pai Canyon at sunset), golden-hour highlight
    theme: {
      cream: "#f7efe4",
      warmWhite: "#fffaf3",
      accent: "#c2541b",
      accentDark: "#9e4314",
      gold: "#f2a93b",
      deep: "#2a1f3d",
      muted: "#5f5566",
      border: "#e1d5c4",
      borderSoft: "#efe6d9",
      subtle: "#a39a95",
      headerSub: "#b9aec9",
      disclaimerBg: "#f5ebdc",
      disclaimerText: "#665443",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background, no greens: canyon terracotta, dusk plum, mountain blue, golden hour ...
    palette: [
      "#C2541B","#5B3FA8","#1F6FB2","#A87A0A","#C2185B","#0B3C7A","#8B4513","#7A3E9D","#C8102E","#C86400",
      "#4A5568","#0E7CA8","#B0307A","#7D2733","#996515","#2B2B2B","#9C6644","#4361EE","#E0524D","#5E7FA8",
      "#8E6C8A","#A0522D","#3D405B","#6B4E9B","#A06A76","#7C8A99","#A23B72","#3A5A80","#CC5500","#2A1F3D"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Yoga & Sport": "#5B3FA8" },   // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "pai",                          // own basemap preference (separate per city)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Sunset orange and evening purple
    mapColors: {
      label: "Pai colours",
      land: "#fbf1e8", water: "#b3aedb", roads: "#f0d2b8", mainRoads: "#eab07f",
      parks: "#f1e4e6", buildings: "#f3e0d2", rail: "#d9b8a0", borders: "#b9a3c4",
      labels: "#4b3567", waterLabels: "#453b85"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                         // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                       // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/pai/" },

    // ── Reference points for svg export (Google Places) ---
    referencePoints: {
      name: "Landmarks",
      points: [
        { name: "Pai Walking Street",          lat: 19.3596294, lon: 98.4423653 },
        { name: "Wat Phra That Mae Yen",       lat: 19.3497481, lon: 98.4539932 },
        { name: "Pai Canyon",                  lat: 19.3061375, lon: 98.4525156 },
        { name: "Tha-Pai Memorial Bridge",     lat: 19.2974272, lon: 98.4650524 },
      ]
    },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Sights", naam:"Pai Walking Street", address:"Wiang Tai, Pai, Mae Hong Son 58130", LON:"98.4423653", LAT:"19.3596294", website:"", remarks:"Night market street, every evening from 18:00" },
      { Id:"2", Layer:"Sights", naam:"Wat Phra That Mae Yen", address:"Mae Hi, Pai, Mae Hong Son 58130", LON:"98.4539932", LAT:"19.3497481", website:"", remarks:"White Buddha on the hill, stairs up for the valley view" },
      { Id:"3", Layer:"Sights", naam:"Pai Canyon", address:"Mae Hi, Pai, Mae Hong Son 58130", LON:"98.4525156", LAT:"19.3061375", website:"", remarks:"Narrow red-earth ridges, best at sunset" },
      { Id:"4", Layer:"Sights", naam:"Tha-Pai Memorial Bridge", address:"Mae Hi, Pai, Mae Hong Son 58130", LON:"98.4650524", LAT:"19.2974272", website:"", remarks:"Old WWII-era bridge south of town" }
    ],
    fallbackMeta: {
      "Sights": { description: "Sights (demo data).", source: "Demo data" }
    }
  },

  // ══ kohphangan ═════════════════════════════════════════════════════════════
  kohphangan: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René on Koh Phangan",
    accentWord: "on",                           // shown in italic gold in the title
    tagline: "A curated map of Koh Phangan",
    city:"Koh Phangan",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [9.7400, 100.0200],                 // [lat, lon] – middle of the island, Thong Sala to Haad Rin and Bottle Beach in view
    zoom: 12,
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_KPG",
      layersTab: "L_KPG"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Koh Phangan: deep-sea navy header, beach-sand cream, Gulf-of-Thailand blue accent, sunset-coral highlight (no greens)
    theme: {
      cream: "#f6efe2",
      warmWhite: "#fffaf2",
      accent: "#0a74a8",
      accentDark: "#085a83",
      gold: "#f28c4b",
      deep: "#0b2a3f",
      muted: "#56606b",
      border: "#e0d6c4",
      borderSoft: "#eee6d8",
      subtle: "#9c978d",
      headerSub: "#a5bfd1",
      disclaimerBg: "#f3ebdc",
      disclaimerText: "#5e5848",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background, no greens: sea blue, sunset coral, hibiscus, fire-show red, night purple ...
    palette: [
      "#0A74A8","#C2541B","#C2185B","#5B3FA8","#A87A0A","#0B3C7A","#C8102E","#8B4513","#7A3E9D","#C86400",
      "#4A5568","#0E7CA8","#B0307A","#7D2733","#996515","#2B2B2B","#9C6644","#4361EE","#E0524D","#5E7FA8",
      "#8E6C8A","#A0522D","#3D405B","#6B4E9B","#A06A76","#7C8A99","#A23B72","#3A5A80","#CC5500","#0B2A3F"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Beaches": "#0A74A8" },   // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "kohphangan",                   // own basemap preference (separate per city)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Coral, sand and tropical water
    mapColors: {
      label: "Koh Phangan colours",
      land: "#fdf2e2", water: "#7cc4e0", roads: "#f5d3b3", mainRoads: "#f0a877",
      parks: "#f8e6cc", buildings: "#f6e0c8", rail: "#deb894", borders: "#dba47c",
      labels: "#6a4024", waterLabels: "#0a557a"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                         // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                       // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/kohphangan/" },

    // ── Reference points for svg export (Google Places) ---
    referencePoints: {
      name: "Landmarks",
      points: [
        { name: "NW – Srithanu Beach",         lat: 9.7553185, lon: 99.9636671 },
        { name: "NE – Bottle Beach",           lat: 9.7921983, lon: 100.0362283 },
        { name: "SE – Haad Rin",               lat: 9.6768908, lon: 100.0680503 },
        { name: "SW – Thong Sala Market",      lat: 9.7091347, lon: 99.9898124 },
      ]
    },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Markets", naam:"Thong Sala Local Market", address:"Thong Sala, Ko Pha-ngan, Surat Thani 84280", LON:"99.9898124", LAT:"9.7091347", website:"", remarks:"Food stalls and stands by the pier; Saturday evening walking street" },
      { Id:"2", Layer:"Beaches", naam:"Haad Rin", address:"Haad Rin, Ban Tai, Ko Pha-ngan, Surat Thani 84280", LON:"100.0680503", LAT:"9.6768908", website:"", remarks:"Full Moon Party beach; calm and good for swimming by day" },
      { Id:"3", Layer:"Beaches", naam:"Bottle Beach", address:"Bottle Beach, Ko Pha-ngan, Surat Thani", LON:"100.0362283", LAT:"9.7921983", website:"", remarks:"Remote north-coast bay; take the 4x4 taxi down, not a scooter" },
      { Id:"4", Layer:"Beaches", naam:"Srithanu Beach", address:"Srithanu, Ko Pha-ngan, Surat Thani 84280", LON:"99.9636671", LAT:"9.7553185", website:"", remarks:"Sunset spot with a sandbank at low tide" }
    ],
    fallbackMeta: {
      "Markets": { description: "Markets (demo data).", source: "Demo data" },
      "Beaches": { description: "Beaches (demo data).", source: "Demo data" }
    }
  },

  // ══ mallorca ═══════════════════════════════════════════════════════════════
  mallorca: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René on Mallorca",
    accentWord: "on",                           // shown in italic gold in the title
    tagline: "A curated map of Mallorca, around Selva",
    city:"Mallorca",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [39.7551, 2.9013],                 // [lat, lon] – the church square of Selva (the km column measures from `home`)
    zoom: 11,
    // Home on the map (position from Google Places). icon "" = built-in house pin,
    // or a file in the folder /mallorca/: "home.svg" or "home.png". ⚠ Everybody can see this position.
    home: { lat: 39.7585675, lon: 2.8897942, name: "Ca na Palova de baix", text: "", icon: "", size: 44 },
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1z75rX3XyohDYeWQyiOuzfzkOv9g3iX2HQZJQTrd32aI",
      dataTab: "M_MALLORCA",
      layersTab: "L_MALLORCA"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Mallorca: deep Mediterranean header, marès-sandstone cream, bougainvillea accent, lemon-gold highlight (no greens)
    theme: {
      cream: "#f8f1e4",
      warmWhite: "#fffbf4",
      accent: "#a83268",
      accentDark: "#86234f",
      gold: "#f0b840",
      deep: "#123350",
      muted: "#5b6069",
      border: "#e3d7c2",
      borderSoft: "#f0e8da",
      subtle: "#9f988c",
      headerSub: "#abc3d6",
      disclaimerBg: "#f5ecdb",
      disclaimerText: "#625744",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background, no greens: bougainvillea, sea blue, terracotta ...
    palette: [
      "#A83268","#C2541B","#8B4513","#5B3FA8","#A87A0A","#0A74A8","#C8102E","#C86400","#7A3E9D","#0B3C7A",
      "#4A5568","#0E7CA8","#B0307A","#7D2733","#996515","#2B2B2B","#9C6644","#4361EE","#E0524D","#5E7FA8",
      "#8E6C8A","#A0522D","#3D405B","#6B4E9B","#A06A76","#7C8A99","#A23B72","#3A5A80","#CC5500","#0B2A3F"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Beaches & Coves": "#0A74A8" },   // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "mallorca",                     // own basemap preference (separate per city)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay in the "Map style" list.
    // Sandstone, terracotta roofs and a clear blue sea
    mapColors: {
      label: "Mallorca colours",
      land: "#fbf3e3", water: "#8fc3e0", roads: "#efd9b6", mainRoads: "#e2a878",
      parks: "#f4e5cb", buildings: "#f0d8c0", rail: "#d6b293", borders: "#c98f9f",
      labels: "#5a3a2c", waterLabels: "#1c567c"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: false,                         // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                       // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/mallorca/" },

    // ── Reference points for svg export (Google Places) ---
    referencePoints: {
      name: "Landmarks",
      points: [
        { name: "Selva church",                lat: 39.7551424, lon: 2.901259 },
        { name: "Santuari de Lluc",            lat: 39.8225088, lon: 2.8843231 },
        { name: "Alcúdia town walls",          lat: 39.8546006, lon: 3.1202257 },
        { name: "Castell d'Alaró",             lat: 39.7337419, lon: 2.7916036 }
      ]
    },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Sights", name:"Església de Sant Llorenç", address:"Plaça Major, 07313 Selva", LON:"2.901259", LAT:"39.7551424", website:"", remarks:"Church above the main square of Selva" },
      { Id:"2", Layer:"Sights", name:"Santuari de Lluc", address:"Plaça dels Pelegrins, 1, 07315 Lluc", LON:"2.8843231", LAT:"39.8225088", website:"", remarks:"Monastery in the mountains; start of many walks" },
      { Id:"3", Layer:"Hikes & Nature", name:"Fonts Ufanes", address:"07310 Campanet", LON:"2.9650754", LAT:"39.7935578", website:"", remarks:"Springs in the forest after heavy rain" },
      { Id:"4", Layer:"Beaches & Coves", name:"Platja de Muro", address:"Platja de Muro", LON:"3.1182256", LAT:"39.8089205", website:"", remarks:"Long, shallow sandy beach" }
    ],
    fallbackMeta: {
      "Sights": { description: "Sights (demo data).", source: "Demo data" },
      "Hikes & Nature": { description: "Hikes and nature (demo data).", source: "Demo data" },
      "Beaches & Coves": { description: "Beaches (demo data).", source: "Demo data" }
    }
  },

  // ══ gth — Green Tiger House, Chiang Mai (client map, embedded in greentigerhouse.com) ══
  gth: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "Discover Chiang Mai",
    accentWord: "Chiang Mai",
    tagline: "Tips from Green Tiger House",
    city: "Chiang Mai",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [18.7947929, 98.9842986],           // the hotel
    zoom: 13,
    // The hotel: own icon in the folder /gth/; the km column measures from here
    home: { lat: 18.7947929, lon: 98.9842986, name: "Green Tiger House", text: "1/4 Soi 7, Sri Poom Road. Tel. +66 93 182 8188", icon: "https://rcsmit.github.io/gth/gth-home.png", size: 40, anchor: "center" },
    listPosition: "right",
    listStyle: "https://rcsmit.github.io/gth/guide.css",                     // look of the place list and the popups (file in the folder /gth/)
    favouritesDefault: false,                   // opens with all layers; "Favourites only" shows the places with a heart
    // ── Data: tabs in the sheet of the hotel FAQ ("Anyone with the link can view") ─
    sheet: {
      id: "1JInddcOGmrRDVDcH_T9djE58wLgRJ6dykWg5iCVuSIE",
      dataTab: "M_GTH",
      layersTab: "L_GTH"
    },

    // ── Colours of greentigerhouse.com: dark teal header, turquoise, white ───────
    theme: {
      cream: "#f3f6f6",
      warmWhite: "#ffffff",
      accent: "#007a7a",
      accentDark: "#103b3a",
      gold: "#3ad9d6",
      deep: "#103b3a",
      muted: "#4f5f60",
      border: "#d3dcdc",
      borderSoft: "#e6ecec",
      subtle: "#7d8b8c",
      headerSub: "#b9d3d2",
      disclaimerBg: "#eaf0f0",
      disclaimerText: "#4f5f60",
      warnBg: "#fff4d9",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#8a5200"
    },
    layerColors: {
      "Vegan & Vegetarian Restaurants": "#c8450c",
      "Art & Culture": "#7a3e9d",
      "Activities": "#c2185b",
      "Day Trips": "#8f6200",
      "Parks & Nature": "#0b7c8c",
      "Services": "#1f5fa8",
      "Local Food (not vegan)": "#6b5b53"
    },
    fonts: { heading: "Libre Baskerville", body: "Open Sans" },

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    info: {
      title: "About this map",
      text: [
        "Places in and around Chiang Mai for guests of Green Tiger House. The distances are from the hotel.",
        "A heart marks our favourite places. Tick \"Favourites only\" to see only these places.",
        "Do you need help with a booking or transport? Our front desk is open 24 hours a day."
      ],
      links: [
        { label: "Website", text: "greentigerhouse.com", url: "https://www.greentigerhouse.com/" },
        { label: "Map made by", text: "René Smit", url: "https://rene-smit.com" }
      ],
      legal: { text: "Legal", url: "https://rcsmit.github.io/legal/#terms" }
    },
    allMapsLink: { url: "", text: "" },         // no link to the other city maps on the site of the hotel

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Opening hours, prices and addresses can change. Please check before you go, or ask our front desk.",
    popupWarning: "Please check the opening hours before you go",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "gth",
    mapColors: {                                // streets in the green of greentigerhouse.com (#689d45)
      label: "Green Tiger House colours",
      land: "#f7f7f4", water: "#a9d5dc",
      motorways: "#4f7d33", mainRoads: "#689d45", roads: "#e2e8da", paths: "#eaeee4", airport: "#e9ebe5",
      parks: "#ecefe6", forest: "#e8ece2", buildings: "#ecebe6", rail: "#b9b7b0", borders: "#c9c7bf",
      labels: "#1f2a26", waterLabels: "#1f6b72", labelHalo: 2.4   // wide light edge: names stay readable on the green
    },
    defaultBasemap: "city",
    showMapStyle: false,
    showStatus: false,
    showFilters: false,
    svgExport: false,
    qr: { enabled: true, url: "https://rcsmit.github.io/gth/" }
  },

  // ══ holyphant — Vegan & Sustainable Living in Chiang Mai ═══════════════════
  holyphant: {
    name: "Holyphant Chiang Mai",
    accentWord: "",
    tagline: "Chiang Mai",
    city: "Chiang Mai",
    center: [18.7883, 98.9853],
    zoom: 13,
    listPosition: "right",
    listStyle: "list.css",                      // minimal list: name, distance, description (file in the folder /holyphant/)
    logo: { src: "logo.png", alt: "Holyphant - Vegan & Sustainable Living", height: 176, round: false },
    sheet: { id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok", dataTab: "M_HOLY", layersTab: "L_HOLY" },
    // Black and white, like the logo
    theme: {
      cream: "#ffffff", warmWhite: "#ffffff", accent: "#111111", accentDark: "#000000", gold: "#111111",
      deep: "#111111", headerBg: "#ffffff", headerSub: "#111111", muted: "#555555", border: "#e4e4e4",
      borderSoft: "#efefef", subtle: "#8a8a8a", disclaimerBg: "#ffffff", disclaimerText: "#666666",
      warnBg: "#f4f4f4", warnBorder: "#d8d8d8", warnText: "#333333", popupWarn: "#666666"
    },
    layerColors: {
      "Vegan": "#111111",
      "Vegetarian": "#7a7a7a",
      "Zero Waste & Refill": "#1f6fb2",
      "Organic & Health Food": "#a87400",
      "Markets": "#c2410c",
      "Second-hand": "#7a3e9d"
    },
    fonts: { heading: "Fredoka", body: "Nunito",
             url: "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@300;400;700&display=swap" },
    defaultLayers: "all",
    favourite: null,
    mapColors: {
      label: "Holyphant",
      land: "#fbfbfb", water: "#dde3e8", motorways: "#b4b4b4", mainRoads: "#c9c9c9", roads: "#e6e6e6",
      paths: "#eeeeee", airport: "#f0f0f0", parks: "#f0f0f0", forest: "#ededed", buildings: "#f2f2f2",
      rail: "#c4c4c4", borders: "#cccccc", labels: "#333333", waterLabels: "#5a6b78"
    },
    defaultBasemap: "city",
    showMapStyle: false,
    showStatus: false,
    showFilters: false,
    svgExport: false,
    printButton: false,
    allMapsLink: { url: "", text: "" },
    qr: { enabled: true, url: "https://rcsmit.github.io/holyphant/" },
    info: {
      title: "About this map",
      text: ["Vegan food, refill and organic shops, markets and second-hand finds in and around Chiang Mai.",
             "Vegetarian places are not always fully vegan. Ask before you order."],
      links: [{ label: "Map made by", text: "René Smit", url: "https://rene-smit.com" }],
      legal: { text: "Legal", url: "https://rcsmit.github.io/legal/" }
    },
    disclaimer: "Opening days and addresses can change. Please check before you go.",
    popupWarning: "Please check the opening hours before you go",
    storageKey: "holyphant",
    strings: { passwordTitle: "Holyphant" },
    passwordHash: "935b979dde650b6f34de95fd9395c686ffb01351f1119ad5cc75b0a8fc74f68b"
  },

  // ══ kp_d — Daniella Noor's Koh Phangan Conscious Guide ════════════════════
  // Archived: data tabs M_KP_DANI / L_KP_DANI are static copies in sheet CityMap_archive (were a FILTER on M_KPG),
  // (a snapshot: places added later to M_KPG are not copied here).
  kp_d: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "Koh Phangan Conscious Guide",
    accentWord: "Conscious",                    // shown in italic gold in the title
    tagline: "Where to eat, heal, dance & connect · by Daniella Noor",
    city:"Koh Phangan",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [9.7400, 100.0200],                 // [lat, lon] – middle of the island
    zoom: 12,
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1qTjZoG90XcXjN0Tt4pvaWjDoyWG29Dc3d0wpvYBcKB4",
      dataTab: "M_KP_DANI",
      layersTab: "L_KP_DANI"
    },

    // ── Colours: taken from the guide's PDF (cream #F8F2ED, burgundy #601812, taupe #AE8A78, sand #DEC0A2) ──
    theme: {
      cream: "#f8f2ed",
      warmWhite: "#fcf8f4",
      accent: "#601812",
      accentDark: "#45100c",
      gold: "#dec0a2",
      deep: "#3b120d",
      muted: "#7a5f55",
      border: "#e6d8cc",
      borderSoft: "#f0e6dd",
      subtle: "#ae8a78",
      headerSub: "#dec0a2",
      disclaimerBg: "#f3e9df",
      disclaimerText: "#6b4a3f",
      warnBg: "#fbefe2",
      warnBorder: "#e3c4a6",
      warnText: "#7a3d1c",
      popupWarn: "#8a4a2a"
    },
    // 30 fixed layer colours in the guide's earthy palette (burgundy, terracotta, taupe, rose, plum, ocean), no greens,
    // all readable (3:1+) on the cream sidebar
    palette: [
      "#601812","#B45A06","#8E5B4A","#A0522D","#7A3E5C","#2F5D8A","#9C4A3C","#6B4E9B","#C2541B","#8A6A1F",
      "#7D2733","#5E7FA8","#A23B72","#4A5568","#996515","#3D405B","#B0307A","#8B4513","#5B3FA8","#CC5500",
      "#6B2E2E","#3A5A80","#A06A76","#7C5A4A","#8E6C8A","#C2185B","#0B3C7A","#9C6644","#45100C","#2B2B2B"
    ],
    fonts: { heading: "Barlow Condensed", body: "DM Sans" },   // free stand-ins for the guide's DIN Next Condensed and DM Sans

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Places from the Koh Phangan Conscious Guide 2026 by Daniella Noor (@dani.ellanoor); descriptions in our own words. Details such as opening hours may have changed — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "kp_d",                         // own basemap preference (separate per map)
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    showMapStyle: false,
    showStatus: false,
    showFilters: false,

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/citymap/archive/kp_d/" },

    // ── Reference points for svg export (Google Places) ---
    referencePoints: {
      name: "Landmarks",
      points: [
        { name: "NW – Zen Beach",               lat: 9.7577607, lon: 99.961105 },
        { name: "NE – Bottle Beach Viewpoint",  lat: 9.7887787, lon: 100.0403532 },
        { name: "SE – Haad Wai Nam",            lat: 9.698691,  lon: 100.0785667 },
        { name: "SW – Thong Sala Night Market", lat: 9.7091347, lon: 99.9898124 },
      ]
    },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Dani", Sublayer:"Beaches", naam:"Hin Kong Beach", address:"Hin Kong, Ko Pha-ngan 84280", LON:"99.9760332", LAT:"9.74554", website:"", remarks:"Pastel sunsets and long sandbanks at low tide" },
      { Id:"2", Layer:"Dani", Sublayer:"Wellness Spa", naam:"The Dome", address:"Ko Pha-ngan 84280", LON:"99.9862119", LAT:"9.7894966", website:"https://www.instagram.com/thedomephangan/", remarks:"Herbal steam domes with sound healing by a bonfire" },
      { Id:"3", Layer:"Dani", Sublayer:"Conscious Cafés", naam:"Deli Devi", address:"Ko Pha-ngan 84280", LON:"99.978185", LAT:"9.7509775", website:"https://www.instagram.com/delidevi.phangan/", remarks:"Vegan café known for ceremonial cacao" }
    ],
    fallbackMeta: {
      "Dani": { description: "Koh Phangan Conscious Guide by Daniella Noor (demo data).", source: "Demo data" }
    }
  },

  // ══ chiangmai ══════════════════════════════════════════════════════════════
  chiangmai: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "René in Chiang Mai",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "A curated map of Chiang Mai",
    city:"Chiang Mai",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [18.7883, 98.9853],                 // [lat, lon]
    zoom: 13,
    listPosition: "right",
    edgeHints: true,                            // arrows with a count at the map edges for places outside the view; click to zoom out to them
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
      id: "1W26AXb91InFg7Lw6TR1mkVh3dm-OQbhGAx0BgNrJdok",
      dataTab: "M_CM",
      layersTab: "L_CM"
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Chiang Mai: teak-green header, rice-paper cream, saffron accent (monk robes), temple-gold highlight
    theme: {
      cream: "#f7f3e8",
      warmWhite: "#fffdf6",
      accent: "#b8470a",
      accentDark: "#933a08",
      gold: "#f0b429",
      deep: "#12301f",
      muted: "#5d5a45",
      border: "#ddd6bf",
      borderSoft: "#ece7d6",
      subtle: "#a39e86",
      headerSub: "#a5b8aa",
      disclaimerBg: "#f4efdd",
      disclaimerText: "#665f3d",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background: saffron, rice-field green, lotus pink, temple gold, jade ...
    palette: [
      "#B8470A","#2E7D4F","#C2185B","#B8860B","#00796B","#7A3E9D","#8B4513","#1F6FB2","#C8102E","#D96F00",
      "#4A5568","#0B3C7A","#6AA121","#0E7CA8","#6B7F1F","#B0307A","#8A8A00","#7D2733","#7C8A99","#E0524D",
      "#5F6F52","#8E6C8A","#996515","#00A07A","#2B2B2B","#9C6644","#B5838D","#4361EE","#5B4FB0","#5E7FA8"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Gelato": "#E05A3A" },    // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "chiangmai",                    // own basemap preference (separate per city)
    scores: {                                       // Q and P columns per layer; remove this block (or set both to false) to hide them
      quality: false,
      popularity: true,
      weight: 'auto',                                    // 50, 'auto' (median reviews per layer) or per layer: { default: 50, Coffee: 20, Temples: 'auto' }
    },
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay available in the "Map style" list.
    mapColors: {
      label: "Chiang Mai colours",
      land: "#f7f3e8", water: "#a9c8d8", roads: "#ddd3bb",
      parks: "#f0e9d6", buildings: "#efe8d5", rail: "#cbbfa3", borders: "#cdbf9f",
      labels: "#5d4f3d", waterLabels: "#3f6f88"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                         // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: true,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                           // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/chiangmai/" },


  // ── Reference points for svg export ---

    referencePoints: {
    name: "Moat corners",
    points: [
      { name: "NW – Hua Lin",   lat: 18.795672, lon: 98.978594 },
      { name: "NE – Si Phum",   lat: 18.7952,   lon: 98.99362 },
      { name: "SE – Katam",     lat: 18.781558, lon: 98.9927394 },
      { name: "SW – Ku Hueang", lat: 18.781629077882428,  lon:  98.97797096943061 },
    ]
  },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Temples", naam:"Wat Phra That Doi Suthep", address:"Mueang Chiang Mai, Chiang Mai 50200", LON:"98.921700", LAT:"18.804800", website:"", remarks:"Hilltop temple with views over the city" },
      { Id:"2", Layer:"Temples", naam:"Wat Phra Singh", address:"Singharat Rd, Phra Sing, Chiang Mai 50200", LON:"98.981800", LAT:"18.788200", website:"", remarks:"Major temple in the old city" },
      { Id:"3", Layer:"Temples", naam:"Wat Chedi Luang", address:"Phra Pok Klao Rd, Phra Sing, Chiang Mai 50200", LON:"98.986700", LAT:"18.787000", website:"", remarks:"Ruined 14th-century chedi" },
      { Id:"4", Layer:"Markets", naam:"Warorot Market", address:"Chang Moi, Mueang Chiang Mai 50300", LON:"99.000000", LAT:"18.790500", website:"", remarks:"Big local market by the Ping river" },
      { Id:"5", Layer:"Old city", naam:"Tha Phae Gate", address:"Tha Phae Rd, Phra Sing, Chiang Mai 50200", LON:"98.993100", LAT:"18.787700", website:"", remarks:"Eastern gate of the old city wall" },
      { Id:"6", Layer:"Neighbourhoods", naam:"Nimmanhaemin Road", address:"Suthep, Mueang Chiang Mai 50200", LON:"98.968000", LAT:"18.799600", website:"", remarks:"Cafés and boutiques" }
    ],
    fallbackMeta: {
      "Temples": { description: "Temples (demo data).", source: "Demo data" },
      "Markets": { description: "Markets (demo data).", source: "Demo data" },
      "Old city": { description: "Old city (demo data).", source: "Demo data" },
      "Neighbourhoods": { description: "Neighbourhoods (demo data).", source: "Demo data" }
    }
  },


  // ══ chiangmai ══════════════════════════════════════════════════════════════
  cm_lodging: {
    // ── Identity ────────────────────────────────────────────────────────────────
    name: "Lodging in Chiang Mai",
    accentWord: "in",                           // shown in italic gold in the title
    tagline: "Hotels in Chiang Mai according to Openstreetmap",
    city:"Lodging Chiang Mai",

    // ── Map ─────────────────────────────────────────────────────────────────────
    center: [18.7883, 98.9853],                 // [lat, lon]
    zoom: 13,
    listPosition: "right",
    // ── Data: the Google Sheet must be shared as "Anyone with the link can view" ─
    sheet: {
           
      id: "1XCi6HnFUbzkkGMSkVCHb-lJ95uD2jtKLGwm1dSD2QUY",
      dataTab: "chiang-mai-lodging",
      layersTab: "M_CM",
    },

    // ── Colours ─────────────────────────────────────────────────────────────────
    // Chiang Mai: teak-green header, rice-paper cream, saffron accent (monk robes), temple-gold highlight
    theme: {
      cream: "#f7f3e8",
      warmWhite: "#fffdf6",
      accent: "#b8470a",
      accentDark: "#933a08",
      gold: "#f0b429",
      deep: "#12301f",
      muted: "#5d5a45",
      border: "#ddd6bf",
      borderSoft: "#ece7d6",
      subtle: "#a39e86",
      headerSub: "#a5b8aa",
      disclaimerBg: "#f4efdd",
      disclaimerText: "#665f3d",
      warnBg: "#fdf0d5",
      warnBorder: "#ecce8a",
      warnText: "#7a5200",
      popupWarn: "#9a5b00"
    },
    // 30 fixed layer colours, all readable (3:1+) on the sidebar background: saffron, rice-field green, lotus pink, temple gold, jade ...
    palette: [
      "#B8470A","#2E7D4F","#C2185B","#B8860B","#00796B","#7A3E9D","#8B4513","#1F6FB2","#C8102E","#D96F00",
      "#4A5568","#0B3C7A","#6AA121","#0E7CA8","#6B7F1F","#B0307A","#8A8A00","#7D2733","#7C8A99","#E0524D",
      "#5F6F52","#8E6C8A","#996515","#00A07A","#2B2B2B","#9C6644","#B5838D","#4361EE","#5B4FB0","#5E7FA8"
    ],
    fonts: { heading: "Playfair Display", body: "Lato" },
    // layerColors: { "Gelato": "#E05A3A" },    // optional fixed colour per layer

    // ── Info popup ("ⓘ Info" button) ────────────────────────────────────────────
    // Own text for this map: remove the // and edit. Keys you leave out keep the standard text.
    // info: {
    //   title: "About this map",
    //   text: ["First paragraph.", "Second paragraph."],
    // },

    // ── Disclaimer (sidebar footer) and popup warning ───────────────────────────
    disclaimer: "Details such as opening hours, addresses, and phone numbers may have changed. Use this map for inspiration only — always verify before visiting.",
    popupWarning: "Please verify info",

    // ── Behaviour ───────────────────────────────────────────────────────────────
    storageKey: "chiangmai",                    // own basemap preference (separate per city)
    scores: {                                       // Q and P columns per layer; remove this block (or set both to false) to hide them
      quality: false,
      popularity: true,
      weight: 'auto',                                    // 50, 'auto' (median reviews per layer) or per layer: { default: 50, Coffee: 20, Temples: 'auto' }
    },
    // ── Sidebar controls (each one is off unless set to true here) ──────────────
    // Own colours of the street map (= map style "city"). The other styles stay available in the "Map style" list.
    mapColors: {
      label: "Chiang Mai colours",
      land: "#f7f3e8", water: "#a9c8d8", roads: "#ddd3bb",
      parks: "#f0e9d6", buildings: "#efe8d5", rail: "#cbbfa3", borders: "#cdbf9f",
      labels: "#5d4f3d", waterLabels: "#3f6f88"
    },
    defaultBasemap: "city",                     // opening style; "positron" = the light grey map from before
    showMapStyle: true,                        // "Map style" dropdown (false = always the default basemap)
    showStatus: false,                          // "Status" dropdown, from the sheet's Status column
    showFilters: true,                          // folding "Filters" panel: min/max ★, min/max reviews and Region
    // defaultLayers: "all",                           // first 4 layers on load (or a list of names, or "all")

    // ── QR code: sidebar button + on the printed map. Encodes this address plus the active layers ──
    qr: { enabled: true, url: "https://rcsmit.github.io/chiangmai/" },


  // ── Reference points for svg export ---

    referencePoints: {
    name: "Moat corners",
    points: [
      { name: "NW – Hua Lin",   lat: 18.795672, lon: 98.978594 },
      { name: "NE – Si Phum",   lat: 18.7952,   lon: 98.99362 },
      { name: "SE – Katam",     lat: 18.781558, lon: 98.9927394 },
      { name: "SW – Ku Hueang", lat: 18.781629077882428,  lon:  98.97797096943061 },
    ]
  },
    // ── Demo data, used only when the sheet cannot be reached ───────────────────
    fallbackData: [
      { Id:"1", Layer:"Temples", naam:"Wat Phra That Doi Suthep", address:"Mueang Chiang Mai, Chiang Mai 50200", LON:"98.921700", LAT:"18.804800", website:"", remarks:"Hilltop temple with views over the city" },
      { Id:"2", Layer:"Temples", naam:"Wat Phra Singh", address:"Singharat Rd, Phra Sing, Chiang Mai 50200", LON:"98.981800", LAT:"18.788200", website:"", remarks:"Major temple in the old city" },
      { Id:"3", Layer:"Temples", naam:"Wat Chedi Luang", address:"Phra Pok Klao Rd, Phra Sing, Chiang Mai 50200", LON:"98.986700", LAT:"18.787000", website:"", remarks:"Ruined 14th-century chedi" },
      { Id:"4", Layer:"Markets", naam:"Warorot Market", address:"Chang Moi, Mueang Chiang Mai 50300", LON:"99.000000", LAT:"18.790500", website:"", remarks:"Big local market by the Ping river" },
      { Id:"5", Layer:"Old city", naam:"Tha Phae Gate", address:"Tha Phae Rd, Phra Sing, Chiang Mai 50200", LON:"98.993100", LAT:"18.787700", website:"", remarks:"Eastern gate of the old city wall" },
      { Id:"6", Layer:"Neighbourhoods", naam:"Nimmanhaemin Road", address:"Suthep, Mueang Chiang Mai 50200", LON:"98.968000", LAT:"18.799600", website:"", remarks:"Cafés and boutiques" }
    ],
    fallbackMeta: {
      "Temples": { description: "Temples (demo data).", source: "Demo data" },
      "Markets": { description: "Markets (demo data).", source: "Demo data" },
      "Old city": { description: "Old city (demo data).", source: "Demo data" },
      "Neighbourhoods": { description: "Neighbourhoods (demo data).", source: "Demo data" }
    }
  },

  // ══ md ═════════════════════════════════════════════════════════════════════
  // The places of mattdiggity.com/food, in the colours of that site
  md: {
    name: "MD in Chiang Mai",
    accentWord: "in",
    tagline: "The food list of mattdiggity.com on a map",
    city: "Chiang Mai",
    center: [18.7883, 98.9853],
    zoom: 13,
    listPosition: "right",
    listStyle: "cards.css",     // file in the folder of this map: archive/md/cards.css
    layerEmoji: {
      "Chef's tables": "👨‍🍳", "Thai": "🌶️", "Noodles & street food": "🍜", "Markets": "🧺", "Japanese": "🍣",
      "Ramen & curry": "🍛", "Italian": "🍝", "French": "🥐", "Spanish": "🥘", "Vietnamese": "🥖", "Indian": "🫓",
      "Middle Eastern": "🧆", "Chinese, Korean & hotpot": "🥟", "Seafood & everything else": "🦐",
      "Burgers & American": "🍔", "Pizza": "🍕", "BBQ": "🍖", "Steak": "🥩", "Breakfast & brunch": "🍳",
      "Hotel brunch buffets": "🥂", "Dinner buffets": "🍽️", "Healthy & vegan": "🥕", "Coffee shops": "☕",
      "Bakeries & desserts": "🍩", "Chocolate": "🍫", "Cocktail bars": "🍸", "Wine bars": "🍷"
    },
    edgeHints: true,
    sheet: {
      id: "1qTjZoG90XcXjN0Tt4pvaWjDoyWG29Dc3d0wpvYBcKB4",
      dataTab: "M_MD",
      layersTab: "L_MD"
    },
    theme: {
      cream: "#fdf4ec",
      warmWhite: "#ffffff",
      accent: "#b3202a",
      accentDark: "#8e2b26",
      gold: "#f3be3c",
      deep: "#2a0d10",
      muted: "#6d4547",
      border: "#efd9c8",
      borderSoft: "#f5e6d9",
      subtle: "#a88a86",
      headerSub: "#cfaeaa",
      disclaimerBg: "#fff2c9",
      disclaimerText: "#6d4547",
      warnBg: "#fff2c9",
      warnBorder: "#efc85a",
      warnText: "#7a4a00",
      popupWarn: "#8e2b26",
      headingWeight: "400"      // Chonburi has one weight
    },
    // 30 fixed layer colours from the maroon, brick, orange and gold family of the site, plus contrast colours
    palette: [
      "#B3202A","#8E2B26","#A8443B","#C2541F","#9A6A00","#7A1F3D","#B0307A","#6C1E38","#4B1B3D","#7A3E9D",
      "#5B4FB0","#1F5FA8","#0B3C7A","#8B4513","#9C6644","#D0453A","#B86B00","#2B2B2B","#6D4547","#8E4A72",
      "#C63B6A","#3F51B5","#5A3825","#A05A2C","#7C5C8A","#506A99","#D2601A","#991B1B","#80601A","#5E6472"
    ],
    fonts: {
      heading: "Chonburi",
      body: "Figtree",
      url: "https://fonts.googleapis.com/css2?family=Chonburi&family=Figtree:wght@400;500;600;700&display=swap"
    },
    info: {
      title: "About this map",
      text: [
        "The places on this map come from the Chiang Mai food list on mattdiggity.com/food. A 💛 marks the favourites of that list.",
        "The map was made by René Smit. Locations and ratings come from Google (17 December 2026)."
      ],
      links: [
        { label: "Source", text: "mattdiggity.com/food", url: "https://mattdiggity.com/food/" },
        { label: "Website", text: "rene-smit.com", url: "https://rene-smit.com" },
        { label: "Portfolio", text: "rcsmit.github.io", url: "https://rcsmit.github.io/" }
      ]
    },
    disclaimer: "Source of the list: mattdiggity.com/food. Opening hours, addresses and ratings may have changed — always verify before visiting.",
    popupWarning: "List: mattdiggity.com/food — please verify",
    storageKey: "md",
    favouritesDefault: false,   // open with all places, not only the favourites
    scores: { quality: false, popularity: true, weight: "auto" },
    showMapStyle: false,
    showStatus: false,
    showFilters: true,
    defaultLayers: "all",
    qr: { enabled: true, url: "https://rcsmit.github.io/citymap/archive/md/" }
  }
};
