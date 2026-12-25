/* version = "20261225-130921"
   Settings of your map. Change the text between the quotes. Keep the commas and brackets. */
window.CITYMAP_CONFIG = {
  // Title
  name: "My city map",
  tagline: "My favourite places",

  // Start position of the map: [latitude, longitude]
  center: [48.8566, 2.3522],
  zoom: 12,

  // Your home, guesthouse or hotel on the map (optional). Remove the // and fill in the position.
  // icon: "" = a house pin, or your own picture in this folder: "home.svg" or "home.png"
  // home: { lat: 48.8566, lon: 2.3522, name: "Home", text: "", icon: "", size: 44 },

  // Your Google Sheet: paste the ID between the quotes
  sheet: { id: "PUT_THE_SHEET_ID_HERE", dataTab: "MASTER", layersTab: "LAYERS" },

  // Colours. Change the codes after the "#".
  theme: {
    cream:     "#faf6f0",   // page background
    warmWhite: "#fffdf9",   // sidebar and list background
    accent:    "#c0533a",   // buttons and links
    gold:      "#c9963e",   // special word in the title
    deep:      "#1a1208",   // title bar and text
    muted:     "#6b5c4a",   // second text
    border:    "#e2d9cc"    // lines
  },

  // Colours of the street map (optional). Make them on https://rcsmit.github.io/citymap/mrules.html
  // and paste them here. Without them, the street map is light grey.

  // Your own look for the place list (optional): a CSS file in this folder. "" = the standard look
  listStyle: "",

  // Letter types from Google Fonts
  fonts: { heading: "Playfair Display", body: "Lato" },

  // Give each map its own word here
  storageKey: "mycitymap",

  // Example places. The map shows them only if it cannot read your sheet.
  fallbackData: [
    { Layer: "Example", name: "Example place 1 (connect your sheet)", LAT: "48.8584", LON: "2.2945" },
    { Layer: "Example", name: "Example place 2 (connect your sheet)", LAT: "48.8606", LON: "2.3376" }
  ]
};
