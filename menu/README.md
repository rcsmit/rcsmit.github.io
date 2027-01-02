<!-- version = "20270103-022240" -->
<!-- Written in ASD-STE100 Simplified Technical English -->
# menu: a restaurant menu from a Google Sheet

Guests scan a QR code and see the menu on their phone. You change the menu in a Google Sheet.

- Start page and tools: https://rcsmit.github.io/menu/
- Example: https://rcsmit.github.io/menu/template/
- Files to copy: [template folder](https://github.com/rcsmit/rcsmit.github.io/tree/master/menu/template)

## How it works

```
menu/               the shared engine, one time for all restaurants
  menu.js           search, filters, photos, languages, QR code, password
  menu.css          the look (colours and fonts come from config.js)
  template/         example restaurant to copy
  converter.html    photo -> code for the sheet
  check.html        finds errors in the sheet, makes menu.json
  lock.html         puts a password on config.js
yourrestaurant/     one small folder for each restaurant
  index.html        loads config.js and menu.js
  config.js         name, sheet, colours, languages, filters
  favicon.ico
```

A change in `menu/` changes all menus. Test all menus after such a change.

## Make a new menu

1. Open https://docs.google.com/spreadsheets/d/1_BiRJsxGr1Zz0vTgUnRrmTJ_ul7e8-7Ml4BkG-XaTKw/copy. Make a copy of the sheet.
2. Put your dishes in the tab `Menu`. Put your categories in the tab `Categories`.
3. Click **Share**. Set **General access** to **Anyone with the link**, **Viewer**.
4. Copy the template folder. Give the folder a short name without spaces.
5. Open `config.js`. Change the name, the sheet ID and the colours.
6. Change the title in `index.html`.
7. Delete `menu.json`. It holds the dishes of the example.
8. Open `check.html`. Check your sheet and correct the errors.
9. Download a new `menu.json` from `check.html`. Put it in your folder.
10. Put the folder on your website.
11. Make the QR code on the start page. Scan it with a phone before you print it.

> **WARNING:** All persons with the link can read the sheet. Do not put private data in it.

> **WARNING:** Wrong allergy information can make a guest ill. Fill in the allergy columns only with information from the restaurant. Leave the cell empty if you are not sure.

> **CAUTION:** The printed QR code holds the address of the menu. If the address changes, the printed code does not work. Choose the final address before you print.

## The sheet

Do not rename the tabs or the headers in row 1. The order of the columns is free.

### Tab Menu

| Column | Meaning |
|---|---|
| Show | `yes`, `no` (hidden) or `sold out` (grey) |
| Category | Must be the same as in the tab Categories |
| Item | Name of the dish. Necessary |
| Second name | For example the local name. Optional |
| Description | Ingredients |
| Price, Price 2 | Only a number. No currency sign |
| Price label, Price 2 label | Text for each price, for example `Small` and `Large` |
| Tag | `New` and `Popular` become coloured labels. Other words become plain text. Put `;` between two tags |
| Options | Choices, with `;` between them |
| Photo | Name from the tab Photos, a file name such as `soup.jpg`, or a web address |
| Your filters | One column for each filter, for example `Gluten-free`. Write `yes`, or a condition such as `without croutons` |

### Other tabs

- `Categories`: Category, Group, Intro text. The order of the rows is the order on the website.
- `Photos`: Photo (name) and Code. Make the code with `converter.html`.
- `Info`: Title and Text. These texts are at the bottom of the menu.

> **WARNING:** The texts in the template, also the allergy text, are of an example restaurant. Replace them with your own texts before guests use the menu.

### More restaurants in one sheet

1. Give each restaurant its own menu tab, for example `Goodsouls` and `Downtown`. Use the same columns as in the tab Menu.
2. Add the column `Restaurant` to the tabs `Categories` and `Info`. Write the name of the menu tab in it. An empty cell shows the row at all restaurants.
3. Write the tab name in `config.js`: `sheet: { id: "...", menu: "Downtown" }`.

All restaurants can use all photos in the tab Photos.

> **CAUTION:** All persons with the link can see the menus of all restaurants in the sheet. An editor can change all menus. Use one sheet for each restaurant if the owners are different.

### More languages

The menu has a language button (globe) left of the QR button. Write the languages in `config.js`:

```
languages: [
  "en",    // English: the original menu, keep this first
  "th",    // Thai
  // "he",    // Hebrew: this language is off
],
autoTranslate: true,
```

Each restaurant has its own list. To switch a language off, put `//` in front of its line. To switch it on, remove the `//`.

If `config.js` is locked:

1. Open `https://rcsmit.github.io/menu/lock.html`.
2. Open the locked `config.js` with the password.
3. Change the list.
4. Lock the file again with the password.
5. Put the new `config.js` in the folder of the restaurant on GitHub.

The first language is the original language. Button texts are available in 30 languages:

| Area | Codes |
|---|---|
| Europe and America | `en`, `nl`, `de`, `fr`, `es`, `it`, `pt`, `pl`, `sv`, `ru` |
| India | `hi` (Hindi), `bn` (Bengali), `mr` (Marathi), `te` (Telugu), `ta` (Tamil), `gu` (Gujarati) |
| East Asia | `zh` (simplified Chinese), `zh-TW` (traditional Chinese), `ja`, `ko` |
| Southeast Asia | `th`, `ms` (Malay), `vi`, `id`, `lo`, `km` (Khmer), `my` (Burmese) |
| Middle East | `he` (Hebrew), `ar` (Arabic), `tr` |

The languages of the phone of the guest are at the top of the list. Hebrew and Arabic show from right to left.

While the menu is translated, the guest sees a message.

The menu looks for a translation in this order:

1. The text in the sheet. Add a column with the language code between brackets, for example `Item (th)` or `Description (th)`. This works in the tabs Menu, Categories and Info.
2. The automatic translation of Google Translate, if `autoTranslate` is `true`.
3. The original text.

To correct one wrong translation, write the correct text in the sheet. Leave the other cells empty.

With automatic translation, guests see a message that only the original menu is binding. Below each translated name, the original name stays visible. Thus the staff can read the order. The labels for gluten-free, nut-free, vegan and spicy are in a fixed list. They are not translated automatically.

> **WARNING:** An automatic translation can be wrong, also for nuts and other allergens. Let a native speaker check the texts about allergies.

> **CAUTION:** The automatic translation uses a free Google service without a contract. Google can limit or stop it. The menu then shows the original text. For full control, put all translations in the sheet.

To change a word on a button, use `words`: `words: { fr: { search: "Chercher" } }`. Find all words at the top of `menu.js`.

## Settings in config.js

| Setting | Meaning |
|---|---|
| `languages`, `autoTranslate` | Languages of the menu, and translation with Google Translate |
| `name`, `title` | Name of the restaurant, title of the browser tab |
| `sheet.id` | Long part of the sheet address between `/d/` and `/edit` |
| `logo`, `heroPhotos` | Files in the folder. Use 0, 1, 2 or 3 photos |
| `intro`, `allergyLine`, `notice` | Texts above the menu. `notice` has a box |
| `allergyTitle` | Title of the allergy text in the tab Info |
| `price` | `format: "€{price}"`, `decimals: 2` |
| `filters` | `column`, `icon` (`gf`, `nf`, `spicy`, `leaf`, `check`) and `label` |
| `filterWarning` | Extra line when a filter is on |
| `theme`, `fonts` | Colours and Google Fonts |
| `photoShape`, `ornament` | `circle` or `rounded`, `none` or `star` |
| `share`, `map`, `legal` | QR button, link to Google Maps, link to the legal page |
| `snapshot` | Saved copy of the menu: `menu.json` |
| `live` | `false`: do not use Google Sheets, show only the saved copy |

A text can be one text, or one text for each language: `{ en: "Hello", th: "สวัสดี" }`.

## Busy restaurants

Google Sheets can be slow when many guests open the menu at the same time. Do these steps:

1. Put the photos as files in the folder. Write the file names in the column Photo.
2. Use `snapshot: "menu.json"`.
3. Set `live: false` if the menu changes only some times each month. Then make a new `menu.json` after each change.

## Password

1. Keep a safe copy of the open `config.js`.
2. Open `lock.html`. Choose the file, type a password and click **Lock**.
3. Download the locked `config.js`. Put it in the folder.
4. To change a setting, open the locked file in `lock.html` with the password. Then lock it again.

The logo and photo files stay public. Put the open `config.js` back when the menu is ready for guests.

## Problems

Open the browser console. The messages start with `[Menu]`.

| Message | Cause |
|---|---|
| `timeout` | Google Sheets did not answer in 12 seconds |
| `unreachable` | No internet, or the sheet is not shared |
| `structure` | A tab or a column has a different name |
| `photo` | A photo name or photo code is wrong |
