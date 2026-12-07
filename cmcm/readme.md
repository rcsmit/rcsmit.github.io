<!-- version = "20261203-224600" -->
# Chiang Mai Cafe Map — how it works

> **© 2026 René Smit — all rights reserved.**
> The code, design and data structure of this map (`index.html`, the shared engine `citymap.js` /
> `citymap.css` and this guide) are made by and remain the property of René Smit.
> **Chiang Mai Cafe Map has the right to use this map** for its own website and social media.
> The map is provided free of charge, so ownership is not transferred (see *Usage rights* in the terms).
> The terms at <https://rcsmit.github.io/legal/> apply.

The map reads all its places from a Google Sheet. **To change the map, you only change the sheet.**
You never need to touch the website files.

- Sheet: **coffeemapchaingmai** (it must stay shared as *Anyone with the link → Viewer*)
  <https://docs.google.com/spreadsheets/d/1cTQU4FJu4cNLqAuPT7G4pTgJ--6aYzi3V6c8GBtCy7A/edit>
- Places are in the tab **`chiangmai_cafes`**
- Layer descriptions are in the tab **`L_chiangmai_cafes`**
- The tab `chiangmaicafemap_posts` is not used by the map

After you edit the sheet, reload the map page. Changes usually show up within a minute.

> **⚠ The sheet is public.** The sheet's address is written in the map's code (`index.html`), and
> anyone can see that code in their browser. So anyone who looks can open the sheet. They can read,
> copy, scrape or reuse **everything** in it: every tab and every column, including the columns the map
> doesn't show and the tab `chiangmaicafemap_posts`. They can't change anything.
> **Never put anything private in this sheet:** no personal phone numbers or e-mail addresses, no
> passwords, no notes that are not meant for the public.

---

## Using the map

| You want to… | Do this |
|---|---|
| Show or hide a layer | Click the layer name in the left sidebar |
| See **only one** layer | **Double-click** that layer |
| Show everything again | **Select all** |
| Find a place | Type in **Search** (searches name, address and remarks) |
| See the place on the map | Click its name in the list on the right |
| Watch the Instagram reel | Click a dot on the map: the reel plays in the popup |
| Read a long text in full | Click the text; click again to fold it |
| See names on the map | Tick **Show names on map** |
| Find yourself | The ⌖ button (top right) shows your location; the **km** column then measures from you |
| Zoom back out | The ⛶ button under it |
| Sort the list | Choose an option under **Sort** (distance, rating, reviews…) |

The list on the right only shows places that are inside the visible part of the map.
Zoom out or press ⛶ to see them all.

---

## Adding or changing a place (tab `chiangmai_cafes`)

One row = one place. Spell column names exactly as below and don't rename them.
The order of the columns does not matter.

### Columns the map uses

| Column | What to put in it | Needed? |
|---|---|---|
| `Layer` | The layer the place belongs to, spelled **exactly** as in the list below | **Yes** |
| `naam` | Name of the place | **Yes** |
| `LAT` | Latitude, e.g. `18.7883` | **Yes** |
| `LON` | Longitude, e.g. `98.9853` | **Yes** |
| `remarks` | Short description (one or two sentences), shown in the list and the popup | Recommended |
| `instagram_url` | Link to the reel or post, e.g. `https://www.instagram.com/reel/ABC123xyz/` | Optional |
| `address` | Address, shown in the popup | Optional |
| `website` | Website, shown as a link in the popup | Optional |
| `Id` | A number; shown in the **#** column | Optional |
| `google_rating` | Google rating, e.g. `4.6` | Optional |
| `rating_count` | Number of Google reviews, e.g. `1234` | Optional |
| `rating_date` | Date you looked up the rating, e.g. `30/11/2026` | Optional |

A row without `naam` is skipped. A row without `LAT`/`LON` gets no dot on the map.

### Columns the map ignores

You can fill these in or leave them empty. The map doesn't show them:

`remarks_oud`, `Status`, `name_th`, `osm_id`, `region`, `google_maps_url`, `google_maps_name`,
`distance_from_center`, `status_open_closed`, `quality_google`, `popularity_google`,
`hc_rating`, `hc_count`, `hc_descr`, `hc_descr_real`, `extra_remark`, `instagram_caption`, `instagram_check`

The map calculates the distance (**km**), quality (**Q**) and popularity (**P**) itself.

### The easy way: name, LAT and LON in one go (Maps Links to TXT)

