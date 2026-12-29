<!-- version = "20261230-015236" -->
<!-- Written in ASD-STE100 Simplified Technical English -->
# citymap — reusable curated city map

## Quick start: your own map in 4 steps

**Ready-made files:** [template folder](https://github.com/rcsmit/rcsmit.github.io/tree/master/citymap/template). **Example of the result:** [template map](https://rcsmit.github.io/citymap/template/).

**You do not need to be a computer expert.** You do not install a program. You do not write code. You copy text, paste it and change some words. All four steps are free.

**You cannot break anything for other people.** Your map is in your own account. GitHub keeps the old versions of your files. Thus, you can go back if you make a mistake.

### Step 1. Make a GitHub account

GitHub is the place where your map lives.

1. Go to `https://github.com/signup`.
2. Follow the instructions on the screen.

More help: [Open an account](#1-open-an-account).

### Step 2. Make your website (GitHub Pages)

1. Click **+** → **New repository**.
2. Type the name `yourname.github.io`. Use your own user name.
3. Select **Public**, set **Add a README** to on and click **Create repository**.
4. Click **Settings** → **Pages**.
5. Select **Deploy from a branch**, then `main` and `/ (root)`. Click **Save**.

More help: [Make a repository](#2-make-a-repository) and [Enable GitHub Pages](#5-enable-github-pages).

### Step 3. Make your Google Sheet

The sheet is your list of places. You change your map by changing this list.

1. Go to `https://sheets.new`.
2. Give the tab at the bottom the name `MASTER`.
3. In the first row, type these words, each in its own cell: `Layer`, `name`, `LAT`, `LON`, `website`, `remarks`.
4. Add one place on each row. In `Layer`, type the group (for example `Coffee`).
5. In `name`, paste the Google Maps link of the place. Copy it from the address bar of your browser. It starts with `https://www.google.com/maps/place/`. The map finds the name and the position. You can leave `LAT` and `LON` empty.
6. Click **Share**. Set **General access** to **Anyone with the link** → **Viewer**.

> ⚠ **WARNING:** All persons can read this sheet. Do not put private data in it.

### Step 4. Connect the sheet to your map

1. Choose a short name for your map, for example the name of your city. Use lower case letters and no spaces. The steps below call it `yourcity`.
2. Open the [template folder](https://github.com/rcsmit/rcsmit.github.io/tree/master/citymap/template). Click each of the three files, then click **Download raw file** (↓).
3. Make a folder with the name `yourcity` on your computer. Put the three files in it.
4. In your repository, click **Add file** → **Upload files**. Drag the folder into the window. Click **Commit changes**.
5. On GitHub, open `yourcity/config.js` and click the pencil icon. Paste the ID of your sheet. The ID is the long part of the sheet address between `/d/` and `/edit`. Click **Commit changes…**.
6. Wait some minutes. Then open `https://yourname.github.io/yourcity/`.

**Your map is ready.** 🎉 To add a place later, add a row to your sheet. Then load the map again.

**Do you want help?** [Add Rene as collaborator](#6-add-rene-as-collaborator).

## How citymap works

citymap is the shared engine for maps such as `rcsmit.github.io/rome/`. All cities use one engine and one settings file. Each city has a small `index.html` file.

```
citymap/          <- publish once (for example rcsmit.github.io/citymap/)
  citymap.js      generic code
  basemap-svg.js  street map as vector shapes, for the SVG export
  citymap.css     generic styles (colours and fonts are CSS variables)
  template/       ready-made files for a new user: index.html, config.js, favicon.ico
  mrules.html     page that makes the colours of the street map (mapColors)
  password.html   page that makes the hash for a password
  config.js       settings of ALL cities: window.CITYMAP_CITIES = { _all: {...}, rome: {...}, berlin: {...} }
rome/index.html   <- one folder for each city: title, favicon and the three script tags below
paris/index.html
```

The `index.html` file of a city gives only the name of the city:
```html
<script>window.CITYMAP_CITY = "rome";</script>
<script src="../citymap/config.js"></script>
<script src="../citymap/citymap.js"></script>
```
If you do not set `CITYMAP_CITY`, the engine uses the folder name (`/rome/` → `rome`). Upper case and lower case are the same.

The engine applies the settings in this sequence. A later setting replaces an earlier setting:

1. The defaults in `citymap.js`.
2. The `_all` block in `config.js`. All cities use this block.
3. The block of the city in `config.js`.
4. A `window.CITYMAP_CONFIG` block in the `index.html` file of the city. This block is not necessary.
5. The URL parameters (for example `?filters=1`).

The engine merges objects (for example `theme`, `scores` and `strings`) key by key. The engine replaces lists (`palette`, `fallbackData`) fully.

⚠ **CAUTION:** All cities use the same `config.js` file. One typing error (for example, a missing comma or bracket) stops **all** city maps. After you change the file, examine the browser console. If a city is not in `config.js`, the map shows an error message. The message gives the name of the missing block.

## Add a new city

In the steps below, two names are placeholders. Replace them with your own names:

- `original` is the folder of a city map that operates correctly (for example `rome`). You copy from this city.
- `new_place` is the folder of the new city (for example `paris`). Use lower case letters, digits and hyphens. This name is also in the URL: `rcsmit.github.io/new_place/`.

The name of the city block in `config.js` must be the same as the folder name.

1. Open `citymap/config.js`. Copy the block of `original` (for example `rome: {…},`).
2. Change the name of the copied block to `new_place` (for example `paris: {…},`).
3. In the new block, change these keys: `name`, `city`, `tagline`, `center`, `sheet`, `theme`, `disclaimer`, `popupWarning` and `storageKey`. Also change `mapColors` (refer to [Map colours](#map-colours)). If you do not want own colours, remove `mapColors` and `defaultBasemap`.
4. Remove `fallbackData` and `fallbackMeta`. As an alternative, replace them with demonstration rows for the new city.
5. Copy `original/index.html` to `new_place/index.html` (for example `rome/index.html` to `paris/index.html`).
6. In `new_place/index.html`, change `<title>`, the description and `CITYMAP_CITY` (set it to `"new_place"`).
7. Add a `favicon.ico` file to the `new_place` folder.
8. Publish the files.

The script tag `../citymap/citymap.js` operates only if `citymap/` and the city folders are in the same parent folder on the same GitHub Pages domain (`rcsmit.github.io`). If the folders are in different locations, use the full URL `https://rcsmit.github.io/citymap/citymap.js`.

## Your own GitHub account

Use this procedure if a map must be on your own GitHub account. You keep the files of your map. The engine stays on `rcsmit.github.io/citymap/`. In this manual, "Rene" is the GitHub user `rcsmit`.

In the steps below, three names are placeholders:

- `yourname` is your GitHub user name.
- `yourcity` is the short name of your map (for example `paris` or `rome`). It is the name of the folder.
- `orgname` is the name of your organization (only for the method with the role **Admin**).

GitHub can change the names of its buttons.

### 1. Open an account

1. Go to `https://github.com/signup`.
2. Type your e-mail address, a password and a user name. The user name is also in the URL of your map.
3. Do the check that GitHub shows.
4. Type the code that GitHub sends to your e-mail address.
5. Sign in.
6. If GitHub asks for two-factor authentication, set it. Keep the recovery codes in a safe place.

A free account is sufficient.

### 2. Make a repository

A repository is a folder on GitHub that contains your files.

1. Click **+** at the top right.
2. Click **New repository**.
3. For **Repository name**, type `yourname.github.io`. Use your own user name.
4. Select **Public**.
5. Set **Add a README** to on.
6. Click **Create repository**.

> ⚠ **WARNING: A public repository is visible to all persons.** Do not put passwords, keys or private data in it. A file that you delete stays in the history.

You can use a different repository name (for example `maps`). The URL of the map then contains that name.

### 3. Make the files of your map

Your map needs two files in the folder `yourcity`. The [template folder](https://github.com/rcsmit/rcsmit.github.io/tree/master/citymap/template) has these files and a `favicon.ico`. You can also copy the text below.

| File | What it does | Do you change it? |
|---|---|---|
| `index.html` | Opens the map. | Only the title. |
| `config.js` | Contains your settings: name, sheet, start position and **colours**. | Yes. |

You do not copy the engine files. Each map has its own `config.js`. You do not use the `config.js` file of Rene.

**File `yourcity/index.html`**

1. In the repository, click **Add file** → **Create new file**.
2. In the name box, type `yourcity/index.html`. The `/` makes the folder.
3. Paste the text below. Change the title.
4. Click **Commit changes…**, then click **Commit changes**.

```html
<!DOCTYPE html>
<!-- version = "20261217-133600" -->
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Paris map</title>
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
<script src="config.js"></script>
<script src="https://rcsmit.github.io/citymap/citymap.js"></script>
</body>
</html>
```

**File `yourcity/config.js`**

1. Open the folder `yourcity`. Click **Add file** → **Create new file**.
2. In the name box, type `config.js`.
3. Paste the text below.
4. Change `name`, `tagline`, `center`, `id` and `storageKey`.
5. Click **Commit changes…**, then click **Commit changes**.

```js
/* version = "20261217-133600" */
window.CITYMAP_CONFIG = {
  // Title
  name: "My Paris map",
  tagline: "My favourite places",

  // Start position of the map: [latitude, longitude]
  center: [48.8566, 2.3522],
  zoom: 12,

  // Your Google Sheet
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

  // Letter types from Google Fonts
  fonts: { heading: "Playfair Display", body: "Lato" },

  storageKey: "paris"
};
```

**To change a colour:** Search for "color picker" in Google. Select a colour. Copy its code (for example `#2f6fb0`) into `config.js`.

**To change the colours of the street map:** The colours in `theme` change the sidebar, the buttons and the list. For land, water and roads, refer to [Map colours](#map-colours).

To get the start position, right-click the city in Google Maps. Then click the two numbers to copy them.

`citymap.js` gets `citymap.css` from its own folder. You do not add a link to the style file. For all other settings, refer to **Configuration keys**.

**CAUTION:** A missing comma or bracket in `config.js` stops your map. If the map does not open, compare your file with the text above.

**CAUTION:** Your map uses the engine of Rene. A change in the engine also changes your map.

**Password:** If you use a password, put `passwordHash: "…",` in your `config.js`. Do not put a second `window.CITYMAP_CONFIG` block in `index.html`.

### 4. Put files from your computer on GitHub

Use this procedure to add `favicon.ico`, or other files that are on your computer.

1. In the repository, open the folder `yourcity`.
2. Click **Add file** → **Upload files**.
3. Drag the files into the window. You can also drag a full folder.
4. Click **Commit changes**.

You can copy `favicon.ico` from `https://rcsmit.github.io/citymap/favicon.ico`.

To change a file later, open the file, click the pencil icon, make the change and click **Commit changes…**.

### 5. Enable GitHub Pages

GitHub Pages publishes the files of the repository as a website.

1. In the repository, click **Settings**.
2. In the left menu, click **Pages**.
3. Below **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Below **Branch**, select `main` and `/ (root)`.
5. Click **Save**.
6. Wait. The first publication can take 10 minutes.
7. Open the address of your map.

| Repository name | Address of the map |
|---|---|
| `yourname.github.io` | `https://yourname.github.io/yourcity/` |
| `maps` | `https://yourname.github.io/maps/yourcity/` |

If the page shows error 404, do these checks:

- The repository is **Public**.
- The file name is `index.html`, in lower case.
- The **Actions** tab shows a green check mark for the last publication.

### 6. Add Rene as collaborator

A collaborator can read and change the files. A collaborator cannot change the settings of the repository (for example Pages). There is no role "sub-admin" for a repository of a personal account.

1. In the repository, click **Settings**.
2. In the left menu, click **Collaborators**.
3. Click **Add people**. GitHub can ask for your password.
4. Type `rcsmit`.
5. Select `rcsmit` and click **Add … to this repository**.
6. Tell Rene. He must accept the invitation before it expires (7 days).

To remove the access later, click **Remove** adjacent to his name on the same page.

### 7. Give Rene the role Admin (optional)

Use this method if Rene must also manage the settings (for example Pages). The repository must then be in a free **organization**. An organization is a shared account.

1. Click your picture at the top right.
2. Click **Your organizations** → **New organization**.
3. Select the **Free** plan.
4. Type the name `orgname` and your e-mail address. Complete the form.
5. Make the repository in the organization: at **Owner**, select `orgname`. Give it the name `orgname.github.io`.
6. If the repository exists already, move it: **Settings** → **General** → **Transfer ownership**. Then change its name to `orgname.github.io`.
7. In the repository, click **Settings** → **Collaborators and teams**.
8. Click **Add people** and select `rcsmit`.
9. Select the role **Admin**.
10. Tell Rene to accept the invitation.

The address of the map is then `https://orgname.github.io/yourcity/`.

**CAUTION:** A person with the role **Admin** can change all settings of the repository. He can also delete the repository, if the organization permits this.

### Private sheet

If your map uses the AWS Lambda function, add `https://yourname.github.io` (or `https://orgname.github.io`) to `ALLOWED_ORIGINS`.

## Google Sheet

Share the sheet with the setting **Anyone with the link → Viewer**.

> ⚠ **WARNING: The sheet is public.** The address of the sheet is in the code of the map (`config.js`). All persons can see this code in their browser. Thus, all persons can open the sheet. They can read, copy and use **all** data in the sheet. This includes all tabs and all columns, also the columns and tabs that the map does not use (for example a `…_posts` tab). They cannot change the data. **Do not put private data in this sheet.** Do not put personal telephone numbers, e-mail addresses, passwords or private notes in the sheet.

### Private sheet with AWS Lambda (optional)

You can keep the sheet **Restricted** (not public). Then an AWS Lambda function reads the sheet with a Google service account and sends the tabs to the map as CSV. Set `sheet.proxy` to the function URL and remove `sheet.id`:

```js
sheet: { proxy: "https://abc123xyz.lambda-url.eu-central-1.on.aws/", dataTab: "M_ROME", layersTab: "L_ROME" },
```

- The engine reads each tab from `<proxy>?tab=<tab name>`.
- The Lambda function sends only the tabs in `ALLOWED_TABS`, removes the columns in `HIDE_COLUMNS` and answers only to the sites in `ALLOWED_ORIGINS`.
- The step-by-step manual is [aws-lambda-guide.html](aws-lambda-guide.html) (online: `https://rcsmit.github.io/citymap/aws-lambda-guide.html`). The Lambda code is in [aws-lambda/index.mjs](aws-lambda/index.mjs).

> ⚠ **WARNING:** This protects the sheet "more or less". The sheet, the other tabs and the hidden columns are private. But the data that the map shows is still public: all visitors can see it, and a person with a tool such as `curl` can get the CSV of an allowed tab.

> **CAUTION:** Make the sheet Restricted only after **all** maps that use the sheet have `sheet.proxy`. A map that still uses `sheet.id` stops.

### Tabs and columns

- **Tab `MASTER`:** You can change the name of this tab. The columns are `Id`, `Layer`, `name`, `address`, `LON`, `LAT`, `website` and `remarks`. The column `naam` also works in place of `name`. If your sheet uses other column names, set them in `fields`.
- **Column `Status`:** This column is not necessary. You can change its name with `fields.status`. If you set `showStatus: true` and the column has data, the sidebar shows a **Status** list. The default value is `ALL`. The list filters the places and the layers. Use `?status=Open` to select a value at start.
- **Column `Region`:** This column is not necessary. You can change its name with `fields.region`. Upper case and lower case in the header are the same.
  - The **Region** list is in the **Filters** panel. Thus, the list shows only if `showFilters` is on. If the panel is off, there is no region filter, and the engine does not use `?region=`.
  - The list shows the regions of the places in the active layers, with the number of places for each region.
  - If these places have no region, the list does not show.
  - If the selected region is not in the active layers, the list goes back to `ALL`.
  - If you select a region, the map does not show places that have no region.
  - Use `?region=North` to select a value at start.
- **Column `Sublayer`:** This column is not necessary. You can change its name with `fields.sublayer`. Upper case and lower case in the header are the same. This column divides a layer into sublayers (for example `Temples` → `Top`, `Old City`, `Outside Moat`, `4 km+`). Refer to **Layers and sublayers** below. Sheets without this column operate as before.
- **Tab `LAYERS`:** This tab is not necessary. The columns are `Layer`, `Sublayer` (not necessary), `Description` and `Source`. The map shows the description as a tooltip and above each table.
  - A row with an empty `Sublayer` cell gives the description of the layer.
  - A row with a `Sublayer` value gives the description of that sublayer.
  - If a sublayer has no row, the place list shows the description of its layer.
  - Two more columns are not necessary: `in_use` and `visible_default`. Their values can be TRUE/FALSE, 1/0, ja/nee or a checkbox.
    - `in_use` = FALSE: The engine does not use the layer (layer row) or the sublayer (sublayer row). The map shows no markers for it. It is not in the sidebar and not in the list. An empty cell means "in use".
    - `visible_default` = TRUE: The layer is on when the page opens. The engine uses this column only if `defaultLayers` is **not** set in `config.js` or `index.html`. A `defaultLayers` setting always has priority. An empty sublayer cell gets the value of its layer row.
  - The column `emoji` is also not necessary. It gives the emoji of the layer or the sublayer. The list style `cards.css` shows it.

### Data rules

- **Incorrect coordinates:** A latitude must be between −90 and +90. A longitude must be between −180 and +180. If a place has incorrect coordinates, the place stays in the list but has no marker. The browser console shows these places in a table.
- **Google Maps link in `name`:** You can paste a Google Maps place link (`https://www.google.com/maps/place/…`) in the `name` cell. The map then:
  - shows the name of the place.
  - gets the LAT and LON from the link, if those cells are empty.
  - makes the "Google Maps" link from the coordinates and the name (`…/maps/search/?api=1&query=<lat>,<lon>+<name>`).

  The engine cannot read short `maps.app.goo.gl` links.
- **`address` and `website`:** These columns are not necessary. The marker popup shows them. The bottom table shows the name, the distance and the action icons. The remarks are on a full-width line below the name. If no row has an address, the printed legend does not show the address column.
- **`Id`:** This column is not necessary. Click a place name (or 📍) in the bottom table to zoom to the marker and open its popup. This operates for all rows with coordinates, also rows without an `Id`. If one or more rows have an `Id`, the table shows a narrow `#` column.
- **Distance:** The table has a narrow **km** column. The browser calculates the distance (haversine formula). If the visitor used the "My location" button, the distance is from the position of the visitor. If not, the distance is from `distanceCenter`, the home (`home`) or the city centre (`center`). The engine uses the first one that has a value. You do not add a column to the sheet for this.
- **`rating` and `reviews`:** These columns are not necessary. You can change their names with `fields.rating` and `fields.reviews`.
  - The engine also knows headers such as `Google rating`, `rating_count`, `Number of reviews` and `Reviews count`. Upper case, lower case, spaces and underscores are the same.
  - The table shows a narrow **★** column and **Rev.** column only if the sheet has data in them.
  - A rating can have a comma (`4,6`).
  - A number of reviews can be `1234`, `1.234`, `1,234` or `1.2k`.
  - The column `rating_date` (`fields.ratingDate`) is not necessary. If you put the mouse on the rating or the number of reviews, the map shows the date ("… — as of 2026-11-20").
- **Quality and popularity:** The browser calculates these values. You do not add data to the sheet for this.
  - To add a **Q** column, a **P** column or both, set `scores: { quality: true, popularity: true, weight: 50 }` in the city block in `config.js`. This also adds sort options.
  - If this key is not set, both columns are off.
  - The columns need the rating column and the reviews column. The engine calculates them for each layer.
  - **Q** = (n × rating + weight × layer average) / (n + weight). This is the rating, corrected for places with few reviews.
  - **P** = Q × log10(n + 1). The engine scales P so that the best place in each layer has the value 100.
  - `weight` (default 50) is the number of reviews that a place must have before its own rating has 50% of the effect.
  - `weight` can also be `'auto'`. Then it is the median number of reviews in each layer.
  - You can also set `weight` for each layer: `weight: { default: 50, Coffee: 20, Temples: 'auto' }`. Use the layer names from the sheet. Layers that are not in the list use `default`.
- **Sort:** Click a column header (`#`, Name, km, ★, Rev.) to sort the places in each layer. Click again to sort in the opposite direction. Click a third time to go back to the sequence of the sheet. Empty values are always at the end. In the list on the right side (`listPosition: "right"`), a **Sort** list does the same. The distance, rating and reviews are below each name.

## Layers and sublayers

- **Data:** Put a value in `Sublayer` for the points of a layer that you want to divide. In a layer with sublayers, the engine puts points with an empty `Sublayer` cell in the group **Other** (string `sublayerOther`).
- **Sidebar:** The sidebar has one row for each layer.
  - A layer with sublayers has a ▸ button. Click this button to show its sublayers.
  - The checkbox of the layer sets all its sublayers on or off. If only some sublayers are on, the checkbox shows `–`.
  - When the page opens, the sidebar shows the sublayers of layers that are partly on. To show the sublayers of all layers, set `expandSublayers: true`.
- **Colours:** Each layer gets the next colour of the palette, as before. Its first sublayer has the same colour.
  - With `sublayerColors: "shades"`, the other sublayers get lighter and darker shades of that colour.
  - With `sublayerColors: "palette"`, each sublayer gets its own colour from the palette.
  - In `layerColors`, you can set a fixed colour for `"Temples"` or for `"Temples/Top"`.
- **Names:** The place list, the popups, the printed legend and the SVG export show a sublayer as `Temples › Top`.
- **Scores:** The engine calculates the Q and P scores for each sublayer. In `scores.weight`, you can use `"Temples/Top"` or `"Temples"`. `"Temples"` applies to all its sublayers.
- **Deeplinks and `defaultLayers`:** `Temples` is the full layer. `Temples/Top` is one sublayer. Example: `?layer=Temples/Top,Yoga%20%26%20Sport`.
  - If all sublayers of a layer are on, the address bar shows only the layer name.
  - If you use a number, for example `defaultLayers: 4`, the first 4 layers and all their sublayers are on.

## Configuration keys

Set these keys in `config.js`. Only `center` and `sheet.id` (or `sheet.proxy`) are necessary.

| Key | Default | Function |
|---|---|---|
| `name`, `accentWord`, `tagline`, `documentTitle` | `"City map"` | Title of the sidebar. `accentWord` is the word in the title that shows in italic gold. |
| `city` | `name` | Name of the city for the 🔍 Google Maps search in the table (`<place> <city>`). Example: `"Chiang Mai"`. |
| `center`, `zoom`, `maxZoom` | – / 12 / 19 | Map view at start. `center` is `[lat, lon]`. |
| `sheet` | `{id, proxy:"", dataTab:"MASTER", layersTab:"LAYERS"}` | The Google Sheet. `proxy`: URL of a private-sheet proxy (AWS Lambda). If set, the engine does not use `id`. Refer to **Private sheet with AWS Lambda**. |
| `fields`, `metaFields` | refer to the engine | Column names in the two tabs. |
| `theme` | CSS defaults | `cream, warmWhite, accent, accentDark, gold, deep, muted, border, borderSoft, subtle, headerSub, disclaimerBg, disclaimerText, warnBg, warnBorder, warnText, popupWarn`. If you do not set `accentDark`, the engine calculates it from `accent`. |
| `fonts` | Playfair Display / Lato | `{heading, body, url}`. Use Google Fonts family names or a full `url`. |
| `palette`, `layerColors` | 30 fixed colours | `palette`: the colours for the layers, in the sequence of the sheet. `layerColors`: a fixed colour for a layer name or for `"Layer/Sublayer"`. |
| `sublayerColors` | `"shades"` | `"shades"`: sublayers get shades of the colour of their layer. `"palette"`: each sublayer gets its own colour from the palette. |
| `expandSublayers` | `false` | `true`: when the page opens, the sidebar shows the sublayers of all layers. |
| `disclaimer`, `popupWarning` | empty | `disclaimer`: text at the bottom of the sidebar. `popupWarning`: line at the bottom of each popup. If the value is empty, the map does not show the text. |
| `favourite` | `null` | `{ field: "favourite", match: "", mark: "💛", title: "Favourite" }`: a mark after the name (in the list, the popup and the map label). `match: ""`: the cell must be TRUE, 1, yes or x (checkbox column). Other values: the cell must contain the `match` text. |
| `logo` | `''` | An image in the sidebar header, in place of the title. Use `"logo.jpg"` or `{ src, alt, height: 150, round: true, inset: 0, href }`. |
| `startBounds` | `null` | `[[south, west], [north, east]]`: the map opens on this area, not on all places. The "Show all" button also goes back to this area. A `?layer=` link continues to show all its places. |
| `edgeHints` | `false` | `true`: the map shows small arrows with a number at its edges (↑ ↗ → … ↖). The arrows show places of the active layers that are outside the view. Click an arrow to zoom out until these places show. In `config.js`, the block `_all` sets this to `true` for all maps. |
| `fields.instagram`, `instagramEmbed` | `instagram_url`, `'desktop'` | Column with the link to the reel or post. The popup shows the reel with `'desktop'`, `'always'` or `'never'`. Telephones always show the link. |
| `remarksLines` | `0` | More than 0: the place list shows this maximum number of lines of the remarks. Click to show all lines. |
| `printButton` | `true` | Shows the "Print map" button. |
| `listStyle` | `''` | A different look for the place list: a CSS file in the folder of the map, for example `"cards.css"`. Empty: the standard look. Refer to [List styles](#list-styles). |
| `layerEmoji` | `{}` | An emoji for a layer or for `"Layer/Sublayer"`. Example: `{ "Thai": "🌶️" }`. The list style `cards.css` shows it. It has priority over the column `emoji`. |
| `stylesheet` | `''` | One or more extra CSS files for this map. The engine loads them after `citymap.css` and after the list style (path from the page). Put only the differences in these files. Put colours in `theme`. |
| `defaultLayers` | `4` | The layers that are on when the page opens. Use a number (the first N layers), a list of `"Layer"` or `"Layer/Sublayer"` names, or `"all"`. |
| `showMapStyle` | `false` | `true`: shows the **Map style** list. The browser keeps the choice of the visitor. `false`: the map always uses `defaultBasemap`. |
| `showStatus` | `false` | `true`: shows the **Status** list. The `Status` column must have data. `false`: there is no status filter, and the engine does not use `?status=`. |
| `showFilters` | `false` | `true`: adds a **Filters** panel below the layers. Refer to **Filters panel** below. |
| `storageKey` | `"citymap"` | Prefix for the saved basemap choice. Use a different prefix for each city. |
| `defaultBasemap` | `"positron"` | `positron, dark, bright, liberty, fiord, positron_nolabels, dark_nolabels`. Use `city` for the colours in `mapColors`. |
| `mapColors` | `null` | Your own colours for the street map. This adds the map style `city`. The other styles stay available. For the keys and the page that makes them, refer to [Map colours](#map-colours). |
| `clusterMaxRadius`, `clusterDisableAtZoom` | 60 / 13 | Settings for marker clusters. |
| `scores` | `{quality:false, popularity:false, weight:50}` | Calculated Q and P columns for each layer. Refer to **Data rules** above. |
| `showNames` | `false` | Start value of the "Show names on map" switch. Refer to **Names on the map** below. |
| `locate` | `true` | Shows the "My location" button below the zoom control. Refer to **My location** below. `false`: removes the button. |
| `resetView` | `true` | Shows the "Show all" button below the location button. The button zooms back to the start view (all places of the active layers). `false`: removes the button. |
| `qr` | `{enabled:false, url:""}` | `enabled:true`: adds a "QR code" button (window with SVG download) and a QR code on the printed map. The QR code contains `url` (or the current page address) and the active `?layer=` selection. |
| `home` | `null` | Marks a home, guesthouse or hotel on the map. Refer to **Home on the map** below. |
| `distanceCenter` | the home, or `center` | `[lat, lon]`: the point for the km column, if the visitor did not use "My location". |
| `listPosition` | `"bottom"` | `"bottom"`: the place list is below the map. `"right"`: the place list is a third column. Each place shows its name, the 🔍 and 📍 icons and the description on a separate line. Telephones always show the list at the bottom. |
| `allMapsLink` | `{url:"https://rcsmit.github.io/citymap/", text:"ALL CITYMAPS"}` | Banner link below the QR button and the print button. `url:""`: removes the link. |
| `svgExport` | `true` | Shows the "⬇ SVG export" button. Refer to **SVG export** below. |
| `svgStreetMap` | `true` | Shows the "⬇ SVG + street map" button. It operates only if `svgExport` is also `true`. |
| `referencePoints` | `{name:"Reference points", points:[]}` | An extra SVG layer with crosses. Use it to align the export on a base map. Example: `{name:"Moat corners", points:[{name:"NE – Si Phum", lat:18.7952, lon:98.99362}, …]}`. The map does not show these points. |
| `fallbackData`, `fallbackMeta` | none | Rows and descriptions that the engine uses if it cannot get the sheet. |
| `strings` | English | All texts of the interface. Example for a Dutch map: `placesCount: "{n} plaatsen"` or `loadingMap: "Kaart laden…"`. |

### Map colours

You can give the street map its own colours: land, water, roads, parks, buildings and names. The page **[Citymap colours](https://rcsmit.github.io/citymap/mrules.html)** makes the settings for you.

1. Open `https://rcsmit.github.io/citymap/mrules.html`.
2. Select a start in the list **Start from**:
   - one of the maps in `config.js`, or
   - a Maperitive rules file from GitHub.

   As an alternative, open your own `config.js` or `.mrules` file. You can also paste a `mapColors` block.
3. Select a city in **Preview city**. The map shows the result.
4. Click a colour to change it. Select **hide** to remove a part from the map.
5. Type a name in **Name in the "Map style" list**.
6. Click **Copy settings**.
7. In `config.js`, remove the old `mapColors`, `defaultBasemap` and `showMapStyle` lines of your map.
8. Paste the new lines in the block of your map.
9. Publish `config.js`.

The page does not save your work. It does not change `config.js`.

Example:

```js
mapColors: {
  label: "Berlin colours",
  land: "#f0efec", water: "#a9b9c6", roads: "#d9d8d3", mainRoads: "#f3d65c",
  parks: "#e5e3dc", buildings: "none",
  labels: "#33373e"
},
defaultBasemap: "city",
showMapStyle: true,
```

| Key | Part of the map | If you do not set it |
|---|---|---|
| `label` | Name in the **Map style** list | `City colours` |
| `land` | Background | light grey style |
| `water` | Sea, lakes and rivers | light grey style |
| `roads` | Small roads | light grey style |
| `mainRoads` | Main roads | same as `roads` |
| `mainRoadEdges` | Edges of main roads | same as `mainRoads` |
| `motorways` | Motorways | same as `mainRoads` |
| `motorwayEdges` | Edges of motorways | same as `motorways` |
| `paths` | Footpaths and cycle paths | same as `roads` |
| `rail` | Railways | same as `roads` |
| `airport` | Runways and taxiways | runways: same as `roads`; surfaces: same as `parks` |
| `borders` | Borders | light grey style |
| `parks` | Parks | light grey style |
| `forest` | Forests | same as `parks` |
| `residential` | Residential areas | same as `land` |
| `buildings` | Buildings | light grey style |
| `labels` | Names of streets and places | light grey style |
| `waterLabels` | Names on water | same as `labels` |
| `labelHalo` | Width in pixels of the light edge around names. Use 2 or more if the roads are dark | light grey style |

- The value `"none"` hides a part.
- `theme` and `mapColors` are different. `theme` changes the sidebar, the buttons and the list. `mapColors` changes the street map.
- With `showMapStyle: true`, visitors can also select the other map styles. With `showMapStyle: false`, the map always uses `defaultBasemap`.
- Small names and road numbers show only when you zoom in.
- To open one map directly, add its name: `mrules.html?city=berlin`. For a rules file, use `mrules.html?rules=kingrama`.

**Maperitive rules:** The page uses only the colours. It does not use line widths, dashes, hatches, icons, fonts and zoom levels. If the rules draw a part two times, the page uses the last colour.

### List styles

The standard look of the place list is in `citymap/citymap.css`. All maps use it. A map can have a different look. That look is one CSS file in the folder of that map.

| File | Look |
|---|---|
| `citymap/citymap.css` | Standard: a tinted block for each layer. |
| `citymap/archive/kloe/minimal.css` | No blocks. Thin lines, and a short dash before each place. |
| `gth/guide.css` | Thin lines and serif names, as in `minimal.css`. It also changes the popups. |
| `citymap/archive/md/cards.css` | A drawn banner with an emoji for each layer, and a card for each place. |

**To give a map its own look:**

1. Copy `minimal.css` or `cards.css` to the folder of the map. You can give the copy a new name, for example `magazine.css`. Use only small letters, digits, `-` and `_`.
2. If you change the name, also change `.ls-minimal` to `.ls-magazine` in the file. The class is always `ls-` and the file name.
3. Change the rules.
4. Test the file. Add `?liststyle=magazine` to the address of the map. This does not change the map for other visitors.
5. Put `listStyle: "magazine.css",` in the block of the city in `config.js`.

You do not change `citymap.js`. If the file does not exist, the map uses the standard look, and the browser console shows a warning.

**Rules for a list style:**

- Start each rule with `.ls-<name>`.
- Use the colours and the fonts of the map: `var(--accent)`, `var(--deep)`, `var(--font-heading)`. Then the style is correct for all maps.
- Each key in `theme` becomes a CSS variable. Example: `favBg: "#fff2c9"` becomes `--fav-bg`.
- Telephones show a table below the map. Also examine the style on a telephone.

The engine always writes the same HTML. You can use these names:

| Name | Part |
|---|---|
| `.layer-group` | One layer. It has `data-layer` (name), `data-tone` (0 to 4) and `--lc` (colour of the layer) |
| `.table-section-title` | Header of the layer |
| `.ts-name`, `.ts-dot`, `.ts-count` | Name, colour dot and number of places |
| `.ts-summary` | Text such as "12 places, 3 favourites" (hidden in the standard look) |
| `.ts-emoji` | Emoji of the layer (hidden in the standard look) |
| `.ts-meta`, `.ts-source` | Description and source |
| `.poi`, `.poi.is-fav` | One place, one favourite place |
| `.popup-body`, `.popup-name`, `.popup-meta`, `.popup-remark`, `.popup-link`, `.popup-warn`, `.popup-cat` | Popup of a place. `--lc` is the colour of the layer. `.popup-meta` (distance and rating) is hidden in the standard look |
| `.pl-ico` | Icon in a popup link |
| `.poi-name`, `.poi-icons`, `.poi-meta`, `.poi-desc` | Name, buttons, distance and rating, description |

**CAUTION:** Do not change these names in `citymap.js`. All list styles use them.

### Filters panel

- When the page opens, the panel is closed. If a filter is set, the panel shows "n active".
- The panel has rows for the minimum and maximum Google rating and for the minimum and maximum number of reviews. Each row shows only if the sheet has that column. The panel also has the **Region** list.
- An empty box means "no limit".
- If you set a limit on a value, the map does not show places that have no value for it.
- If the panel has no rows, the panel does not show.
- Click **Clear filters** to remove all filters.
- `?filters=1` or `?filters=0` in the address has priority over the `showFilters` setting. The QR code keeps this parameter.

### Names on the map

- The browser keeps the choice of the visitor.
- Two names do not overlap. Each name goes to the first free position: right, left, above or below its dot.
- If there is no free position, the name does not show until you zoom in. Put the mouse on the dot to show the name.
- If there is not sufficient space, earlier layers and earlier sheet rows have priority.

### My location

- The browser asks for the position only when you push the button.
- The map shows the position as a blue diamond that pulses, with a circle for the accuracy. The button is at the top right, adjacent to the zoom buttons.
- The engine does not keep or track the position.
- The button needs https. GitHub Pages uses https.

### Home on the map

`home` puts one icon on the map. The icon is not part of a layer, thus it always shows. It also shows on the printed map.

CAUTION: `config.js` is public. Everybody can see the position. Do not use the exact position of a private address.

1. Open Google Maps. Push and hold (or right-click) the position. Copy the two numbers.
2. Add this line to the block of the city in `config.js`:

```js
home: { lat: 39.7551, lon: 2.9013, name: "Home", text: "Ring the bell", icon: "home.png", size: 44 },
```

3. For your own icon, put the SVG or PNG file in the folder of the map (adjacent to `index.html`).

| Key | Default | Function |
|---|---|---|
| `lat`, `lon` | – | The position. These two keys are necessary. |
| `name` | `"Home"` | Name in the popup. |
| `text` | empty | Extra text in the popup. |
| `icon` | empty | File name or URL of an SVG or PNG. If it is empty, or if the file is missing, the map shows the built-in house pin. |
| `size` | `44` | Height of the icon in pixels. |
| `color` | `theme.accent` | Colour of the built-in house pin. |
| `anchor` | `"bottom"` | The part of your icon that is on the position: `"bottom"` (pin) or `"center"` (round icon). |
| `link` | `true` | Shows a Google Maps link in the popup. `false`: no link. |

The start view always includes the home. The km column measures from the home, unless you set `distanceCenter`. The SVG export shows the built-in house pin in its own layer, also if you use your own icon.

### SVG export

- The button downloads the places of the active layers (with the current filters) at the current zoom level.
- Each layer becomes these SVG layers:
  - `<layer> points small r5`, `medium r7` and `large r9`
  - `numbers`: the numbers in the dots, the same as on the printed map
  - `names`
  - `list`: one text block, with `1. Name` on each line, to the right of the map
- The file is plain SVG 1.1. Each layer is a top-level group with its id as name. Thus, you can open the file in Gravit/Corel Vector, Illustrator, Affinity, Figma and Inkscape.

#### SVG + street map

- This button downloads the same file, with the street map below the places.
- The street map has vector shapes, not an image. The colours are those of the map style on the screen.
- All parts are in one top-level group, `Street_map`. Hide this group to get the places only.
- `Street_map` contains these groups:
  - `Land`, `Areas` (residential areas, forest, parks), `Water`, `Buildings` and `Airport`
  - `Roads`, with a group for each type: `Main_roads`, `Main_road_edges`, `Streets`, `Paths` and motorways
  - `Railways` and `Borders`
  - `Names`, with `Street_names`, `Water_names`, `Place_names` and `Road_numbers`. Each group has a `text` group and a `halo` group (the light edge around the letters).
  - `Credits`: the source of the map data
- The zoom level sets the detail. Zoom in to get more street names and buildings.
- The street map covers all places. If the area is too large (more than 64 map tiles), the file contains only the places and the street map on the screen.
- Street names are straight text. A street that is too short or too curved gets no name.
- CAUTION: Keep the text in `Credits` on all maps that you publish. The licence of OpenStreetMap makes this necessary.
- The code is in `citymap/basemap-svg.js`. The browser loads it only when you click the button.

### Password

You can lock a map with a password.

1. Open `citymap/password.html`.
2. Type the password. The page shows the SHA-256 hash and a code block.
3. Put the code block in the `index.html` of the map, before `config.js`:
   ```html
   <script>window.CITYMAP_CONFIG = { passwordHash: "…" };</script>
   ```
   You can also put `passwordHash: "…"` in the block of the city in `config.js`.
4. Push the change.

- The map loads only after the correct password.
- "Remember on this device" keeps the password in the browser (localStorage). Without it, the browser keeps it for this tab only.
- When you change the password, all visitors must type the new password.
- Add `?logout=1` to the URL to forget the password on this device.
- You can change the texts with `strings.passwordTitle`, `passwordText`, `passwordPlaceholder`, `passwordRemember`, `passwordButton` and `passwordWrong`.

CAUTION: The password locks the page only. The Google Sheet and `config.js` stay public. A person who knows the sheet id can read the data. To keep the sheet itself private, use `sheet.proxy` (refer to **Private sheet with AWS Lambda**). Use this to keep casual visitors out, not for secret data.

CAUTION: The hash is in the page source. Use a long password that is not easy to guess. A short password is easy to find from the hash.

## Info popup

The "ⓘ Info" button opens a popup. Each map can have its own text.

1. Open `config.js`.
2. Find the block of the city.
3. Remove the `//` in front of the `info` lines.
4. Change the text.
5. Save the file. Then commit and push it.

If a map has its settings in its own `index.html` (`window.CITYMAP_CONFIG`), put the `info` block there.

```js
info: {
  title: "About this map",
  text: ["First paragraph.", "Second paragraph."],
},
```

| Key | Function |
|---|---|
| `enabled` | `false` removes the button. |
| `button` | Text on the button. |
| `title` | Title of the popup. |
| `text` | List of paragraphs. Plain text only. |
| `links` | List of `{label, text, url}`. `[]` removes all links. |
| `legal` | `{text, url}`. `url: ""` removes the line. |
| `close` | Text on the close button. |

A key that you leave out keeps the standard value.

**CAUTION:** `text` and `links` replace the full standard list. They do not add to it.

## Loading

1. The page shows a loading screen (spinner and map name).
2. The page loads all stylesheets and fonts. The page waits for the fonts for a maximum of 1.5 seconds.
3. The page then makes the map. Thus, the text does not show without styles.

To prevent a white screen before `citymap.js` loads, you can put `<style>html{background:#faf6f0}</style>` (your `cream` colour) in the `<head>` of the `index.html` file of the city.

## Deeplinks

| Parameter | Function |
|---|---|
| `?layer=Gelato,Pizza2` | Sets these layers on when the page opens. `?layer=Temples/Top` sets one sublayer on. |
| `?status=Open` | Selects a status. |
| `?region=North` | Selects a region. |
| `?fav=1` / `?fav=0` | Ticks or clears **Favourites only**. The checkbox shows only when `favourite` is set in `config.js` and the data has at least one favourite. Without `?fav`, the map opens with **Favourites only** ticked and all layers on. `?fav=0` shows all places. If the data has no favourite, the layer settings (`defaultLayers` or `visible_default`) set the layers at load. |
| `?minrating=4.5&maxrating=5&minreviews=100&maxreviews=5000` | Sets the values in the Filters panel and opens the panel. |
| `?filters=1` / `?filters=0` | Shows or removes the Filters panel. This has priority over `config.js`. |

The sidebar and the place list show the number of places for each layer in brackets.
