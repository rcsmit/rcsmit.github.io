/* version = "20270103-021620"
   Settings of your menu. Change the text between the quotes. Keep the commas and brackets.
   Manual: https://github.com/rcsmit/rcsmit.github.io/blob/master/menu/README.md */
window.MENU_CONFIG = {
  name: "The Little Spoon",

  // Your Google Sheet: paste the ID between the quotes (the long part of the address between /d/ and /edit)
  sheet: { id: "1_BiRJsxGr1Zz0vTgUnRrmTJ_ul7e8-7Ml4BkG-XaTKw" },
  // More restaurants in one sheet? Give each its own menu tab and write the tab name here:
  // sheet: { id: "...", menu: "Name of the tab" },

  // Your logo in this folder, for example "logo.png". "" = the name as text
  logo: "",
  // 1, 2 or 3 photos at the top: files in this folder, for example ["pizza.jpg", "soup.jpg", "cake.jpg"]
  heroPhotos: [],

  // Languages: en, nl, de, th, zh, fr, es, it, ja, ko, ru. The first one is the standard language
  // Languages in the menu. To switch a language off, put // in front of its line.
  languages: [
    "en",    // English: the original menu, keep this first
    "th",    // Thai
    "zh",    // Chinese, simplified (China)
    "zh-TW", // Chinese, traditional (Taiwan, Hong Kong)
    "ms",    // Malay
    "hi",    // Hindi (India)
    "bn",    // Bengali (India)
    "mr",    // Marathi (India)
    "te",    // Telugu (India)
    "ta",    // Tamil (India)
    "gu",    // Gujarati (India)
    "ru",    // Russian
    "ko",    // Korean
    "ja",    // Japanese
    "de",    // German
    "fr",    // French
    "es",    // Spanish
    "it",    // Italian
    "nl",    // Dutch
    "pt",    // Portuguese
    "pl",    // Polish
    "sv",    // Swedish
    "tr",    // Turkish
    "he",    // Hebrew
    "ar",    // Arabic
    "vi",    // Vietnamese
    "id",    // Indonesian
    "lo",    // Lao
    "km",    // Khmer (Cambodia)
    "my",    // Burmese
  ],
  // true = translate with Google Translate what you did not translate in the sheet. Guests see that the first language is binding
  autoTranslate: true,
  // A text can be one text "...", or one text for each language { en: "...", th: "..." }
  intro: { en: "Prices are in euros.", nl: "Prijzen zijn in euro's.", th: "ราคาเป็นเงินยูโร" },
  // Yellow box above the menu, for example "Kitchen closed on Monday". "" = no box
  notice: "",
  allergyLine: { en: "Do you have an allergy? Tell us before you order.", nl: "Heb je een allergie? Vertel het ons voordat je bestelt.", th: "หากแพ้อาหาร กรุณาแจ้งก่อนสั่ง" },
  allergyTitle: "Allergies",          // the title in the tab Info

  // {price} is the number from the sheet. Examples: "{price}", "฿{price}", "€ {price}"
  price: { format: "€{price}", decimals: 2 },

  // Filters. column = the name of a column in the tab Menu. icon: gf, nf, spicy, leaf or check
  filters: [
    { column: "Gluten-free", icon: "gf",    label: { en: "Gluten-free", nl: "Glutenvrij", th: "ไม่มีกลูเตน" } },
    { column: "Vegan",       icon: "leaf",  label: { en: "Vegan", nl: "Vegan", th: "วีแกน" } },
    { column: "Spicy",       icon: "spicy", label: { en: "Spicy", nl: "Pittig", th: "เผ็ด" } }
  ],
  // Extra line below the filter message, about your kitchen. "" = no line
  filterWarning: "",

  // Colours
  theme: {
    background: "#1b1b22",   // page
    surface:    "#282833",   // bars and windows
    accent:     "#ffb454",   // buttons
    onAccent:   "#1b1b22",   // text on buttons
    heading:    "#ffb454",   // titles and prices
    text:       "#ffffff",
    muted:      "#c6c6d0",   // descriptions
    line:       "#55556a",
    alert:      "#ff8d78"    // sold out
  },
  // Letter types from Google Fonts
  fonts: { heading: "Fraunces:wght@700", body: "Figtree:wght@400..700" },
  photoShape: "circle",      // "circle" or "rounded"
  ornament: "none",          // "star" = gold star lines behind large photos

  share: true,               // button with the QR code
  map: "",                   // Google Maps link of your restaurant
  legal: "",                 // link to your legal page

  // Saved copy of the menu (make it with check.html). It shows at once, also when Google Sheets does not work
  snapshot: "menu.json",
  live: true                 // false = use only the saved copy
};