The page **Maps Links to TXT** (`maplinks_to_txt_us.html`) turns Google Maps links into
name + coordinates, ready to paste into the sheet. With its standard settings, the result fills
`naam`, `address` (left empty), `LAT` and `LON`. Those four columns sit next to each other in the sheet,
so one paste does it all.

1. In Google Maps, open the place and copy its link: **Share → Copy link**, or copy the address bar.
   Several places at once? Put the links in a list, one per line, and copy the whole list.
2. Open the **Maps Links to TXT** page and press **Ctrl+V** (Mac: **⌘+V**) anywhere on the page.
   The links are converted, and the result is **copied automatically**. The message under *Result*
   says "… converted and copied".
3. In the sheet, click the **`naam`** cell of the first empty row and press **Ctrl+V**.
   Name, LAT and LON land in the right columns. With several links you get one row per link.
4. Fill in `Layer`, `remarks` and `instagram_url` (and the rest if you like).

Good to know:
- **Leave the options as they are.** These are the standard settings: *Auto mode*, *Tabs between columns*,
  *Empty column after name* and *Coordinates* on; *Header row* and *Decimal comma* off.
  The page remembers your settings, so if something looks wrong, check them first.
- **Only paste into empty rows.** The paste also fills the `address` cell (with nothing), so it would
  wipe an address that is already there.
- **Short links** (`maps.app.goo.gl/…`, what the Share button gives you) take a few seconds to
  convert. If one can't be converted, it appears under *Unresolved short links*. Open it, copy the
  long address from the browser's address bar and paste that instead.
- **Check the name.** It comes from Google Maps and is sometimes in Thai, or longer than you want.
  Edit the `naam` cell if needed.

### Getting LAT and LON by hand

1. Open the place in Google Maps.
2. Right-click the exact spot.
3. Click the two numbers at the top of the menu (e.g. `18.79567, 98.97859`). They are now copied.
4. Paste the **first** number in `LAT` and the **second** number in `LON`. One number per cell.

In Chiang Mai, `LAT` is always about **18** and `LON` about **98–99**. If a dot ends up far away,
the two are probably swapped.

### Getting the Instagram link

1. Open the reel in Instagram.
2. Tap **Share → Copy link**.
3. Paste it in `instagram_url`.

The reel must be **public**. Short links (`instagr.am/…`) and links to a profile don't play in the popup.

---

## Layers

The `Layer` column must contain one of these names, **spelled exactly the same**
(including capitals, spaces and the brackets in `Garden cafe (city)`):

- Specialty coffee
- Tea house
- Garden cafe (city)
- Countryside cafe
- Themed cafe
- Market

A name that is spelled differently (e.g. `Specialty Coffee` with a capital C, or `Garden cafe` without `(city)`) is not an error. It simply becomes a
**new, separate layer** in the sidebar. If you see an unexpected layer appear, check the spelling.

To add a brand-new layer, just type a new name in `Layer`. It appears on the map automatically.

### Layer descriptions (tab `L_chiangmai_cafes`)

When you hover over a layer in the sidebar, its description appears. The description is also shown
above that layer in the list. The tab is still empty. To add a description, fill one row per layer:

| Column | What to put in it |
|---|---|
| `Layer` | Layer name, exactly as in `chiangmai_cafes` |
| `Id` | A number (optional, the map ignores it) |
| `Description` | One or two sentences about the layer |
| `Source` | Where the information comes from (optional) |

---

## Something doesn't look right?

| Problem | Check |
|---|---|
| A place is missing | Is `naam` filled? Are `LAT`/`LON` filled? Is its layer switched on? Is the search box empty? |
| A dot is in the wrong place | `LAT` and `LON` swapped, or a typo in the numbers |
| An extra, unexpected layer | A spelling difference in `Layer` |
| No reel in the popup | Is `instagram_url` a full link to a reel/post? Is the reel public? |
| The whole map shows "Error loading data" | Is the sheet still shared as *Anyone with the link → Viewer*? Were the tabs `chiangmai_cafes` / `L_chiangmai_cafes` renamed? |
| My change doesn't show | Reload the page (on a phone: close and reopen the tab) |

**Never rename** the tabs `chiangmai_cafes` and `L_chiangmai_cafes` or the columns listed above. The map looks for those exact names.

---

© 2026 René Smit · Chiang Mai Cafe Map has the right to use this map (free of charge, ownership not transferred) · Terms: <https://rcsmit.github.io/legal/>
